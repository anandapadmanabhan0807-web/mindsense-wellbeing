import React from 'react';
import {
  LayoutDashboard,
  SmilePlus,
  CalendarCheck,
  Dumbbell,
  Menu as MenuIcon,
  HeartPulse,
  BookOpen,
  History,
  LineChart,
  Activity,
  Settings,
  ShieldCheck,
  X,
  LogOut,
  LifeBuoy
} from 'lucide-react';
import Logo from './Logo.jsx';

export default function MobileNavigation({
  activePage,
  onNavigate,
  isDrawerOpen,
  onCloseDrawer,
  onOpenDrawer,
  onLogout,
  onOpenHelp
}) {
  const bottomTabs = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'checkin', label: 'Check-In', icon: SmilePlus },
    { id: 'myday', label: 'Daily Plan', icon: CalendarCheck },
    { id: 'journal', label: 'Journal', icon: BookOpen }
  ];

  const drawerSections = [
    {
      title: 'Workspace',
      items: [
        { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
        { id: 'checkin', label: 'Mood Check-In', icon: SmilePlus },
        { id: 'myday', label: 'Daily Plan', icon: CalendarCheck }
      ]
    },
    {
      title: 'Care & Analytics',
      items: [
        { id: 'history', label: 'Mood History', icon: History },
        { id: 'insights', label: 'Insights', icon: LineChart },
        { id: 'wellbeing', label: 'Well-Being Tools', icon: HeartPulse },
        { id: 'journal', label: 'Journal', icon: BookOpen },
        { id: 'quiz', label: 'Readiness Pulse', icon: Activity },
        { id: 'training', label: 'Activity Training', icon: Dumbbell }
      ]
    },
    {
      title: 'Account',
      items: [
        { id: 'settings', label: 'Settings', icon: Settings },
        { id: 'privacy', label: 'Privacy & Data', icon: ShieldCheck }
      ]
    }
  ];

  return (
    <>
      {/* Fixed Bottom Navigation Bar on Mobile */}
      <nav className="mobile-bottom-bar">

        {bottomTabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activePage === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onNavigate(tab.id)}
              className={`mobile-tab-btn${isActive ? ' mobile-tab-btn--active' : ''}`}
            >
              <Icon size={18} />
              <span>{tab.label}</span>
            </button>
          );
        })}

        <button
          onClick={onOpenDrawer}
          className={`mobile-tab-btn${isDrawerOpen ? ' mobile-tab-btn--active' : ''}`}
        >
          <MenuIcon size={18} />
          <span>More</span>
        </button>
      </nav>

      {/* Slide-out Mobile Menu Drawer */}
      {isDrawerOpen && (
        <div
          className="modal-overlay"
          onClick={onCloseDrawer}
          style={{ justifyContent: 'flex-start', padding: 0 }}
        >
          <div
            style={{
              width: '290px',
              maxWidth: '85vw',
              height: '100%',
              background: 'var(--bg-surface)',
              borderRight: '1px solid var(--border-color)',
              padding: '20px 16px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              animation: 'slideInLeft 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
              overflowY: 'auto'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <Logo size={26} />
                <button onClick={onCloseDrawer} style={{ color: 'var(--text-muted)', padding: '6px' }} aria-label="Close menu">
                  <X size={20} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {drawerSections.map(sec => (
                  <div key={sec.title} style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <div style={{
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      color: 'var(--text-muted)',
                      padding: '2px 8px',
                      textTransform: 'uppercase',
                      fontFamily: 'var(--font-mono)'
                    }}>
                      {sec.title}
                    </div>

                    {sec.items.map(item => {
                      const Icon = item.icon;
                      const isActive = activePage === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => { onNavigate(item.id); onCloseDrawer(); }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            padding: '9px 12px',
                            borderRadius: 'var(--radius-sm)',
                            fontSize: '0.86rem',
                            fontWeight: isActive ? 600 : 500,
                            color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                            background: isActive ? 'var(--bg-surface-elevated)' : 'transparent',
                            textAlign: 'left',
                            cursor: 'pointer'
                          }}
                        >
                          <Icon size={17} style={{ color: isActive ? 'var(--cyan-accent)' : 'inherit' }} />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                className="btn btn-outline btn-sm"
                onClick={(e) => { onOpenHelp(e); onCloseDrawer(); }}
              >
                <LifeBuoy size={15} style={{ color: 'var(--cyan-accent)' }} /> Support Resources
              </button>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => { onLogout(); onCloseDrawer(); }}
              >
                <LogOut size={15} /> Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
