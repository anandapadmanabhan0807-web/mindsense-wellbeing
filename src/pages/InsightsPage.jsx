import React, { useState, useEffect } from 'react';
import {
  SmilePlus,
  CheckCircle2,
  Info,
  Activity
} from 'lucide-react';
import EmotionDistributionChart from '../components/EmotionDistributionChart.jsx';
import { InsightsSkeleton } from '../components/SkeletonLoader.jsx';
import { api } from '../api/client.js';

export default function InsightsPage({ onNavigate }) {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchInsights = async () => {
    setLoading(true);
    try {
      const res = await api.getInsights();
      setInsights(res);
    } catch (err) {
      console.warn('Failed to load insights:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  return (
    <div className="content-wrapper">
      <div className="page-header">
        <span className="section-eyebrow">Pattern Analytics</span>
        <h1 className="page-title">Insights</h1>
        <p className="page-subtitle">
          Aggregated patterns and longitudinal summary computed from your check-in history.
        </p>
      </div>

      {loading ? (
        <InsightsSkeleton />
      ) : !insights || !insights.hasEnoughData ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '48px 24px', maxWidth: '560px', margin: '0 auto' }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            background: 'var(--cyan-soft)',
            color: 'var(--cyan-accent)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '14px'
          }}>
            <Activity size={22} />
          </div>

          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '6px', color: 'var(--text-primary)' }}>
            Baseline In Progress
          </h3>

          <p style={{
            color: 'var(--text-secondary)',
            fontSize: '0.88rem',
            lineHeight: 1.55,
            marginBottom: '20px'
          }}>
            {insights?.message || 'At least 3 check-ins are required before longitudinal insights unlock.'}
          </p>

          <div style={{
            background: 'var(--bg-input)',
            borderRadius: 'var(--radius-md)',
            padding: '14px 16px',
            maxWidth: '300px',
            margin: '0 auto 22px',
            border: '1px solid var(--border-color)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '8px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Check-ins recorded</span>
              <strong className="tabular-nums" style={{ color: 'var(--cyan-accent)', fontFamily: 'var(--font-mono)' }}>
                {insights?.currentCount || 0} / {insights?.minimumRequired || 3}
              </strong>
            </div>

            <div style={{ height: '6px', background: 'var(--bg-surface-elevated)', borderRadius: '999px', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${Math.min(100, (((insights?.currentCount || 0) / (insights?.minimumRequired || 3)) * 100))}%`,
                background: 'var(--primary-blue)',
                borderRadius: '999px',
                transition: 'width 0.3s ease'
              }} />
            </div>
          </div>

          <button className="btn btn-primary btn-sm" onClick={() => onNavigate('checkin')}>
            <SmilePlus size={14} /> Complete a Check-In
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="glass-card" style={{ borderLeft: '3px solid var(--primary-blue)', padding: '24px' }}>
            <span className="section-eyebrow" style={{ display: 'block', marginBottom: '8px' }}>
              Summary Finding
            </span>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '6px', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
              "{insights.topEmotion.charAt(0).toUpperCase() + insights.topEmotion.slice(1)}" is your most frequent state.
            </h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.55, maxWidth: '720px' }}>
              Across your recorded check-ins, <strong className="tabular-nums" style={{ color: 'var(--cyan-accent)', fontFamily: 'var(--font-mono)' }}>{insights.topEmotionPercentage}%</strong> matched indicators of a {insights.topEmotion} state.
            </p>
          </div>

          <div className="glass-card">
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '16px' }}>
              Key Observations
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {insights.observations.map((obs, idx) => (
                <div
                  key={idx}
                  style={{
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    padding: '14px 16px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px'
                  }}
                >
                  <CheckCircle2 size={17} style={{ color: 'var(--cyan-accent)', flexShrink: 0, marginTop: '2px' }} />
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>
                    {obs}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid-2">
            <div className="glass-card">
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '14px' }}>
                Distribution Overview
              </h3>
              <EmotionDistributionChart counts={insights.emotionDistribution} />
            </div>

            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '16px' }}>
                  Session Metrics
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Average Confidence</span>
                    <div className="tabular-nums" style={{ fontSize: '1.65rem', fontWeight: 700, color: 'var(--cyan-accent)', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                      {insights.avgConfidence}%
                    </div>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Input Breakdown</span>
                    <div className="tabular-nums" style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                      {insights.inputMethodDistribution?.text || 0} Text · {insights.inputMethodDistribution?.voice || 0} Voice
                    </div>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>7-Day Volume</span>
                    <div className="tabular-nums" style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px' }}>
                      {insights.past7DaysCount} check-ins this week
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '14px', marginTop: '18px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  <Info size={14} />
                  <span>Insights recalculate automatically as new check-ins are logged.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
