import React from 'react';
import {
  LayoutDashboard, SmilePlus, CalendarCheck, Dumbbell,
  HeartPulse, BookOpen, History, LineChart, Activity,
  Settings, ShieldCheck, LogOut
} from 'lucide-react';
import Logo from './Logo.jsx';

const NAV_SECTIONS = [
  {
    title: 'Workspace',
    items: [
      { id: 'dashboard', label: 'Overview',      icon: LayoutDashboard },
      { id: 'checkin',   label: 'Mood Check-In', icon: SmilePlus },
      { id: 'myday',     label: 'Daily Plan',    icon: CalendarCheck }
    ]
  },
  {
    title: 'Analytics & Care',
    items: [
      { id: 'history',   label: 'Mood History',      icon: History },
      { id: 'insights',  label: 'Insights',           icon: LineChart },
      { id: 'wellbeing', label: 'Well-Being Tools',   icon: HeartPulse },
      { id: 'journal',   label: 'Journal',            icon: BookOpen },
      { id: 'quiz',      label: 'Readiness Pulse',    icon: Activity },
      { id: 'training',  label: 'Activity Training',  icon: Dumbbell }
    ]
  },
  {
    title: 'Account',
    items: [
      { id: 'settings', label: 'Settings',     icon: Settings },
      { id: 'privacy',  label: 'Privacy & Data', icon: ShieldCheck }
    ]
  }
];

export default function Sidebar({ activePage, onNavigate, user, onLogout }) {
  return (
    <aside
      className="desktop-sidebar"
      style={{
        position: 'fixed',
        top: 0, left: 0, bottom: 0,
        width: 'var(--sidebar-width)',
        background: 'var(--bg-surface)',
        borderRight: '1px solid var(--border-color)',
        display: 'none',
        flexDirection: 'column',
        zIndex: 90,
        padding: '0 10px 16px'
      }}
    >
      {/* Brand */}
      <div style={{
        height: 'var(--header-height)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 10px',
        borderBottom: '1px solid var(--border-color)',
        marginBottom: '10px',
        flexShrink: 0
      }}>
        <div style={{ cursor: 'pointer' }} onClick={() => onNavigate('dashboard')}>
          <Logo size={28} />
        </div>
      </div>

      {/* Nav sections */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '20px', flex: 1, overflowY: 'auto', paddingBottom: '8px' }}>
        {NAV_SECTIONS.map(section => (
          <div key={section.title}>
            {/* Section label */}
            <div style={{
              fontSize: '0.63rem',
              fontWeight: 700,
              letterSpacing: '0.09em',
              color: 'var(--text-dim)',
              padding: '0 10px 6px',
              textTransform: 'uppercase',
              fontFamily: 'var(--font-mono)'
            }}>
              {section.title}
            </div>

            {/* Nav items */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
              {section.items.map(item => {
                const Icon = item.icon;
                const isActive = activePage === item.id;

                return (
                  <button
                    key={item.id}
                    className="nav-item"
                    onClick={() => onNavigate(item.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '8px 10px',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.845rem',
                      fontWeight: isActive ? 650 : 500,
                      color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                      background: isActive ? 'var(--bg-surface-elevated)' : 'transparent',
                      border: `1px solid ${isActive ? 'var(--border-color)' : 'transparent'}`,
                      textAlign: 'left',
                      transition: 'background var(--t-instant), color var(--t-instant)',
                      position: 'relative',
                      cursor: 'pointer',
                      width: '100%'
                    }}
                    onMouseEnter={e => {
                      if (!isActive) {
                        e.currentTarget.style.color = 'var(--text-primary)';
                        e.currentTarget.style.background = 'var(--bg-subtle)';
                      }
                    }}
                    onMouseLeave={e => {
                      if (!isActive) {
                        e.currentTarget.style.color = 'var(--text-secondary)';
                        e.currentTarget.style.background = 'transparent';
                      }
                    }}
                  >
                    {/* Active indicator bar */}
                    {isActive && (
                      <span style={{
                        position: 'absolute',
                        left: 0,
                        top: '8px',
                        bottom: '8px',
                        width: '3px',
                        borderRadius: '0 3px 3px 0',
                        background: 'var(--primary)'
                      }} />
                    )}

                    <Icon
                      size={15}
                      style={{
                        color: isActive ? 'var(--accent)' : 'currentColor',
                        flexShrink: 0,
                        opacity: isActive ? 1 : 0.75
                      }}
                    />
                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User card */}
      <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px', flexShrink: 0 }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '9px 10px',
          background: 'var(--bg-input)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-color)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden', flex: 1 }}>
            {/* Avatar */}
            <div style={{
              width: '30px',
              height: '30px',
              borderRadius: '8px',
              background: user?.isGuest
                ? 'var(--warning-soft)'
                : 'var(--primary)',
              border: `1px solid ${user?.isGuest ? 'rgba(245,158,11,0.3)' : 'transparent'}`,
              color: user?.isGuest ? 'var(--warning)' : '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '0.78rem',
              flexShrink: 0,
              letterSpacing: '-0.01em'
            }}>
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>

            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 650, color: 'var(--text-primary)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                {user?.name || 'User'}
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', marginTop: '1px' }}>
                {user?.isGuest ? 'Guest Session' : (user?.email || 'Active Session')}
              </div>
            </div>
          </div>

          <button
            onClick={onLogout}
            style={{ color: 'var(--text-muted)', padding: '5px', borderRadius: '6px', flexShrink: 0 }}
            onMouseEnter={e => { e.currentTarget.style.color = 'var(--danger)'; e.currentTarget.style.background = 'var(--danger-soft)'; }}
            onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'transparent'; }}
            title="Sign Out"
            aria-label="Sign Out"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </aside>
  );
}
