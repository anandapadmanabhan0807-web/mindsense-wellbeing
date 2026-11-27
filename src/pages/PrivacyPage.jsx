import React, { useState } from 'react';
import {
  ShieldCheck,
  Trash2,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { api } from '../api/client.js';

export default function PrivacyPage({ onDataDeleted, isPublic = false }) {
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleConfirmDeleteAll = async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      await api.deleteUserData();
      setStatusMessage('All check-in records and private journals have been erased.');
      if (onDataDeleted) onDataDeleted();
    } catch {
      setErrorMessage('Unable to erase data right now. Ensure the local server is running.');
    } finally {
      setLoading(false);
      setIsConfirmOpen(false);
    }
  };

  return (
    <div className="content-wrapper" style={{ maxWidth: '860px' }}>
      <div className="page-header">
        <span className="section-eyebrow">Governance</span>
        <h1 className="page-title">Privacy &amp; Data Transparency</h1>
        <p className="page-subtitle">
          How MindSense handles your check-in logs, journal reflections, and account records.
        </p>
      </div>

      {statusMessage && (
        <div className="alert alert-success">
          <CheckCircle size={16} />
          <span>{statusMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="alert alert-danger">
          <AlertTriangle size={16} />
          <span>{errorMessage}</span>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <ShieldCheck size={20} style={{ color: 'var(--cyan-accent)' }} />
            <h3 style={{ fontSize: '1.08rem', fontWeight: 700 }}>Local-First Architecture</h3>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6 }}>
            MindSense runs directly on your local environment. Emotion evaluation executes via local lexical rules rather than external third-party AI APIs, and there is zero commercial telemetry or advertising tracking.
          </p>
        </div>

        <div className="glass-card">
          <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: '14px' }}>
            Data Categories Stored
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ background: 'var(--bg-input)', padding: '14px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <h4 style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                Mood Check-In Logs
              </h4>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Stores the reflection text or transcript you submit along with computed emotion probabilities to power your 7-day and 30-day trend history.
              </p>
            </div>

            <div style={{ background: 'var(--bg-input)', padding: '14px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <h4 style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                Private Journal Entries
              </h4>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Stores your written entries, mood tags, and timestamps strictly for personal review and filtering inside your account.
              </p>
            </div>

            <div style={{ background: 'var(--bg-input)', padding: '14px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <h4 style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                Account Profile
              </h4>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Stores your display name and email address to isolate workspace data between accounts. Guest mode requires no credentials.
              </p>
            </div>
          </div>
        </div>

        {!isPublic && (
          <div className="glass-card" style={{ borderColor: 'rgba(239, 68, 68, 0.28)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
              <Trash2 size={18} style={{ color: '#EF4444' }} />
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#EF4444' }}>
                Erase Workspace Data
              </h3>
            </div>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.55, marginBottom: '16px' }}>
              You retain full control over your local records and can permanently remove all saved check-ins and journal entries at any time.
            </p>

            <button
              className="btn btn-danger btn-sm"
              onClick={() => setIsConfirmOpen(true)}
              disabled={loading}
            >
              {loading ? 'Erasing...' : 'Delete My Data'}
            </button>
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        title="Delete All Stored Data"
        message="This will permanently erase all check-in logs and journal entries from your workspace. This action cannot be undone."
        confirmLabel="Delete My Data"
        loading={loading}
        onConfirm={handleConfirmDeleteAll}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </div>
  );
}
