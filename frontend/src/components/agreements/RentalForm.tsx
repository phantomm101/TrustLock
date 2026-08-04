import React, { useState } from 'react';
import { useWallet } from '../../hooks/useWallet';
import { useContract } from '../../hooks/useContract';
import { useNavigate } from 'react-router-dom';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';
import { ShieldCheck, Upload, Calendar, DollarSign, User, Image } from 'lucide-react';

export const RentalForm: React.FC = () => {
  const { wallet } = useWallet();
  const { createSafeRentAgreement, txState } = useContract();
  const navigate = useNavigate();

  const [itemName, setItemName] = useState('Ducati Scrambler 800 (2024)');
  const [description, setDescription] = useState('Weekend motorcycle rental in pristine condition. Includes helmet and lock.');
  const [ownerAddress, setOwnerAddress] = useState('0x94B8291c9E10293841029410A840d129C0142941');
  const [durationDays, setDurationDays] = useState(3);
  const [rentalFee, setRentalFee] = useState(150);
  const [securityDeposit, setSecurityDeposit] = useState(300);
  const [pickupImageUrl] = useState('https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wallet.address) return;

    const agreementId = await createSafeRentAgreement({
      itemName,
      description,
      ownerAddress,
      durationDays: Number(durationDays),
      rentalFee: Number(rentalFee),
      securityDeposit: Number(securityDeposit),
      pickupImageUrl,
      currentUserAddress: wallet.address,
    });

    if (agreementId) {
      navigate(`/agreement/${agreementId}`);
    }
  };

  const totalAmount = Number(rentalFee) + Number(securityDeposit);

  return (
    <Card glass className="max-w-2xl mx-auto border-emerald-500/20">
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-800">
        <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400 border border-emerald-500/20">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Create SafeRent Agreement</h2>
          <p className="text-xs text-slate-400">Rental deposits for vehicles, cameras, tools, and equipment.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Item Name */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Item Name
          </label>
          <div className="relative">
            <input
              type="text"
              required
              value={itemName}
              onChange={e => setItemName(e.target.value)}
              placeholder="e.g. Sony FX3 Cinema Camera Kit"
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Item Condition & Rental Terms
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Describe item condition, accessories included, and rental rules..."
            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>

        {/* Owner Wallet Address */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center justify-between">
            <span>Owner Ethereum Address</span>
            <span className="text-slate-500 text-[11px] normal-case font-normal">(Counterparty)</span>
          </label>
          <div className="relative">
            <User className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
            <input
              type="text"
              required
              value={ownerAddress}
              onChange={e => setOwnerAddress(e.target.value)}
              placeholder="0x..."
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm font-mono text-emerald-400 placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>
        </div>

        {/* Financials Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Rental Duration (Days)
            </label>
            <div className="relative">
              <Calendar className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              <input
                type="number"
                min="1"
                required
                value={durationDays}
                onChange={e => setDurationDays(Number(e.target.value))}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Rental Fee (USDT)
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              <input
                type="number"
                min="1"
                required
                value={rentalFee}
                onChange={e => setRentalFee(Number(e.target.value))}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Security Deposit (USDT)
            </label>
            <div className="relative">
              <ShieldCheck className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              <input
                type="number"
                min="0"
                required
                value={securityDeposit}
                onChange={e => setSecurityDeposit(Number(e.target.value))}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Upload Pickup Image */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Upload Initial Condition Image
          </label>
          <div className="border-2 border-dashed border-slate-800 hover:border-emerald-500/50 rounded-2xl p-4 text-center bg-slate-950/40 transition-colors cursor-pointer group">
            <Upload className="w-8 h-8 text-slate-500 group-hover:text-emerald-400 mx-auto mb-2 transition-colors" />
            <p className="text-xs text-slate-400">Click or drag image to document pre-rental condition</p>
            {pickupImageUrl && (
              <div className="mt-3 flex items-center justify-center gap-2 text-xs text-emerald-400 font-mono">
                <Image className="w-4 h-4" /> Condition photo loaded
              </div>
            )}
          </div>
        </div>

        {/* Escrow Calculation Summary */}
        <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2">
          <div className="flex justify-between text-xs text-slate-400">
            <span>Rental Fee Payout (to Owner):</span>
            <span className="font-mono text-white">${rentalFee} USDT</span>
          </div>
          <div className="flex justify-between text-xs text-slate-400">
            <span>Refundable Collateral Deposit:</span>
            <span className="font-mono text-white">${securityDeposit} USDT</span>
          </div>
          <div className="border-t border-slate-800 pt-2 flex justify-between text-sm font-bold">
            <span className="text-slate-200">Total Funds to Lock:</span>
            <span className="font-mono text-emerald-400">${totalAmount} USDT</span>
          </div>
        </div>

        {/* Action Button */}
        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          isLoading={txState.isPending}
          leftIcon={<ShieldCheck className="w-5 h-5 text-slate-950" />}
        >
          Create Rental Agreement
        </Button>
      </form>
    </Card>
  );
};
