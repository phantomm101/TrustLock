import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import {
  DealType,
  Status,
  DEAL_TYPE_LABELS,
  DEAL_TYPE_THEME,
  CONTRACT_ADDRESS,
} from '../config/contract';
import { Agreement } from '../types/trustlock';
import {
  shortenAddress,
  formatDate,
  formatTimeRemaining,
  hashImageData,
  fileToDataUrl,
} from '../utils/crypto';
import { storageService } from '../services/storage';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { StatusBadge } from '../components/shared/StatusBadge';
import { Button } from '../components/shared/Button';
import { EmptyState } from '../components/shared/EmptyState';
import { LegitQRCode } from '../components/shared/LegitQRCode';
import { QRScannerModal } from '../components/QRScannerModal';
import { ConfirmModal } from '../components/shared/ConfirmModal';
import { useConfirm } from '../components/shared/useConfirm';
import { LiveMapTracker } from '../components/LiveMapTracker';
import {
  ArrowLeft,
  User,
  Upload,
  QrCode,
  AlertTriangle,
  FileCheck,
  DollarSign,
  Send,
  CheckCircle2,
  ExternalLink,
  FileText,
  Clock,
  Scale,
  ArrowUpRight,
  Landmark,
} from 'lucide-react';

export const AgreementDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { agreements, loadingAgreements, account, runTx } = useWeb3();

  const [pickupPreview, setPickupPreview] = useState('');
  const [returnPreview, setReturnPreview] = useState('');
  const [activeQRModal, setActiveQRModal] = useState<'sender' | 'receiver' | null>(null);
  const { action: confirmAction, confirming, confirm, cancel, handleConfirm } = useConfirm();

  const agreement: Agreement | undefined = agreements.find((a) => a.id === Number(id));
  // Per-account agreement number; falls back to the on-chain ID when the
  // agreement isn't tied to the viewing account.
  const agreementNumber = agreement ? (agreement.accountSeq ?? agreement.id) : Number(id);

  // Make the tab announce which product page you're on.
  useDocumentTitle(
    agreement ? `${DEAL_TYPE_LABELS[agreement.dealType]} · Agreement #${agreementNumber} · TrustLock` : undefined
  );

  if (!agreement) {
    return (
      <main className="tl-container tl-page">
        {loadingAgreements ? (
          <div className="loading-state" role="status">
            <span className="loading-state__spinner" aria-hidden="true" />
            <span>Loading agreement from Ethereum…</span>
          </div>
        ) : (
          <EmptyState
            icon={<FileText size={22} />}
            title="Agreement not found"
            description={`No agreement with ID #${id} exists on this contract.`}
            action={
              <Link to="/dashboard" className="btn btn--primary">
                Back to dashboard
              </Link>
            }
          />
        )}
      </main>
    );
  }

  const isPayer = !!account && agreement.payer.toLowerCase() === account.toLowerCase();
  const isPayee = !!account && agreement.payee.toLowerCase() === account.toLowerCase();

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>, type: 'pickup' | 'return') => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const dataUrl = await fileToDataUrl(file);
      if (type === 'pickup') {
        setPickupPreview(dataUrl);
      } else {
        setReturnPreview(dataUrl);
      }
    }
  };

  const confirmPickup = () =>
    confirm({
      title: 'Confirm pickup',
      description: (
        <>
          Records the pickup on-chain and starts the rental. The{' '}
          <strong>{agreement.rentalDetails?.formattedDeposit}</strong> security deposit stays locked in escrow until
          the item is returned undamaged.
        </>
      ),
      confirmLabel: 'Confirm pickup',
      run: async () => {
        const imageHash = pickupPreview ? hashImageData(pickupPreview) : '0x' + '0'.repeat(64);
        storageService.saveMeta(agreement.id, { pickupImageUrl: pickupPreview || undefined }, account);
        await runTx('Confirm pickup', (c) => c.confirmPickup(agreement.id, imageHash), {
          successTitle: 'Pickup confirmed',
          successDesc: `Agreement #${agreementNumber} is now ACTIVE.`,
        });
      },
    });

  const confirmReturn = () =>
    confirm({
      title: 'Confirm item return',
      description: 'Records the return condition on-chain. The owner\'s 24-hour deposit claim window starts after confirmation.',
      confirmLabel: 'Confirm return',
      run: async () => {
        const imageHash = returnPreview ? hashImageData(returnPreview) : '0x' + '0'.repeat(64);
        storageService.saveMeta(agreement.id, { returnImageUrl: returnPreview || undefined }, account);
        await runTx('Confirm item return', (c) => c.confirmReturn(agreement.id, imageHash), {
          successTitle: 'Return confirmed',
          successDesc: '24-hour deposit claim window started.',
        });
      },
    });

  const claimDeposit = () =>
    confirm({
      title: 'Claim security deposit',
      description: (
        <>
          Sends the <strong>{agreement.rentalDetails?.formattedDeposit}</strong> security deposit to{' '}
          <span className="font-mono">{shortenAddress(agreement.payer)}</span>. This release is final on-chain.
        </>
      ),
      confirmLabel: 'Claim deposit',
      run: async () => {
        await runTx('Claim security deposit', (c) => c.claimDeposit(agreement.id), {
          successTitle: 'Deposit released',
          successDesc: `Full security deposit sent to ${shortenAddress(agreement.payer)}.`,
          receiptMeta: {
            agreementId: agreement.id,
            dealType: agreement.dealType,
            agreementTitle: agreement.title || `Agreement #${agreementNumber}`,
            payer: agreement.payer,
            payee: agreement.payee,
            amount: agreement.rentalDetails?.formattedDeposit || '0',
            action: 'Claimed Security Deposit',
          }
        });
      },
    });

  const raiseDispute = () =>
    confirm({
      title: 'Raise a dispute',
      description: (
        <>
          Flags this agreement for arbitration. All <strong>{agreement.formattedAmount}</strong> stays locked in the
          contract until the arbiter resolves the dispute on-chain.
        </>
      ),
      confirmLabel: 'Raise dispute',
      danger: true,
      run: async () => {
        const ok = await runTx('Raise dispute', (c) => c.raiseDispute(agreement.id), {
          successTitle: 'Dispute flagged on-chain',
          successDesc: 'The arbiter will review evidence in the arbitration portal.',
        });
        if (ok) navigate(`/dispute/${agreement.id}`);
      },
    });

  const submitMilestone = (index: number) => {
    const milestone = agreement.milestones?.[index];
    confirm({
      title: `Submit milestone ${index + 1}`,
      description: (
        <>
          Submits "<strong>{milestone?.description}</strong>" for client review. A 72-hour approval window starts
          on-chain.
        </>
      ),
      confirmLabel: 'Submit milestone',
      run: async () => {
        await runTx(`Submit milestone ${index + 1}`, (c) => c.submitMilestone(agreement.id, index), {
          successTitle: `Milestone ${index + 1} submitted`,
          successDesc: '72-hour client review window is active.',
        });
      },
    });
  };

  const approveMilestone = (index: number) => {
    const milestone = agreement.milestones?.[index];
    confirm({
      title: `Approve milestone ${index + 1}`,
      description: (
        <>
          Releases <strong>{milestone?.formattedAmount}</strong> to the freelancer for "<strong>{milestone?.description}</strong>".
          The payout is final once the transaction is mined.
        </>
      ),
      confirmLabel: 'Approve & release',
      run: async () => {
        await runTx(`Approve milestone ${index + 1}`, (c) => c.approveMilestone(agreement.id, index), {
          successTitle: `Milestone ${index + 1} funds released`,
          successDesc: 'Payout sent to the freelancer.',
          receiptMeta: {
            agreementId: agreement.id,
            dealType: agreement.dealType,
            agreementTitle: agreement.title || `Agreement #${agreementNumber}`,
            payer: agreement.payer,
            payee: agreement.payee,
            amount: milestone?.formattedAmount || '0',
            action: `Approved Milestone ${index + 1}`,
          }
        });
      },
    });
  };

  const claimMilestone = (index: number) => {
    const milestone = agreement.milestones?.[index];
    confirm({
      title: `Claim milestone ${index + 1}`,
      description: (
        <>
          Transfers <strong>{milestone?.formattedAmount}</strong> to your wallet. This claim executes on-chain after
          the review window.
        </>
      ),
      confirmLabel: 'Claim payout',
      run: async () => {
        await runTx(`Claim milestone ${index + 1}`, (c) => c.claimMilestone(agreement.id, index), {
          successTitle: `Milestone ${index + 1} claimed`,
          successDesc: 'Funds transferred to the freelancer.',
          receiptMeta: {
            agreementId: agreement.id,
            dealType: agreement.dealType,
            agreementTitle: agreement.title || `Agreement #${agreementNumber}`,
            payer: agreement.payer,
            payee: agreement.payee,
            amount: milestone?.formattedAmount || '0',
            action: `Claimed Milestone ${index + 1}`,
          }
        });
      },
    });
  };

  // --- Timeline step states ---
  const stepNames = (() => {
    if (agreement.disputed || agreement.status === Status.DISPUTED) {
      return ['Created', 'In progress', 'Dispute raised', 'Awaiting arbitration'];
    }
    if (agreement.dealType === DealType.PURCHASE) return ['Created', 'In transit', 'Delivered', 'Released'];
    if (agreement.dealType === DealType.RENTAL) return ['Created', 'Active', 'Returned', 'Deposit claimed'];
    return ['Created', 'Active', 'Milestones', 'Funds released'];
  })();

  const stepDone = (i: number) => {
    const { status } = agreement;
    if (agreement.disputed || status === Status.DISPUTED) return i < 3;
    if (i === 0) return true;
    if (i === 1) return status >= Status.ACTIVE && status !== Status.RELEASED;
    if (i === 2) {
      return status === Status.DELIVERED || status === Status.RETURNED || status === Status.RELEASED;
    }
    return status === Status.RELEASED;
  };
  const stepCurrent = (i: number) => {
    const { status } = agreement;
    if (agreement.disputed || status === Status.DISPUTED) return i === 3;
    if (i === 0) return status === Status.CREATED;
    if (i === 1) return status === Status.ACTIVE || status === Status.IN_TRANSIT;
    if (i === 2) return status === Status.DELIVERED || status === Status.RETURNED;
    return status === Status.RELEASED;
  };

  return (
    <main className={`tl-container tl-page deal-theme deal-theme--${DEAL_TYPE_THEME[agreement.dealType]}`}>
      <div className="detail-head">
        <div>
          <div className="detail-head__meta">
            <span className="badge badge--accent">{DEAL_TYPE_LABELS[agreement.dealType]}</span>
            <span className="font-mono">Agreement #{agreementNumber}</span>
          </div>
          <h1>{agreement.title || `Agreement #${agreementNumber}`}</h1>
          <div className="detail-head__meta" style={{ marginTop: 6 }}>
            <span>Created {formatDate(agreement.createdAt)}</span>
          </div>
        </div>
        <StatusBadge status={agreement.status} disputed={agreement.disputed} />
      </div>

      <div className="detail-layout" style={{ marginTop: 24 }}>
        {/* Main column */}
        <div className="detail-main">
          {/* Timeline */}
          <div className="card card--pad">
            <div className="section-title">Escrow lifecycle</div>
            <div className="timeline">
              {stepNames.map((name, i) => (
                <React.Fragment key={name}>
                  {i > 0 && <span className={`timeline__connector ${stepDone(i - 1) ? 'timeline__connector--done' : ''}`} />}
                  <div
                    className={`timeline__step ${stepDone(i) ? 'timeline__step--done' : stepCurrent(i) ? 'timeline__step--current' : ''}`}
                  >
                    <span className="timeline__num">{stepDone(i) ? '✓' : i + 1}</span>
                    <span className="timeline__label">{name}</span>
                  </div>
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Parties */}
          <div className="detail-main">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div className="party-card">
                <div className="party-card__label">
                  <User size={13} /> Payer — renter / buyer / client
                </div>
                <div className="party-card__address">{agreement.payer}</div>
                {isPayer && <span className="badge badge--accent party-card__you">You</span>}
              </div>
              <div className="party-card">
                <div className="party-card__label">
                  <User size={13} /> Payee — owner / seller / freelancer
                </div>
                <div className="party-card__address">{agreement.payee}</div>
                {isPayee && <span className="badge badge--accent party-card__you">You</span>}
              </div>
            </div>
          </div>

          {/* Terms */}
          {agreement.description && (
            <div className="card card--pad">
              <div className="section-title">Terms & description</div>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{agreement.description}</p>
            </div>
          )}

          {/* ---- SafeRent ---- */}
          {agreement.dealType === DealType.RENTAL && agreement.rentalDetails && (
            <div className="card card--pad">
              <div className="section-title">Deposit & condition verification</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
                <div className="kv-row" style={{ borderBottom: 'none' }}>
                  <span className="kv-label">Rental fee</span>
                  <span className="kv-value">{agreement.rentalDetails.formattedFee} ETH</span>
                </div>
                <div className="kv-row" style={{ borderBottom: 'none' }}>
                  <span className="kv-label">Security deposit</span>
                  <span className="kv-value">{agreement.rentalDetails.formattedDeposit} ETH</span>
                </div>
                <div className="kv-row" style={{ borderBottom: 'none' }}>
                  <span className="kv-label">Dispute window</span>
                  <span className="kv-value">{formatTimeRemaining(agreement.deadline)}</span>
                </div>
              </div>

              <div className="photo-grid">
                <div className="photo-card">
                  <span className="photo-card__label">Pickup condition photo</span>
                  {agreement.pickupImageUrl || pickupPreview ? (
                    <img src={agreement.pickupImageUrl || pickupPreview} alt="Pickup condition" loading="lazy" decoding="async" />
                  ) : (
                    <label className="photo-card__empty" htmlFor="pickup-photo">
                      <Upload size={18} />
                      <span>Upload pickup photo</span>
                      <input
                        id="pickup-photo"
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => handlePhotoSelect(e, 'pickup')}
                      />
                    </label>
                  )}
                  <span className="photo-card__hash">
                    On-chain hash: {agreement.rentalDetails.pickupImageHash.slice(0, 18)}…
                  </span>
                  {agreement.status === Status.CREATED && (
                    <Button size="sm" onClick={confirmPickup}>
                      <FileCheck size={14} /> Confirm pickup & start rental
                    </Button>
                  )}
                </div>

                <div className="photo-card">
                  <span className="photo-card__label">Return condition photo</span>
                  {agreement.returnImageUrl || returnPreview ? (
                    <img src={agreement.returnImageUrl || returnPreview} alt="Return condition" loading="lazy" decoding="async" />
                  ) : (
                    <label className="photo-card__empty" htmlFor="return-photo">
                      <Upload size={18} />
                      <span>Upload return photo</span>
                      <input
                        id="return-photo"
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => handlePhotoSelect(e, 'return')}
                      />
                    </label>
                  )}
                  <span className="photo-card__hash">
                    On-chain hash: {agreement.rentalDetails.returnImageHash.slice(0, 18)}…
                  </span>
                  {agreement.status === Status.ACTIVE && (
                    <Button size="sm" onClick={confirmReturn}>
                      <FileCheck size={14} /> Confirm item return
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ---- Verified Delivery ---- */}
          {agreement.dealType === DealType.PURCHASE && agreement.purchaseDetails && (
            <div className="card card--pad">
              <div className="section-title">QR verification & tracking</div>
              <div className="qr-grid">
                {agreement.senderSecret ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <LegitQRCode
                      value={agreement.senderSecret}
                      title="Sender (pickup agent) QR"
                      subtitle="Scanned by the delivery agent at pickup"
                      badgeText="PICKUP PROOF"
                    />
                    {!agreement.purchaseDetails.pickedUp && (
                      <Button variant="secondary" size="sm" onClick={() => setActiveQRModal('sender')}>
                        <QrCode size={14} /> Scan pickup QR
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="qr-card">
                    <span className="qr-card__title">Sender (pickup agent) QR</span>
                    <span className="qr-card__hash">
                      Hash: {agreement.purchaseDetails.senderQRHash.slice(0, 20)}…
                    </span>
                    {!agreement.purchaseDetails.pickedUp && (
                      <Button variant="secondary" size="sm" onClick={() => setActiveQRModal('sender')}>
                        <QrCode size={14} /> Scan pickup QR
                      </Button>
                    )}
                  </div>
                )}

                {agreement.receiverSecret ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <LegitQRCode
                      value={agreement.receiverSecret}
                      title="Receiver (drop-off) QR"
                      subtitle="Scanning releases funds to seller automatically"
                      badgeText="RELEASE PROOF"
                    />
                    {agreement.purchaseDetails.pickedUp && !agreement.purchaseDetails.delivered && (
                      <Button size="sm" onClick={() => setActiveQRModal('receiver')}>
                        <QrCode size={14} /> Scan drop-off QR & release funds
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="qr-card">
                    <span className="qr-card__title">Receiver (drop-off) QR</span>
                    <span className="qr-card__hash">
                      Hash: {agreement.purchaseDetails.receiverQRHash.slice(0, 20)}…
                    </span>
                    {agreement.purchaseDetails.pickedUp && !agreement.purchaseDetails.delivered && (
                      <Button size="sm" onClick={() => setActiveQRModal('receiver')}>
                        <QrCode size={14} /> Scan drop-off QR & release funds
                      </Button>
                    )}
                  </div>
                )}
              </div>

              <div style={{ marginTop: 16 }}>
                <LiveMapTracker
                  agreementId={agreement.id}
                  itemTitle={agreement.title}
                  isPickedUp={agreement.purchaseDetails.pickedUp}
                  isDelivered={agreement.purchaseDetails.delivered}
                />
              </div>
            </div>
          )}

          {/* ---- Freelance ---- */}
          {agreement.dealType === DealType.FREELANCE && agreement.milestones && (
            <div className="card card--pad">
              <div className="section-title">Milestones</div>
              <div className="table-wrap">
                <table className="milestone-table">
                  <thead>
                    <tr>
                      <th scope="col">#</th>
                      <th scope="col">Milestone</th>
                      <th scope="col">Amount</th>
                      <th scope="col">Status</th>
                      <th scope="col">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {agreement.milestones.map((m) => (
                      <tr key={m.index}>
                        <td className="font-mono">{m.index + 1}</td>
                        <td>{m.description}</td>
                        <td className="amount">{m.formattedAmount} ETH</td>
                        <td>
                          {m.released ? (
                            <span className="badge badge--success">Released</span>
                          ) : m.approved ? (
                            <span className="badge badge--accent">Approved</span>
                          ) : m.submitted ? (
                            <span className="badge badge--info">Submitted</span>
                          ) : (
                            <span className="badge badge--neutral">In progress</span>
                          )}
                        </td>
                        <td>
                          <div className="actions">
                            {isPayee && !m.submitted && !m.released && (
                              <Button variant="secondary" size="sm" onClick={() => submitMilestone(m.index)}>
                                <Send size={13} /> Submit
                              </Button>
                            )}
                            {isPayer && m.submitted && !m.released && (
                              <Button size="sm" onClick={() => approveMilestone(m.index)}>
                                <CheckCircle2 size={13} /> Approve & release
                              </Button>
                            )}
                            {isPayee && m.submitted && !m.released && (
                              <Button variant="secondary" size="sm" onClick={() => claimMilestone(m.index)}>
                                <DollarSign size={13} /> Claim payout
                              </Button>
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

          {/* Raise dispute */}
          {!agreement.disputed && agreement.status !== Status.RELEASED && (
            <div className="action-bar">
              <Button variant="danger-ghost" onClick={raiseDispute}>
                <Scale size={15} /> Raise dispute
              </Button>
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                Funds stay locked until the dispute is resolved in the arbitration portal.
              </p>
            </div>
          )}
        </div>

        {/* Side column */}
        <aside className="detail-side" aria-label="Agreement summary">
          <div className="card card--pad">
            <div className="section-title">Summary</div>
            <div className="kv-list">
              <div className="kv-row">
                <span className="kv-label">Locked value</span>
                <span className="kv-value">{agreement.formattedAmount} ETH</span>
              </div>
              <div className="kv-row">
                <span className="kv-label">
                  <Clock size={13} /> Deadline
                </span>
                <span className="kv-value">{formatDate(agreement.deadline)}</span>
              </div>
              <div className="kv-row">
                <span className="kv-label">Your role</span>
                <span className="kv-value">
                  {isPayer ? 'Payer' : isPayee ? 'Payee' : 'Observer'}
                </span>
              </div>
              {agreement.disputed && (
                <div className="kv-row">
                  <span className="kv-label">
                    <AlertTriangle size={13} /> Dispute
                  </span>
                  <span className="kv-value">
                    <Link
                      to={`/dispute/${agreement.id}`}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--danger)', fontWeight: 600 }}
                    >
                      Open portal <ArrowUpRight size={13} />
                    </Link>
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="card card--pad">
            <div className="section-title">On-chain</div>
            <div className="kv-list">
              <div className="kv-row">
                <span className="kv-label">
                  <FileText size={13} /> Agreement ID
                </span>
                <span className="kv-value font-mono">#{agreement.id}</span>
              </div>
              <div className="kv-row">
                <span className="kv-label">
                  <Landmark size={13} /> Network
                </span>
                <span className="kv-value">Sepolia</span>
              </div>
              <div className="kv-row" style={{ alignItems: 'flex-start' }}>
                <span className="kv-label">Contract</span>
                <span className="kv-value" style={{ fontSize: 12.5 }}>
                  <span className="font-mono">{shortenAddress(CONTRACT_ADDRESS, 6)}</span>{' '}
                  <a
                    href={`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="View contract on Etherscan"
                    style={{ color: 'var(--info)', display: 'inline-flex', verticalAlign: 'middle' }}
                  >
                    <ExternalLink size={12} />
                  </a>
                </span>
              </div>
            </div>
          </div>

          {agreement.dealType === DealType.RENTAL && agreement.rentalDetails && agreement.status === Status.RETURNED && !agreement.disputed && (
            <Button block onClick={claimDeposit}>
              <DollarSign size={15} /> Claim deposit ({agreement.rentalDetails.formattedDeposit} ETH)
            </Button>
          )}
        </aside>
      </div>

      {activeQRModal && (
        <QRScannerModal
          isOpen={!!activeQRModal}
          onClose={() => setActiveQRModal(null)}
          agreementId={agreement.id}
          agreementNumber={agreementNumber}
          scanType={activeQRModal}
        />
      )}

      <ConfirmModal
        open={!!confirmAction}
        action={confirmAction}
        loading={confirming}
        onCancel={cancel}
        onConfirm={handleConfirm}
      />
    </main>
  );
};
