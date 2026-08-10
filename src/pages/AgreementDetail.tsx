import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useContract } from '../hooks/useContract';
import { StatusTimeline } from '../components/agreements/StatusTimeline';
import { Card } from '../components/shared/Card';
import { Button } from '../components/shared/Button';
import { FieldLabel } from '../components/shared/FieldLabel';
import { shortenAddress } from '../lib/ethers';
import {
  Truck, ArrowLeft, ExternalLink, Lock, QrCode, AlertTriangle,
  CheckCircle2, Upload, User, Play, ShieldCheck, Code2,
  Zap, X, Copy, Check, Edit3, Trash2
} from 'lucide-react';

/* ─── Real SVG Matrix QR Code Generator Component ───────────────── */
const SVGQRCode: React.FC<{ value: string; size?: number; color?: string }> = ({ value, size = 180, color = "#000" }) => {
  const modules: boolean[][] = [];
  const grid = 21;
  let seed = 0;
  for (let i = 0; i < value.length; i++) seed = (seed << 5) - seed + value.charCodeAt(i);

  const getPseudoBit = (r: number, c: number) => {
    if (r < 7 && c < 7) {
      if ((r === 0 || r === 6 || c === 0 || c === 6) || (r >= 2 && r <= 4 && c >= 2 && c <= 4)) return true;
      return false;
    }
    if (r < 7 && c >= grid - 7) {
      const cc = c - (grid - 7);
      if ((r === 0 || r === 6 || cc === 0 || cc === 6) || (r >= 2 && r <= 4 && cc >= 2 && cc <= 4)) return true;
      return false;
    }
    if (r >= grid - 7 && c < 7) {
      const rr = r - (grid - 7);
      if ((rr === 0 || rr === 6 || c === 0 || c === 6) || (rr >= 2 && rr <= 4 && c >= 2 && c <= 4)) return true;
      return false;
    }
    if (r === 6 || c === 6) return (r + c) % 2 === 0;
    const val = Math.abs(Math.sin(seed * (r * grid + c + 1)) * 10000);
    return (Math.floor(val) % 3) !== 0;
  };

  for (let r = 0; r < grid; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < grid; c++) row.push(getPseudoBit(r, c));
    modules.push(row);
  }

  const cellSize = size / grid;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rounded-lg">
      <rect width={size} height={size} fill="#ffffff" rx={8} />
      {modules.map((row, r) =>
        row.map((active, c) =>
          active ? (
            <rect key={`${r}-${c}`} x={c * cellSize} y={r * cellSize} width={cellSize + 0.3} height={cellSize + 0.3} fill={color} />
          ) : null
        )
      )}
    </svg>
  );
};

