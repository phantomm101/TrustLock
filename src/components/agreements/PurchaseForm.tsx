import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../../context/Web3Context';
import { isAddress } from 'ethers';
import { parseEth, hashQRSecret, generateRandomSecret } from '../../utils/crypto';
import { storageService } from '../../services/storage';
import { Button } from '../shared/Button';
import { ConfirmModal } from '../shared/ConfirmModal';
import { useConfirm } from '../shared/useConfirm';
import { QrCode } from 'lucide-react';

interface PurchaseFormProps {
  title: string;
  description: string;
  onDirtyChange?: (dirty: boolean) => void;
}

export const PurchaseForm: React.FC<PurchaseFormProps> = ({ title, description, onDirtyChange }) => {
  const { contract, signer, account, runTx, nextAccountAgreementNumber } = useWeb3();
  const navigate = useNavigate();

  const [sellerAddress, setSellerAddress] = useState('');
  const [purchasePriceEth, setPurchasePriceEth] = useState('0.2');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const { action: confirmAction, confirming, confirm, cancel, handleConfirm } = useConfirm();

  const price = parseFloat(purchasePriceEth) || 0;

  // Report whether any field changed from its default so the parent can warn
  // before switching product lines.
  const dirty =
    sellerAddress.trim() !== '' || purchasePriceEth !== '0.2' || deliveryLocation.trim() !== '';

  useEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty, onDirtyChange]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contract || !signer || !account) return;
    if (!isAddress(sellerAddress)) {
      window.alert('Please enter a valid Ethereum address for the seller.');
      return;
    }

    const nextId: bigint = await contract.nextAgreementId();
    const agreementId = Number(nextId);

    // Dual QR secrets — generated client-side, only their hashes go on-chain
    const senderSecret = generateRandomSecret('SENDER_QR');
    const receiverSecret = generateRandomSecret('RECEIVER_QR');

    storageService.saveMeta(agreementId, {
      title: title || 'Verified delivery purchase',
      description: description || (deliveryLocation ? `Delivery location: ${deliveryLocation}` : undefined),
      senderSecret,
      receiverSecret,
    }, account);

    const priceWei = parseEth(purchasePriceEth);

    confirm({
      title: 'Create Verified Delivery agreement',
      description: (
        <>
          You're about to lock <strong>{price.toFixed(4)} ETH</strong> in escrow for a delivery to seller{' '}
          <span className="font-mono">
            {sellerAddress.slice(0, 6)}…{sellerAddress.slice(-4)}
          </span>
          . Funds release only when the receiver QR is scanned at drop-off.
        </>
      ),
      confirmLabel: `Lock ${price.toFixed(4)} ETH`,
      run: async () => {
        const ok = await runTx(
          'Create Verified Delivery agreement',
          (c) => c.createPurchase(sellerAddress, hashQRSecret(senderSecret), hashQRSecret(receiverSecret), { value: priceWei }),
          {
            successTitle: 'Purchase escrow created',
            successDesc: `Agreement #${nextAccountAgreementNumber()} — ${price.toFixed(4)} ETH locked. QR codes are ready in the agreement view.`,
          }
        );
        if (ok) navigate(`/agreement/${agreementId}`);
      },
    });
  };

  return (
    <>
    <form onSubmit={handleSubmit} className="form-grid">
      <div className="field span-2">
        <label className="field__label" htmlFor="purchase-seller">Seller address *</label>
        <input
          id="purchase-seller"
          className="field__input font-mono"
          placeholder="0x…"
          value={sellerAddress}
          onChange={(e) => setSellerAddress(e.target.value)}
          required
        />
        <span className="field__hint">The payee — receives the funds only when the receiver QR is scanned at drop-off.</span>
      </div>

      <div className="field span-2">
        <label className="field__label" htmlFor="purchase-price">Purchase amount (ETH) *</label>
        <input
          id="purchase-price"
          className="field__input"
          type="number"
          step="0.001"
          min="0"
          value={purchasePriceEth}
          onChange={(e) => setPurchasePriceEth(e.target.value)}
          required
        />
        <span className="field__hint">Locked in escrow until delivery is verified on-chain.</span>
      </div>

      <div className="field span-2">
        <label className="field__label" htmlFor="purchase-location">Delivery location</label>
        <input
          id="purchase-location"
          className="field__input"
          placeholder="e.g. 48 Main St, Berlin"
          value={deliveryLocation}
          onChange={(e) => setDeliveryLocation(e.target.value)}
        />
        <span className="field__hint">Stored off-chain as agreement metadata.</span>
      </div>

      <div className="terms-banner span-2">
        <QrCode size={17} aria-hidden="true" style={{ flex: 'none', marginTop: 1 }} />
        <span>
          <strong>Dual QR verification:</strong> unique sender (pickup) and receiver (drop-off) QR secrets are
          generated for this agreement. Only their hashes are stored on-chain — scanning the code submits the secret
          and releases funds.
        </span>
      </div>

      <div className="span-2 form-actions">
        <span className="form-total">Total: {price.toFixed(4)} ETH</span>
        <Button type="submit" size="sm">
          Lock funds
        </Button>
      </div>
    </form>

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
