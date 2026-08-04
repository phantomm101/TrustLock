import React, { useState } from 'react';
import { useWallet } from '../../hooks/useWallet';
import { useContract } from '../../hooks/useContract';
import { useNavigate } from 'react-router-dom';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';
import { Code2, Plus, Trash2, DollarSign, User, FileCode } from 'lucide-react';

interface MilestoneInput {
  id: string;
  title: string;
  amount: number;
}

export const FreelanceForm: React.FC = () => {
  const { wallet } = useWallet();
  const { createFreelanceAgreement, txState } = useContract();
  const navigate = useNavigate();

  const [projectTitle, setProjectTitle] = useState('DeFi Staking Dashboard & Smart Contract Audit UI');
  const [description, setDescription] = useState('Build responsive React dashboard with web3 wallet hooks, yield metrics, and smart contract execution modals.');
  const [freelancerAddress, setFreelancerAddress] = useState('0x71C4A51f28bB020436d40c6A4C2E4aF7E8159E42');
  
  const [milestones, setMilestones] = useState<MilestoneInput[]>([
    { id: '1', title: 'UI Component Library & Wireframes', amount: 500 },
    { id: '2', title: 'Web3 Wallet Hook Integration', amount: 700 },
    { id: '3', title: 'Testnet Deployment & QA Audit', amount: 600 },
  ]);

  const addMilestone = () => {
    const nextNum = milestones.length + 1;
    setMilestones([
      ...milestones,
      { id: Date.now().toString(), title: `Milestone ${nextNum}: Deliverable Details`, amount: 300 }
    ]);
  };

  const removeMilestone = (id: string) => {
    if (milestones.length <= 1) return;
    setMilestones(milestones.filter(m => m.id !== id));
  };

  const updateMilestone = (id: string, field: 'title' | 'amount', value: string | number) => {
    setMilestones(milestones.map(m => {
      if (m.id === id) {
        return { ...m, [field]: value };
      }
      return m;
    }));
  };

  const totalAmount = milestones.reduce((sum, m) => sum + (Number(m.amount) || 0), 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wallet.address) return;

    const agreementId = await createFreelanceAgreement({
      projectTitle,
      description,
      freelancerAddress,
      milestones: milestones.map(m => ({ title: m.title, amount: Number(m.amount) })),
      currentUserAddress: wallet.address,
    });

    if (agreementId) {
      navigate(`/agreement/${agreementId}`);
    }
  };

  return (
    <Card glass className="max-w-2xl mx-auto border-purple-500/20">
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-800">
        <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400 border border-purple-500/20">
          <Code2 className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Create Freelance Escrow</h2>
          <p className="text-xs text-slate-400">Milestone-based payouts locked in smart contract code.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Project Title */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Project Title
          </label>
          <div className="relative">
            <FileCode className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
            <input
              type="text"
              required
              value={projectTitle}
              onChange={e => setProjectTitle(e.target.value)}
              placeholder="e.g. Next.js Web3 Marketplace Development"
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-purple-500 transition-colors"
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Project Scope & Specifications
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Detailed description of project deliverables..."
            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-purple-500 transition-colors"
          />
        </div>

        {/* Freelancer Wallet */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Freelancer Ethereum Address
          </label>
          <div className="relative">
            <User className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
            <input
              type="text"
              required
              value={freelancerAddress}
              onChange={e => setFreelancerAddress(e.target.value)}
              placeholder="0x..."
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm font-mono text-purple-400 placeholder-slate-600 focus:outline-none focus:border-purple-500 transition-colors"
            />
          </div>
        </div>

        {/* Dynamic Milestones Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Project Milestones
            </label>
            <button
              type="button"
              onClick={addMilestone}
              className="text-xs text-purple-400 hover:text-purple-300 font-medium flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Milestone
            </button>
          </div>

          <div className="space-y-3">
            {milestones.map((milestone, idx) => (
              <div key={milestone.id} className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800/80 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-semibold text-purple-400">
                    Milestone {idx + 1}
                  </span>
                  {milestones.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeMilestone(milestone.id)}
                      className="text-slate-500 hover:text-rose-400 transition-colors cursor-pointer p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      required
                      value={milestone.title}
                      onChange={e => updateMilestone(milestone.id, 'title', e.target.value)}
                      placeholder="Milestone title..."
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <div className="relative">
                      <DollarSign className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
                      <input
                        type="number"
                        min="1"
                        required
                        value={milestone.amount}
                        onChange={e => updateMilestone(milestone.id, 'amount', Number(e.target.value))}
                        placeholder="Amount"
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-7 pr-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-purple-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Milestone Total Summary */}
        <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-400 font-medium">Total Escrow Budget:</span>
          <span className="text-lg font-bold font-mono text-purple-400">${totalAmount} USDT</span>
        </div>

        {/* Action Button */}
        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-400 hover:to-indigo-400 text-white"
          isLoading={txState.isPending}
          leftIcon={<Code2 className="w-5 h-5 text-white" />}
        >
          Create Freelance Agreement
        </Button>
      </form>
    </Card>
  );
};
