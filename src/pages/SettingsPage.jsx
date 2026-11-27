import React, { useState } from 'react';
import {
  Moon,
  Sun,
  Bell,
  Trash2,
  LogOut,
  Download,
  Check,
  Smartphone,
  Database,
  Volume2,
  VolumeX,
  Eye,
  AlertTriangle
} from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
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
  const [notifications, setNotifications] = useState(() => localStorage.getItem('mindsense_notifications') !== 'false');
  const [notificationPermission, setNotificationPermission] = useState(() => (
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'default'
  ));
  const [saveStatus, setSaveStatus] = useState('');
  const [errorStatus, setErrorStatus] = useState('');
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const showNotice = (msg) => {
    setErrorStatus('');
    setSaveStatus(msg);
    setTimeout(() => setSaveStatus(''), 4000);
  };

  const handleToggleNotifications = async () => {
    sounds.playClick();
    if (!notifications) {
      if ('Notification' in window && Notification.permission !== 'granted') {
        const perm = await Notification.requestPermission();
        setNotificationPermission(perm);
        if (perm === 'granted') {
          setNotifications(true);
          localStorage.setItem('mindsense_notifications', 'true');
          api.updateSettings({ notifications: true }).catch(() => {});
          showNotice('Browser notifications enabled.');
        } else {
          setNotifications(false);
          localStorage.setItem('mindsense_notifications', 'false');
          showNotice('Browser permission declined; in-app reminders remain available.');
        }
      } else {
        setNotifications(true);
        localStorage.setItem('mindsense_notifications', 'true');
        api.updateSettings({ notifications: true }).catch(() => {});
        showNotice('Activity reminders enabled.');
      }
    } else {
      setNotifications(false);
      localStorage.setItem('mindsense_notifications', 'false');
      api.updateSettings({ notifications: false }).catch(() => {});
      showNotice('Activity reminders paused.');
    }
  };

  const handleExportData = async () => {
    sounds.playClick();
    try {
      const [checkins, journals, acts, plans] = await Promise.all([
        api.getCheckIns(),
        api.getJournals(),
        api.getActivities(),
        api.getExercisePlans()
      ]);

      const exportObject = {
        exportedAt: new Date().toISOString(),
        user: { name: user?.name, email: user?.email, isGuest: user?.isGuest },
        checkins: checkins.checkins || [],
        journals: journals.journals || [],
        activities: acts.activities || [],
        exercisePlans: plans.plans || []
      };

      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportObject, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `mindsense_export_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      showNotice('Workspace data exported as JSON.');
    } catch {
      setErrorStatus('Failed to export data package.');
    }
  };

  const handleConfirmDeleteData = async () => {
    setIsDeleting(true);
    sounds.playClick();
    try {
      await api.deleteUserData();
      if (onDataDeleted) onDataDeleted();
      showNotice('All personal records permanently deleted.');
    } catch {
      setErrorStatus('Failed to delete workspace records.');
    } finally {
      setIsDeleting(false);
      setIsDeleteConfirmOpen(false);
    }
  };

  return (
    <div className="content-wrapper">
      <div className="page-header">
        <span className="section-eyebrow">Preferences</span>
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Manage appearance, accessibility, reminders, and local data controls.</p>
      </div>

      {saveStatus && (
        <div className="alert alert-success">
          <Check size={16} />
          <span>{saveStatus}</span>
        </div>
      )}

      {errorStatus && (
        <div className="alert alert-danger">
          <AlertTriangle size={16} />
          <span>{errorStatus}</span>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '820px' }}>
        {/* Account Profile */}
        <div className="glass-card" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: 'var(--primary-blue)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.15rem',
                fontWeight: 700
              }}>
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {user?.name || 'Local User'}
                </h3>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  {user?.email || 'Standalone Session'}
                </div>
              </div>
            </div>

            <button className="btn btn-outline btn-sm" onClick={onLogout}>
              <LogOut size={14} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Theme Settings */}
        <div className="glass-card" style={{ padding: '22px' }}>
          <div style={{ marginBottom: '14px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Appearance</h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Select your preferred workspace color theme.
            </p>
          </div>

          <div className="grid-3" style={{ gap: '12px' }}>
            {[
              { id: 'dark', label: 'Dark', icon: Moon, desc: 'Low-glare dark workspace' },
              { id: 'light', label: 'Light', icon: Sun, desc: 'Crisp high-contrast light' },
              { id: 'system', label: 'System', icon: Smartphone, desc: 'Follows OS preference' }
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
                    background: isSelected ? 'var(--cyan-soft)' : 'var(--bg-input)',
                    border: '1px solid',
                    borderColor: isSelected ? 'var(--cyan-accent)' : 'var(--border-color)',
                    padding: '14px',
                    borderRadius: 'var(--radius-md)',
                    textAlign: 'left',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <Icon size={18} style={{ color: isSelected ? 'var(--cyan-accent)' : 'var(--text-secondary)' }} />
                    {isSelected && <Check size={15} style={{ color: 'var(--cyan-accent)' }} />}
                  </div>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-primary)' }}>{t.label}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{t.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sound Effects */}
        <div className="glass-card" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {soundEnabled ? <Volume2 size={17} style={{ color: 'var(--cyan-accent)' }} /> : <VolumeX size={17} style={{ color: 'var(--text-muted)' }} />}
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Audio Feedback</h3>
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '3px' }}>
                Subtle synthesized cues when completing tasks or training sets.
              </p>
            </div>

            <button
              onClick={() => onToggleSound(!soundEnabled)}
              className="toggle"
              role="switch"
              aria-checked={soundEnabled}
              aria-label="Toggle audio feedback"
            >
              <div className="toggle-thumb" />
            </button>
          </div>
        </div>

        {/* Reduced Motion */}
        <div className="glass-card" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Eye size={17} style={{ color: 'var(--cyan-accent)' }} />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Reduce Motion</h3>
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '3px' }}>
                Minimizes animations and transitions across the interface.
              </p>
            </div>

            <button
              onClick={() => onToggleReducedMotion(!reducedMotion)}
              className="toggle"
              role="switch"
              aria-checked={reducedMotion}
              aria-label="Toggle reduced motion"
            >
              <div className="toggle-thumb" />
            </button>
          </div>
        </div>

        {/* Reminders */}
        <div className="glass-card" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Bell size={17} style={{ color: 'var(--cyan-accent)' }} />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Activity Reminders</h3>
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '3px' }}>
                Enable browser reminders for scheduled daily plan items.
              </p>
              {notificationPermission === 'denied' && (
                <div style={{ fontSize: '0.76rem', color: 'var(--emo-stressed)', marginTop: '5px' }}>
                  Browser notifications are blocked in site settings.
                </div>
              )}
            </div>

            <button
              onClick={handleToggleNotifications}
              className="toggle"
              role="switch"
              aria-checked={notifications}
              aria-label="Toggle reminders"
            >
              <div className="toggle-thumb" />
            </button>
          </div>
        </div>

        {/* Data Management */}
        <div className="glass-card" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <Database size={17} style={{ color: 'var(--cyan-accent)' }} />
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Data Management</h3>
          </div>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '18px' }}>
            Export a full copy of your workspace records or erase all stored data locally.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <button className="btn btn-secondary btn-sm" onClick={handleExportData}>
              <Download size={14} />
              <span>Export JSON</span>
            </button>

            <button className="btn btn-outline btn-sm" onClick={() => onNavigate('privacy')}>
              Privacy &amp; Data Policy
            </button>

            <button
              className="btn btn-danger btn-sm"
              onClick={() => setIsDeleteConfirmOpen(true)}
            >
              <Trash2 size={14} />
              <span>Erase All Data</span>
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        title="Erase All Personal Data"
        message="This will permanently delete all check-in logs, journal entries, daily activities, and training records for your account. This cannot be undone."
        confirmLabel="Erase All Data"
        loading={isDeleting}
        onConfirm={handleConfirmDeleteData}
        onCancel={() => setIsDeleteConfirmOpen(false)}
      />
    </div>
  );
}
