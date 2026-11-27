import React, { useState, useMemo } from 'react';
import {
  SmilePlus,
  Trash2,
  BarChart3,
  TrendingUp,
  FileText,
  Mic
} from 'lucide-react';
import MoodTrendChart from '../components/MoodTrendChart.jsx';
import EmotionDistributionChart from '../components/EmotionDistributionChart.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { api } from '../api/client.js';

export default function HistoryPage({
  checkins = [],
  onDeleteCheckIn,
  onNavigate
}) {
  const [filterDays, setFilterDays] = useState(7);
  const [visibleLimit, setVisibleLimit] = useState(20);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [currentTimestamp] = useState(() => Date.now());

  const filtered = useMemo(() => {
    return checkins.filter(c => {
      const diffDays = (currentTimestamp - new Date(c.createdAt).getTime()) / (1000 * 60 * 60 * 24);
      return diffDays <= filterDays;
    });
  }, [checkins, filterDays, currentTimestamp]);

  const emotionCounts = {
    happy: 0,
    calm: 0,
    neutral: 0,
    sad: 0,
    stressed: 0,
    angry: 0,
    anxious: 0
  };

  filtered.forEach(c => {
    if (emotionCounts[c.detectedEmotion] !== undefined) {
      emotionCounts[c.detectedEmotion]++;
    }
  });

  let mostCommonEmotion = 'None';
  let maxCount = 0;
  for (const [emo, count] of Object.entries(emotionCounts)) {
    if (count > maxCount) {
      maxCount = count;
      mostCommonEmotion = emo;
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      await api.deleteCheckIn(deleteTargetId);
      if (onDeleteCheckIn) onDeleteCheckIn(deleteTargetId);
      if (selectedEntry?.id === deleteTargetId) setSelectedEntry(null);
    } catch (err) {
      console.error('Failed to delete checkin:', err);
    } finally {
      setDeleteTargetId(null);
    }
  };

  return (
    <div className="content-wrapper">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <span className="section-eyebrow">Analytics</span>
          <h1 className="page-title">Mood History</h1>
          <p className="page-subtitle">Longitudinal timeline of logged check-ins and detected emotional states.</p>
        </div>

        <div style={{ display: 'flex', gap: '4px', background: 'var(--bg-input)', padding: '3px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
          <button
            style={{
              padding: '5px 12px',
              fontSize: '0.78rem',
              fontWeight: 600,
              borderRadius: '6px',
              color: filterDays === 7 ? 'var(--text-primary)' : 'var(--text-muted)',
              background: filterDays === 7 ? 'var(--bg-surface-elevated)' : 'transparent'
            }}
            onClick={() => setFilterDays(7)}
          >
            Past 7 Days
          </button>
          <button
            style={{
              padding: '5px 12px',
              fontSize: '0.78rem',
              fontWeight: 600,
              borderRadius: '6px',
              color: filterDays === 30 ? 'var(--text-primary)' : 'var(--text-muted)',
              background: filterDays === 30 ? 'var(--bg-surface-elevated)' : 'transparent'
            }}
            onClick={() => setFilterDays(30)}
          >
            Past 30 Days
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid-3" style={{ marginBottom: '20px' }}>
        <div className="glass-card" style={{ padding: '18px 20px' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>
            Check-Ins ({filterDays}D)
          </span>
          <div className="tabular-nums" style={{ fontSize: '1.65rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px', fontFamily: 'var(--font-mono)' }}>
            {filtered.length}
          </div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            Logged in selected window
          </span>
        </div>

        <div className="glass-card" style={{ padding: '18px 20px' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>
            Primary State
          </span>
          <div style={{ fontSize: '1.65rem', fontWeight: 700, textTransform: 'capitalize', color: 'var(--cyan-accent)', marginTop: '4px', letterSpacing: '-0.02em' }}>
            {mostCommonEmotion}
          </div>
          <span className="tabular-nums" style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            {maxCount > 0 ? `${maxCount} entries (${Math.round((maxCount / (filtered.length || 1)) * 100)}%)` : 'No entries recorded'}
          </span>
        </div>

        <div className="glass-card" style={{ padding: '18px 20px' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>
            Input Modality
          </span>
          <div className="tabular-nums" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '6px', fontFamily: 'var(--font-mono)' }}>
            {filtered.filter(c => c.inputType === 'text').length} Text <span style={{ color: 'var(--text-dim)', fontWeight: 400 }}>/</span> {filtered.filter(c => c.inputType === 'voice').length} Voice
          </div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            Text vs voice reflections
          </span>
        </div>
      </div>

      {/* Charts */}
      <div className="grid-2" style={{ marginBottom: '22px' }}>
        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <TrendingUp size={17} style={{ color: 'var(--cyan-accent)' }} />
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Chronological Trend</h3>
          </div>
          <MoodTrendChart checkins={filtered} height={210} />
        </div>

        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <BarChart3 size={17} style={{ color: 'var(--primary-blue)' }} />
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Emotion Distribution</h3>
          </div>
          <EmotionDistributionChart counts={emotionCounts} />
        </div>
      </div>

      {/* Records List */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <span className="section-eyebrow">Log</span>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginTop: '2px' }}>Check-In Records</h3>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => onNavigate('checkin')}>
            <SmilePlus size={14} /> New Check-In
          </button>
        </div>

        {filtered.length > 0 ? (
          <div className="stagger-children" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {filtered.slice(0, visibleLimit).map(entry => {
              const isSelected = selectedEntry?.id === entry.id;
              return (
                <div
                  key={entry.id}
                  onClick={() => setSelectedEntry(isSelected ? null : entry)}
                  style={{
                    background: 'var(--bg-input)',
                    border: '1px solid',
                    borderColor: isSelected ? 'var(--border-subtle)' : 'var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    padding: '14px 16px',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <span className={`badge badge-${entry.detectedEmotion}`}>
                        {entry.detectedEmotion}
                      </span>
                      <span className="tabular-nums" style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                        {new Date(entry.createdAt).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                      </span>
                      <span className="tabular-nums" style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                        {new Date(entry.createdAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        {entry.inputType === 'voice' ? <Mic size={12} style={{ color: 'var(--cyan-accent)' }} /> : <FileText size={12} style={{ color: 'var(--primary-blue)' }} />}
                        <span style={{ textTransform: 'capitalize' }}>{entry.inputType}</span>
                      </span>
                      <span className="tabular-nums" style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--cyan-accent)', fontFamily: 'var(--font-mono)' }}>
                        {Math.round((entry.confidence || 0.8) * 100)}%
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteTargetId(entry.id);
                        }}
                        style={{ color: 'var(--text-muted)', padding: '4px', borderRadius: '4px' }}
                        title="Delete check-in"
                        aria-label="Delete check-in"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <div style={{ marginTop: '8px', fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    "{entry.text || 'No additional text recorded.'}"
                  </div>

                  {isSelected && entry.explanation && (
                    <div style={{
                      marginTop: '10px',
                      padding: '10px 12px',
                      background: 'var(--cyan-soft)',
                      borderLeft: '3px solid var(--cyan-accent)',
                      borderRadius: '4px',
                      fontSize: '0.82rem',
                      color: 'var(--text-primary)',
                      lineHeight: 1.5
                    }}>
                      <strong>Evaluation summary:</strong> {entry.explanation}
                    </div>
                  )}
                </div>
              );
            })}
            {filtered.length > visibleLimit && (
              <div style={{ textAlign: 'center', paddingTop: '8px' }}>
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() => setVisibleLimit(v => v + 20)}
                >
                  Show More ({filtered.length - visibleLimit} remaining)
                </button>
              </div>
            )}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
            <p style={{ marginBottom: '6px', fontSize: '0.95rem', color: 'var(--text-secondary)' }}>No check-in history for this period.</p>
            <p style={{ fontSize: '0.84rem' }}>Complete a check-in to begin tracking your timeline.</p>
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteTargetId)}
        title="Delete Check-In Record"
        message="This will permanently remove this check-in record from your mood history."
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
