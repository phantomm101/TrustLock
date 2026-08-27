import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DealType, DEAL_TYPE_DESCRIPTIONS, DEAL_TYPE_THEME } from '../config/contract';
import { RentalForm } from '../components/agreements/RentalForm';
import { PurchaseForm } from '../components/agreements/PurchaseForm';
import { FreelanceForm } from '../components/agreements/FreelanceForm';
import { ConfirmModal } from '../components/shared/ConfirmModal';
import { ScrollProgressBar } from '../components/shared/ScrollProgressBar';
import { useConfirm } from '../components/shared/useConfirm';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Shield, Truck, Briefcase, Fuel } from 'lucide-react';

const TYPES: { key: DealType; name: string; desc: string; icon: React.ReactNode }[] = [
  { key: DealType.RENTAL, name: 'SafeRent', desc: 'Rentals & deposits', icon: <Shield size={17} /> },
  { key: DealType.PURCHASE, name: 'Verified Delivery', desc: 'Purchases & QR delivery', icon: <Truck size={17} /> },
  { key: DealType.FREELANCE, name: 'Freelance Escrow', desc: 'Milestone payments', icon: <Briefcase size={17} /> },
];

/** Per-product presentation used once the page is locked to a single type. */
const TYPE_THEME: Record<DealType, { name: string; use: string; icon: React.ReactNode; desc: string }> = {
  [DealType.RENTAL]: {
    name: 'SafeRent',
    use: 'Rentals & deposits',
    icon: <Shield size={17} />,
    desc: 'Lock a rental fee plus a security deposit in escrow. The deposit is returned only when the item comes back undamaged.',
  },
  [DealType.PURCHASE]: {
    name: 'Verified Delivery',
    use: 'Purchases & e-commerce',
    icon: <Truck size={17} />,
    desc: 'Lock the purchase price in escrow. Funds release to the seller only when the delivery QR is scanned at drop-off.',
  },
  [DealType.FREELANCE]: {
    name: 'Freelance Escrow',
    use: 'Milestone payments',
    icon: <Briefcase size={17} />,
    desc: 'Lock milestone payments up front. Each milestone releases only after your on-chain approval.',
  },
};

const TYPE_FROM_QUERY: Record<string, DealType> = {
  rental: DealType.RENTAL,
  purchase: DealType.PURCHASE,
  freelance: DealType.FREELANCE,
};

const TYPE_TO_QUERY = DEAL_TYPE_THEME;

