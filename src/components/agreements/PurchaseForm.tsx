import React, { useState } from 'react';
import { useWallet } from '../../hooks/useWallet';
import { useContract } from '../../hooks/useContract';
import { useNavigate } from 'react-router-dom';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';
import { Truck, QrCode, MapPin, DollarSign, User, Package } from 'lucide-react';

export const PurchaseForm: React.FC = () => {
  const { wallet } = useWallet();
  const { createDeliveryAgreement, txState } = useContract();
  const navigate = useNavigate();

  const [productName, setProductName] = useState('MacBook Pro 16" M3 Max (36GB RAM, 1TB)');
  const [description, setDescription] = useState('Unopened sealed box MacBook Pro with AppleCare+. Physical delivery verification required.');
  const [sellerAddress, setSellerAddress] = useState('0x4819C0a821B76102910245C108529C0198421054');
  const [amount, setAmount] = useState(2800);
  const [deliveryAddress, setDeliveryAddress] = useState('742 Evergreen Terrace, San Francisco, CA');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wallet.address) return;

    const agreementId = await createDeliveryAgreement({
      productName,
      description,
      sellerAddress,
      amount: Number(amount),
      deliveryAddress,
      currentUserAddress: wallet.address,
    });

    if (agreementId) {
      navigate(`/agreement/${agreementId}`);
    }
  };

  return (
    <Card glass className="max-w-2xl mx-auto border-cyan-500/20">
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-800">
        <div className="p-3 bg-cyan-500/10 rounded-xl text-cyan-400 border border-cyan-500/20">
          <Truck className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Create Verified Delivery Escrow</h2>
          <p className="text-xs text-slate-400">Protect online purchases with cryptographic QR delivery handshake.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Product Name */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Product Name
          </label>
          <div className="relative">
            <Package className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
            <input
              type="text"
              required
              value={productName}
              onChange={e => setProductName(e.target.value)}
              placeholder="e.g. iPhone 16 Pro Max 512GB"
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Item Description & Serial Numbers
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Item condition, specs, tracking details..."
            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-colors"
          />
        </div>

        {/* Seller Address */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Seller Ethereum Address
          </label>
          <div className="relative">
            <User className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
            <input
              type="text"
              required
              value={sellerAddress}
              onChange={e => setSellerAddress(e.target.value)}
              placeholder="0x..."
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm font-mono text-cyan-400 placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>
        </div>

        {/* Amount & Delivery Location Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Purchase Amount (USDT)
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              <input
                type="number"
                min="1"
                required
                value={amount}
                onChange={e => setAmount(Number(e.target.value))}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Delivery Dropoff Location
            </label>
            <div className="relative">
              <MapPin className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              <input
                type="text"
                required
                value={deliveryAddress}
                onChange={e => setDeliveryAddress(e.target.value)}
                placeholder="Street address or GPS lock..."
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Generated QR Code Preview Section */}
        <div className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <QrCode className="w-4 h-4 text-cyan-400" /> Cryptographic Delivery Handshake QRs
            </span>
            <span className="text-[11px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
              Auto-Generated
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            {/* Sender QR Card */}
            <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 text-center space-y-2">
              <div className="w-24 h-24 mx-auto bg-white p-2 rounded-lg flex items-center justify-center">
                <svg viewBox="0 0 100 100" className="w-full h-full text-slate-950 fill-current">
                  <path d="M0 0h30v30H0zM10 10h10v10H10zM70 0h30v30H70zM80 10h10v10H80zM0 70h30v30H0zM10 80h10v10H10zM40 10h10v10H40zM50 30h20v10H50zM30 50h30v10H30zM70 70h20v20H70z" />
                </svg>
              </div>
              <span className="text-[11px] font-mono font-semibold text-slate-300 block">Sender QR</span>
              <span className="text-[10px] text-slate-500 block">Scanned by courier at pickup</span>
            </div>

            {/* Receiver QR Card */}
            <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 text-center space-y-2">
              <div className="w-24 h-24 mx-auto bg-white p-2 rounded-lg flex items-center justify-center">
                <svg viewBox="0 0 100 100" className="w-full h-full text-slate-950 fill-current">
                  <path d="M0 0h30v30H0zM10 10h10v10H10zM70 0h30v30H70zM80 10h10v10H80zM0 70h30v30H0zM10 80h10v10H10zM50 0h10v20H50zM20 40h40v10H20zM60 60h30v20H60z" />
                </svg>
              </div>
              <span className="text-[11px] font-mono font-semibold text-cyan-400 block">Receiver QR</span>
              <span className="text-[10px] text-slate-500 block">Scanned by buyer upon handoff</span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-slate-950"
          isLoading={txState.isPending}
          leftIcon={<Truck className="w-5 h-5 text-slate-950" />}
        >
          Create Purchase Escrow
        </Button>
      </form>
    </Card>
  );
};
