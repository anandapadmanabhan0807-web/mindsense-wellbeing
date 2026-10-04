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
  Gamepad2,
  Sparkles,
  Award,
  Settings,
  X,
  LogOut,
  HelpCircle
} from 'lucide-react';

export default function MobileNavigation({
  activePage,
  onNavigate,
  isDrawerOpen,
  onCloseDrawer,
  onOpenDrawer,
  _user,
  onLogout,
  onOpenHelp
}) {
  const bottomTabs = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'checkin', label: 'Check-In', icon: SmilePlus },
    { id: 'myday', label: 'My Day', icon: CalendarCheck },
    { id: 'training', label: 'Training', icon: Dumbbell }
  ];

  const drawerSections = [
    {
      title: 'Core & Routine',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'checkin', label: 'Mood Check-In', icon: SmilePlus },
        { id: 'myday', label: 'My Day / Daily Plan', icon: CalendarCheck }
      ]
    },
    {
      title: 'Training & Well-Being',
      items: [
        { id: 'training', label: 'Progressive Training', icon: Dumbbell },
        { id: 'wellbeing', label: 'Well-being Tools', icon: HeartPulse },
        { id: 'journal', label: 'Journal & Diary', icon: BookOpen },
        { id: 'history', label: 'Mood History', icon: History },
        { id: 'insights', label: 'Insights & Trends', icon: LineChart }
      ]
    },
    {
      title: 'Mental Break & Progress',
      items: [
        { id: 'games', label: 'Mental Break Games', icon: Gamepad2 },
        { id: 'quiz', label: 'Daily Reflection Quiz', icon: Sparkles },
        { id: 'achievements', label: 'Achievements & XP', icon: Award }
      ]
    },
    {
      title: 'System',
      items: [
        { id: 'settings', label: 'Settings & Motion', icon: Settings }
      ]
    }
  ];

  return (
    <>
      {/* Fixed Bottom Navigation Bar on Mobile */}
      <nav
        className="mobile-bottom-bar"
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          height: '62px',
          background: 'var(--bg-surface)',
          borderTop: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-around',
          zIndex: 85,
          padding: '0 4px',
          backdropFilter: 'blur(16px)'
        }}
      >
        <style>{`
          @media (min-width: 900px) {
            .mobile-bottom-bar { display: none !important; }
          }
        `}</style>

        {bottomTabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activePage === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onNavigate(tab.id)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '3px',
                color: isActive ? 'var(--cyan-accent)' : 'var(--text-muted)',
                fontSize: '0.7rem',
                fontWeight: isActive ? 600 : 500,
                padding: '6px 8px',
                borderRadius: '8px',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              <Icon size={18} />
              <span>{tab.label}</span>
            </button>
          );
        })}

        {/* More / Menu Drawer Toggle */}
        <button
          onClick={onOpenDrawer}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '3px',
            color: isDrawerOpen ? 'var(--cyan-accent)' : 'var(--text-muted)',
            fontSize: '0.7rem',
            fontWeight: 500,
            padding: '6px 8px',
            borderRadius: '8px',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer'
          }}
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
              width: '300px',
              maxWidth: '85vw',
              height: '100%',
              background: 'var(--bg-surface)',
              borderRight: '1px solid var(--border-color)',
              padding: '20px 16px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              animation: 'slideInLeft 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
              overflowY: 'auto'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>MindSense Menu</span>
                <button onClick={onCloseDrawer} style={{ color: 'var(--text-muted)', padding: '6px', background: 'transparent', border: 'none', cursor: 'pointer' }}>
                  <X size={20} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {drawerSections.map(sec => (
                  <div key={sec.title} style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <div style={{
                      fontSize: '0.66rem',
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
                            borderRadius: 'var(--radius-md)',
                            fontSize: '0.86rem',
                            fontWeight: isActive ? 600 : 500,
                            color: isActive ? 'var(--cyan-accent)' : 'var(--text-secondary)',
                            background: isActive ? 'var(--bg-input)' : 'transparent',
                            textAlign: 'left',
                            border: 'none',
                            cursor: 'pointer'
                          }}
                        >
                          <Icon size={17} />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => { onOpenHelp(); onCloseDrawer(); }}
                style={{ color: '#F97316', borderColor: 'rgba(249, 115, 22, 0.4)' }}
              >
                <HelpCircle size={15} /> Need Help?
              </button>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => { onLogout(); onCloseDrawer(); }}
              >
                <LogOut size={15} /> Log Out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
