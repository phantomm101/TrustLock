import React, { Component, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/**
 * Catches page/chunk load failures (e.g. a stale cached build after a deploy)
 * and runtime errors so the app shows a recoverable screen instead of an
 * infinite "Loading…" spinner or a blank page.
 */
export class RouteErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <main className="tl-container tl-page" style={{ textAlign: 'center', paddingTop: 120 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 56,
              height: 56,
              borderRadius: 14,
              background: 'var(--danger-bg, rgba(239, 68, 68, 0.12))',
              color: 'var(--danger, #ef4444)',
              marginBottom: 20,
            }}
          >
            <AlertTriangle size={26} />
          </div>
          <h1 style={{ fontSize: '1.6rem', marginBottom: 8 }}>This page failed to load</h1>
          <p style={{ color: 'var(--text-muted)', maxWidth: 420, margin: '0 auto 24px' }}>
            TrustLock may have updated since this tab was opened. A quick reload usually fixes it — the escrow
            contract itself is never affected.
          </p>
          <button className="btn btn--primary" onClick={() => window.location.reload()}>
            <RotateCcw size={16} /> Reload page
          </button>
          {this.state.error && (
            <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 20, opacity: 0.6 }}>
              {this.state.error.message || this.state.error.name}
            </p>
          )}
        </main>
      );
    }
    return this.props.children;
  }
}
