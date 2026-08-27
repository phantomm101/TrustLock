import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import { Button } from '../components/shared/Button';
import { AccountPickerModal } from '../components/shared/AccountPickerModal';
import { ProfileSetup } from '../components/auth/ProfileSetup';
import { Footer } from '../components/layout/Footer';
import { MarketingNav } from '../components/layout/MarketingNav';
import {
  Wallet,
  PenLine,
  CheckCircle2,
  Lock,
  Fingerprint,
  ShieldCheck as ShieldIcon,
} from 'lucide-react';

export const ConnectPage: React.FC = () => {
  const {
    account,
    authStatus,
    profile,
    connectWallet,
    signAuthMessage,
    pendingAccounts,
    selectConnectAccount,
    cancelAccountSelection,
  } = useWeb3();
  const navigate = useNavigate();

  // Authenticated users with a profile go back to where they were heading (e.g.
  // the SafeRent page from the product dropdown) — otherwise the dashboard.
  useEffect(() => {
    if (authStatus !== 'verified' || !profile) return;
    const destination = sessionStorage.getItem('tl_redirect');
    sessionStorage.removeItem('tl_redirect');
    navigate(destination || '/dashboard', { replace: true });
  }, [authStatus, profile, navigate]);

  const stepDone = (index: number) => {
    if (index === 1) return !!account;
    if (index === 2) return authStatus === 'verified';
    return false;
  };
  const stepCurrent = (index: number) => {
    if (index === 1) return !account;
    if (index === 2) return !!account && authStatus !== 'verified';
    if (index === 3) return authStatus === 'verified' && !profile;
    return false;
  };

  const metaMaskInstalled = typeof window !== 'undefined' && !!window.ethereum;

  return (
    <>
      <MarketingNav variant="light" compact />

      <main className="tl-container connect-layout">
        {/* Left: positioning copy */}
        <div className="connect-copy">
          <h1>Welcome to TrustLock.</h1>
          <p>
            Sign in with your wallet — no passwords, no emails. Just a free signature that proves you own the address
            and unlocks your on-chain history.
          </p>
          <div className="connect-list">
            <div className="connect-list__item">
              <CheckCircle2 size={17} />
              <span>
                <strong>Your wallet address is your identity.</strong> Your username is only a display label you can
                set after signing in.
              </span>
            </div>
            <div className="connect-list__item">
              <Fingerprint size={17} />
              <span>
                <strong>Signing in is a signature request, not a transaction.</strong> It never spends gas and never
                moves funds.
              </span>
            </div>
            <div className="connect-list__item">
              <Lock size={17} />
              <span>
                <strong>Non-custodial authentication.</strong> TrustLock never holds, requests, or stores your private
                keys or seed phrase. Funds only ever sit in the escrow contract.
              </span>
            </div>
            <div className="connect-list__item">
              <ShieldIcon size={17} />
              <span>
                <strong>Runs on Sepolia testnet.</strong> Real contract, test funds — safe to explore.
              </span>
            </div>
          </div>
        </div>

        {/* Right: auth card */}
        <div className="connect-card">
          <h2>{account ? 'Verify your identity' : 'Connect your wallet'}</h2>
          <p className="connect-card__sub">
            {account
              ? 'Confirm you own this wallet by signing a free verification message.'
              : 'Connect MetaMask to get started. No account creation needed.'}
          </p>

          <div className="connect-steps">
            {/* Step 1: connect */}
            <div className={`conn-step ${stepDone(1) ? 'conn-step--done' : stepCurrent(1) ? 'conn-step--current' : ''}`}>
              <span className="conn-step__num">{stepDone(1) ? '✓' : '1'}</span>
              <div>
                <div className="conn-step__title">Connect MetaMask</div>
                <div className="conn-step__desc">Approve the connection request in your wallet.</div>
              </div>
            </div>
            {!account && (
              <div className="conn-step__body">
                {!metaMaskInstalled ? (
                  <div className="field">
                    <p className="field__hint" style={{ marginBottom: 10 }}>
                      MetaMask was not detected. Install it, then refresh this page.
                    </p>
                    <Button
                      variant="secondary"
                      block
                      onClick={() => window.open('https://metamask.io/download/', '_blank', 'noopener')}
                    >
                      <Wallet size={16} /> Install MetaMask
                    </Button>
                  </div>
                ) : (
                  <Button block onClick={() => connectWallet()}>
                    <Wallet size={16} /> Connect MetaMask
                  </Button>
                )}
              </div>
            )}

            {/* Step 2: signature */}
            {account && (
              <>
                <div className={`conn-step ${stepDone(2) ? 'conn-step--done' : stepCurrent(2) ? 'conn-step--current' : ''}`}>
                  <span className="conn-step__num">{stepDone(2) ? '✓' : '2'}</span>
                  <div>
                    <div className="conn-step__title">Sign verification message</div>
                    <div className="conn-step__desc">A signature request — free, no gas, moves no funds.</div>
                  </div>
                </div>
                {!stepDone(2) && (
                  <div className="conn-step__body">
                    <Button block onClick={() => signAuthMessage()} loading={authStatus === 'signing'}>
                      <PenLine size={16} /> {authStatus === 'signing' ? 'Waiting for signature…' : 'Sign message'}
                    </Button>
                    <div className="signature-note">
                      <Lock size={15} aria-hidden="true" />
                      <span>
                        This proves you control your address. It is a signature request — never a transaction, and it
                        does not spend gas.
                      </span>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Step 3: username for new users */}
            {authStatus === 'verified' && !profile && (
              <>
                <div className="conn-step conn-step--current">
                  <span className="conn-step__num">3</span>
                  <div>
                    <div className="conn-step__title">Choose your username</div>
                    <div className="conn-step__desc">First time here — pick a display label.</div>
                  </div>
                </div>
                <ProfileSetup />
              </>
            )}
          </div>

          <p className="connect-footer-note">
            <Lock size={13} /> Non-custodial · Sepolia testnet · Sessions last 3 hours
          </p>
        </div>
      </main>

      <Footer />

      <AccountPickerModal
        accounts={pendingAccounts}
        onSelect={selectConnectAccount}
        onCancel={cancelAccountSelection}
      />
    </>
  );
};
