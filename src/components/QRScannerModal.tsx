import React, { useState, useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { QrCode, CheckCircle2, Key } from 'lucide-react';
import { useWeb3 } from '../context/Web3Context';
import { Modal } from './shared/Modal';
import { Button } from './shared/Button';
import { ConfirmModal } from './shared/ConfirmModal';
import { useConfirm } from './shared/useConfirm';

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  agreementId: number;
  /** Per-account agreement number to display; falls back to agreementId when absent. */
  agreementNumber?: number;
  scanType: 'sender' | 'receiver';
}

export const QRScannerModal: React.FC<QRScannerModalProps> = ({ isOpen, onClose, agreementId, agreementNumber, scanType }) => {
  const displayNumber = agreementNumber ?? agreementId;
  const { runTx, addToast } = useWeb3();
  const { action: confirmAction, confirming, confirm, cancel, handleConfirm } = useConfirm();
  const [manualSecret, setManualSecret] = useState('');
  const [scannedResult, setScannedResult] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    let scanner: Html5QrcodeScanner | null = null;
    const scannerId = 'qr-reader-container';

    const timer = setTimeout(() => {
      const el = document.getElementById(scannerId);
      if (el) {
        scanner = new Html5QrcodeScanner(scannerId, { fps: 10, qrbox: { width: 220, height: 220 } }, false);
        scanner.render(
          (decodedText) => {
            setScannedResult(decodedText);
            setManualSecret(decodedText);
            if (scanner) scanner.clear().catch(() => {});
          },
          () => {
            /* ignore per-frame scan errors */
          }
        );
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      if (scanner) scanner.clear().catch(() => {});
    };
  }, [isOpen]);

  const handleExecuteScanTx = () => {
    if (!manualSecret.trim()) {
      addToast({ type: 'warning', title: 'Secret required', description: 'Scan a QR code or enter the secret manually.' });
      return;
    }
    confirm({
      title: scanType === 'sender' ? 'Verify sender pickup' : 'Verify receiver drop-off',
      description:
        scanType === 'sender'
          ? 'Verifies the pickup QR on-chain and moves the agreement to IN_TRANSIT. Funds remain locked in escrow.'
          : 'Releases the escrowed funds to the seller. This completes the agreement on-chain and is final.',
      confirmLabel: scanType === 'sender' ? 'Confirm pickup' : 'Release funds',
      run: async () => {
        setIsSubmitting(true);
        const ok = await runTx(
          scanType === 'sender' ? 'Verify sender QR (pickup)' : 'Verify receiver QR (drop-off)',
          (c) =>
            scanType === 'sender'
              ? c.scanSenderQR(agreementId, manualSecret.trim())
              : c.scanReceiverQR(agreementId, manualSecret.trim()),
          {
            successTitle: scanType === 'sender' ? 'Pickup confirmed' : 'Delivered & funds released',
            successDesc:
              scanType === 'sender'
                ? `Agreement #${displayNumber} is now IN_TRANSIT.`
                : `Agreement #${displayNumber} complete — funds released to the seller.`,
          }
        );
        setIsSubmitting(false);
        if (ok) onClose();
      },
    });
  };

  return (
    <>
    <Modal
      open={isOpen}
      onClose={onClose}
      title={`Scan ${scanType === 'sender' ? 'sender pickup' : 'receiver drop-off'} QR`}
      subtitle={`Agreement #${displayNumber} — on-chain proof verification`}
      size="sm"
    >
      <div id="qr-reader-container" style={{ marginBottom: 14 }} />

      {scannedResult && (
        <div className="terms-banner" style={{ marginBottom: 14, background: 'var(--success-bg)', borderColor: 'var(--success-border)' }}>
          <CheckCircle2 size={16} aria-hidden="true" style={{ flex: 'none' }} />
          <span>
            Scanned: <strong className="font-mono">{scannedResult}</strong>
          </span>
        </div>
      )}

      <div className="field" style={{ marginBottom: 18 }}>
        <label className="field__label" htmlFor="manual-secret">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Key size={13} /> Or enter the secret manually
          </span>
        </label>
        <input
          id="manual-secret"
          className="field__input font-mono"
          placeholder="e.g. SENDER_QR_17123…"
          value={manualSecret}
          onChange={(e) => setManualSecret(e.target.value)}
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
        <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button onClick={handleExecuteScanTx} disabled={!manualSecret.trim()}>
          <QrCode size={15} /> Verify {scanType === 'sender' ? 'pickup' : 'drop-off'}
        </Button>
      </div>
    </Modal>

    <ConfirmModal
      open={!!confirmAction}
      action={confirmAction}
      loading={confirming}
      onCancel={cancel}
      onConfirm={handleConfirm}
    />
    </>
  );
};
