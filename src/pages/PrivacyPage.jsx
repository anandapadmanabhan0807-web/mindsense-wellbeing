import React, { useState } from 'react';
import {
  ShieldCheck,
  Trash2,
  CheckCircle
} from 'lucide-react';
import { api } from '../api/client.js';

export default function PrivacyPage({ onDataDeleted }) {
  const [statusMessage, setStatusMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleDeleteAll = async () => {
    if (window.confirm('Confirm deletion: This will permanently remove all your mood records and journal entries.')) {
      setLoading(true);
      try {
        await api.deleteUserData();
        setStatusMessage('Your check-in records and private journals have been completely erased.');
        if (onDataDeleted) onDataDeleted();
      } catch {
        alert('Failed to erase data.');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="content-wrapper" style={{ maxWidth: '820px' }}>
      <div className="page-header">
        <h1 className="page-title">Privacy & Data Transparency</h1>
        <p className="page-subtitle">
          "Your thoughts are personal." Here is exactly how your data is handled.
        </p>
      </div>

      {statusMessage && (
        <div style={{
          background: 'rgba(16, 185, 129, 0.15)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          borderRadius: '10px',
          padding: '12px 16px',
          color: 'var(--emo-happy)',
          fontSize: '0.875rem',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <CheckCircle size={16} />
          <span>{statusMessage}</span>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Core Principles */}
        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
            <ShieldCheck size={22} style={{ color: 'var(--cyan-accent)' }} />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Our Privacy Principles</h3>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
            MindSense is an emotional well-being and self-awareness application built with a privacy-first foundation. It is architected with a minimal data footprint, complete user-controlled records, and zero commercial tracking.
          </p>
        </div>

        {/* What Information Is Collected & Why */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '16px' }}>
            What We Store and Why
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ background: 'var(--bg-input)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                1. Mood Check-In Text & Scores
              </h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                <strong>Collected:</strong> The text or speech transcript you submit during a check-in, along with the computed emotion category and confidence level.<br />
                <strong>Purpose:</strong> To render your personal 7-day and 30-day progression charts.
              </p>
            </div>

            <div style={{ background: 'var(--bg-input)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                2. Private Mood Journals
              </h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                <strong>Collected:</strong> Your written journal reflections, selected mood tags, and entry timestamps.<br />
                <strong>Purpose:</strong> Encapsulated purely for your private reference. Entries are never shared or used to train third-party machine learning models.
              </p>
            </div>

            <div style={{ background: 'var(--bg-input)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                3. Basic Account Profile
              </h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                <strong>Collected:</strong> Your chosen display name and email address.<br />
                <strong>Purpose:</strong> To isolate your data from other users on the system. Guest users do not require personal email verification.
              </p>
            </div>
          </div>
        </div>

        {/* User Control & Delete My Data Button */}
        <div className="glass-card" style={{ border: '1px solid rgba(239, 68, 68, 0.3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <Trash2 size={20} style={{ color: '#EF4444' }} />
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#EF4444' }}>
              User Control: Right to Be Forgotten
            </h3>
          </div>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.55, marginBottom: '20px' }}>
            You maintain full autonomy over your records. Clicking the button below will immediately wipe all your saved check-ins and journal entries from our database.
          </p>

          <button
            className="btn btn-danger"
            onClick={handleDeleteAll}
            disabled={loading}
          >
            {loading ? 'Erasing records...' : 'Delete My Data'}
          </button>
        </div>

        {/* Safety & Data Sovereignty Statement */}
        <div style={{
          padding: '16px 20px',
          background: 'var(--bg-input)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-color)',
          fontSize: '0.825rem',
          color: 'var(--text-muted)',
          lineHeight: 1.5
        }}>
          <strong>Privacy &amp; Safety Stance:</strong> MindSense is an emotional self-awareness tool designed with privacy-first principles, maintaining transparent data handling, local user data sovereignty, and explicit non-clinical boundaries.
        </div>
      </div>
    </div>
  );
}
