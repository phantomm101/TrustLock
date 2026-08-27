import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../../context/Web3Context';
import { isAddress } from 'ethers';
import { parseEth, hashImageData, fileToDataUrl } from '../../utils/crypto';
import { storageService } from '../../services/storage';
import { Button } from '../shared/Button';
import { ConfirmModal } from '../shared/ConfirmModal';
import { useConfirm } from '../shared/useConfirm';
import { Upload } from 'lucide-react';

interface RentalFormProps {
  title: string;
  description: string;
  onDirtyChange?: (dirty: boolean) => void;
}

export const RentalForm: React.FC<RentalFormProps> = ({ title, description, onDirtyChange }) => {
  const { contract, signer, account, runTx, nextAccountAgreementNumber } = useWeb3();
  const navigate = useNavigate();

  const [ownerAddress, setOwnerAddress] = useState('');
  const [rentalFeeEth, setRentalFeeEth] = useState('0.05');
  const [securityDepositEth, setSecurityDepositEth] = useState('0.1');
  const [durationDays, setDurationDays] = useState('3');
  const [pickupPhotoFile, setPickupPhotoFile] = useState<File | null>(null);
  const [pickupPhotoPreview, setPickupPhotoPreview] = useState('');
  const { action: confirmAction, confirming, confirm, cancel, handleConfirm } = useConfirm();

  const fee = parseFloat(rentalFeeEth) || 0;
  const deposit = parseFloat(securityDepositEth) || 0;
  const totalEth = (fee + deposit).toFixed(4);

  // Report whether any field changed from its default so the parent can warn
  // before switching product lines.
  const dirty =
    ownerAddress.trim() !== '' ||
    rentalFeeEth !== '0.05' ||
    securityDepositEth !== '0.1' ||
    durationDays !== '3' ||
    pickupPhotoFile !== null;

  useEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty, onDirtyChange]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setPickupPhotoFile(file);
      const dataUrl = await fileToDataUrl(file);
      setPickupPhotoPreview(dataUrl);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contract || !signer || !account) return;
    if (!isAddress(ownerAddress)) {
      window.alert('Please enter a valid Ethereum address for the item owner.');
      return;
    }

    const nextId: bigint = await contract.nextAgreementId();
    const agreementId = Number(nextId);

    // Off-chain metadata is stored before the tx so the first refresh shows it
    storageService.saveMeta(agreementId, {
      title: title || 'SafeRent agreement',
      description,
      pickupImageUrl: pickupPhotoPreview || undefined,
    }, account);

    const feeWei = parseEth(rentalFeeEth);
    const depositWei = parseEth(securityDepositEth);
    const totalWei = feeWei + depositWei;
    const durationSec = BigInt((parseInt(durationDays) || 1) * 86400);

    confirm({
      title: 'Create SafeRent agreement',
      description: (
        <>
          You're about to lock <strong>{totalEth} ETH</strong> on-chain — {rentalFeeEth} ETH rental fee +{' '}
          {securityDepositEth} ETH security deposit — for {durationDays} day(s) with owner{' '}
          <span className="font-mono">
            {ownerAddress.slice(0, 6)}…{ownerAddress.slice(-4)}
          </span>
          .
        </>
      ),
      confirmLabel: `Lock ${totalEth} ETH`,
      run: async () => {
        const ok = await runTx(
          'Create SafeRent agreement',
          (c) => c.createRental(ownerAddress, feeWei, depositWei, durationSec, { value: totalWei }),
          {
            successTitle: 'SafeRent agreement created',
            successDesc: `Agreement #${nextAccountAgreementNumber()} — ${totalEth} ETH locked on Sepolia.`,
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
        <label className="field__label" htmlFor="rental-owner">Item owner address *</label>
        <input
          id="rental-owner"
          className="field__input font-mono"
          placeholder="0x…"
          value={ownerAddress}
          onChange={(e) => setOwnerAddress(e.target.value)}
          required
        />
        <span className="field__hint">The payee — receives the rental fee and returns the deposit if no damage.</span>
      </div>

      <div className="field">
        <label className="field__label" htmlFor="rental-fee">Rental fee (ETH) *</label>
        <input
          id="rental-fee"
          className="field__input"
          type="number"
          step="0.001"
          min="0"
          value={rentalFeeEth}
          onChange={(e) => setRentalFeeEth(e.target.value)}
          required
        />
        <span className="field__hint">Paid to the owner when the rental completes.</span>
      </div>

      <div className="field">
        <label className="field__label" htmlFor="rental-deposit">Security deposit (ETH) *</label>
        <input
          id="rental-deposit"
          className="field__input"
          type="number"
          step="0.001"
          min="0"
          value={securityDepositEth}
          onChange={(e) => setSecurityDepositEth(e.target.value)}
          required
        />
        <span className="field__hint">Returned to the renter if the item comes back undamaged.</span>
      </div>

      <div className="field span-2">
        <label className="field__label" htmlFor="rental-duration">Rental duration (days) *</label>
        <input
          id="rental-duration"
          className="field__input"
          type="number"
          min="1"
          value={durationDays}
          onChange={(e) => setDurationDays(e.target.value)}
          required
        />
      </div>

      <div className="field span-2">
        <span className="field__label" id="rental-photo-label">Pickup condition photo</span>
        <div className="photo-upload">
          {pickupPhotoPreview ? (
            <div className="photo-upload__preview">
              <img src={pickupPhotoPreview} alt="Pickup condition preview" />
              <div>
                <Button variant="ghost" size="sm" type="button" onClick={() => { setPickupPhotoFile(null); setPickupPhotoPreview(''); }}>
                  Remove
                </Button>
                <p className="photo-upload__hash">Hash: {hashImageData(pickupPhotoPreview).slice(0, 18)}…</p>
              </div>
            </div>
          ) : (
            <label className="photo-upload__box" htmlFor="rental-photo">
              <input
                id="rental-photo"
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={handleFileChange}
              />
              <Upload size={18} style={{ margin: '0 auto 6px', color: 'var(--text-muted)' }} />
              <span style={{ fontSize: 13.5, color: 'var(--text-secondary)', fontWeight: 500 }}>
                {pickupPhotoFile ? pickupPhotoFile.name : 'Upload item pickup photo'}
              </span>
            </label>
          )}
        </div>
        <span className="field__hint">
          The image hash is anchored on-chain with confirmPickup. Only the hash — never the image itself — goes on-chain.
        </span>
      </div>

      <div className="span-2 form-actions">
        <span className="form-total">Total: {totalEth} ETH</span>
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
