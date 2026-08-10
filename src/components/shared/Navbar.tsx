import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Plus, LayoutDashboard, Home, Wallet } from 'lucide-react';
import { WalletConnectButton } from './WalletConnectButton';
import { Logo } from './Logo';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  // Landing page uses its own header — hide our navbar there
  if (location.pathname === '/') return null;

  return (
    <nav className="sticky top-0 z-50 w-full" style={{
      background: 'rgba(9,9,11,0.88)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
    }}>
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-[64px] flex items-center justify-between gap-6">

        {/* Logo */}
        <Link to="/" className="flex-shrink-0">
          <Logo size="sm" subtitle="Ethereum Escrow" />
        </Link>

        {/* Center nav pill */}
        <div className="hidden md:flex items-center gap-1 rounded-full px-1 py-1" style={{
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.08)',
          backdropFilter: 'blur(8px)',
        }}>
          {[
            { path: '/',          icon: Home,          label: 'Home' },
            { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
            { path: '/connect',   icon: Wallet,         label: 'Wallet' },
          ].map(({ path, icon: Icon, label }) => (
            <Link
              key={path}
              to={path}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[13px] font-medium transition-all duration-200"
              style={{
                background: isActive(path) ? 'rgba(255,255,255,0.08)' : 'transparent',
                color: isActive(path) ? '#fff' : 'rgba(255,255,255,0.45)',
              }}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </Link>
          ))}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-3">
          <Link to="/create"
            className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[13px] font-semibold transition-all duration-200"
            style={{
              background: 'rgba(59,130,246,0.10)',
              border: '1px solid rgba(59,130,246,0.22)',
              color: '#3b82f6',
            }}>
            <Plus className="w-3.5 h-3.5" />
            New Escrow
          </Link>
          <WalletConnectButton />
        </div>
      </div>
    </nav>
  );
};
