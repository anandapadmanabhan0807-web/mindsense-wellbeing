import React from 'react';
import {
  LayoutDashboard,
  SmilePlus,
  CalendarCheck,
  Dumbbell,
  HeartPulse,
  BookOpen,
  History,
  LineChart,
  Gamepad2,
  Sparkles,
  Award,
  Settings,
  HelpCircle,
  LogOut,
  Moon,
  Sun
} from 'lucide-react';
import Logo from './Logo.jsx';

export default function Sidebar({
  activePage,
  onNavigate,
  user,
  onLogout,
  onOpenHelp,
  theme,
  onToggleTheme
}) {
  const navSections = [
    {
      title: 'CORE',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'checkin', label: 'Mood Check-In', icon: SmilePlus },
        { id: 'myday', label: 'My Day', icon: CalendarCheck }
      ]
    },
    {
      title: 'WELL-BEING & TRAINING',
      items: [
        { id: 'training', label: 'Training', icon: Dumbbell },
        { id: 'wellbeing', label: 'Well-being Tools', icon: HeartPulse },
        { id: 'journal', label: 'Journal & Diary', icon: BookOpen },
        { id: 'history', label: 'Mood History', icon: History },
        { id: 'insights', label: 'Insights & Trends', icon: LineChart }
      ]
    },
    {
      title: 'DISCOVER & PROGRESS',
      items: [
        { id: 'games', label: 'Mental Break', icon: Gamepad2 },
        { id: 'quiz', label: 'Daily Quiz', icon: Sparkles },
        { id: 'achievements', label: 'Achievements & XP', icon: Award }
      ]
    },
    {
      title: 'PREFERENCES',
      items: [
        { id: 'settings', label: 'Settings', icon: Settings }
      ]
    }
  ];

  return (
    <aside
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        bottom: 0,
        width: 'var(--sidebar-width)',
        background: 'var(--bg-surface)',
        borderRight: '1px solid var(--border-color)',
        display: 'none',
        flexDirection: 'column',
        zIndex: 90,
        padding: '20px 14px'
      }}
      className="desktop-sidebar"
    >
      <style>{`
        @media (min-width: 900px) {
          .desktop-sidebar { display: flex !important; }
        }
      `}</style>

      {/* Brand Header */}
      <div style={{ padding: '0 6px 14px' }}>
        <div
          style={{ cursor: 'pointer' }}
          onClick={() => onNavigate('dashboard')}
        >
          <Logo size={30} />
        </div>
      </div>

      {/* Grouped Nav Links */}
      <nav style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
        flex: 1,
        overflowY: 'auto',
        paddingRight: '4px',
        scrollbarWidth: 'thin'
      }}>
        {navSections.map(section => (
          <div key={section.title} style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <div style={{
              fontSize: '0.66rem',
              fontWeight: 700,
              letterSpacing: '0.08em',
              color: 'var(--text-muted)',
              padding: '4px 10px',
              textTransform: 'uppercase',
              fontFamily: 'var(--font-mono)'
            }}>
              {section.title}
            </div>

            {section.items.map(item => {
              const Icon = item.icon;
              const isActive = activePage === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.84rem',
                    fontWeight: isActive ? 600 : 500,
                    color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                    background: isActive ? 'var(--bg-surface-elevated)' : 'transparent',
                    border: '1px solid',
                    borderColor: isActive ? 'var(--border-subtle)' : 'transparent',
                    textAlign: 'left',
                    transition: 'all 0.15s ease',
                    position: 'relative',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={e => {
                    if (!isActive) {
                      e.currentTarget.style.color = 'var(--text-primary)';
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                    }
                  }}
                  onMouseLeave={e => {
                    if (!isActive) {
                      e.currentTarget.style.color = 'var(--text-secondary)';
                      e.currentTarget.style.background = 'transparent';
                    }
                  }}
                >
                  {isActive && (
                    <span style={{
                      position: 'absolute',
                      left: 0,
                      top: '5px',
                      bottom: '5px',
                      width: '3px',
                      borderRadius: '0 4px 4px 0',
                      background: 'var(--cyan-accent)'
                    }} />
                  )}
                  <Icon
                    size={16}
                    style={{
                      color: isActive ? 'var(--cyan-accent)' : 'inherit',
                      transition: 'color 0.15s',
                      flexShrink: 0
                    }}
                  />
                  <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</span>
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom Actions */}
      <div style={{
        borderTop: '1px solid var(--border-color)',
        paddingTop: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
      }}>
        {/* Theme Toggle */}
        <button
          onClick={onToggleTheme}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '9px 12px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-input)',
            border: '1px solid var(--border-color)',
            fontSize: '0.85rem',
            color: 'var(--text-secondary)'
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {theme === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
            <span>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--cyan-accent)' }}>Switch</span>
        </button>

        {/* Need Help Button */}
        <button
          onClick={onOpenHelp}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '10px 14px',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.875rem',
            color: '#F97316',
            background: 'rgba(249, 115, 22, 0.1)',
            border: '1px solid rgba(249, 115, 22, 0.25)',
            textAlign: 'left',
            fontWeight: 600
          }}
        >
          <HelpCircle size={18} />
          <span>Need Help?</span>
        </button>

        {/* User Card & Logout */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 12px',
          background: 'var(--bg-input)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-color)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--primary-blue), var(--cyan-accent))',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '0.85rem',
              flexShrink: 0
            }}>
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                {user?.name || 'Guest User'}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                {user?.isGuest ? 'Guest Session' : user?.email || 'Logged In'}
              </div>
            </div>
          </div>

          <button
            onClick={onLogout}
            style={{
              color: 'var(--text-muted)',
              padding: '6px',
              borderRadius: '6px',
              transition: 'color 0.2s'
            }}
            title="Log Out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}
