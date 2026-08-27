import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import { DealType, DEAL_TYPE_LABELS, Status } from '../config/contract';
import { AgreementCard } from '../components/agreements/AgreementCard';
import { DashboardStats } from '../components/DashboardStats';
import { EmptyState } from '../components/shared/EmptyState';
import { ScrollProgressBar } from '../components/shared/ScrollProgressBar';
import { StatusBadge } from '../components/shared/StatusBadge';
import { shortenAddress } from '../utils/crypto';
import {
  Search,
  Grid,
  Shield,
  Truck,
  Briefcase,
  Scale,
  FolderOpen,
  PlusCircle,
  ArrowUpRight,
  RefreshCw,
} from 'lucide-react';

type Tab = 'all' | 'rentals' | 'purchases' | 'freelance' | 'disputes';

export const DashboardPage: React.FC = () => {
  const { userAgreements, loadingAgreements, account, profile, refreshAgreements, isArbiter } = useWeb3();
  const [activeTab, setActiveTab] = useState<Tab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'payer' | 'payee'>('all');

  // Mobile floating (+) button — tap once to reveal the "New agreement" label,
  // tap again to navigate. Tracked against the same 768px CSS breakpoint.
  const [fabRevealed, setFabRevealed] = useState(false);
  const [isMobileFab, setIsMobileFab] = useState(() => window.matchMedia('(max-width: 768px)').matches);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const onChange = (e: MediaQueryListEvent) => {
      setIsMobileFab(e.matches);
      if (!e.matches) setFabRevealed(false);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // The horizontally scrollable category-tab row — drives the mobile scroll-progress bar.
  const tabsRef = useRef<HTMLDivElement>(null);

  // Keep the selected tab fully visible: when the row overflows on small screens,
  // scroll the active tab into the center of the pill.
  useEffect(() => {
    const el = tabsRef.current;
    if (!el) return;
    const active = el.querySelector<HTMLElement>('.cat-tab--active');
    if (!active) return;
    const containerRect = el.getBoundingClientRect();
    const tabRect = active.getBoundingClientRect();
    const targetLeft =
      el.scrollLeft + (tabRect.left - containerRect.left) - (containerRect.width - tabRect.width) / 2;
    el.scrollTo({ left: targetLeft, behavior: 'smooth' });
  }, [activeTab]);

  // Collapse the revealed label when tapping anywhere else.
  useEffect(() => {
    if (!isMobileFab || !fabRevealed) return;
    const onDocClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && !t.closest('.dash-create-btn')) setFabRevealed(false);
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, [isMobileFab, fabRevealed]);

  const disputed = useMemo(() => userAgreements.filter((a) => a.disputed || a.status === Status.DISPUTED), [userAgreements]);

  const filtered = useMemo(() => {
    return userAgreements.filter((a) => {
      if (activeTab === 'rentals' && a.dealType !== DealType.RENTAL) return false;
      if (activeTab === 'purchases' && a.dealType !== DealType.PURCHASE) return false;
      if (activeTab === 'freelance' && a.dealType !== DealType.FREELANCE) return false;
      if (account && roleFilter === 'payer' && a.payer.toLowerCase() !== account.toLowerCase()) return false;
      if (account && roleFilter === 'payee' && a.payee.toLowerCase() !== account.toLowerCase()) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = (a.title || '').toLowerCase().includes(q);
        const idMatch = a.id.toString().includes(q);
        const accountSeqMatch = a.accountSeq !== undefined && a.accountSeq.toString().includes(q);
        const payerMatch = a.payer.toLowerCase().includes(q);
        const payeeMatch = a.payee.toLowerCase().includes(q);
        return titleMatch || idMatch || accountSeqMatch || payerMatch || payeeMatch;
      }
      return true;
    });
  }, [userAgreements, activeTab, searchQuery, roleFilter, account]);

  // The empty state already carries a "Create your first agreement" CTA — hide
  // the floating button on mobile so there aren't two create buttons on screen.
  const showEmptyCta = activeTab !== 'disputes' && !loadingAgreements && filtered.length === 0;

  const TABS: { key: Tab; label: string; icon: React.ReactNode; disputes?: boolean }[] = [
    { key: 'all', label: 'All agreements', icon: <Grid size={15} /> },
    { key: 'rentals', label: 'SafeRent', icon: <Shield size={15} /> },
    { key: 'purchases', label: 'Verified Delivery', icon: <Truck size={15} /> },
    { key: 'freelance', label: 'Freelance Escrow', icon: <Briefcase size={15} /> },
    { key: 'disputes', label: `Disputes (${disputed.length})`, icon: <Scale size={15} /> },
  ];

  return (
    <main className="tl-container tl-page">
      <div className="dash-hello">
        <div>
          <h1>Hello, @{profile?.username || 'there'}.</h1>
          <div className="dash-hello__sub">
            <span>Connected as</span>
            <span className="wallet-chip">{account ? shortenAddress(account, 6) : '—'}</span>
            <span>· Sepolia testnet</span>
          </div>
        </div>
        {!(isMobileFab && showEmptyCta) && (
          <Link
            to="/create"
            aria-label="New agreement"
            className={`btn btn--primary dash-create-btn${fabRevealed ? ' dash-create-btn--revealed' : ''}`}
            onClick={(e) => {
              if (isMobileFab && !fabRevealed) {
                e.preventDefault();
                setFabRevealed(true);
              }
            }}
          >
            <PlusCircle size={18} /> <span className="dash-create-btn__label">New agreement</span>
          </Link>
        )}
      </div>

      <DashboardStats />

      <div className="controls-bar">
        <div className="controls-bar__tabs-wrap">
          <div className="category-tabs" ref={tabsRef} aria-label="Agreement categories">
            {TABS.map((t) => (
              <button
                key={t.key}
                aria-pressed={activeTab === t.key}
                className={`cat-tab ${activeTab === t.key ? 'cat-tab--active' : ''}`}
                onClick={() => setActiveTab(t.key)}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
          </div>
          {/* Mobile-only indicator: shows the row swipes and where you are in it. */}
          <ScrollProgressBar targetRef={tabsRef} />
        </div>

        {activeTab === 'disputes' ? (
          isArbiter ? (
            <Link to="/arbiter" className="btn btn--secondary btn--sm">
              <Scale size={14} /> Open arbitration portal
            </Link>
          ) : null
        ) : (
          <div className="filter-controls">
            <span className="field__select" style={{ width: 'auto', fontWeight: 600, color: 'var(--accent)', cursor: 'default', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              🔒 My agreements ({userAgreements.length})
            </span>
            <div className="search-box">
              <Search size={15} className="search-box__icon" />
              <input
                className="field__input"
                type="search"
                placeholder="Search title, ID, or wallet…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search agreements"
              />
            </div>
            <select
              className="field__select"
              style={{ width: 'auto' }}
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as 'all' | 'payer' | 'payee')}
              aria-label="Filter by my role"
            >
              <option value="all">All roles</option>
              <option value="payer">I'm the payer</option>
              <option value="payee">I'm the payee</option>
            </select>
          </div>
        )}
      </div>

      {activeTab === 'disputes' ? (
        disputed.length === 0 ? (
          <EmptyState
            icon={<Scale size={22} />}
            title="No active disputes"
            description="All agreements are running smoothly. Raised disputes appear here and open in the arbitration portal."
            action={
              isArbiter ? (
                <Link to="/arbiter" className="btn btn--secondary btn--sm">
                  <Scale size={14} /> Open arbitration portal
                </Link>
              ) : undefined
            }
          />
        ) : (
          <div className="agreements-grid">
            {disputed.map((a) => (
              <Link key={a.id} to={`/dispute/${a.id}`} className="acard" aria-label={`Open dispute for agreement ${a.accountSeq ?? a.id}`}>
                <div className="acard__top">
                  <span className="acard__type">
                    <span className="acard__type-icon" style={{ color: 'var(--danger)' }}>
                      <Scale size={14} />
                    </span>
                    {DEAL_TYPE_LABELS[a.dealType]}
                  </span>
                  <StatusBadge status={a.status} disputed />
                </div>
                <h3 className="acard__title">{a.title || `Agreement #${a.accountSeq ?? a.id}`}</h3>
                <div className="acard__amount">
                  <span className="acard__amount-label">Locked value</span>
                  <span className="acard__amount-value">{a.formattedAmount}</span>
                  <span className="acard__amount-unit">ETH</span>
                </div>
                <div className="acard__meta">
                  <span>Dispute requires arbitration</span>
                  <span className="acard__action">
                    Open arbitration <ArrowUpRight size={13} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )
      ) : loadingAgreements ? (
        <div className="loading-state" role="status">
          <span className="loading-state__spinner" aria-hidden="true" />
          <span>Loading escrow agreements from Ethereum…</span>
        </div>
      ) : filtered.length > 0 ? (
        <div className="agreements-grid">
          {filtered.map((a) => (
            <AgreementCard key={a.id} agreement={a} currentUserAddress={account} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<FolderOpen size={22} />}
          title={userAgreements.length === 0 ? 'No agreements yet' : 'No matches'}
          description={
            userAgreements.length === 0
              ? 'No escrow agreements linked to your wallet yet. Create the first one.'
              : 'Nothing matches your search or filters.'
          }
          action={
            <Link to="/create" className="btn btn--primary">
              <PlusCircle size={16} /> Create your first agreement
            </Link>
          }
        />
      )}

      <div className="dash-refresh" style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
        <button className="btn btn--ghost btn--sm" onClick={refreshAgreements} disabled={loadingAgreements}>
          {loadingAgreements ? <span className="btn__spinner" aria-hidden="true" /> : <RefreshCw size={13} />}
          Refresh from chain
        </button>
      </div>
    </main>
  );
};
