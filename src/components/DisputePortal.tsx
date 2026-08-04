import React, { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { Agreement } from '../types/trustlock';
import { DealType, Status, DEAL_TYPE_LABELS } from '../config/contract';
import { formatEth, parseEth, shortenAddress } from '../utils/crypto';
import { AlertOctagon, Award, Scale, CheckCircle2, Shield, Eye, ArrowRight } from 'lucide-react';

export const DisputePortal: React.FC = () => {
  const { agreements, isArbiter, contract, signer, account, addToast, refreshAgreements } = useWeb3();

  const disputedAgreements = agreements.filter((a) => a.disputed || a.status === Status.DISPUTED);
  const [selectedDisputeId, setSelectedDisputeId] = useState<number | null>(
    disputedAgreements.length > 0 ? disputedAgreements[0].id : null
  );

  const selectedAgreement = agreements.find((a) => a.id === selectedDisputeId);

  // Split state (% to payer)
  const [payerSplitPercent, setPayerSplitPercent] = useState<number>(50);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  if (disputedAgreements.length === 0) {
    return (
      <div className="dispute-empty-box">
        <CheckCircle2 size={48} className="text-emerald opacity-60" />
        <h3>No Active Escrow Disputes</h3>
        <p>All smart contract agreements are running smoothly without raised disputes.</p>
      </div>
    );
  }

  const handleResolveDispute = async () => {
    if (!selectedAgreement || !contract || !signer || !account) {
      addToast({
        type: 'error',
        title: 'Arbiter Signature Required',
        description: 'You must be connected with the Arbiter wallet to resolve disputes.',
      });
      return;
    }

    if (!isArbiter) {
      addToast({
        type: 'warning',
        title: 'Unauthorized Action',
        description: 'Only the designated contract Arbiter wallet can trigger resolveDispute().',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const totalAmountWei = selectedAgreement.amount;
      const payerRefundWei = (totalAmountWei * BigInt(payerSplitPercent)) / 100n;
      const payeePayoutWei = totalAmountWei - payerRefundWei;

      const tx = await contract.resolveDispute(selectedAgreement.id, payerRefundWei, payeePayoutWei);

      addToast({
        type: 'info',
        title: 'Submitting Dispute Resolution...',
        description: `Splitting ${payerSplitPercent}% to Payer and ${100 - payerSplitPercent}% to Payee.`,
        txHash: tx.hash,
      });

      const receipt = await tx.wait();

      addToast({
        type: 'success',
        title: `Dispute #${selectedAgreement.id} Resolved!`,
        description: `Refunded ${formatEth(payerRefundWei)} ETH to Payer & ${formatEth(payeePayoutWei)} ETH to Payee.`,
        txHash: receipt.hash,
      });

      await refreshAgreements();
    } catch (err: any) {
      console.error('Resolve Dispute Error:', err);
      addToast({
        type: 'error',
        title: 'Dispute Resolution Failed',
        description: err?.reason || err?.message || 'Transaction rejected or caller not Arbiter.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="dispute-portal-container">
      <div className="dispute-portal-header">
        <div className="title-row">
          <Scale className="text-rose" size={24} />
          <div>
            <h2>Arbiter Dispute Resolution Center</h2>
            <p>Inspect proof evidence and trigger on-chain fund distribution</p>
          </div>
        </div>
        {isArbiter ? (
          <div className="arbiter-active-badge">
            <Award size={16} /> Connected as Arbiter
          </div>
        ) : (
          <div className="arbiter-read-only-badge">
            View-Only Mode (Only Arbiter can resolve)
          </div>
        )}
      </div>

      <div className="dispute-portal-layout">
        {/* Sidebar List */}
        <div className="dispute-list-sidebar">
          <span className="sidebar-title">Disputed Cases ({disputedAgreements.length})</span>
          {disputedAgreements.map((a) => (
            <button
              key={a.id}
              className={`dispute-sidebar-item ${a.id === selectedDisputeId ? 'selected' : ''}`}
              onClick={() => {
                setSelectedDisputeId(a.id);
                setPayerSplitPercent(50);
              }}
            >
              <div className="item-top">
                <span className="dispute-id font-mono">#{a.id}</span>
                <span className="dispute-type">{DEAL_TYPE_LABELS[a.dealType]}</span>
              </div>
              <span className="dispute-title">{a.title || `Agreement #${a.id}`}</span>
              <span className="dispute-amount">{a.formattedAmount} ETH</span>
            </button>
          ))}
        </div>

        {/* Selected Dispute Detail */}
        {selectedAgreement && (
          <div className="dispute-detail-panel">
            <div className="detail-panel-header">
              <div>
                <h3>{selectedAgreement.title || `Dispute Agreement #${selectedAgreement.id}`}</h3>
                <span className="detail-meta">
                  Type: {DEAL_TYPE_LABELS[selectedAgreement.dealType]} | Locked: {selectedAgreement.formattedAmount} ETH
                </span>
              </div>
            </div>

            {/* Evidence Comparison Box */}
            {selectedAgreement.dealType === DealType.RENTAL && (
              <div className="evidence-comparison-box">
                <h4 className="evidence-title">SafeRent Condition Verification Photos</h4>
                <div className="photo-comparison-grid">
                  <div className="photo-box">
                    <span className="photo-label">Pickup Condition (Before)</span>
                    {selectedAgreement.pickupImageUrl ? (
                      <img src={selectedAgreement.pickupImageUrl} alt="Pickup Photo" className="evidence-img" />
                    ) : (
                      <div className="no-img-box">No pickup image uploaded</div>
                    )}
                    <span className="photo-hash font-mono">
                      Hash: {selectedAgreement.rentalDetails?.pickupImageHash || '0x00...'}
                    </span>
                  </div>

                  <div className="photo-box">
                    <span className="photo-label text-rose">Return Condition (Damaged Claim)</span>
                    {selectedAgreement.returnImageUrl ? (
                      <img src={selectedAgreement.returnImageUrl} alt="Return Photo" className="evidence-img" />
                    ) : (
                      <div className="no-img-box">No return image uploaded</div>
                    )}
                    <span className="photo-hash font-mono">
                      Hash: {selectedAgreement.rentalDetails?.returnImageHash || '0x00...'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* General Dispute Details */}
            <div className="dispute-parties-grid">
              <div className="party-box">
                <span className="party-role">Payer (Client / Renter / Buyer)</span>
                <span className="party-addr font-mono">{selectedAgreement.payer}</span>
              </div>
              <div className="party-box">
                <span className="party-role">Payee (Freelancer / Owner / Seller)</span>
                <span className="party-addr font-mono">{selectedAgreement.payee}</span>
              </div>
            </div>

            {/* Split Percentage Slider */}
            <div className="resolution-slider-card">
              <h4 className="slider-card-title">Arbiter Fund Distribution Decision</h4>
              <p className="slider-card-desc">Slide to set refund & payout split percentage:</p>

              <div className="slider-display-row">
                <div className="split-stat payer-split">
                  <span className="stat-label">Payer Refund</span>
                  <span className="stat-pct">{payerSplitPercent}%</span>
                  <span className="stat-eth">
                    {formatEth((selectedAgreement.amount * BigInt(payerSplitPercent)) / 100n)} ETH
                  </span>
                </div>

                <div className="split-stat payee-split">
                  <span className="stat-label">Payee Payout</span>
                  <span className="stat-pct">{100 - payerSplitPercent}%</span>
                  <span className="stat-eth">
                    {formatEth(selectedAgreement.amount - (selectedAgreement.amount * BigInt(payerSplitPercent)) / 100n)} ETH
                  </span>
                </div>
              </div>

              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={payerSplitPercent}
                onChange={(e) => setPayerSplitPercent(parseInt(e.target.value))}
                className="split-range-slider"
              />

              <div className="preset-btns-row">
                <button className="preset-btn" onClick={() => setPayerSplitPercent(100)}>100% Payer Refund</button>
                <button className="preset-btn" onClick={() => setPayerSplitPercent(50)}>50 / 50 Split</button>
                <button className="preset-btn" onClick={() => setPayerSplitPercent(0)}>100% Payee Payout</button>
              </div>

              <button
                className="btn-primary btn-resolve-lg mt-4"
                onClick={handleResolveDispute}
                disabled={isSubmitting || !isArbiter}
              >
                {isSubmitting ? (
                  <>
                    <span className="spinner-sm"></span> Executing Resolution...
                  </>
                ) : (
                  `Execute On-Chain Dispute Resolution`
                )}
              </button>

              {!isArbiter && (
                <p className="arbiter-warning-note">
                  <AlertOctagon size={14} /> You must be signed in with the Arbiter wallet address to execute this resolution.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
