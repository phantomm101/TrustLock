import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, FileQuestion } from 'lucide-react';

export const NotFound: React.FC = () => (
  <main className="nf">
    <div className="nf__inner">
      <div className="nf__badge" aria-hidden="true">
        <FileQuestion size={28} />
      </div>
      <div className="nf__code">404</div>
      <h1 className="nf__title">This page doesn't exist</h1>
      <p className="nf__desc">
        The page may have moved, or the agreement behind this link was resolved and removed. Head back to the
        dashboard to see what's live on-chain.
      </p>
      <div className="nf__actions">
        <Link to="/" className="btn btn--primary">
          <ArrowLeft size={16} /> Back to home
        </Link>
        <Link to="/dashboard" className="btn btn--secondary">
          Open dashboard
        </Link>
      </div>
    </div>
  </main>
);
