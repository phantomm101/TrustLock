import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Web3Provider, useWeb3 } from './context/Web3Context';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { ToastContainer } from './components/Toast';
import { TxStatusBanner } from './components/shared/TxStatusBanner';
import { RouteErrorBoundary } from './components/shared/RouteErrorBoundary';
import { NotFound } from './pages/NotFoundPage';
import { AlertTriangle } from 'lucide-react';

// Route-level code splitting: page-only libs (html5-qrcode, qrcode.react) load on demand.
// lazyWithRetry makes chunk loading resilient: transient failures retry, and a stale
// cached chunk from an old deploy triggers one hard reload before giving up.
const lazyWithRetry = <T extends React.ComponentType<any>>(factory: () => Promise<{ default: T }>) => {
  let attempts = 0;
  return lazy(() =>
    factory().catch(async (err) => {
      attempts += 1;
      if (attempts < 3) {
        // Transient network failure — back off briefly and try again.
        await new Promise((r) => setTimeout(r, 400 * attempts));
        return factory();
      }
      // Persistent failure usually means this browser cached an old build. Reload
      // at most once per session to pick up the fresh index.html + chunks; if it
      // still fails, surface the error boundary instead of looping forever.
      if (!sessionStorage.getItem('tl_chunk_reloaded')) {
        sessionStorage.setItem('tl_chunk_reloaded', '1');
        window.location.reload();
      }
      return Promise.reject(err);
    })
  );
};

const Landing = lazyWithRetry(() => import('./pages/Landing').then((m) => ({ default: m.Landing })));
const ConnectPage = lazyWithRetry(() => import('./pages/ConnectPage').then((m) => ({ default: m.ConnectPage })));
const DashboardPage = lazyWithRetry(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const CreateAgreementPage = lazyWithRetry(() => import('./pages/CreateAgreementPage').then((m) => ({ default: m.CreateAgreementPage })));
const AgreementDetailPage = lazyWithRetry(() => import('./pages/AgreementDetailPage').then((m) => ({ default: m.AgreementDetailPage })));
const DisputePage = lazyWithRetry(() => import('./pages/DisputePage').then((m) => ({ default: m.DisputePage })));
const ArbiterPortalPage = lazyWithRetry(() => import('./pages/ArbiterPortalPage').then((m) => ({ default: m.ArbiterPortalPage })));
const ProfilePage = lazyWithRetry(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));

/** Only authenticated (wallet + signature + profile) users pass. */
const Protected: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { authStatus } = useWeb3();
  const location = useLocation();

  // Remember where the user was heading so the connect flow can send them straight
  // back there (e.g. SafeRent from the product dropdown) instead of the dashboard.
  useEffect(() => {
    if (authStatus !== 'verified') {
      sessionStorage.setItem('tl_redirect', location.pathname + location.search);
    }
  }, [authStatus, location.pathname, location.search]);

  if (authStatus !== 'verified') {
    return <Navigate to="/connect" replace />;
  }
  return <>{children}</>;
};

/** Resets scroll position on navigation — SPAs otherwise keep the old scroll
 *  offset, so clicking a link at the bottom of a long page (e.g. in the footer)
 *  lands you mid-page on the next route. Hash links (like /#how) scroll to that
 *  section instead, retrying until lazily-loaded routes have mounted. */
const ScrollToTop: React.FC = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    const id = hash.slice(1);
    let cancelled = false;
    let attempts = 0;
    const tryScroll = () => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (!cancelled && attempts++ < 60) {
        window.requestAnimationFrame(tryScroll);
      } else {
        // Stale hash (no such section) — land at the top instead.
        window.scrollTo(0, 0);
      }
    };
    tryScroll();
    return () => {
      cancelled = true;
    };
  }, [pathname, hash]);

  return null;
};

/** Restores the scroll position a user left off at after a full page refresh.
 *  Position is saved per route (throttled via rAF), and restored on the initial
 *  load once the lazily-loaded page has rendered enough to scroll that far. */