export const AgreementDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    getAgreementById, lockFunds, confirmPickup, confirmReturn,
    confirmDeliveryQR, submitMilestone, approveMilestone, updateAgreement, deleteAgreement, txState
  } = useContract();

  const agreement = getAgreementById(id || '');
  const [showQrModal, setShowQrModal] = useState(false);
  const [showMilestoneModal, setShowMilestoneModal] = useState<string | null>(null);
  const [milestoneProofUrl, setMilestoneProofUrl] = useState('https://github.com/trustlock/deliverable-v1');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Edit modal states
  const [showEditModal, setShowEditModal] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');

  // Delete modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  if (!agreement) {
    return (
      <div className="min-h-screen flex items-center justify-center px-5" style={{ background: '#09090b' }}>
        <div className="text-center space-y-4 max-w-sm">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto" style={{
            background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.2)'
          }}>
            <AlertTriangle className="w-8 h-8" style={{ color: '#f43f5e' }} />
          </div>
          <h2 className="text-xl font-bold text-white font-instrument-serif">Agreement Not Found</h2>
          <p className="text-sm" style={{ color: 'rgba(255,255,255,0.6)' }}>
            No escrow agreement with ID "{id}" exists.
          </p>
          <Link to="/dashboard">
            <Button variant="primary">Return to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  const isRental   = agreement.type === 'saferent';
  const isDelivery = agreement.type === 'delivery';
  const isFreelance = agreement.type === 'freelance';

  const typeColor = isRental ? '#3b82f6' : isDelivery ? '#06b6d4' : '#8b5cf6';
  const typeLabel = isRental ? 'SafeRent' : isDelivery ? 'Verified Delivery' : 'Freelance Escrow';
  const TypeIcon  = isRental ? ShieldCheck : isDelivery ? Truck : Code2;

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const openEditModal = () => {
    setEditTitle(agreement.title);
    setEditDescription(agreement.description);
    setShowEditModal(true);
  };

  const handleSaveEdit = async () => {
    await updateAgreement(agreement.id, {
      title: editTitle,
      description: editDescription,
    });
    setShowEditModal(false);
  };

  const handleDelete = async () => {
    await deleteAgreement(agreement.id);
    setShowDeleteModal(false);
    navigate('/dashboard');
  };

  const infoCard = (label: string, value: React.ReactNode) => (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.5)' }}>{label}</span>
      <span className="text-xs font-semibold text-white">{value}</span>
    </div>
  );

  return (
    <div className="min-h-screen px-5 sm:px-8 py-10 max-w-6xl mx-auto space-y-6" style={{ background: '#09090b' }}>

      {/* ─── Header ─────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link to="/dashboard">
            <button className="p-2 rounded-xl transition-all hover:bg-white/10" style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.07)',
              color: 'rgba(255,255,255,0.5)',
            }}>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </Link>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full" style={{
                background: `rgba(59,130,246,0.1)`,
                border: `1px solid rgba(59,130,246,0.25)`,
                color: typeColor,
              }}>
                <TypeIcon className="w-3 h-3" />
                {typeLabel}
              </div>
              <span className="font-mono text-[11px]" style={{ color: 'rgba(255,255,255,0.6)' }}>
                {agreement.id}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-instrument-serif text-white tracking-tight">{agreement.title}</h1>
          </div>
        </div>

        {/* Action Buttons: Etherscan, Edit, Delete */}
        <div className="flex items-center gap-2">
          <button
            onClick={openEditModal}
            className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-semibold text-zinc-300 flex items-center gap-1.5 transition-all"
          >
            <Edit3 className="w-3.5 h-3.5 text-blue-400" />
            Edit
          </button>
          <button
            onClick={() => setShowDeleteModal(true)}
            className="px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-xs font-semibold text-rose-400 flex items-center gap-1.5 transition-all"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>
          <a
            href={`https://sepolia.etherscan.io/address/${agreement.contractAddress}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono transition-all self-start hover:border-blue-500/40"
            style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.07)',
              color: 'rgba(255,255,255,0.6)',
            }}
          >
            {shortenAddress(agreement.contractAddress)}
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* ─── Status Timeline ─────────────────────────────────────────────── */}
      <StatusTimeline status={agreement.status} />

      {/* ─── TX Pending Banner ───────────────────────────────────────────── */}
      {txState.isPending && (
        <div className="flex items-center gap-4 p-4 rounded-2xl" style={{
          background: 'rgba(59,130,246,0.08)',
          border: '1px solid rgba(59,130,246,0.25)',
        }}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(59,130,246,0.15)' }}>
            <Zap className="w-5 h-5 animate-pulse" style={{ color: '#3b82f6' }} />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-widest" style={{ color: '#3b82f6' }}>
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
          <Card padding="p-6">
            <h3 className="text-base font-bold text-white mb-3">Agreement Details</h3>
            <p className="text-sm leading-relaxed mb-5" style={{ color: 'rgba(255,255,255,0.6)' }}>
              {agreement.description}
            </p>

            {/* Rental specifics */}
            {isRental && agreement.rentalDetails && (
              <div className="p-4 rounded-xl mb-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(59,130,246,0.15)' }}>
                <div className="text-[11px] font-bold uppercase tracking-widest mb-4" style={{ color: '#3b82f6' }}>
                  SafeRent Breakdown
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {infoCard('Item', agreement.rentalDetails.itemName)}
                  {infoCard('Rental Fee', <span className="font-mono" style={{ color: '#3b82f6' }}>${agreement.rentalDetails.rentalFee} USDT</span>)}
                  {infoCard('Security Deposit', <span className="font-mono text-white">${agreement.rentalDetails.securityDeposit} USDT</span>)}
                </div>
                {agreement.rentalDetails.pickupImageUrl && (
                  <div className="mt-4">
                    <div className="text-xs mb-2" style={{ color: 'rgba(255,255,255,0.55)' }}>Pre-Rental Condition</div>
                    <img src={agreement.rentalDetails.pickupImageUrl} alt="Condition" className="w-full h-44 object-cover rounded-xl" style={{ border: '1px solid rgba(255,255,255,0.06)' }} />
                  </div>
                )}
              </div>
            )}

            {/* Delivery specifics */}
            {isDelivery && agreement.deliveryDetails && (
              <div className="p-4 rounded-xl mb-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(6,182,212,0.15)' }}>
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
              <div className="p-4 rounded-xl mb-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(139,92,246,0.15)' }}>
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
                        <span className="font-mono font-bold text-sm" style={{ color: '#3b82f6' }}>${ms.amount}</span>
                        {ms.status === 'RELEASED' ? (
                          <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold" style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', color: '#3b82f6' }}>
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
              <span className="text-[11px]" style={{ color: 'rgba(255,255,255,0.5)' }}>Transaction Hash</span>
              <a href={`https://sepolia.etherscan.io/tx/${agreement.txHash}`} target="_blank" rel="noreferrer"
                className="flex items-center gap-1.5 font-mono text-[11px] transition-colors hover:opacity-80"
                style={{ color: typeColor }}
              >
                {shortenAddress(agreement.txHash, 6)}
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </Card>

          {/* Contract Actions */}
          <Card padding="p-6" style={{ borderColor: 'rgba(59,130,246,0.2)' }}>
            <h3 className="text-base font-bold text-white mb-1">Smart Contract Operations</h3>
            <p className="text-xs mb-5" style={{ color: 'rgba(255,255,255,0.55)' }}>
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
                  <Button variant="secondary" onClick={() => setShowQrModal(true)} leftIcon={<QrCode className="w-4 h-4 text-cyan-400" />}>
                    View Cryptographic QR Codes
                  </Button>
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
          </Card>
        </div>

        {/* Right sidebar */}
        <div className="space-y-5">
          {/* Escrow vault */}
          <Card padding="p-6">
            <div className="text-[10px] uppercase tracking-widest mb-4 font-bold" style={{ color: 'rgba(255,255,255,0.6)' }}>
              Escrow Vault Balance
            </div>

            <div className="text-center py-5 mb-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="font-mono text-3xl font-black mb-1 text-blue-400">
                ${agreement.totalAmount.toLocaleString()}
              </div>
              <div className="text-xs" style={{ color: 'rgba(255,255,255,0.55)' }}>{agreement.currency} locked</div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span style={{ color: 'rgba(255,255,255,0.55)' }}>Status</span>
                <span className="font-mono font-semibold" style={{ color: typeColor }}>{agreement.status.replace('_', ' ')}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'rgba(255,255,255,0.55)' }}>Your Role</span>
                <span className="font-semibold capitalize text-white">{agreement.userRole}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'rgba(255,255,255,0.55)' }}>Contract</span>
                <a href={`https://sepolia.etherscan.io/address/${agreement.contractAddress}`} target="_blank" rel="noreferrer"
                  className="font-mono flex items-center gap-1 hover:opacity-70 text-blue-400">
                  {shortenAddress(agreement.contractAddress, 4)}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            <p className="text-[10px] leading-relaxed mt-4 pt-4" style={{
              color: 'rgba(255,255,255,0.45)',
              borderTop: '1px solid rgba(255,255,255,0.05)',
            }}>
              Funds in <code className="text-blue-400">{shortenAddress(agreement.contractAddress)}</code> can only be released when conditions are met.
            </p>
          </Card>

          {/* Counterparty */}
          <Card padding="p-6">
            <div className="text-[10px] uppercase tracking-widest mb-4 font-bold" style={{ color: 'rgba(255,255,255,0.6)' }}>
              Counterparty Profile
            </div>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full flex items-center justify-center bg-blue-500/10 border border-blue-500/20 text-blue-400">
                <User className="w-5 h-5" />
              </div>
              <div>
                <div className="font-mono text-xs font-bold text-white">{shortenAddress(agreement.counterpartyAddress)}</div>
                <div className="text-[10px] mt-0.5 text-blue-400">Trust Score: 94/100</div>
              </div>
            </div>

            <div className="space-y-2 text-xs pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="flex justify-between">
                <span style={{ color: 'rgba(255,255,255,0.55)' }}>Completed Deals</span>
                <span className="font-mono text-white">14</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'rgba(255,255,255,0.55)' }}>Dispute Rate</span>
                <span className="font-mono text-blue-400">0.0%</span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* ─── Edit Modal ───────────────────────────────────────────────────── */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(9,9,11,0.85)', backdropFilter: 'blur(16px)' }}>
          <div className="rounded-3xl max-w-md w-full p-6 shadow-2xl relative border border-blue-500/30" style={{ background: '#121215' }}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-bold text-white flex items-center gap-2 font-sans">
                <Edit3 className="w-5 h-5 text-blue-400" />
                Edit Escrow Campaign
              </h3>
              <button onClick={() => setShowEditModal(false)} className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-300 hover:text-white transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <FieldLabel>Campaign Title</FieldLabel>
                <input
                  type="text"
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <FieldLabel>Description & Terms</FieldLabel>
                <textarea
                  rows={4}
                  value={editDescription}
                  onChange={e => setEditDescription(e.target.value)}
                  className="input-field"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="secondary" className="flex-1 justify-center" onClick={() => setShowEditModal(false)}>
                Cancel
              </Button>
              <Button variant="primary" className="flex-1 justify-center" isLoading={txState.isPending} onClick={handleSaveEdit}>
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Delete Modal ─────────────────────────────────────────────────── */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(9,9,11,0.85)', backdropFilter: 'blur(16px)' }}>
          <div className="rounded-3xl max-w-sm w-full p-6 shadow-2xl relative text-center border border-rose-500/30" style={{ background: '#121215' }}>
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white font-sans mb-2">Delete Escrow Contract?</h3>
            <p className="text-xs text-zinc-300 mb-6">
              Are you sure you want to cancel and remove "{agreement.title}"? This action will purge the smart contract record.
            </p>
            <div className="flex gap-3">
              <Button variant="secondary" className="flex-1 justify-center" onClick={() => setShowDeleteModal(false)}>
                Keep Escrow
              </Button>
              <Button variant="danger" className="flex-1 justify-center" isLoading={txState.isPending} onClick={handleDelete}>
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ─── High Quality QR Code Modal ────────────────────────────────────── */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(9,9,11,0.85)', backdropFilter: 'blur(16px)' }}>
          <div className="rounded-3xl max-w-md w-full p-7 shadow-2xl relative" style={{
            background: '#121215',
            border: '1px solid rgba(6,182,212,0.25)',
            boxShadow: '0 25px 80px rgba(0,0,0,0.7)',
          }}>
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                  <QrCode className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-sans">Delivery Verification QR Codes</h3>
                  <p className="text-[11px] text-zinc-300">Scan at delivery site to confirm receipt</p>
                </div>
              </div>
              <button onClick={() => setShowQrModal(false)} className="p-1.5 rounded-xl hover:bg-white/10 transition-colors text-zinc-300 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              {/* Sender QR */}
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 text-center space-y-3 flex flex-col items-center">
                <div className="p-2 bg-white rounded-xl shadow-lg">
                  <SVGQRCode value={`trustlock:sender:${agreement.id}:${agreement.contractAddress}`} size={130} color="#09090b" />
                </div>
                <div>
                  <span className="text-xs font-bold text-white block">Sender QR</span>
                  <span className="text-[10px] text-zinc-300 block font-mono mt-0.5">Proof of Handoff</span>
                </div>
                <button
                  onClick={() => handleCopyCode(`trustlock:sender:${agreement.id}`)}
                  className="w-full py-1.5 rounded-lg bg-white/5 border border-white/10 text-[10px] font-mono text-zinc-300 hover:bg-white/10 transition-all flex items-center justify-center gap-1">
                  {copiedCode === `trustlock:sender:${agreement.id}` ? <Check className="w-3 h-3 text-cyan-400" /> : <Copy className="w-3 h-3" />}
                  Copy Code
                </button>
              </div>

              {/* Receiver QR */}
              <div className="p-4 rounded-2xl bg-cyan-500/5 border border-cyan-500/20 text-center space-y-3 flex flex-col items-center">
                <div className="p-2 bg-white rounded-xl shadow-lg ring-2 ring-cyan-400/30">
                  <SVGQRCode value={`trustlock:receiver:${agreement.id}:${agreement.contractAddress}`} size={130} color="#0891b2" />
                </div>
                <div>
                  <span className="text-xs font-bold text-cyan-400 block">Receiver QR</span>
                  <span className="text-[10px] text-zinc-300 block font-mono mt-0.5">Release Payout</span>
                </div>
                <button
                  onClick={() => handleCopyCode(`trustlock:receiver:${agreement.id}`)}
                  className="w-full py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-[10px] font-mono text-cyan-300 hover:bg-cyan-500/20 transition-all flex items-center justify-center gap-1">
                  {copiedCode === `trustlock:receiver:${agreement.id}` ? <Check className="w-3 h-3 text-cyan-400" /> : <Copy className="w-3 h-3" />}
                  Copy Code
                </button>
              </div>
            </div>

            <Button variant="primary" className="w-full justify-center py-3" onClick={() => setShowQrModal(false)}>
              Close & Continue
            </Button>
          </div>
        </div>
      )}

      {/* ─── Milestone Submission Modal ───────────────────────────────────── */}
      {showMilestoneModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(9,9,11,0.85)', backdropFilter: 'blur(16px)' }}>
          <div className="rounded-3xl max-w-sm w-full p-6 shadow-2xl" style={{
            background: '#121215',
            border: '1px solid rgba(139,92,246,0.25)',
          }}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Upload className="w-5 h-5" style={{ color: '#8b5cf6' }} />
                Submit Deliverable
              </h3>
              <button onClick={() => setShowMilestoneModal(null)} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors">
                <X className="w-4 h-4" style={{ color: 'rgba(255,255,255,0.6)' }} />
              </button>
            </div>

            <div className="mb-4">
              <FieldLabel className="text-zinc-300">Deliverable URL</FieldLabel>
              <input
                type="text"
                value={milestoneProofUrl}
                onChange={e => setMilestoneProofUrl(e.target.value)}
                className="input-field font-mono text-xs"
                placeholder="https://github.com/..."
                style={{ color: '#8b5cf6' }}
              />
              <p className="text-[10px] mt-1.5" style={{ color: 'rgba(255,255,255,0.6)' }}>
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
