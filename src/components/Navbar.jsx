import React from 'react';
import { LifeBuoy, Moon, Sun, Menu } from 'lucide-react';
import Logo from './Logo.jsx';

const PAGE_LABELS = {
  dashboard: 'Overview',
  checkin:   'Mood Check-In',
  myday:     'Daily Plan',
  history:   'Mood History',
  insights:  'Insights & Analytics',
  wellbeing: 'Well-Being Tools',
  journal:   'Private Journal',
  quiz:      'Readiness Pulse',
  training:  'Activity Training',
  settings:  'Settings',
  privacy:   'Privacy & Data'
};

export default function Navbar({ activePage, user, onOpenHelp, resolvedTheme, onToggleTheme, onNavigate, onOpenMobileMenu }) {
  const pageTitle = PAGE_LABELS[activePage] || 'Workspace';

  return (
    <header style={{
      height: 'var(--header-height)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 20px 0 24px',
      borderBottom: '1px solid var(--border-color)',
      background: 'var(--bg-surface)',
      position: 'sticky',
      top: 0,
      zIndex: 80,
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)'
    }}>

      {/* Left side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Mobile: hamburger */}
        <button
          className="mobile-only-flex btn btn-ghost btn-icon"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={19} />
        </button>

        {/* Mobile: logo */}
        <div className="mobile-only-block" onClick={() => onNavigate('dashboard')} style={{ cursor: 'pointer' }}>
          <Logo size={24} />
        </div>

        {/* Desktop: breadcrumb */}
        <div className="desktop-only-flex" style={{ alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500, letterSpacing: '-0.01em' }}>
            MindSense
          </span>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>/</span>
          <span style={{ fontSize: '0.84rem', color: 'var(--text-primary)', fontWeight: 650 }}>
            {pageTitle}
          </span>
        </div>
      </div>

      {/* Right side actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>

        {/* Workspace mode pill */}
        <div className="desktop-only-flex" style={{ alignItems: 'center' }}>
          <span style={{
            fontSize: '0.7rem',
            fontWeight: 600,
            color: user?.isGuest ? 'var(--warning)' : 'var(--accent)',
            background: user?.isGuest ? 'var(--warning-soft)' : 'var(--accent-soft)',
            border: `1px solid ${user?.isGuest ? 'rgba(245,158,11,0.22)' : 'var(--accent-border)'}`,
            padding: '3px 10px',
            borderRadius: 'var(--radius-full)',
            fontFamily: 'var(--font-mono)',
            letterSpacing: '0.02em'
          }}>
            {user?.isGuest ? 'Guest' : 'Workspace'}
          </span>
        </div>

        {/* Support */}
        <button
          onClick={(e) => onOpenHelp(e)}
          className="btn btn-ghost btn-sm desktop-only-flex"
          style={{ gap: '6px', color: 'var(--text-secondary)' }}
          title="Support Resources"
        >
          <LifeBuoy size={15} style={{ color: 'var(--accent)' }} />
          <span style={{ fontSize: '0.8rem' }}>Support</span>
        </button>

        {/* Mobile support icon only */}
        <button
          onClick={(e) => onOpenHelp(e)}
          className="mobile-only-flex btn btn-ghost btn-icon"
          aria-label="Support resources"
          style={{ color: 'var(--accent)' }}
        >
          <LifeBuoy size={17} />
        </button>

        {/* Theme toggle */}
        <button
          onClick={onToggleTheme}
          className="btn btn-ghost btn-icon"
          title={resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-label="Toggle color theme"
          style={{ color: 'var(--text-secondary)' }}
        >
          {resolvedTheme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>
    </header>
  );
}