const ScrollRestore: React.FC = () => {
  const { pathname, hash } = useLocation();
  const isFirstLoad = useRef(true);

  // Persist the current scroll position so a refresh can land back here.
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        sessionStorage.setItem(`tl_scroll:${pathname}`, String(window.scrollY));
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [pathname]);

  // On initial mount only: jump back to the saved position (after lazy content mounts).
  useEffect(() => {
    if (!isFirstLoad.current) return;
    isFirstLoad.current = false;
    // A hash anchor has its own scroll target — let ScrollToTop handle it.
    if (hash) return;
    const saved = Number(sessionStorage.getItem(`tl_scroll:${pathname}`));
    if (!saved) return;

    let cancelled = false;
    let attempts = 0;
    const tryRestore = () => {
      if (cancelled) return;
      // The page is scrollable (or we gave up waiting) — restore now.
      if (document.documentElement.scrollHeight > window.innerHeight || attempts++ > 60) {
        window.scrollTo(0, saved);
      } else {
        window.requestAnimationFrame(tryRestore);
      }
    };
    tryRestore();
    return () => {
      cancelled = true;
    };
  }, [pathname, hash]);

  return null;
};

/** Prompts to switch to Sepolia when connected to another chain. */
const NetworkBanner: React.FC = () => {
  const { account, chainId, networkName, isSepolia, ensureSepolia } = useWeb3();
  // chainId === null means the network hasn't been read yet (e.g. mid session
  // restore) — don't show a misleading "connected to Not connected" banner.
  if (!account || chainId === null || isSepolia) return null;
  return (
    <div className="tl-container" style={{ paddingTop: 16 }}>
      <div className="network-banner" role="alert">
        <span className="network-banner__text">
          <AlertTriangle size={16} />
          TrustLock runs on Sepolia. You are connected to {networkName}.
        </span>
        <button className="btn btn--secondary btn--sm" onClick={ensureSepolia}>
          Switch to Sepolia
        </button>
      </div>
    </div>
  );
};

const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <>
    <a href="#main" className="skip-link">
      Skip to content
    </a>
    <Navbar />
    <NetworkBanner />
    <main id="main">
      <TxStatusBanner />
      {children}
    </main>
    <Footer />
    <ToastContainer />
  </>
);

const PageLoader: React.FC = () => (
  <div
    className="loading-state"
    role="status"
    style={{
      position: 'fixed',
      inset: 0,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
    }}
  >
    <span className="loading-state__spinner" aria-hidden="true" />
    <span>Loading…</span>
  </div>
);

export function App() {
  return (
    <Web3Provider>
      <BrowserRouter>
        <ScrollToTop />
        <ScrollRestore />
        <RouteErrorBoundary>
        <Suspense fallback={<PageLoader />}>
          <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/connect" element={<ConnectPage />} />
          <Route
            path="/dashboard"
            element={
              <Protected>
                <AppShell>
                  <DashboardPage />
                </AppShell>
              </Protected>
            }
          />
          <Route
            path="/create"
            element={
              <Protected>
                <AppShell>
                  <CreateAgreementPage />
                </AppShell>
              </Protected>
            }
          />
          <Route
            path="/agreement/:id"
            element={
              <Protected>
                <AppShell>
                  <AgreementDetailPage />
                </AppShell>
              </Protected>
            }
          />
          <Route
            path="/dispute/:id"
            element={
              <Protected>
                <AppShell>
                  <DisputePage />
                </AppShell>
              </Protected>
            }
          />
          <Route
            path="/arbiter"
            element={
              <Protected>
                <AppShell>
                  <ArbiterPortalPage />
                </AppShell>
              </Protected>
            }
          />
          <Route
            path="/profile"
            element={
              <Protected>
                <AppShell>
                  <ProfilePage />
                </AppShell>
              </Protected>
            }
          />
          <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
        </RouteErrorBoundary>
      </BrowserRouter>
    </Web3Provider>
  );
}

export default App;
