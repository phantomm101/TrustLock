import React, { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { DealType, DEAL_TYPE_LABELS, DEAL_TYPE_DESCRIPTIONS } from '../config/contract';
import { parseEth, hashQRSecret, generateRandomSecret, hashImageData, fileToDataUrl } from '../utils/crypto';
import { storageService } from '../services/storage';
import { isAddress, parseEther } from 'ethers';
import {
  X,
  Shield,
  Truck,
  Briefcase,
  Plus,
  Trash2,
  Upload,
  AlertCircle,
  Sparkles,
  Fuel
} from 'lucide-react';

interface CreateAgreementModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface MilestoneInput {
  description: string;
  amountEth: string;
}

export const CreateAgreementModal: React.FC<CreateAgreementModalProps> = ({ isOpen, onClose }) => {
  const { contract, signer, account, addToast, refreshAgreements } = useWeb3();

  const [selectedDealType, setSelectedDealType] = useState<DealType>(DealType.RENTAL);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  // SafeRent specific state
  const [ownerAddress, setOwnerAddress] = useState('');
  const [rentalFeeEth, setRentalFeeEth] = useState('0.05');
  const [securityDepositEth, setSecurityDepositEth] = useState('0.1');
  const [durationDays, setDurationDays] = useState('3');
  const [pickupPhotoFile, setPickupPhotoFile] = useState<File | null>(null);
  const [pickupPhotoPreview, setPickupPhotoPreview] = useState<string>('');

  // Verified Delivery specific state
  const [sellerAddress, setSellerAddress] = useState('');
  const [purchasePriceEth, setPurchasePriceEth] = useState('0.2');

  // Freelance Escrow specific state
  const [freelancerAddress, setFreelancerAddress] = useState('');
  const [milestones, setMilestones] = useState<MilestoneInput[]>([
    { description: 'Milestone 1: Design & Architecture', amountEth: '0.1' },
    { description: 'Milestone 2: Final Delivery & Polish', amountEth: '0.15' },
  ]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [gasEstimate, setGasEstimate] = useState<string>('~0.0012 ETH');

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setPickupPhotoFile(file);
      const dataUrl = await fileToDataUrl(file);
      setPickupPhotoPreview(dataUrl);
    }
  };

  const addMilestone = () => {
    setMilestones((prev) => [
      ...prev,
      { description: `Milestone ${prev.length + 1}`, amountEth: '0.1' },
    ]);
  };

  const removeMilestone = (index: number) => {
    if (milestones.length <= 1) return;
    setMilestones((prev) => prev.filter((_, i) => i !== index));
  };

  const updateMilestone = (index: number, field: keyof MilestoneInput, value: string) => {
    setMilestones((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  // Compute total eth required
  const getTotalRequiredEth = (): string => {
    if (selectedDealType === DealType.RENTAL) {
      const fee = parseFloat(rentalFeeEth) || 0;
      const deposit = parseFloat(securityDepositEth) || 0;
      return (fee + deposit).toFixed(4);
    } else if (selectedDealType === DealType.PURCHASE) {
      return (parseFloat(purchasePriceEth) || 0).toFixed(4);
    } else if (selectedDealType === DealType.FREELANCE) {
      const sum = milestones.reduce((acc, m) => acc + (parseFloat(m.amountEth) || 0), 0);
      return sum.toFixed(4);
    }
    return '0.00';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!contract || !signer || !account) {
      addToast({
        type: 'error',
        title: 'Wallet Not Connected',
        description: 'Please connect your Ethereum wallet to create an escrow agreement.',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      let tx;
      let newAgreementId: number | null = null;

      if (selectedDealType === DealType.RENTAL) {
        if (!isAddress(ownerAddress)) {
          throw new Error('Invalid Owner Ethereum Address.');
        }

        const feeWei = parseEth(rentalFeeEth);
        const depositWei = parseEth(securityDepositEth);
        const totalWei = feeWei + depositWei;
        const durationSec = BigInt(parseInt(durationDays || '1') * 86400);

        tx = await contract.createRental(ownerAddress, feeWei, depositWei, durationSec, {
          value: totalWei,
        });

      } else if (selectedDealType === DealType.PURCHASE) {
        if (!isAddress(sellerAddress)) {
          throw new Error('Invalid Seller Ethereum Address.');
        }

        const priceWei = parseEth(purchasePriceEth);

        // Generate dual secrets & hashes
        const senderSecret = generateRandomSecret('SENDER_QR');
        const receiverSecret = generateRandomSecret('RECEIVER_QR');

        const senderQRHash = hashQRSecret(senderSecret);
        const receiverQRHash = hashQRSecret(receiverSecret);

        tx = await contract.createPurchase(sellerAddress, senderQRHash, receiverQRHash, {
          value: priceWei,
        });

        // Store secrets locally to display QR
        const nextId: bigint = await contract.nextAgreementId();
        newAgreementId = Number(nextId);

        storageService.saveMeta(newAgreementId, {
          title: title || 'Verified Item Purchase',
          description,
          senderSecret,
          receiverSecret,
        });

      } else if (selectedDealType === DealType.FREELANCE) {
        if (!isAddress(freelancerAddress)) {
          throw new Error('Invalid Freelancer Ethereum Address.');
        }

        const descriptions = milestones.map((m) => m.description || 'Milestone');
        const amountsWei = milestones.map((m) => parseEth(m.amountEth));
        const totalWei = amountsWei.reduce((sum, a) => sum + a, 0n);

        tx = await contract.createFreelanceDeal(freelancerAddress, descriptions, amountsWei, {
          value: totalWei,
        });
      }

      addToast({
        type: 'info',
        title: 'Transaction Submitted',
        description: 'Waiting for blockchain confirmation...',
        txHash: tx.hash,
      });

      const receipt = await tx.wait();

      // Find AgreementCreated event to extract agreement ID if available
      if (!newAgreementId) {
        const nextId: bigint = await contract.nextAgreementId();
        newAgreementId = Number(nextId) - 1;

        storageService.saveMeta(newAgreementId, {
          title: title || `${DEAL_TYPE_LABELS[selectedDealType]} Deal #${newAgreementId}`,
          description,
          pickupImageUrl: pickupPhotoPreview,
        });
      }

      addToast({
        type: 'success',
        title: 'Escrow Created Successfully!',
        description: `Agreement #${newAgreementId} is now live on Ethereum.`,
        txHash: receipt.hash,
      });

      await refreshAgreements();
      onClose();
    } catch (err: any) {
      console.error('Error creating deal:', err);
      addToast({
        type: 'error',
        title: 'Transaction Failed',
        description: err?.reason || err?.message || 'Transaction was rejected or failed.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <Sparkles className="text-emerald" size={24} />
            <div>
              <h2 className="modal-title">Create Smart Escrow Deal</h2>
              <p className="modal-subtitle">Lock funds in smart contract code on Sepolia Testnet</p>
            </div>
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          {/* Deal Type Selection Tabs */}
          <div className="deal-type-tabs">
            <button
              type="button"
              className={`deal-tab ${selectedDealType === DealType.RENTAL ? 'active' : ''}`}
              onClick={() => setSelectedDealType(DealType.RENTAL)}
            >
              <Shield size={18} />
              <div>
                <span className="tab-name">SafeRent</span>
                <span className="tab-desc">Rentals & Deposits</span>
              </div>
            </button>

            <button
              type="button"
              className={`deal-tab ${selectedDealType === DealType.PURCHASE ? 'active' : ''}`}
              onClick={() => setSelectedDealType(DealType.PURCHASE)}
            >
              <Truck size={18} />
              <div>
                <span className="tab-name">Verified Delivery</span>
                <span className="tab-desc">E-Commerce & QR</span>
              </div>
            </button>

            <button
              type="button"
              className={`deal-tab ${selectedDealType === DealType.FREELANCE ? 'active' : ''}`}
              onClick={() => setSelectedDealType(DealType.FREELANCE)}
            >
              <Briefcase size={18} />
              <div>
                <span className="tab-name">Freelance Escrow</span>
                <span className="tab-desc">Milestone Payments</span>
              </div>
            </button>
          </div>

          <p className="deal-type-banner">
            {DEAL_TYPE_DESCRIPTIONS[selectedDealType]}
          </p>

          {/* Common Fields */}
          <div className="form-group">
            <label className="form-label">Agreement Title / Item Name *</label>
            <input
              type="text"
              className="form-input"
              placeholder={
                selectedDealType === DealType.RENTAL
                  ? 'e.g. BMW X5 Rental for 3 Days'
                  : selectedDealType === DealType.PURCHASE
                  ? 'e.g. iPhone 15 Pro Max Purchase'
                  : 'e.g. Full-Stack Web App Development'
              }
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description & Specific Terms</label>
            <textarea
              className="form-textarea"
              rows={2}
              placeholder="Add key agreement requirements, condition guidelines, or delivery expectations..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* SafeRent Form Fields */}
          {selectedDealType === DealType.RENTAL && (
            <div className="deal-specific-fields">
              <div className="form-group">
                <label className="form-label">Item Owner Address (Payee) *</label>
                <input
                  type="text"
                  className="form-input font-mono"
                  placeholder="0x..."
                  value={ownerAddress}
                  onChange={(e) => setOwnerAddress(e.target.value)}
                  required
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label">Rental Fee (ETH) *</label>
                  <input
                    type="number"
                    step="0.001"
                    className="form-input"
                    value={rentalFeeEth}
                    onChange={(e) => setRentalFeeEth(e.target.value)}
                    required
                  />
                  <span className="form-hint">Paid to owner upon completion</span>
                </div>

                <div className="form-group">
                  <label className="form-label">Security Deposit (ETH) *</label>
                  <input
                    type="number"
                    step="0.001"
                    className="form-input"
                    value={securityDepositEth}
                    onChange={(e) => setSecurityDepositEth(e.target.value)}
                    required
                  />
                  <span className="form-hint">Returned to renter if no damage</span>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Rental Duration (Days) *</label>
                <input
                  type="number"
                  min="1"
                  className="form-input"
                  value={durationDays}
                  onChange={(e) => setDurationDays(e.target.value)}
                  required
                />
              </div>

              {/* Initial Condition Photo */}
              <div className="form-group">
                <label className="form-label">Pickup Condition Photo (On-chain Verification)</label>
                <div className="file-upload-box">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="file-input-hidden"
                    id="pickup-photo-upload"
                  />
                  <label htmlFor="pickup-photo-upload" className="file-upload-label">
                    <Upload size={20} />
                    <span>{pickupPhotoFile ? pickupPhotoFile.name : 'Upload item pickup photo'}</span>
                  </label>
                </div>
                {pickupPhotoPreview && (
                  <div className="image-preview-wrapper">
                    <img src={pickupPhotoPreview} alt="Pickup Preview" className="image-preview" />
                    <span className="image-hash-badge">
                      Hash: {hashImageData(pickupPhotoPreview).substring(0, 14)}...
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Verified Delivery Form Fields */}
          {selectedDealType === DealType.PURCHASE && (
            <div className="deal-specific-fields">
              <div className="form-group">
                <label className="form-label">Seller Ethereum Address (Payee) *</label>
                <input
                  type="text"
                  className="form-input font-mono"
                  placeholder="0x..."
                  value={sellerAddress}
                  onChange={(e) => setSellerAddress(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Purchase Price (ETH) *</label>
                <input
                  type="number"
                  step="0.001"
                  className="form-input"
                  value={purchasePriceEth}
                  onChange={(e) => setPurchasePriceEth(e.target.value)}
                  required
                />
                <span className="form-hint">Locked in escrow until receiver scans QR at drop-off</span>
              </div>

              <div className="info-box-emerald">
                <Sparkles size={16} />
                <p>
                  <strong>Dual QR Verification:</strong> Unique cryptographic QR secrets for Sender (Pickup Agent) and Receiver (Drop-off Buyer) will be auto-generated and securely hashed on-chain.
                </p>
              </div>
            </div>
          )}

          {/* Freelance Escrow Form Fields */}
          {selectedDealType === DealType.FREELANCE && (
            <div className="deal-specific-fields">
              <div className="form-group">
                <label className="form-label">Freelancer Ethereum Address (Payee) *</label>
                <input
                  type="text"
                  className="form-input font-mono"
                  placeholder="0x..."
                  value={freelancerAddress}
                  onChange={(e) => setFreelancerAddress(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <div className="milestones-header">
                  <label className="form-label">Milestones Breakdown *</label>
                  <button type="button" className="btn-text-emerald" onClick={addMilestone}>
                    <Plus size={14} /> Add Milestone
                  </button>
                </div>

                <div className="milestones-list">
                  {milestones.map((m, idx) => (
                    <div key={idx} className="milestone-input-row">
                      <input
                        type="text"
                        className="form-input"
                        placeholder={`Milestone ${idx + 1} Description`}
                        value={m.description}
                        onChange={(e) => updateMilestone(idx, 'description', e.target.value)}
                        required
                      />
                      <div className="input-eth-wrapper">
                        <input
                          type="number"
                          step="0.001"
                          className="form-input eth-input"
                          placeholder="Amount"
                          value={m.amountEth}
                          onChange={(e) => updateMilestone(idx, 'amountEth', e.target.value)}
                          required
                        />
                        <span className="eth-suffix">ETH</span>
                      </div>
                      {milestones.length > 1 && (
                        <button
                          type="button"
                          className="btn-icon-danger"
                          onClick={() => removeMilestone(idx)}
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Total & Gas Estimate Footer */}
          <div className="modal-summary-card">
            <div className="summary-row">
              <span>Total Deposit Required:</span>
              <span className="total-eth-highlight">{getTotalRequiredEth()} ETH</span>
            </div>
            <div className="summary-row gas-row">
              <span className="gas-label">
                <Fuel size={14} /> Estimated Network Fee:
              </span>
              <span className="gas-value">{gasEstimate}</span>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className="btn-primary btn-submit-lg" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <span className="spinner-sm"></span> Submitting to Ethereum...
                </>
              ) : (
                `Lock ${getTotalRequiredEth()} ETH & Create Deal`
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
