import React, { useState } from 'react';
import { Web3Provider, useWeb3 } from './context/Web3Context';
import { Header } from './components/Header';
import { DashboardStats } from './components/DashboardStats';
import { AgreementCard } from './components/AgreementCard';
import { CreateAgreementModal } from './components/CreateAgreementModal';
import { AgreementDetailModal } from './components/AgreementDetailModal';
import { DisputePortal } from './components/DisputePortal';
import { ToastContainer } from './components/Toast';
import { DealType, DEAL_TYPE_LABELS, Status } from './config/contract';
import { Agreement } from './types/trustlock';
import {
  ShieldCheck,
  PlusCircle,
  Search,
  Scale,
  Shield,
  Truck,
  Briefcase,
  Grid,
  Sparkles,
  RefreshCw,
  FolderOpen
} from 'lucide-react';

const DashboardContent: React.FC = () => {
  const { agreements, loadingAgreements, account, activeRole } = useWeb3();

  const [activeTab, setActiveTab] = useState<'all' | 'rentals' | 'purchases' | 'freelance' | 'disputes'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedAgreement, setSelectedAgreement] = useState<Agreement | null>(null);

  // Filter logic
  const filteredAgreements = agreements.filter((a) => {
    // 1. Deal type tab filter
    if (activeTab === 'rentals' && a.dealType !== DealType.RENTAL) return false;
    if (activeTab === 'purchases' && a.dealType !== DealType.PURCHASE) return false;
    if (activeTab === 'freelance' && a.dealType !== DealType.FREELANCE) return false;

    // 2. Role filter
    if (account) {
      const userAddr = account.toLowerCase();
      if (activeRole === 'payer' && a.payer.toLowerCase() !== userAddr) return false;
      if (activeRole === 'payee' && a.payee.toLowerCase() !== userAddr) return false;
    }

    // 3. Status filter
    if (statusFilter !== 'all' && a.status !== parseInt(statusFilter)) return false;

    // 4. Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const titleMatch = (a.title || '').toLowerCase().includes(q);
      const idMatch = a.id.toString().includes(q);
      const payerMatch = a.payer.toLowerCase().includes(q);
      const payeeMatch = a.payee.toLowerCase().includes(q);
      return titleMatch || idMatch || payerMatch || payeeMatch;
    }

    return true;
  });

  return (
    <div className="app-layout">
      <Header onOpenCreateModal={() => setIsCreateModalOpen(true)} />

      <main className="main-container">
        {/* Top Hero Banner */}
        <section className="hero-banner">
          <div className="hero-content">
            <div className="hero-tag">
              <Sparkles size={14} className="text-emerald" />
              <span>EAG Hackathon 2026 — Shared Escrow Engine</span>
            </div>
            <h2 className="hero-heading">
              Don't send money to a person. <br />
              <span className="gradient-text">Send it to code that only releases when both sides keep their word.</span>
            </h2>
            <p className="hero-subtext">
              TrustLock secures rentals, e-commerce deliveries, and freelance milestone contracts with on-chain Ethereum cryptographic guarantees.
            </p>
          </div>

          <div className="hero-actions">
            <button className="btn-primary btn-hero" onClick={() => setIsCreateModalOpen(true)}>
              <PlusCircle size={20} />
              <span>Create Escrow Deal</span>
            </button>
          </div>
        </section>

        {/* Live Metrics Grid */}
        <DashboardStats />

        {/* Navigation & Controls Bar */}
        <section className="controls-bar">
          <div className="category-tabs">
            <button
              className={`cat-tab ${activeTab === 'all' ? 'active' : ''}`}
              onClick={() => setActiveTab('all')}
            >
              <Grid size={16} />
              <span>All Agreements</span>
            </button>
            <button
              className={`cat-tab ${activeTab === 'rentals' ? 'active' : ''}`}
              onClick={() => setActiveTab('rentals')}
            >
              <Shield size={16} className="text-emerald" />
              <span>SafeRent</span>
            </button>
            <button
              className={`cat-tab ${activeTab === 'purchases' ? 'active' : ''}`}
              onClick={() => setActiveTab('purchases')}
            >
              <Truck size={16} className="text-amber" />
              <span>Verified Delivery</span>
            </button>
            <button
              className={`cat-tab ${activeTab === 'freelance' ? 'active' : ''}`}
              onClick={() => setActiveTab('freelance')}
            >
              <Briefcase size={16} className="text-purple" />
              <span>Freelance Escrow</span>
            </button>
            <button
              className={`cat-tab cat-tab-disputes ${activeTab === 'disputes' ? 'active' : ''}`}
              onClick={() => setActiveTab('disputes')}
            >
              <Scale size={16} className="text-rose" />
              <span>Arbiter Portal</span>
            </button>
          </div>

          {activeTab !== 'disputes' && (
            <div className="filter-controls">
              <div className="search-box">
                <Search size={16} className="search-icon" />
                <input
                  type="text"
                  placeholder="Search by title, ID, or wallet..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="status-select"
              >
                <option value="all">All Statuses</option>
                <option value="0">Created</option>
                <option value="1">Active</option>
                <option value="2">In Transit</option>
                <option value="3">Delivered</option>
                <option value="4">Returned</option>
                <option value="5">Disputed</option>
                <option value="7">Released</option>
              </select>
            </div>
          )}
        </section>

        {/* Content View: Arbiter Center vs Agreements Grid */}
        {activeTab === 'disputes' ? (
          <DisputePortal />
        ) : (
          <section className="agreements-section">
            {loadingAgreements ? (
              <div className="loading-state-box">
                <RefreshCw size={32} className="spin text-emerald" />
                <p>Loading smart contract escrows from Ethereum...</p>
              </div>
            ) : filteredAgreements.length > 0 ? (
              <div className="agreements-grid">
                {filteredAgreements.map((agreement) => (
                  <AgreementCard
                    key={agreement.id}
                    agreement={agreement}
                    onSelect={(a) => setSelectedAgreement(a)}
                    currentUserAddress={account}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state-box">
                <FolderOpen size={48} className="text-muted" />
                <h3>No Agreements Found</h3>
                <p>
                  {agreements.length === 0
                    ? 'No escrow agreements have been deployed to the smart contract yet.'
                    : 'No agreements match your active search or filter criteria.'}
                </p>
                <button
                  className="btn-primary mt-4"
                  onClick={() => setIsCreateModalOpen(true)}
                >
                  <PlusCircle size={18} /> Create New Escrow Deal
                </button>
              </div>
            )}
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <div className="footer-container">
          <div className="footer-brand">
            <ShieldCheck size={20} className="text-emerald" />
            <span>TrustLock Escrow Protocol</span>
          </div>
          <p className="footer-copy">
            Contract Address: <span className="font-mono">0x92B5c4bE63697b0b2b66023f05ef1DfF1eAca489</span> | Built for EAG Hackathon 2026
          </p>
        </div>
      </footer>

      {/* Modals & Toasts */}
      <CreateAgreementModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />

      <AgreementDetailModal
        agreement={selectedAgreement}
        onClose={() => setSelectedAgreement(null)}
      />

      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <Web3Provider>
      <DashboardContent />
    </Web3Provider>
  );
}

export default App;
