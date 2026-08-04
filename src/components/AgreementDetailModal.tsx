import React, { useState } from 'react';
import { Agreement } from '../types/trustlock';
import { useWeb3 } from '../context/Web3Context';
import { DealType, Status, STATUS_LABELS, STATUS_COLORS, DEAL_TYPE_LABELS } from '../config/contract';
import { shortenAddress, formatDate, formatTimeRemaining, hashImageData, fileToDataUrl } from '../utils/crypto';
import { storageService } from '../services/storage';
import { QRCodeSVG } from 'qrcode.react';
import { QRScannerModal } from './QRScannerModal';
import { LiveMapTracker } from './LiveMapTracker';
import confetti from 'canvas-confetti';
import {
  X,
  Shield,
  Truck,
  Briefcase,
  QrCode,
  Upload,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  Send,
  Ban,
  DollarSign,
  FileCheck,
  User,
  Sparkles
} from 'lucide-react';

interface AgreementDetailModalProps {
  agreement: Agreement | null;
  onClose: () => void;
}

export const AgreementDetailModal: React.FC<AgreementDetailModalProps> = ({
  agreement,
  onClose,
}) => {
  const { contract, signer, account, addToast, refreshAgreements } = useWeb3();

  const [pickupFile, setPickupFile] = useState<File | null>(null);
  const [pickupPreview, setPickupPreview] = useState<string>('');

  const [returnFile, setReturnFile] = useState<File | null>(null);
  const [returnPreview, setReturnPreview] = useState<string>('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeQRModal, setActiveQRModal] = useState<'sender' | 'receiver' | null>(null);

  if (!agreement) return null;

  const isPayer = account && agreement.payer.toLowerCase() === account.toLowerCase();
  const isPayee = account && agreement.payee.toLowerCase() === account.toLowerCase();
  const statusStyle = STATUS_COLORS[agreement.status] || STATUS_COLORS[Status.CREATED];

  // Helper trigger confetti on payout
  const triggerConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  // Upload Photo Handler
  const handlePhotoSelect = async (
    e: React.ChangeEvent<HTMLInputElement>,
    type: 'pickup' | 'return'
  ) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const dataUrl = await fileToDataUrl(file);
      if (type === 'pickup') {
        setPickupFile(file);
        setPickupPreview(dataUrl);
      } else {
        setReturnFile(file);
        setReturnPreview(dataUrl);
      }
    }
  };

  // SafeRent Pickup Confirmation
  const handleConfirmPickup = async () => {
    if (!contract || !signer) return;
    setIsSubmitting(true);
    try {
      const imageHash = pickupPreview ? hashImageData(pickupPreview) : '0x' + '0'.repeat(64);
      const tx = await contract.confirmPickup(agreement.id, imageHash);
      
      addToast({
        type: 'info',
        title: 'Confirming Pickup...',
        description: 'Submitting pickup condition hash to blockchain...',
        txHash: tx.hash,
      });

      const receipt = await tx.wait();
      storageService.saveMeta(agreement.id, { pickupImageUrl: pickupPreview });

      addToast({
        type: 'success',
        title: 'Pickup Confirmed!',
        description: `Agreement #${agreement.id} is now ACTIVE.`,
        txHash: receipt.hash,
      });

      await refreshAgreements();
    } catch (err: any) {
      console.error(err);
      addToast({
        type: 'error',
        title: 'Pickup Confirmation Failed',
        description: err?.reason || err?.message || 'Transaction rejected.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // SafeRent Return Confirmation
  const handleConfirmReturn = async () => {
    if (!contract || !signer) return;
    setIsSubmitting(true);
    try {
      const imageHash = returnPreview ? hashImageData(returnPreview) : '0x' + '0'.repeat(64);
      const tx = await contract.confirmReturn(agreement.id, imageHash);

      addToast({
        type: 'info',
        title: 'Confirming Return...',
        description: 'Submitting return condition hash & starting 24-hr dispute window...',
        txHash: tx.hash,
      });

      const receipt = await tx.wait();
      storageService.saveMeta(agreement.id, { returnImageUrl: returnPreview });

      addToast({
        type: 'success',
        title: 'Return Confirmed!',
        description: `Item returned. 24-hour deposit claim window initiated.`,
        txHash: receipt.hash,
      });

      await refreshAgreements();
    } catch (err: any) {
      console.error(err);
      addToast({
        type: 'error',
        title: 'Return Confirmation Failed',
        description: err?.reason || err?.message || 'Transaction rejected.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // SafeRent Deposit Claim
  const handleClaimDeposit = async () => {
    if (!contract || !signer) return;
    setIsSubmitting(true);
    try {
      const tx = await contract.claimDeposit(agreement.id);
      addToast({
        type: 'info',
        title: 'Claiming Security Deposit...',
        description: 'Executing smart contract release...',
        txHash: tx.hash,
      });

      const receipt = await tx.wait();
      triggerConfetti();

      addToast({
        type: 'success',
        title: 'Deposit Released to Renter!',
        description: `Full security deposit sent to ${shortenAddress(agreement.payer)}.`,
        txHash: receipt.hash,
      });

      await refreshAgreements();
    } catch (err: any) {
      console.error(err);
      addToast({
        type: 'error',
        title: 'Claim Deposit Failed',
        description: err?.reason || err?.message || 'Dispute window may still be active or dispute raised.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Raise Dispute
  const handleRaiseDispute = async () => {
    if (!contract || !signer) return;
    setIsSubmitting(true);
    try {
      const tx = await contract.raiseDispute(agreement.id);
      addToast({
        type: 'warning',
        title: 'Dispute Raised',
        description: 'Escrow state flagged DISPUTED. Transferred to Arbiter review.',
        txHash: tx.hash,
      });

      const receipt = await tx.wait();
      addToast({
        type: 'success',
        title: 'Dispute Flagged On-Chain',
        description: `Arbiter will inspect pickup vs return photos to resolve payout.`,
        txHash: receipt.hash,
      });

      await refreshAgreements();
    } catch (err: any) {
      console.error(err);
      addToast({
        type: 'error',
        title: 'Raise Dispute Failed',
        description: err?.reason || err?.message || 'Failed to raise dispute.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Freelance Milestone Actions
  const handleSubmitMilestone = async (index: number) => {
    if (!contract || !signer) return;
    setIsSubmitting(true);
    try {
      const tx = await contract.submitMilestone(agreement.id, index);
      addToast({
        type: 'info',
        title: `Submitting Milestone #${index + 1}...`,
        description: 'Notifying client for milestone review...',
        txHash: tx.hash,
      });

      const receipt = await tx.wait();
      addToast({
        type: 'success',
        title: `Milestone #${index + 1} Submitted!`,
        description: '72-hour review window active.',
        txHash: receipt.hash,
      });

      await refreshAgreements();
    } catch (err: any) {
      console.error(err);
      addToast({
        type: 'error',
        title: 'Submit Milestone Failed',
        description: err?.reason || err?.message || 'Failed to submit milestone.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApproveMilestone = async (index: number) => {
    if (!contract || !signer) return;
    setIsSubmitting(true);
    try {
      const tx = await contract.approveMilestone(agreement.id, index);
      addToast({
        type: 'info',
        title: `Approving Milestone #${index + 1}...`,
        description: 'Releasing milestone funds immediately to freelancer...',
        txHash: tx.hash,
      });

      const receipt = await tx.wait();
      triggerConfetti();

      addToast({
        type: 'success',
        title: `Milestone #${index + 1} Funds Released!`,
        description: 'Smart contract payout sent to freelancer.',
        txHash: receipt.hash,
      });

      await refreshAgreements();
    } catch (err: any) {
      console.error(err);
      addToast({
        type: 'error',
        title: 'Approve Milestone Failed',
        description: err?.reason || err?.message || 'Failed to approve milestone.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClaimMilestone = async (index: number) => {
    if (!contract || !signer) return;
    setIsSubmitting(true);
    try {
      const tx = await contract.claimMilestone(agreement.id, index);
      addToast({
        type: 'info',
        title: `Claiming Milestone #${index + 1}...`,
        description: 'Executing automated release after review window...',
        txHash: tx.hash,
      });

      const receipt = await tx.wait();
      triggerConfetti();

      addToast({
        type: 'success',
        title: `Milestone #${index + 1} Claimed!`,
        description: 'Funds transferred to freelancer wallet.',
        txHash: receipt.hash,
      });

      await refreshAgreements();
    } catch (err: any) {
      console.error(err);
      addToast({
        type: 'error',
        title: 'Claim Milestone Failed',
        description: err?.reason || err?.message || 'Review window active or rejected.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content modal-xl" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <div className="modal-title-group">
              <span className="deal-type-badge-lg">
                {DEAL_TYPE_LABELS[agreement.dealType]}
              </span>
              <div>
                <h2 className="modal-title">
                  {agreement.title || `Agreement #${agreement.id}`}
                </h2>
                <p className="modal-subtitle">
                  Smart Contract ID #{agreement.id} | Locked Value: {agreement.formattedAmount} ETH
                </p>
              </div>
            </div>

            <button className="modal-close-btn" onClick={onClose}>
              <X size={20} />
            </button>
          </div>

          <div className="modal-body">
            {/* Status Timeline Bar */}
            <div className="status-timeline-card">
              <div className="timeline-header">
                <span className="timeline-title">Escrow Lifecycle State</span>
                <span
                  className="status-pill-lg"
                  style={{
                    backgroundColor: statusStyle.bg,
                    color: statusStyle.text,
                    borderColor: statusStyle.border,
                  }}
                >
                  {STATUS_LABELS[agreement.status]}
                </span>
              </div>

              <div className="timeline-steps">
                <div className={`step-node ${agreement.status >= Status.CREATED ? 'active' : ''}`}>
                  <div className="step-num">1</div>
                  <span className="step-name">Created</span>
                </div>
                <div className="step-connector"></div>

                <div className={`step-node ${agreement.status >= Status.ACTIVE ? 'active' : ''}`}>
                  <div className="step-num">2</div>
                  <span className="step-name">
                    {agreement.dealType === DealType.PURCHASE ? 'In Transit' : 'Active'}
                  </span>
                </div>
                <div className="step-connector"></div>

                <div className={`step-node ${agreement.status >= Status.DELIVERED || agreement.status >= Status.RETURNED ? 'active' : ''}`}>
                  <div className="step-num">3</div>
                  <span className="step-name">
                    {agreement.dealType === DealType.PURCHASE
                      ? 'Delivered'
                      : agreement.dealType === DealType.RENTAL
                      ? 'Returned'
                      : 'Submitted'}
                  </span>
                </div>
                <div className="step-connector"></div>

                <div className={`step-node ${agreement.status === Status.RELEASED ? 'completed' : agreement.status === Status.DISPUTED ? 'disputed' : ''}`}>
                  <div className="step-num">4</div>
                  <span className="step-name">
                    {agreement.status === Status.DISPUTED ? 'Disputed' : 'Released'}
                  </span>
                </div>
              </div>
            </div>

            {/* Parties Info Grid */}
            <div className="parties-info-row">
              <div className="info-card">
                <div className="info-card-header">
                  <User size={16} className="text-emerald" />
                  <span>Payer (Client / Buyer / Renter)</span>
                </div>
                <span className="info-card-value font-mono">{agreement.payer}</span>
                {isPayer && <span className="you-pill">You</span>}
              </div>

              <div className="info-card">
                <div className="info-card-header">
                  <User size={16} className="text-purple" />
                  <span>Payee (Freelancer / Seller / Owner)</span>
                </div>
                <span className="info-card-value font-mono">{agreement.payee}</span>
                {isPayee && <span className="you-pill">You</span>}
              </div>
            </div>

            {/* Deal Type Specific Section */}

            {/* 1. SAFERENT RENTAL SECTION */}
            {agreement.dealType === DealType.RENTAL && agreement.rentalDetails && (
              <div className="rental-management-box">
                <h3 className="section-title">SafeRent Condition & Deposit Verification</h3>
                <div className="rental-breakdown-grid">
                  <div className="breakdown-stat">
                    <span>Non-Refundable Fee:</span>
                    <strong>{agreement.rentalDetails.formattedFee} ETH</strong>
                  </div>
                  <div className="breakdown-stat">
                    <span>Security Deposit:</span>
                    <strong>{agreement.rentalDetails.formattedDeposit} ETH</strong>
                  </div>
                  <div className="breakdown-stat">
                    <span>Dispute Window:</span>
                    <strong>{formatTimeRemaining(agreement.deadline)}</strong>
                  </div>
                </div>

                {/* Photo Evidence Controls */}
                <div className="photos-action-grid">
                  {/* Pickup Photo Box */}
                  <div className="photo-upload-card">
                    <h4 className="card-subtitle">Pickup Condition Photo</h4>
                    {agreement.pickupImageUrl || pickupPreview ? (
                      <img
                        src={agreement.pickupImageUrl || pickupPreview}
                        alt="Pickup Condition"
                        className="photo-preview-large"
                      />
                    ) : (
                      <div className="upload-placeholder">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handlePhotoSelect(e, 'pickup')}
                          id="pickup-input-detail"
                          className="file-input-hidden"
                        />
                        <label htmlFor="pickup-input-detail" className="upload-btn-label">
                          <Upload size={18} /> Upload Pickup Photo
                        </label>
                      </div>
                    )}

                    {agreement.status === Status.CREATED && (
                      <button
                        className="btn-primary mt-3"
                        onClick={handleConfirmPickup}
                        disabled={isSubmitting}
                      >
                        <FileCheck size={16} /> Confirm Pickup & Start Rental
                      </button>
                    )}
                  </div>

                  {/* Return Photo Box */}
                  <div className="photo-upload-card">
                    <h4 className="card-subtitle">Return Condition Photo</h4>
                    {agreement.returnImageUrl || returnPreview ? (
                      <img
                        src={agreement.returnImageUrl || returnPreview}
                        alt="Return Condition"
                        className="photo-preview-large"
                      />
                    ) : (
                      <div className="upload-placeholder">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handlePhotoSelect(e, 'return')}
                          id="return-input-detail"
                          className="file-input-hidden"
                        />
                        <label htmlFor="return-input-detail" className="upload-btn-label">
                          <Upload size={18} /> Upload Return Photo
                        </label>
                      </div>
                    )}

                    {agreement.status === Status.ACTIVE && (
                      <button
                        className="btn-primary mt-3"
                        onClick={handleConfirmReturn}
                        disabled={isSubmitting}
                      >
                        <FileCheck size={16} /> Confirm Item Return
                      </button>
                    )}
                  </div>
                </div>

                {/* Deposit Claim & Dispute Buttons */}
                <div className="rental-actions-footer mt-4">
                  {agreement.status === Status.RETURNED && !agreement.disputed && (
                    <button
                      className="btn-emerald btn-lg"
                      onClick={handleClaimDeposit}
                      disabled={isSubmitting}
                    >
                      <DollarSign size={18} /> Claim Security Deposit ({agreement.rentalDetails.formattedDeposit} ETH)
                    </button>
                  )}

                  {agreement.status === Status.RETURNED && isPayee && !agreement.disputed && (
                    <button
                      className="btn-danger btn-lg"
                      onClick={handleRaiseDispute}
                      disabled={isSubmitting}
                    >
                      <AlertTriangle size={18} /> Raise Damage Dispute
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* 2. VERIFIED DELIVERY SECTION */}
            {agreement.dealType === DealType.PURCHASE && agreement.purchaseDetails && (
              <div className="delivery-management-box">
                <h3 className="section-title">Verified Delivery & Cryptographic QR Verification</h3>

                {/* QR Code Displays for Buyer & Seller */}
                <div className="qr-codes-grid">
                  {/* Sender QR (Pickup Secret) */}
                  <div className="qr-card">
                    <h4 className="qr-title">Sender (Pickup Agent) QR</h4>
                    <p className="qr-desc">Scanned by delivery agent at pickup</p>
                    {agreement.senderSecret ? (
                      <div className="qr-svg-box">
                        <QRCodeSVG value={agreement.senderSecret} size={150} />
                        <span className="qr-secret font-mono">{agreement.senderSecret}</span>
                      </div>
                    ) : (
                      <div className="qr-hash-only">
                        <QrCode size={40} className="text-amber" />
                        <span className="font-mono text-xs">
                          Hash: {agreement.purchaseDetails.senderQRHash.substring(0, 16)}...
                        </span>
                      </div>
                    )}
                    {!agreement.purchaseDetails.pickedUp && (
                      <button
                        className="btn-secondary btn-sm mt-3"
                        onClick={() => setActiveQRModal('sender')}
                      >
                        <QrCode size={14} /> Scan Pickup QR
                      </button>
                    )}
                  </div>

                  {/* Receiver QR (Drop-off Secret) */}
                  <div className="qr-card">
                    <h4 className="qr-title">Receiver (Buyer Drop-off) QR</h4>
                    <p className="qr-desc">Scanned by delivery agent at drop-off to release funds</p>
                    {agreement.receiverSecret ? (
                      <div className="qr-svg-box">
                        <QRCodeSVG value={agreement.receiverSecret} size={150} />
                        <span className="qr-secret font-mono">{agreement.receiverSecret}</span>
                      </div>
                    ) : (
                      <div className="qr-hash-only">
                        <QrCode size={40} className="text-purple" />
                        <span className="font-mono text-xs">
                          Hash: {agreement.purchaseDetails.receiverQRHash.substring(0, 16)}...
                        </span>
                      </div>
                    )}
                    {agreement.purchaseDetails.pickedUp && !agreement.purchaseDetails.delivered && (
                      <button
                        className="btn-primary btn-sm mt-3"
                        onClick={() => setActiveQRModal('receiver')}
                      >
                        <QrCode size={14} /> Scan Drop-off QR & Release Funds
                      </button>
                    )}
                  </div>
                </div>

                {/* Live Delivery GPS Tracker Component */}
                <div className="mt-4">
                  <LiveMapTracker
                    agreementId={agreement.id}
                    itemTitle={agreement.title}
                    isPickedUp={agreement.purchaseDetails.pickedUp}
                    isDelivered={agreement.purchaseDetails.delivered}
                  />
                </div>
              </div>
            )}

            {/* 3. FREELANCE ESCROW SECTION */}
            {agreement.dealType === DealType.FREELANCE && agreement.milestones && (
              <div className="freelance-management-box">
                <h3 className="section-title">Milestone Escrow Breakdown</h3>
                <div className="milestones-table-container">
                  <table className="milestones-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Milestone Description</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {agreement.milestones.map((m) => (
                        <tr key={m.index}>
                          <td className="font-mono">#{m.index + 1}</td>
                          <td>{m.description}</td>
                          <td className="font-semibold">{m.formattedAmount} ETH</td>
                          <td>
                            {m.released ? (
                              <span className="badge-released">Released</span>
                            ) : m.approved ? (
                              <span className="badge-approved">Approved</span>
                            ) : m.submitted ? (
                              <span className="badge-submitted">Submitted</span>
                            ) : (
                              <span className="badge-pending">In Progress</span>
                            )}
                          </td>
                          <td>
                            <div className="actions-cell">
                              {/* Freelancer submits */}
                              {isPayee && !m.submitted && !m.released && (
                                <button
                                  className="btn-secondary btn-xs"
                                  onClick={() => handleSubmitMilestone(m.index)}
                                  disabled={isSubmitting}
                                >
                                  <Send size={12} /> Submit
                                </button>
                              )}

                              {/* Client approves */}
                              {isPayer && m.submitted && !m.released && (
                                <button
                                  className="btn-emerald btn-xs"
                                  onClick={() => handleApproveMilestone(m.index)}
                                  disabled={isSubmitting}
                                >
                                  <CheckCircle2 size={12} /> Approve & Release
                                </button>
                              )}

                              {/* Freelancer claims after window */}
                              {isPayee && m.submitted && !m.released && (
                                <button
                                  className="btn-primary btn-xs"
                                  onClick={() => handleClaimMilestone(m.index)}
                                  disabled={isSubmitting}
                                >
                                  <DollarSign size={12} /> Claim Payout
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          <div className="modal-footer flex-between">
            <button className="btn-danger btn-sm" onClick={handleRaiseDispute} disabled={isSubmitting || agreement.disputed}>
              <AlertTriangle size={14} /> Raise Contract Dispute
            </button>

            <button className="btn-secondary" onClick={onClose}>
              Close Window
            </button>
          </div>
        </div>
      </div>

      {/* QR Scanner Modal overlay */}
      {activeQRModal && (
        <QRScannerModal
          isOpen={!!activeQRModal}
          onClose={() => setActiveQRModal(null)}
          agreementId={agreement.id}
          scanType={activeQRModal}
        />
      )}
    </>
  );
};
