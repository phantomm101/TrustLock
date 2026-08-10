import React, { useState } from 'react';
import { useWallet } from '../../hooks/useWallet';
import { useContract } from '../../hooks/useContract';
import { useNavigate } from 'react-router-dom';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';
import { FieldLabel } from '../shared/FieldLabel';
import { ShieldCheck, Calendar, DollarSign, User } from 'lucide-react';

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
    <Card glass className="max-w-2xl mx-auto border-blue-500/20">
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-zinc-800">
        <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400 border border-blue-500/20">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white font-sans">Create SafeRent Agreement</h2>
          <p className="text-xs text-zinc-400">Rental deposits for vehicles, cameras, tools, and equipment.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Item Name */}
        <div>
          <FieldLabel>Item Name</FieldLabel>
          <input
            type="text"
            required
            value={itemName}
            onChange={e => setItemName(e.target.value)}
            className="input-field"
            placeholder="e.g. Sony A7IV Camera Kit"
          />
        </div>

        {/* Description */}
        <div>
          <FieldLabel>Rental Terms & Description</FieldLabel>
          <textarea
            required
            rows={3}
            value={description}
            onChange={e => setDescription(e.target.value)}
            className="input-field"
            placeholder="Detail rental conditions, pickup rules, and expected condition..."
          />
        </div>

        {/* Owner Address */}
        <div>
          <FieldLabel>Lender / Item Owner Address</FieldLabel>
          <div className="relative">
            <User className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              required
              value={ownerAddress}
              onChange={e => setOwnerAddress(e.target.value)}
              className="input-field pl-10 font-mono text-xs"
              placeholder="0x..."
            />
          </div>
        </div>

        {/* Duration, Fee & Deposit */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <FieldLabel>Duration (Days)</FieldLabel>
            <div className="relative">
              <Calendar className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
              <input
                type="number"
                min="1"
                required
                value={durationDays}
                onChange={e => setDurationDays(Number(e.target.value))}
                className="input-field pl-10"
              />
            </div>
          </div>

          <div>
            <FieldLabel>Rental Fee ($)</FieldLabel>
            <div className="relative">
              <DollarSign className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
              <input
                type="number"
                min="0"
                required
                value={rentalFee}
                onChange={e => setRentalFee(Number(e.target.value))}
                className="input-field pl-10"
              />
            </div>
          </div>

          <div>
            <FieldLabel>Security Deposit ($)</FieldLabel>
            <div className="relative">
              <DollarSign className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
              <input
                type="number"
                min="0"
                required
                value={securityDeposit}
                onChange={e => setSecurityDeposit(Number(e.target.value))}
                className="input-field pl-10"
              />
            </div>
          </div>
        </div>

        {/* Condition Proof Image */}
        <div>
          <FieldLabel>Pickup Condition Photo Proof</FieldLabel>
          <div className="flex items-center gap-4 p-3 bg-zinc-950/80 rounded-xl border border-zinc-800">
            <img src={pickupImageUrl} alt="Pickup condition" className="w-14 h-14 object-cover rounded-lg" />
            <div className="flex-1 min-w-0">
              <span className="text-xs text-zinc-300 block truncate font-mono">{pickupImageUrl}</span>
              <span className="text-[10px] text-blue-400 font-mono">Anchored to IPFS</span>
            </div>
          </div>
        </div>

        {/* Total Summary */}
        <div className="p-4 bg-blue-500/10 rounded-xl border border-blue-500/20 flex items-center justify-between">
          <div>
            <span className="text-xs text-blue-300 block">Total Locked at Checkout</span>
            <span className="text-xs text-zinc-400">Rental Fee + Security Deposit</span>
          </div>
          <span className="text-2xl font-black font-mono text-blue-400">${totalAmount} USDT</span>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full justify-center"
          isLoading={txState.isPending}
        >
          {txState.isPending ? 'Deploying Smart Contract...' : 'Create & Deploy Escrow'}
        </Button>
      </form>
    </Card>
  );
};
