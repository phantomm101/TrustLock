import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useContract } from '../hooks/useContract';
import { StatusTimeline } from '../components/agreements/StatusTimeline';
import { Button } from '../components/shared/Button';
import { shortenAddress } from '../lib/ethers';
import {
  Truck, ArrowLeft, ExternalLink, Lock, QrCode, AlertTriangle,
  CheckCircle2, Upload, User, Play, ShieldCheck, Code2,
  Zap, X
} from 'lucide-react';

export const AgreementDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const {
    getAgreementById, lockFunds, confirmPickup, confirmReturn,
    confirmDeliveryQR, submitMilestone, approveMilestone, txState
  } = useContract();

  const agreement = getAgreementById(id || '');
  const [showQrModal, setShowQrModal] = useState(false);
  const [showMilestoneModal, setShowMilestoneModal] = useState<string | null>(null);
  const [milestoneProofUrl, setMilestoneProofUrl] = useState('https://github.com/trustlock/deliverable-v1');

  if (!agreement) {
    return (
      <div className="min-h-screen flex items-center justify-center px-5" style={{ background: '#060810' }}>
        <div className="text-center space-y-4 max-w-sm">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto" style={{
            background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.2)'
          }}>
            <AlertTriangle className="w-8 h-8" style={{ color: '#f43f5e' }} />
          </div>
          <h2 className="text-xl font-bold text-white">Agreement Not Found</h2>
          <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>
            No escrow agreement with ID "{id}" exists.
          </p>
          <Link to="/dashboard">
            <Button variant="primary">Return to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  const deliveryDetails = agreement.deliveryDetails;

  const isRental   = agreement.type === 'saferent';
  const isDelivery = agreement.type === 'delivery';
  const isFreelance = agreement.type === 'freelance';

  const typeColor = isRental ? '#10b981' : isDelivery ? '#06b6d4' : '#8b5cf6';
  const typeLabel = isRental ? 'SafeRent' : isDelivery ? 'Verified Delivery' : 'Freelance Escrow';
  const TypeIcon  = isRental ? ShieldCheck : isDelivery ? Truck : Code2;

  const infoCard = (label: string, value: React.ReactNode) => (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.3)' }}>{label}</span>
      <span className="text-xs font-semibold text-white">{value}</span>
    </div>
  );

  return (
    <div className="min-h-screen px-5 sm:px-8 py-10 max-w-6xl mx-auto space-y-6" style={{ background: '#060810' }}>

      {/* ─── Header ─────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link to="/dashboard">
            <button className="p-2 rounded-xl transition-all" style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.07)',
              color: 'rgba(255,255,255,0.5)',
            }}>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </Link>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded-full" style={{
                background: `rgba(${isRental ? '16,185,129' : isDelivery ? '6,182,212' : '139,92,246'},0.1)`,
                border: `1px solid rgba(${isRental ? '16,185,129' : isDelivery ? '6,182,212' : '139,92,246'},0.25)`,
                color: typeColor,
              }}>
                <TypeIcon className="w-3 h-3" />
                {typeLabel}
              </div>
              <span className="font-mono text-[11px]" style={{ color: 'rgba(255,255,255,0.2)' }}>
                {agreement.id}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">{agreement.title}</h1>
          </div>
        </div>

        <a
          href={`https://sepolia.etherscan.io/address/${agreement.contractAddress}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono transition-all self-start"
          style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.07)',
            color: 'rgba(255,255,255,0.45)',
          }}
        >
          {shortenAddress(agreement.contractAddress)}
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* ─── Status Timeline ─────────────────────────────────────────────── */}
      <StatusTimeline status={agreement.status} />

      {/* ─── TX Pending Banner ───────────────────────────────────────────── */}
      {txState.isPending && (
        <div className="flex items-center gap-4 p-4 rounded-2xl" style={{
          background: 'rgba(16,185,129,0.08)',
          border: '1px solid rgba(16,185,129,0.25)',
        }}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(16,185,129,0.15)' }}>
            <Zap className="w-5 h-5 animate-pulse" style={{ color: '#10b981' }} />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-widest" style={{ color: '#10b981' }}>
              Blockchain Execution
            </div>
            <div className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.6)' }}>{txState.stepMessage}</div>
          </div>
        </div>
      )}

      {/* ─── Main Grid ───────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left column */}
        <div className="lg:col-span-2 space-y-5">

          {/* Agreement Details */}
          <div className="rounded-2xl p-5" style={{
            background: 'linear-gradient(145deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)',
            border: '1px solid rgba(255,255,255,0.07)',
          }}>
            <h3 className="text-sm font-bold text-white mb-3">Agreement Details</h3>
            <p className="text-sm leading-relaxed mb-5" style={{ color: 'rgba(255,255,255,0.45)' }}>
              {agreement.description}
            </p>

            {/* Rental specifics */}
            {isRental && agreement.rentalDetails && (
              <div className="p-4 rounded-xl mb-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(16,185,129,0.12)' }}>
                <div className="text-[11px] font-bold uppercase tracking-widest mb-4" style={{ color: '#10b981' }}>
                  SafeRent Breakdown
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {infoCard('Item', agreement.rentalDetails.itemName)}
                  {infoCard('Rental Fee', <span className="font-mono" style={{ color: '#10b981' }}>${agreement.rentalDetails.rentalFee} USDT</span>)}
                  {infoCard('Security Deposit', <span className="font-mono text-white">${agreement.rentalDetails.securityDeposit} USDT</span>)}
                </div>
                {agreement.rentalDetails.pickupImageUrl && (
                  <div className="mt-4">
                    <div className="text-xs mb-2" style={{ color: 'rgba(255,255,255,0.35)' }}>Pre-Rental Condition</div>
                    <img src={agreement.rentalDetails.pickupImageUrl} alt="Condition" className="w-full h-44 object-cover rounded-xl" style={{ border: '1px solid rgba(255,255,255,0.06)' }} />
                  </div>
                )}
              </div>
            )}

            {/* Delivery specifics */}
            {isDelivery && agreement.deliveryDetails && (
              <div className="p-4 rounded-xl mb-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(6,182,212,0.12)' }}>
                <div className="text-[11px] font-bold uppercase tracking-widest mb-4" style={{ color: '#06b6d4' }}>
                  Delivery Details
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {infoCard('Product', agreement.deliveryDetails.productName)}
                  {infoCard('Tracking Code', <span className="font-mono" style={{ color: '#06b6d4' }}>{agreement.deliveryDetails.trackingCode}</span>)}
                </div>
                <div className="mt-3">
                  {infoCard('Delivery Address', agreement.deliveryDetails.deliveryAddress)}
                </div>
              </div>
            )}

            {/* Freelance milestones */}
            {isFreelance && agreement.freelanceDetails && (
              <div className="p-4 rounded-xl mb-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(139,92,246,0.12)' }}>
                <div className="text-[11px] font-bold uppercase tracking-widest mb-4" style={{ color: '#8b5cf6' }}>
                  Milestone Payout Schedule
                </div>
                <div className="space-y-2">
                  {agreement.freelanceDetails.milestones.map((ms, idx) => (
                    <div key={ms.id} className="flex items-center justify-between p-3 rounded-xl" style={{
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.05)',
                    }}>
                      <div>
                        <span className="font-mono text-xs font-bold" style={{ color: '#8b5cf6' }}>M{idx + 1} · </span>
                        <span className="text-xs font-semibold text-white">{ms.title}</span>
                        {ms.deliverableUrl && (
                          <a href={ms.deliverableUrl} target="_blank" rel="noreferrer" className="text-[10px] font-mono block mt-0.5 underline" style={{ color: 'rgba(139,92,246,0.7)' }}>
                            View submission proof
                          </a>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-sm" style={{ color: '#10b981' }}>${ms.amount}</span>
                        {ms.status === 'RELEASED' ? (
                          <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold" style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', color: '#10b981' }}>
                            Paid
                          </span>
                        ) : ms.status === 'SUBMITTED' ? (
                          <Button size="sm" variant="primary" isLoading={txState.isPending} onClick={() => approveMilestone(agreement.id, ms.id)}>
                            Approve
                          </Button>
                        ) : (
                          <Button size="sm" variant="outline" onClick={() => setShowMilestoneModal(ms.id)}>
                            Submit
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tx hash */}
            <div className="flex items-center justify-between p-3 rounded-xl" style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid rgba(255,255,255,0.05)',
            }}>
              <span className="text-[11px]" style={{ color: 'rgba(255,255,255,0.3)' }}>Transaction Hash</span>
              <a href={`https://sepolia.etherscan.io/tx/${agreement.txHash}`} target="_blank" rel="noreferrer"
                className="flex items-center gap-1.5 font-mono text-[11px] transition-colors hover:opacity-80"
                style={{ color: typeColor }}
              >
                {shortenAddress(agreement.txHash, 6)}
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Contract Actions */}
          <div className="rounded-2xl p-5" style={{
            background: 'linear-gradient(145deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)',
            border: `1px solid rgba(${isRental ? '16,185,129' : isDelivery ? '6,182,212' : '139,92,246'},0.15)`,
          }}>
            <h3 className="text-sm font-bold text-white mb-1">Smart Contract Operations</h3>
            <p className="text-xs mb-5" style={{ color: 'rgba(255,255,255,0.35)' }}>
              Actions trigger state transitions on-chain via Ethereum.
            </p>

            <div className="flex flex-wrap gap-3">
              {agreement.status === 'CREATED' && (
                <Button variant="primary" isLoading={txState.isPending} onClick={() => lockFunds(agreement.id)}
                  leftIcon={<Lock className="w-4 h-4" />}>
                  Deposit & Lock ${agreement.totalAmount} USDT
                </Button>
              )}

              {isRental && agreement.status === 'FUNDS_LOCKED' && (
                <Button variant="primary" isLoading={txState.isPending} onClick={() => confirmPickup(agreement.id)}
                  leftIcon={<Play className="w-4 h-4" />}>
                  Confirm Item Pickup
                </Button>
              )}

              {isRental && agreement.status === 'WORK_STARTED' && (
                <Button variant="primary" isLoading={txState.isPending} onClick={() => confirmReturn(agreement.id)}
                  leftIcon={<CheckCircle2 className="w-4 h-4" />}>
                  Confirm Return & Unlock Deposit
                </Button>
              )}

              {isDelivery && (
                <>
                  <Button variant="secondary" onClick={() => setShowQrModal(true)} leftIcon={<QrCode className="w-4 h-4" />}>
                    View QR Codes
                  </Button>
                  <Link to={`/scan/${agreement.id}`}>
                    <Button variant="outline" leftIcon={<Truck className="w-4 h-4" />}>
                      Open Scanner
                    </Button>
                  </Link>
                  {agreement.status !== 'COMPLETED' && (
                    <Button variant="primary" isLoading={txState.isPending} onClick={() => confirmDeliveryQR(agreement.id)}
                      leftIcon={<Truck className="w-4 h-4" />}>
                      Scan QR & Release Payout
                    </Button>
                  )}
                </>
              )}

              {agreement.status !== 'COMPLETED' && agreement.status !== 'DISPUTED' && (
                <Link to={`/dispute/${agreement.id}`}>
                  <Button variant="danger" leftIcon={<AlertTriangle className="w-4 h-4" />}>
                    Raise Dispute
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Right sidebar */}
        <div className="space-y-5">
          {/* Escrow vault */}
          <div className="rounded-2xl p-5" style={{
            background: 'linear-gradient(145deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)',
            border: '1px solid rgba(255,255,255,0.07)',
          }}>
            <div className="text-[10px] uppercase tracking-widest mb-4" style={{ color: 'rgba(255,255,255,0.3)' }}>
              Escrow Vault
            </div>

            <div className="text-center py-4 mb-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="font-mono text-3xl font-black mb-1" style={{ color: typeColor }}>
                ${agreement.totalAmount.toLocaleString()}
              </div>
              <div className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>{agreement.currency} locked</div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span style={{ color: 'rgba(255,255,255,0.35)' }}>Status</span>
                <span className="font-mono font-semibold" style={{ color: typeColor }}>{agreement.status.replace('_', ' ')}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'rgba(255,255,255,0.35)' }}>Your Role</span>
                <span className="font-semibold capitalize text-white">{agreement.userRole}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'rgba(255,255,255,0.35)' }}>Contract</span>
                <a href={`https://sepolia.etherscan.io/address/${agreement.contractAddress}`} target="_blank" rel="noreferrer"
                  className="font-mono flex items-center gap-1 hover:opacity-70" style={{ color: typeColor }}>
                  {shortenAddress(agreement.contractAddress, 4)}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            <p className="text-[10px] leading-relaxed mt-4 pt-4" style={{
              color: 'rgba(255,255,255,0.25)',
              borderTop: '1px solid rgba(255,255,255,0.05)',
            }}>
              Funds in <code style={{ color: typeColor }}>{shortenAddress(agreement.contractAddress)}</code> can only be released when both parties verify conditions.
            </p>
          </div>

          {/* Counterparty */}
          <div className="rounded-2xl p-5" style={{
            background: 'linear-gradient(145deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)',
            border: '1px solid rgba(255,255,255,0.07)',
          }}>
            <div className="text-[10px] uppercase tracking-widest mb-4" style={{ color: 'rgba(255,255,255,0.3)' }}>
              Counterparty
            </div>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{
                background: 'rgba(6,182,212,0.1)',
                border: '1px solid rgba(6,182,212,0.2)',
              }}>
                <User className="w-5 h-5" style={{ color: '#06b6d4' }} />
              </div>
              <div>
                <div className="font-mono text-xs font-bold text-white">{shortenAddress(agreement.counterpartyAddress)}</div>
                <div className="text-[10px] mt-0.5" style={{ color: '#10b981' }}>Reputation: 94/100</div>
              </div>
            </div>

            <div className="space-y-2 text-xs pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="flex justify-between">
                <span style={{ color: 'rgba(255,255,255,0.35)' }}>Completed Deals</span>
                <span className="font-mono text-white">14</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'rgba(255,255,255,0.35)' }}>Dispute Rate</span>
                <span className="font-mono" style={{ color: '#10b981' }}>0.0%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── QR Modal ────────────────────────────────────────────────────── */}
      {showQrModal && deliveryDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(6,8,16,0.85)', backdropFilter: 'blur(12px)' }}>
          <div className="rounded-3xl max-w-sm w-full p-6 shadow-2xl" style={{
            background: '#0d1117',
            border: '1px solid rgba(255,255,255,0.08)',
          }}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <QrCode className="w-5 h-5" style={{ color: '#06b6d4' }} />
                Delivery QR Codes
              </h3>
              <button onClick={() => setShowQrModal(false)} className="p-1.5 rounded-lg hover:bg-white/5 transition-colors">
                <X className="w-4 h-4" style={{ color: 'rgba(255,255,255,0.4)' }} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-5">
              {['Sender QR', 'Receiver QR'].map((label, i) => (
                <div key={label} className="p-3 rounded-2xl text-center" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div className="w-24 h-24 bg-white p-2 rounded-xl mx-auto mb-2">
                        {i === 0 ? (
                          <img src={deliveryDetails.senderQrDataUrl || ''} alt={label} className="w-full h-full object-contain rounded-lg" />
                        ) : (
                          <img src={deliveryDetails.receiverQrDataUrl || ''} alt={label} className="w-full h-full object-contain rounded-lg" />
                        )}
                  </div>
                  <span className="text-xs font-mono font-bold" style={{ color: i === 0 ? 'rgba(255,255,255,0.6)' : '#06b6d4' }}>
                    {label}
                  </span>
                </div>
              ))}
            </div>

            <Button variant="primary" className="w-full" onClick={() => setShowQrModal(false)}>Done</Button>
          </div>
        </div>
      )}

      {/* ─── Milestone Submission Modal ───────────────────────────────────── */}
      {showMilestoneModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(6,8,16,0.85)', backdropFilter: 'blur(12px)' }}>
          <div className="rounded-3xl max-w-sm w-full p-6 shadow-2xl" style={{
            background: '#0d1117',
            border: '1px solid rgba(139,92,246,0.2)',
          }}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Upload className="w-5 h-5" style={{ color: '#8b5cf6' }} />
                Submit Deliverable
              </h3>
              <button onClick={() => setShowMilestoneModal(null)} className="p-1.5 rounded-lg hover:bg-white/5 transition-colors">
                <X className="w-4 h-4" style={{ color: 'rgba(255,255,255,0.4)' }} />
              </button>
            </div>

            <div className="mb-4">
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'rgba(255,255,255,0.4)' }}>
                Deliverable URL
              </label>
              <input
                type="text"
                value={milestoneProofUrl}
                onChange={e => setMilestoneProofUrl(e.target.value)}
                className="input-field font-mono text-xs"
                placeholder="https://github.com/..."
                style={{ color: '#8b5cf6' }}
              />
              <p className="text-[10px] mt-1.5" style={{ color: 'rgba(255,255,255,0.25)' }}>
                GitHub, IPFS, Figma, or any verifiable link
              </p>
            </div>

            <button
              onClick={async () => {
                await submitMilestone(agreement.id, showMilestoneModal, milestoneProofUrl);
                setShowMilestoneModal(null);
              }}
              disabled={txState.isPending}
              className="w-full py-3 rounded-xl text-sm font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              style={{
                background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)',
                color: '#fff',
                boxShadow: '0 0 20px rgba(139,92,246,0.2)',
              }}
            >
              {txState.isPending ? 'Submitting...' : 'Submit Deliverable'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
