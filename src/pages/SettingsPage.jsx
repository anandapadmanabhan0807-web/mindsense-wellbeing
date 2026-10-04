import React, { useState } from 'react';
import {
  Moon,
  Sun,
  Bell,
  Trash2,
  LogOut,
  Shield,
  Download,
  Check,
  Smartphone,
  Database,
  Volume2,
  VolumeX,
  Eye
} from 'lucide-react';
import { api } from '../api/client.js';
import { sounds } from '../services/soundEffects.js';

export default function SettingsPage({
  user,
  theme,
  onSetTheme,
  onLogout,
  onNavigate,
  onDataDeleted,
  soundEnabled,
  onToggleSound,
  reducedMotion,
  onToggleReducedMotion
}) {
  const [notifications, setNotifications] = useState(true);
  const [notificationPermission, setNotificationPermission] = useState(() => (
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'default'
  ));
  const [saveStatus, setSaveStatus] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const handleToggleNotifications = async () => {
    sounds.playClick();
    if (!notifications) {
      if ('Notification' in window && Notification.permission !== 'granted') {
        const perm = await Notification.requestPermission();
        setNotificationPermission(perm);
        if (perm === 'granted') {
          setNotifications(true);
          setSaveStatus('Browser reminders enabled successfully.');
        } else {
          setNotifications(false);
          setSaveStatus('Browser notification permission was not granted. In-app reminders will remain active.');
        }
      } else {
        setNotifications(true);
      }
    } else {
      setNotifications(false);
    }
    setTimeout(() => setSaveStatus(''), 4000);
  };

  const handleExportData = async () => {
    sounds.playClick();
    try {
      const [checkins, journals, acts, plans, games] = await Promise.all([
        api.getCheckIns(),
        api.getJournals(),
        api.getActivities(),
        api.getExercisePlans(),
        api.getGameScores()
      ]);

      const exportObject = {
        exportedAt: new Date().toISOString(),
        user: { name: user?.name, email: user?.email, isGuest: user?.isGuest },
        checkins: checkins.checkins || [],
        journals: journals.journals || [],
        activities: acts.activities || [],
        exercisePlans: plans.plans || [],
        gameScores: games.scores || []
      };

      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportObject, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `mindsense_export_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      setSaveStatus('Complete data bundle exported as JSON.');
      setTimeout(() => setSaveStatus(''), 4000);
    } catch {
      alert('Failed to export data package.');
    }
  };

  const handleDeleteData = async () => {
    if (window.confirm('Are you sure you want to permanently erase all your check-in logs, journal reflections, and activity history? This action cannot be reversed.')) {
      setIsDeleting(true);
      sounds.playClick();
      try {
        await api.deleteUserData();
        setSaveStatus('All personal records permanently expunged from the database.');
        if (onDataDeleted) onDataDeleted();
        setTimeout(() => setSaveStatus(''), 4000);
      } catch {
        alert('Failed to delete data.');
      } finally {
        setIsDeleting(false);
      }
    }
  };

  return (
    <div className="content-wrapper" style={{ maxWidth: '820px' }}>
      <div className="page-header">
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '0.72rem',
          fontFamily: 'var(--font-mono)',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: 'var(--cyan-accent)',
          marginBottom: '6px'
        }}>
          <Shield size={13} />
          <span>Config &amp; Accessibility</span>
        </div>
        <h1 className="page-title">Settings &amp; Preferences</h1>
        <p className="page-subtitle">Manage appearance themes, audio cues, motion accessibility, and data sovereignty.</p>
      </div>

      {saveStatus && (
        <div style={{
          background: 'rgba(52, 211, 153, 0.12)',
          border: '1px solid rgba(52, 211, 153, 0.3)',
          borderRadius: 'var(--radius-md)',
          padding: '12px 16px',
          color: 'var(--emo-happy)',
          fontSize: '0.85rem',
          marginBottom: '22px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <Check size={16} />
          <span>{saveStatus}</span>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Account Profile Card */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{
                width: '54px',
                height: '54px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #2F80ED 0%, #4DD4D8 100%)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.3rem',
                fontWeight: 700
              }}>
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {user?.name || 'Local User'}
                </h3>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  {user?.email || 'Standalone Session'}
                </div>
              </div>
            </div>

            <button
              className="btn btn-outline btn-sm"
              onClick={onLogout}
              style={{ color: '#EF4444', borderColor: 'rgba(239, 68, 68, 0.3)' }}
            >
              <LogOut size={14} />
              <span>Log Out</span>
            </button>
          </div>
        </div>

        {/* Theme Settings */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Color Surface Theme</h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Dark navy gradient is tuned for low-glare comfort; light mode provides maximum daytime clarity.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
            {[
              { id: 'dark', label: 'Dark Navy (Default)', icon: Moon, desc: 'Deep blue engineered dark theme' },
              { id: 'light', label: 'Crisp Light', icon: Sun, desc: 'High daylight contrast' },
              { id: 'system', label: 'System Automatic', icon: Smartphone, desc: 'Matches OS appearance' }
            ].map(t => {
              const Icon = t.icon;
              const isSelected = theme === t.id;

              return (
                <button
                  key={t.id}
                  onClick={() => {
                    sounds.playClick();
                    onSetTheme(t.id);
                  }}
                  style={{
                    background: isSelected ? 'rgba(77, 212, 216, 0.08)' : 'var(--bg-input)',
                    border: '1px solid',
                    borderColor: isSelected ? 'var(--cyan-accent)' : 'var(--border-color)',
                    padding: '16px',
                    borderRadius: 'var(--radius-md)',
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <Icon size={20} style={{ color: isSelected ? 'var(--cyan-accent)' : 'var(--text-secondary)' }} />
                    {isSelected && <Check size={16} style={{ color: 'var(--cyan-accent)' }} />}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-primary)' }}>{t.label}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '3px' }}>{t.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 18: Sound Effects Toggle */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {soundEnabled ? <Volume2 size={18} style={{ color: 'var(--cyan-accent)' }} /> : <VolumeX size={18} style={{ color: 'var(--text-muted)' }} />}
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>UI Sound Effects</h3>
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Soft, non-intrusive harmonic chimes when completing sets, checking off missions, or finishing quizzes.
              </p>
            </div>

            <button
              onClick={() => onToggleSound(!soundEnabled)}
              style={{
                width: '48px',
                height: '26px',
                borderRadius: '999px',
                background: soundEnabled ? 'var(--primary-blue)' : 'rgba(148, 163, 184, 0.2)',
                position: 'relative',
                transition: 'background 0.2s ease',
                cursor: 'pointer',
                border: 'none',
                padding: 0
              }}
              role="switch"
              aria-checked={soundEnabled}
              aria-label="Toggle sound effects"
            >
              <div style={{
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                background: '#FFFFFF',
                position: 'absolute',
                top: '3px',
                left: soundEnabled ? '25px' : '3px',
                transition: 'left 0.2s ease'
              }} />
            </button>
          </div>
        </div>

        {/* Section 19: Reduced Motion Accessibility */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Eye size={18} style={{ color: 'var(--cyan-accent)' }} />
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Reduce Motion</h3>
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Disables the cursor-following ambient aura and simplifies UI transitions for visual sensitivity.
              </p>
            </div>

            <button
              onClick={() => onToggleReducedMotion(!reducedMotion)}
              style={{
                width: '48px',
                height: '26px',
                borderRadius: '999px',
                background: reducedMotion ? 'var(--primary-blue)' : 'rgba(148, 163, 184, 0.2)',
                position: 'relative',
                transition: 'background 0.2s ease',
                cursor: 'pointer',
                border: 'none',
                padding: 0
              }}
              role="switch"
              aria-checked={reducedMotion}
              aria-label="Toggle reduced motion"
            >
              <div style={{
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                background: '#FFFFFF',
                position: 'absolute',
                top: '3px',
                left: reducedMotion ? '25px' : '3px',
                transition: 'left 0.2s ease'
              }} />
            </button>
          </div>
        </div>

        {/* Section 11: Reminders & Notification Permission */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Bell size={18} style={{ color: 'var(--cyan-accent)' }} />
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Activity Reminders</h3>
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Receive scheduled alerts for your My Day missions and evening journal wind-down.
              </p>
              {notificationPermission === 'denied' && (
                <div style={{ fontSize: '0.75rem', color: '#F97316', marginTop: '6px' }}>
                  Browser notification permissions are currently blocked in your browser settings. In-app alerts are active.
                </div>
              )}
            </div>

            <button
              onClick={handleToggleNotifications}
              style={{
                width: '48px',
                height: '26px',
                borderRadius: '999px',
                background: notifications ? 'var(--primary-blue)' : 'rgba(148, 163, 184, 0.2)',
                position: 'relative',
                transition: 'background 0.2s ease',
                cursor: 'pointer',
                border: 'none',
                padding: 0
              }}
              role="switch"
              aria-checked={notifications}
              aria-label="Toggle reminders"
            >
              <div style={{
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                background: '#FFFFFF',
                position: 'absolute',
                top: '3px',
                left: notifications ? '25px' : '3px',
                transition: 'left 0.2s ease'
              }} />
            </button>
          </div>
        </div>

        {/* Data Ownership & Privacy Sovereignty */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <Database size={18} style={{ color: 'var(--cyan-accent)' }} />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Data Sovereignty &amp; Privacy</h3>
          </div>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
            MindSense treats personal reflection logs with zero cloud syndication. You maintain complete programmatic ownership over all logs.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
            <button
              className="btn btn-secondary btn-sm"
              onClick={handleExportData}
            >
              <Download size={14} />
              <span>Export Raw JSON</span>
            </button>

            <button
              className="btn btn-outline btn-sm"
              onClick={() => onNavigate('privacy')}
            >
              Privacy Policy &amp; Scope
            </button>

            <button
              className="btn btn-danger btn-sm"
              onClick={handleDeleteData}
              disabled={isDeleting}
            >
              <Trash2 size={14} />
              <span>{isDeleting ? 'Deleting...' : 'Erase All Logs'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
