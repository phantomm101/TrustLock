import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../../context/Web3Context';
import { isAddress } from 'ethers';
import { parseEth } from '../../utils/crypto';
import { storageService } from '../../services/storage';
import { Button } from '../shared/Button';
import { ConfirmModal } from '../shared/ConfirmModal';
import { useConfirm } from '../shared/useConfirm';
import { Plus, Trash2, Clock } from 'lucide-react';

interface MilestoneInput {
  description: string;
  amountEth: string;
}

const DEFAULT_MILESTONES: MilestoneInput[] = [
  { description: 'Milestone 1 — design & architecture', amountEth: '0.1' },
  { description: 'Milestone 2 — final delivery & polish', amountEth: '0.15' },
];

interface FreelanceFormProps {
  title: string;
  description: string;
  onDirtyChange?: (dirty: boolean) => void;
}

export const FreelanceForm: React.FC<FreelanceFormProps> = ({ title, description, onDirtyChange }) => {
  const { contract, signer, account, runTx, nextAccountAgreementNumber } = useWeb3();
  const navigate = useNavigate();

  const [freelancerAddress, setFreelancerAddress] = useState('');
  const [milestones, setMilestones] = useState<MilestoneInput[]>(DEFAULT_MILESTONES);
  const { action: confirmAction, confirming, confirm, cancel, handleConfirm } = useConfirm();

  const totalEth = milestones
    .reduce((sum, m) => sum + (parseFloat(m.amountEth) || 0), 0)
    .toFixed(4);

  // Report whether any field changed from its default so the parent can warn
  // before switching product lines.
  const dirty =
    freelancerAddress.trim() !== '' ||
    milestones.length !== DEFAULT_MILESTONES.length ||
    milestones.some((m, i) => m.description !== DEFAULT_MILESTONES[i].description || m.amountEth !== DEFAULT_MILESTONES[i].amountEth);

  useEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty, onDirtyChange]);

  const addMilestone = () => {
    setMilestones((prev) => [...prev, { description: `Milestone ${prev.length + 1}`, amountEth: '0.1' }]);
  };

  const removeMilestone = (index: number) => {
    if (milestones.length <= 1) return;
    setMilestones((prev) => prev.filter((_, i) => i !== index));
  };

  const updateMilestone = (index: number, field: keyof MilestoneInput, value: string) => {
    setMilestones((prev) => prev.map((m, i) => (i === index ? { ...m, [field]: value } : m)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contract || !signer || !account) return;
    if (!isAddress(freelancerAddress)) {
      window.alert('Please enter a valid Ethereum address for the freelancer.');
      return;
    }

    const nextId: bigint = await contract.nextAgreementId();
    const agreementId = Number(nextId);

    storageService.saveMeta(agreementId, { title: title || 'Freelance escrow contract', description }, account);

    const descriptions = milestones.map((m) => m.description || 'Milestone');
    const amountsWei = milestones.map((m) => parseEth(m.amountEth));
    const totalWei = amountsWei.reduce((sum, a) => sum + a, 0n);

    confirm({
      title: 'Create Freelance Escrow agreement',
      description: (
        <>
          You're about to lock <strong>{totalEth} ETH</strong> on-chain across {milestones.length} milestone(s) for
          freelancer{' '}
          <span className="font-mono">
            {freelancerAddress.slice(0, 6)}…{freelancerAddress.slice(-4)}
          </span>
          . Each milestone releases only after your on-chain approval.
        </>
      ),
      confirmLabel: `Lock ${totalEth} ETH`,
      run: async () => {
        const ok = await runTx(
          'Create Freelance Escrow agreement',
          (c) => c.createFreelanceDeal(freelancerAddress, descriptions, amountsWei, { value: totalWei }),
          {
            successTitle: 'Freelance escrow created',
            successDesc: `Agreement #${nextAccountAgreementNumber()} — ${totalEth} ETH locked across ${milestones.length} milestones.`,
          }
        );
        if (ok) navigate(`/agreement/${agreementId}`);
      },
    });
  };

  return (
    <>
    <form onSubmit={handleSubmit} className="form-grid">
      <div className="field span-2">
        <label className="field__label" htmlFor="freelancer-address">Freelancer address *</label>
        <input
          id="freelancer-address"
          className="field__input font-mono"
          placeholder="0x…"
          value={freelancerAddress}
          onChange={(e) => setFreelancerAddress(e.target.value)}
          required
        />
        <span className="field__hint">The payee — receives each milestone once you approve it.</span>
      </div>

      <div className="field span-2">
        <div className="field__label-row">
          <span className="field__label">Milestones *</span>
          <Button variant="ghost" size="sm" type="button" onClick={addMilestone}>
            <Plus size={14} /> Add milestone
          </Button>
        </div>
        <div className="milestone-list">
          {milestones.map((m, idx) => (
            <div className="milestone-row" key={idx}>
              <input
                name={`milestone-desc-${idx}`}
                className="field__input"
                placeholder={`Milestone ${idx + 1} description`}
                value={m.description}
                onChange={(e) => updateMilestone(idx, 'description', e.target.value)}
                aria-label={`Milestone ${idx + 1} description`}
                required
              />
              <div className="input-group">
                <input
                  name={`milestone-amount-${idx}`}
                  className="field__input"
                  type="number"
                  step="0.001"
                  min="0"
                  inputMode="decimal"
                  placeholder="Amount"
                  value={m.amountEth}
                  onChange={(e) => updateMilestone(idx, 'amountEth', e.target.value)}
                  aria-label={`Milestone ${idx + 1} amount in ETH`}
                  required
                />
                <span className="input-group__suffix">ETH</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                type="button"
                className="milestone-remove"
                onClick={() => removeMilestone(idx)}
                disabled={milestones.length <= 1}
                aria-label={`Remove milestone ${idx + 1}`}
              >
                <Trash2 size={17} />
              </Button>
            </div>
          ))}
        </div>
      </div>

      <div className="terms-banner span-2">
        <Clock size={17} aria-hidden="true" style={{ flex: 'none', marginTop: 1 }} />
        <span>
          <strong>Review window:</strong> after a milestone is submitted, you have the contract's 72-hour window to
          approve it. If you don't act, the freelancer can claim the payout automatically.
        </span>
      </div>

      <div className="span-2 form-actions">
        <span className="form-total">Total: {totalEth} ETH</span>
        <Button type="submit" size="sm">
          Lock funds
        </Button>
      </div>
    </form>

    <ConfirmModal
      open={!!confirmAction}
      action={confirmAction}
      loading={confirming}
      onCancel={cancel}
      onConfirm={handleConfirm}
    />
    </>
  );
};