export const CreateAgreementPage: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const initial = TYPE_FROM_QUERY[params.get('type') || ''] ?? DealType.RENTAL;
  const [dealType, setDealType] = useState<DealType>(initial);
  // Once the user picks a product line, the other options disappear and the
  // choice is locked — only leaving the page changes it.
  const [locked, setLocked] = useState<boolean>(() => {
    const raw = params.get('type');
    return raw !== null && TYPE_FROM_QUERY[raw] !== undefined;
  });
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  // Presentation for the locked (single-product) view — follows the active type.
  const meta = TYPE_THEME[dealType];

  // Make the tab announce which product page you're on.
  useDocumentTitle(locked ? `Create a ${meta.name} agreement · TrustLock` : 'Create an escrow · TrustLock');
  // The swipeable product-type row — drives the mobile scroll-progress bar.
  const typeTabsRef = useRef<HTMLDivElement>(null);
  const [formDirty, setFormDirty] = useState(false);
  const { action: confirmAction, confirming, confirm, cancel, handleConfirm } = useConfirm();

  // The type currently rendered (stays in sync with the URL bar on cancel).
  const appliedTypeRef = useRef<DealType>(initial);
  // Latest dirty state — read inside the URL-change effect without stale closures.
  const dirtyRef = useRef(false);
  dirtyRef.current = title.trim() !== '' || description.trim() !== '' || formDirty;
  const pendingTypeRef = useRef<DealType | null>(null);

  // Keep a stable handle on confirm() (recreated each render by useConfirm).
  const confirmRef = useRef(confirm);
  useEffect(() => {
    confirmRef.current = confirm;
  });

  const selectType = (key: DealType) => {
    appliedTypeRef.current = key;
    setDealType(key);
    setLocked(true);
  };

  // Footer "Product" links retarget ?type= while this page is mounted. Switch when
  // the form is untouched; otherwise ask before discarding the entered details.
  useEffect(() => {
    const raw = params.get('type');
    const nextType = raw ? TYPE_FROM_QUERY[raw] : undefined;
    if (nextType === undefined || nextType === appliedTypeRef.current) return;

    const applySwitch = () => {
      appliedTypeRef.current = nextType;
      pendingTypeRef.current = null;
      setDealType(nextType);
      setLocked(true);
      // The modal warns these are lost on switch — make it true. The new form
      // mounts fresh and reports its own (clean) dirty state.
      setTitle('');
      setDescription('');
      setFormDirty(false);
    };

    if (!dirtyRef.current) {
      applySwitch();
      return;
    }

    pendingTypeRef.current = nextType;
    confirmRef.current({
      title: 'Switch agreement type?',
      subtitle: 'Your current form is not empty',
      description: 'Switching to another product line will clear the details you have started filling in.',
      confirmLabel: 'Switch type',
      danger: true,
      dangerNote: 'Your unsaved details will be lost.',
      run: async () => applySwitch(),
    });
  }, [params]);

  const handleCancelSwitch = () => {
    cancel();
    // Keep the URL in line with the type still on screen.
    if (pendingTypeRef.current !== null) {
      pendingTypeRef.current = null;
      setParams({ type: TYPE_TO_QUERY[appliedTypeRef.current] }, { replace: true });
    }
  };

  return (
    <main className={`tl-container tl-page deal-theme deal-theme--${TYPE_TO_QUERY[dealType]}`}>
      <div className="page-head">
        <div className="page-head__eyebrow">
          {locked ? `${meta.name} · ${meta.use}` : 'New agreement'}
        </div>
        <h1>{locked ? `Create a ${meta.name} agreement` : 'Create an escrow'}</h1>
        <p>
          {locked
            ? meta.desc
            : 'Choose a product line. Your funds are locked in the TrustLock contract and only released when the agreed conditions are met on-chain.'}
        </p>
      </div>

      <div className="create-layout">
        <div className="create-main">
          {locked ? (
            <div className="deal-banner" role="status">
              <span className="deal-banner__icon">{meta.icon}</span>
              <span className="deal-banner__body">
                <span className="deal-banner__name">{meta.name}</span>
                <span className="deal-banner__hint">
                  This page is locked to {meta.name} — no other product types are shown.
                </span>
              </span>
            </div>
          ) : (
            <div className="type-tabs-wrap">
              <div className="type-tabs" ref={typeTabsRef} aria-label="Agreement type">
                {TYPES.map((t) => (
                  <button
                    key={t.key}
                    aria-pressed={dealType === t.key}
                    className={`type-tab ${dealType === t.key ? 'type-tab--active' : ''}`}
                    onClick={() => selectType(t.key)}
                  >
                    <span className="type-tab__icon">{t.icon}</span>
                    <span>
                      <span className="type-tab__name">{t.name}</span>
                      <span className="type-tab__desc">{t.desc}</span>
                    </span>
                  </button>
                ))}
              </div>
              {/* Mobile-only indicator: shows the row swipes and where you are in it. */}
              <ScrollProgressBar targetRef={typeTabsRef} />
            </div>
          )}

          <div className="card card--pad">
            <div className="field" style={{ marginBottom: 16 }}>
              <label className="field__label" htmlFor="agreement-title">
                {dealType === DealType.RENTAL
                  ? 'Item name'
                  : dealType === DealType.PURCHASE
                    ? 'Product'
                    : 'Project title'}{' '}
                *
              </label>
              <input
                id="agreement-title"
                className="field__input"
                placeholder={
                  dealType === DealType.RENTAL
                    ? 'e.g. BMW X5 rental for 3 days'
                    : dealType === DealType.PURCHASE
                      ? 'e.g. iPhone 15 Pro Max purchase'
                      : 'e.g. Full-stack web app development'
                }
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="field" style={{ marginBottom: 18 }}>
              <label className="field__label" htmlFor="agreement-description">
                Description & terms
              </label>
              <textarea
                id="agreement-description"
                className="field__textarea"
                rows={3}
                placeholder="Key requirements, condition guidelines, or delivery expectations…"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {dealType === DealType.RENTAL && <RentalForm title={title} description={description} onDirtyChange={setFormDirty} />}
            {dealType === DealType.PURCHASE && <PurchaseForm title={title} description={description} onDirtyChange={setFormDirty} />}
            {dealType === DealType.FREELANCE && <FreelanceForm title={title} description={description} onDirtyChange={setFormDirty} />}
          </div>
        </div>

        <aside className="create-side" aria-label="What happens next">
          <div className="summary-box">
            <h3>{TYPES.find((t) => t.key === dealType)?.name}</h3>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 10 }}>
              {DEAL_TYPE_DESCRIPTIONS[dealType]}
            </p>
            <div className="summary-row">
              <span>Network</span>
              <span className="summary-value">Sepolia</span>
            </div>
            <div className="summary-row">
              <span>Release condition</span>
              <span className="summary-value">
                {dealType === DealType.RENTAL
                  ? 'Item returned'
                  : dealType === DealType.PURCHASE
                    ? 'Delivery QR scanned'
                    : 'Milestone approved'}
              </span>
            </div>
            <div className="summary-row summary-row--total">
              <span>You deposit</span>
              <span className="summary-value summary-value--total">
                {dealType === DealType.RENTAL
                  ? 'Fee + deposit'
                  : dealType === DealType.PURCHASE
                    ? 'Full price'
                    : 'All milestones'}
              </span>
            </div>
            <div className="summary-row" style={{ borderTop: '1px solid var(--border)', marginTop: 4 }}>
              <span className="summary-value" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)' }}>
                <Fuel size={13} /> Gas not included
              </span>
            </div>
          </div>

          <div className="terms-banner">
            <Shield size={17} aria-hidden="true" style={{ flex: 'none', marginTop: 1 }} />
            <span>
              Funds go to the contract — never directly to the other party. If both sides keep their word, the contract
              releases them automatically.
            </span>
          </div>
        </aside>
      </div>

      <ConfirmModal
        open={!!confirmAction}
        action={confirmAction}
        loading={confirming}
        onCancel={handleCancelSwitch}
        onConfirm={handleConfirm}
      />
    </main>
  );
};
