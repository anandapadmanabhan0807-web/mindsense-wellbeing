import React from 'react';
import { HelpCircle, Moon, Sun, Menu } from 'lucide-react';
import Logo from './Logo.jsx';

export default function Navbar({
  _user,
  onOpenHelp,
  theme,
  onToggleTheme,
  onNavigate,
  onOpenMobileMenu
}) {
  return (
    <header
      style={{
        height: 'var(--header-height)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 20px',
        borderBottom: '1px solid var(--border-color)',
        background: 'var(--bg-surface)',
        position: 'sticky',
        top: 0,
        zIndex: 80
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <button
          className="mobile-menu-btn"
          onClick={onOpenMobileMenu}
          style={{
            display: 'flex',
            color: 'var(--text-primary)',
            padding: '6px',
            borderRadius: '6px'
          }}
          aria-label="Open navigation menu"
        >
          <Menu size={22} />
        </button>

        <div onClick={() => onNavigate('dashboard')} style={{ cursor: 'pointer' }}>
          <Logo size={28} showText={true} />
        </div>
      </div>

      <style>{`
        @media (min-width: 900px) {
          .mobile-menu-btn { display: none !important; }
        }
      `}</style>

      {/* Header Right Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <button
          onClick={onOpenHelp}
          className="btn btn-sm btn-outline"
          style={{
            borderColor: 'rgba(249, 115, 22, 0.4)',
            color: '#F97316',
            fontSize: '0.8rem',
            padding: '6px 12px'
          }}
        >
          <HelpCircle size={15} />
          <span>Need Help?</span>
        </button>

        <button
          onClick={onToggleTheme}
          style={{
            padding: '8px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-input)',
            border: '1px solid var(--border-color)',
            color: 'var(--text-secondary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>
    </header>
  );
}
