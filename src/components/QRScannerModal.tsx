import React, { useState, useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { X, QrCode, Camera, CheckCircle2, AlertTriangle, Key } from 'lucide-react';
import { useWeb3 } from '../context/Web3Context';

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  agreementId: number;
  scanType: 'sender' | 'receiver';
}

export const QRScannerModal: React.FC<QRScannerModalProps> = ({
  isOpen,
  onClose,
  agreementId,
  scanType,
}) => {
  const { contract, signer, account, addToast, refreshAgreements } = useWeb3();
  const [manualSecret, setManualSecret] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [scannedResult, setScannedResult] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    let scanner: Html5QrcodeScanner | null = null;
    const scannerId = 'qr-reader-container';

    // Delay initialization to ensure DOM element is rendered
    const timer = setTimeout(() => {
      const el = document.getElementById(scannerId);
      if (el) {
        scanner = new Html5QrcodeScanner(
          scannerId,
          { fps: 10, qrbox: { width: 250, height: 250 } },
          /* verbose= */ false
        );

        scanner.render(
          (decodedText) => {
            setScannedResult(decodedText);
            setManualSecret(decodedText);
            if (scanner) {
              scanner.clear().catch(() => {});
            }
          },
          (error) => {
            // Ignore scan attempt errors
          }
        );
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      if (scanner) {
        scanner.clear().catch(() => {});
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleExecuteScanTx = async (secretToUse: string) => {
    if (!contract || !signer || !account) {
      addToast({
        type: 'error',
        title: 'Wallet Required',
        description: 'Connect wallet to execute on-chain QR scan verification.',
      });
      return;
    }

    if (!secretToUse.trim()) {
      addToast({
        type: 'warning',
        title: 'Secret Required',
        description: 'Please scan a valid QR code or enter the secret code manually.',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      let tx;
      if (scanType === 'sender') {
        tx = await contract.scanSenderQR(agreementId, secretToUse.trim());
      } else {
        tx = await contract.scanReceiverQR(agreementId, secretToUse.trim());
      }

      addToast({
        type: 'info',
        title: `Verifying ${scanType === 'sender' ? 'Sender (Pickup)' : 'Receiver (Drop-off)'} QR...`,
        description: 'Submitting hash verification proof to Ethereum...',
        txHash: tx.hash,
      });

      const receipt = await tx.wait();

      addToast({
        type: 'success',
        title: scanType === 'sender' ? 'Pickup Confirmed!' : 'Goods Delivered & Funds Released!',
        description: scanType === 'sender'
          ? `Agreement #${agreementId} status updated to IN_TRANSIT.`
          : `Agreement #${agreementId} complete! Funds auto-released to seller.`,
        txHash: receipt.hash,
      });

      await refreshAgreements();
      onClose();
    } catch (err: any) {
      console.error('Scan Error:', err);
      addToast({
        type: 'error',
        title: 'QR Hash Verification Failed',
        description: err?.reason || err?.message || 'Invalid secret hash provided or unauthorized caller.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content modal-md" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <QrCode className="text-amber" size={24} />
            <div>
              <h2 className="modal-title">
                Scan {scanType === 'sender' ? 'Sender Pickup' : 'Receiver Drop-off'} QR
              </h2>
              <p className="modal-subtitle">Agreement #{agreementId} — On-Chain Proof Verification</p>
            </div>
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {/* Camera Container */}
          <div className="qr-scanner-box">
            <div id="qr-reader-container" className="qr-reader-wrapper"></div>
          </div>

          {scannedResult && (
            <div className="scanned-success-alert">
              <CheckCircle2 size={18} className="text-emerald" />
              <span>QR Code Scanned: <strong>{scannedResult}</strong></span>
            </div>
          )}

          {/* Manual Input Fallback */}
          <div className="form-group mt-4">
            <label className="form-label flex-between">
              <span>Or Enter Secret Key Manually</span>
              <Key size={14} className="text-muted" />
            </label>
            <input
              type="text"
              className="form-input font-mono"
              placeholder="e.g. SENDER_QR_17123..."
              value={manualSecret}
              onChange={(e) => setManualSecret(e.target.value)}
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={() => handleExecuteScanTx(manualSecret)}
              disabled={isSubmitting || !manualSecret.trim()}
            >
              {isSubmitting ? (
                <>
                  <span className="spinner-sm"></span> Verifying Hash...
                </>
              ) : (
                `Submit & Verify ${scanType === 'sender' ? 'Pickup' : 'Drop-off'}`
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
