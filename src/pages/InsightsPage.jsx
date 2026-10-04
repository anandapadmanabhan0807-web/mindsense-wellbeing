import React, { useState, useEffect } from 'react';
import {
  SmilePlus,
  CheckCircle2,
  Info,
  Activity
} from 'lucide-react';
import EmotionDistributionChart from '../components/EmotionDistributionChart.jsx';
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
      <div className="page-header" style={{ marginBottom: '22px' }}>
        <h1 className="page-title">Personal Insights</h1>
        <p className="page-subtitle">
          Data-driven behavioral observations computed directly from your reflection patterns.
        </p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <div className="spinner" style={{ margin: '0 auto 12px' }} />
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Analyzing emotional datasets...</p>
        </div>
      ) : !insights || !insights.hasEnoughData ? (
        /* Gated State: Under 3 check-ins */
        <div className="glass-card" style={{ textAlign: 'center', padding: '50px 24px', maxWidth: '580px', margin: '0 auto' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            background: 'rgba(56, 189, 248, 0.1)',
            color: 'var(--cyan-accent)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '16px'
          }}>
            <Activity size={24} />
          </div>

          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '6px', color: 'var(--text-primary)' }}>
            Building Your Baseline
          </h3>

          <p style={{
            color: 'var(--text-secondary)',
            fontSize: '0.9rem',
            lineHeight: 1.55,
            marginBottom: '20px'
          }}>
            {insights?.message || "You need a few more check-ins before meaningful trends can be shown."}
          </p>

          {/* Progress Tracker toward requirement */}
          <div style={{
            background: 'var(--bg-input)',
            borderRadius: 'var(--radius-md)',
            padding: '14px 16px',
            maxWidth: '320px',
            margin: '0 auto 24px',
            border: '1px solid var(--border-color)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '8px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Check-in progress:</span>
              <strong style={{ color: 'var(--cyan-accent)', fontFamily: 'var(--font-mono)' }}>
                {insights?.currentCount || 0} / {insights?.minimumRequired || 3}
              </strong>
            </div>

            <div style={{ height: '5px', background: 'rgba(148, 163, 184, 0.12)', borderRadius: '999px', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${Math.min(100, (((insights?.currentCount || 0) / (insights?.minimumRequired || 3)) * 100))}%`,
                background: 'var(--cyan-accent)',
                borderRadius: '999px',
                transition: 'width 0.4s ease'
              }} />
            </div>
          </div>

          <button
            className="btn btn-primary"
            onClick={() => onNavigate('checkin')}
          >
            <SmilePlus size={15} /> Complete a Check-In Now
          </button>
        </div>
      ) : (
        /* Rich Insights View */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Key Observation Banner */}
          <div className="glass-card" style={{
            borderLeft: '4px solid var(--cyan-accent)',
            padding: '24px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--cyan-accent)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Algorithmic Synthesis
              </span>
            </div>

            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
              "{insights.topEmotion.charAt(0).toUpperCase() + insights.topEmotion.slice(1)}" was your most frequent detected emotion.
            </h2>

            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.55, maxWidth: '720px' }}>
              Across your logged check-ins, <strong style={{ color: 'var(--cyan-accent)', fontFamily: 'var(--font-mono)' }}>{insights.topEmotionPercentage}%</strong> reflected language linked with a {insights.topEmotion} state.
            </p>
          </div>

          {/* Observations List */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '18px' }}>
              Data-Driven Observations
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {insights.observations.map((obs, idx) => (
                <div
                  key={idx}
                  style={{
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    padding: '16px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px'
                  }}
                >
                  <CheckCircle2 size={18} style={{ color: 'var(--cyan-accent)', flexShrink: 0, marginTop: '2px' }} />
                  <p style={{ fontSize: '0.925rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>
                    {obs}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Aggregate Distribution */}
          <div className="grid-2">
            <div className="glass-card">
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '14px' }}>
                Overall Emotion Breakdown
              </h3>
              <EmotionDistributionChart counts={insights.emotionDistribution} />
            </div>

            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '14px' }}>
                  Logging Consistency
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Average Model Confidence</span>
                    <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--cyan-accent)', marginTop: '2px' }}>
                      {insights.avgConfidence}%
                    </div>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Input Modality Preference</span>
                    <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px' }}>
                      {insights.inputMethodDistribution?.text || 0} Text &nbsp;|&nbsp; {insights.inputMethodDistribution?.voice || 0} Voice
                    </div>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>7-Day Frequency</span>
                    <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px' }}>
                      {insights.past7DaysCount} check-ins this week
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px', marginTop: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  <Info size={14} />
                  <span>Observations update automatically with every new check-in.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
