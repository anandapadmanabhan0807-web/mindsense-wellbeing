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
import { api } from '../api/client.js';

export default function HistoryPage({
  checkins = [],
  onDeleteCheckIn,
  onNavigate
}) {
  const [filterDays, setFilterDays] = useState(7); // 7 | 30
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [currentTimestamp] = useState(() => Date.now());

  // Filter check-ins based on 7 or 30 days
  const filtered = useMemo(() => {
    return checkins.filter(c => {
      const diffDays = (currentTimestamp - new Date(c.createdAt).getTime()) / (1000 * 60 * 60 * 24);
      return diffDays <= filterDays;
    });
  }, [checkins, filterDays, currentTimestamp]);

  // Calculate emotion counts for the filtered period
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

  // Most common emotion
  let mostCommonEmotion = 'None';
  let maxCount = 0;
  for (const [emo, count] of Object.entries(emotionCounts)) {
    if (count > maxCount) {
      maxCount = count;
      mostCommonEmotion = emo;
    }
  }

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this check-in entry?')) {
      try {
        await api.deleteCheckIn(id);
        if (onDeleteCheckIn) onDeleteCheckIn(id);
        if (selectedEntry?.id === id) setSelectedEntry(null);
      } catch (err) {
        console.error('Failed to delete checkin:', err);
      }
    }
  };

  return (
    <div className="content-wrapper">
      {/* Header and Filter Controls */}
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '22px' }}>
        <div>
          <h1 className="page-title">Mood History</h1>
          <p className="page-subtitle">Longitudinal timeline of detected affective states and logged reflections.</p>
        </div>

        <div style={{ display: 'flex', gap: '4px', background: 'var(--bg-input)', padding: '3px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
          <button
            style={{
              padding: '5px 12px',
              fontSize: '0.78rem',
              fontWeight: 600,
              borderRadius: '4px',
              color: filterDays === 7 ? 'var(--text-primary)' : 'var(--text-muted)',
              background: filterDays === 7 ? 'var(--bg-surface-elevated)' : 'transparent',
              border: filterDays === 7 ? '1px solid var(--border-subtle)' : '1px solid transparent',
              transition: 'all 0.15s ease'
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
              borderRadius: '4px',
              color: filterDays === 30 ? 'var(--text-primary)' : 'var(--text-muted)',
              background: filterDays === 30 ? 'var(--bg-surface-elevated)' : 'transparent',
              border: filterDays === 30 ? '1px solid var(--border-subtle)' : '1px solid transparent',
              transition: 'all 0.15s ease'
            }}
            onClick={() => setFilterDays(30)}
          >
            Past 30 Days
          </button>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid-3" style={{ marginBottom: '22px' }}>
        <div className="glass-card" style={{ padding: '18px 20px' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>
            Total Check-Ins ({filterDays}D)
          </span>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
            {filtered.length}
          </div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            Recorded in selected window
          </span>
        </div>

        <div className="glass-card" style={{ padding: '18px 20px' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>
            Primary Detected Emotion
          </span>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, textTransform: 'capitalize', color: 'var(--cyan-accent)', marginTop: '2px', letterSpacing: '-0.02em' }}>
            {mostCommonEmotion}
          </div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            {maxCount > 0 ? `${maxCount} check-ins (${Math.round((maxCount / (filtered.length || 1)) * 100)}%)` : 'No logs recorded'}
          </span>
        </div>

        <div className="glass-card" style={{ padding: '18px 20px' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>
            Modality Breakdown
          </span>
          <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px', fontFamily: 'var(--font-mono)' }}>
            {filtered.filter(c => c.inputType === 'text').length} Text <span style={{ color: 'var(--text-dim)', fontWeight: 400 }}>/</span> {filtered.filter(c => c.inputType === 'voice').length} Voice
          </div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            Lexical vs Acoustic capture
          </span>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid-2" style={{ marginBottom: '28px' }}>
        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <TrendingUp size={18} style={{ color: 'var(--cyan-accent)' }} />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Chronological Trend</h3>
          </div>
          <MoodTrendChart checkins={filtered} height={220} />
        </div>

        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <BarChart3 size={18} style={{ color: 'var(--primary-blue)' }} />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Emotion Distribution</h3>
          </div>
          <EmotionDistributionChart counts={emotionCounts} />
        </div>
      </div>

      {/* Detailed Check-in History Cards */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
          <div>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--cyan-accent)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Archive
            </span>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginTop: '2px' }}>Logged Check-in Records</h3>
          </div>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => onNavigate('checkin')}
          >
            <SmilePlus size={14} /> New Check-In
          </button>
        </div>

        {filtered.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {filtered.map(entry => {
              const isSelected = selectedEntry?.id === entry.id;

              return (
                <div
                  key={entry.id}
                  onClick={() => setSelectedEntry(isSelected ? null : entry)}
                  style={{
                    background: 'var(--bg-input)',
                    border: '1px solid',
                    borderColor: isSelected ? 'var(--cyan-accent)' : 'var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    padding: '14px 16px',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span className={`badge badge-${entry.detectedEmotion}`}>
                        {entry.detectedEmotion}
                      </span>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                        {new Date(entry.createdAt).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                      </span>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                        {new Date(entry.createdAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        {entry.inputType === 'voice' ? <Mic size={12} style={{ color: 'var(--cyan-accent)' }} /> : <FileText size={12} style={{ color: 'var(--primary-blue)' }} />}
                        <span style={{ textTransform: 'capitalize' }}>{entry.inputType}</span>
                      </span>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--cyan-accent)', fontFamily: 'var(--font-mono)' }}>
                        {Math.round((entry.confidence || 0.8) * 100)}%
                      </span>
                      <button
                        onClick={(e) => handleDelete(entry.id, e)}
                        style={{ color: 'var(--text-muted)', padding: '4px', borderRadius: '4px', transition: 'color 0.15s' }}
                        onMouseEnter={e => e.currentTarget.style.color = '#EF4444'}
                        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                        title="Delete check-in"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  {/* Expandable Preview */}
                  <div style={{ marginTop: '8px', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    "{entry.text || 'No additional text recorded.'}"
                  </div>

                  {isSelected && entry.explanation && (
                    <div style={{
                      marginTop: '10px',
                      padding: '10px 12px',
                      background: 'rgba(56, 189, 248, 0.08)',
                      borderLeft: '3px solid var(--cyan-accent)',
                      borderRadius: '4px',
                      fontSize: '0.8rem',
                      color: 'var(--text-primary)',
                      lineHeight: 1.5
                    }}>
                      <strong style={{ color: 'var(--cyan-accent)' }}>NLP Explanation:</strong> {entry.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
            <p style={{ marginBottom: '12px', fontSize: '1rem' }}>No mood history yet in this timeframe.</p>
            <p style={{ fontSize: '0.85rem' }}>Complete your first check-in to start seeing your emotional trends.</p>
          </div>
        )}
      </div>
    </div>
  );
}
