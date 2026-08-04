import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useContract } from '../hooks/useContract';
import { useWallet } from '../hooks/useWallet';
import { Card } from '../components/shared/Card';
import { Button } from '../components/shared/Button';
import { AlertTriangle, ArrowLeft, ShieldAlert, Scale, Upload, Gavel } from 'lucide-react';

export const Dispute: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { wallet } = useWallet();
  const { getAgreementById, submitDispute, txState } = useContract();

  const agreement = getAgreementById(id || '');

  // Form State
  const [beforeImageUrl] = useState(
    agreement?.rentalDetails?.pickupImageUrl || 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80'
  );
  const [afterImageUrl] = useState(
    'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80'
  );
  const [damagePercentage, setDamagePercentage] = useState<number>(35);
  const [reason, setReason] = useState(
    'Item was returned with scratches on the side panel and broken accessory clip. Requesting partial deduction from security deposit collateral.'
  );

  if (!agreement) {
    return (
      <div className="min-h-screen bg-slate-950 py-20 px-4 text-center">
        <div className="max-w-md mx-auto space-y-4">
          <AlertTriangle className="w-12 h-12 text-rose-400 mx-auto" />
          <h2 className="text-xl font-bold text-white">Agreement Not Found</h2>
          <Link to="/dashboard">
            <Button variant="primary">Return to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  const existingDispute = agreement.dispute;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wallet.address) return;

    await submitDispute(agreement.id, {
      reason,
      damagePercentage,
      beforeImageUrl,
      afterImageUrl,
      filedBy: wallet.address,
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 py-10 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-8">
      
      {/* Top Navigation */}
      <div className="flex items-center gap-3">
        <Link to={`/agreement/${agreement.id}`}>
          <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />}>
            Back to Agreement
          </Button>
        </Link>
        <div>
          <span className="text-xs font-mono text-rose-400">Escrow Contract: {agreement.id}</span>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-rose-400" />
            Dispute Resolution Portal
          </h1>
        </div>
      </div>


      {/* EXISTING DISPUTE VIEW (IF DISPUTED) */}
      {existingDispute ? (
        <Card glass className="border-rose-500/30 space-y-6">
          
          {/* Awaiting Arbiter Decision Box */}
          <div className="p-6 bg-gradient-to-r from-rose-500/15 via-pink-500/10 to-purple-500/15 rounded-2xl border border-rose-500/30 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center mx-auto shadow-lg shadow-rose-500/20">
              <Scale className="w-7 h-7 animate-pulse" />
            </div>

            <div>
              <span className="text-xs font-mono text-rose-400 uppercase tracking-widest block mb-1">Decentralized Arbitration Active</span>
              <h2 className="text-2xl font-bold text-white">Awaiting Arbiter Decision</h2>
              <p className="text-xs text-slate-300 max-w-md mx-auto mt-2">
                Evidence submitted to Kleros / TrustLock decentralized jury pool. Smart contract funds are locked pending cryptographic resolution vote.
              </p>
            </div>

            {/* Proposed Payout Split Preview */}
            <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 max-w-md mx-auto grid grid-cols-2 gap-4 text-xs font-mono text-left">
              <div>
                <span className="text-slate-500 block">Owner Payout:</span>
                <span className="text-emerald-400 font-bold text-base">
                  ${((agreement.totalAmount * existingDispute.damagePercentage!) / 100).toFixed(0)} USDT
                </span>
                <span className="text-[10px] text-slate-400 block">({existingDispute.damagePercentage}% claim)</span>
              </div>
              <div className="border-l border-slate-800 pl-4">
                <span className="text-slate-500 block">Renter Refund:</span>
                <span className="text-cyan-400 font-bold text-base">
                  ${(agreement.totalAmount * (1 - existingDispute.damagePercentage! / 100)).toFixed(0)} USDT
                </span>
                <span className="text-[10px] text-slate-400 block">({100 - existingDispute.damagePercentage!}% return)</span>
              </div>
            </div>
          </div>

          {/* Evidence Details */}
          <div className="space-y-4 pt-4 border-t border-slate-800">
            <h3 className="text-sm font-semibold text-slate-200">Submitted Dispute Evidence</h3>
            
            {/* Image Comparison */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <span className="text-xs text-slate-400 font-medium block">Before Pickup Condition</span>
                <img
                  src={existingDispute.beforeImageUrl || beforeImageUrl}
                  alt="Before condition"
                  className="w-full h-44 object-cover rounded-xl border border-slate-800"
                />
              </div>
              <div className="space-y-2">
                <span className="text-xs text-rose-400 font-medium block">After Return Damage Photo</span>
                <img
                  src={existingDispute.afterImageUrl || afterImageUrl}
                  alt="After condition"
                  className="w-full h-44 object-cover rounded-xl border border-rose-500/40"
                />
              </div>
            </div>

            {/* Reason Text */}
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs">
              <span className="text-slate-500 uppercase tracking-wider block mb-1">Dispute Statement</span>
              <p className="text-slate-300 leading-relaxed">{existingDispute.reason}</p>
            </div>
          </div>

        </Card>
      ) : (
        /* FILE NEW DISPUTE FORM */
        <Card glass className="border-rose-500/20">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-800">
            <div className="p-3 bg-rose-500/10 rounded-xl text-rose-400 border border-rose-500/20">
              <Gavel className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">File Escrow Dispute Claim</h2>
              <p className="text-xs text-slate-400">Provide before & after image evidence for arbiter review.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Image Comparison Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Before Image */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Before Image (Initial Condition)
                </label>
                <div className="relative group">
                  <img
                    src={beforeImageUrl}
                    alt="Before condition"
                    className="w-full h-40 object-cover rounded-xl border border-slate-800"
                  />
                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className="text-slate-400">Verified Timestamp</span>
                    <span className="font-mono text-emerald-400">Verified On-Chain</span>
                  </div>
                </div>
              </div>

              {/* After Image */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  After Image (Damage Evidence)
                </label>
                <div className="border-2 border-dashed border-rose-500/30 hover:border-rose-500 rounded-xl p-3 text-center bg-slate-950/60 transition-colors">
                  <img
                    src={afterImageUrl}
                    alt="After condition"
                    className="w-full h-32 object-cover rounded-lg mb-2"
                  />
                  <span className="text-[11px] text-rose-400 font-mono flex items-center justify-center gap-1">
                    <Upload className="w-3.5 h-3.5" /> Replace Damage Evidence Image
                  </span>
                </div>
              </div>

            </div>


            {/* Dynamic Damage Percentage Selector */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Claimed Damage / Collateral Deduction Percentage
                </label>
                <span className="text-lg font-bold font-mono text-rose-400 bg-rose-500/10 px-3 py-0.5 rounded-lg border border-rose-500/20">
                  {damagePercentage}% (${((agreement.totalAmount * damagePercentage) / 100).toFixed(0)} USDT)
                </span>
              </div>

              <input
                type="range"
                min="5"
                max="100"
                step="5"
                value={damagePercentage}
                onChange={e => setDamagePercentage(Number(e.target.value))}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
              />

              <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
                <span>5% Minor Wear</span>
                <span>50% Partial Damage</span>
                <span>100% Total Loss</span>
              </div>
            </div>


            {/* Dispute Reason Textarea */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Detailed Dispute Statement for Arbiters
              </label>
              <textarea
                rows={4}
                required
                value={reason}
                onChange={e => setReason(e.target.value)}
                placeholder="Explain exact damage, missing parts, or violation of contract terms..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-rose-500"
              />
            </div>


            {/* Submit Action Button */}
            <Button
              type="submit"
              variant="danger"
              size="lg"
              className="w-full"
              isLoading={txState.isPending}
              leftIcon={<ShieldAlert className="w-5 h-5" />}
            >
              Submit Dispute to Smart Contract Arbiter
            </Button>

          </form>
        </Card>
      )}

    </div>
  );
};
