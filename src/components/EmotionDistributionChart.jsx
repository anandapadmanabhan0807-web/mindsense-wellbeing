import React from 'react';

const EMOTION_META = {
  happy: { label: 'Happy', color: 'var(--emo-happy)', barClass: 'var(--emo-happy)' },
  calm: { label: 'Calm', color: 'var(--emo-calm)', barClass: 'var(--emo-calm)' },
  neutral: { label: 'Neutral', color: 'var(--emo-neutral)', barClass: 'var(--emo-neutral)' },
  sad: { label: 'Sad', color: 'var(--emo-sad)', barClass: 'var(--emo-sad)' },
  stressed: { label: 'Stressed', color: 'var(--emo-stressed)', barClass: 'var(--emo-stressed)' },
  angry: { label: 'Angry', color: 'var(--emo-angry)', barClass: 'var(--emo-angry)' },
  anxious: { label: 'Anxious', color: 'var(--emo-anxious)', barClass: 'var(--emo-anxious)' }
};

export default function EmotionDistributionChart({ probabilities = {}, counts = null }) {
  // If probabilities are provided (from single check-in), format them (0.0 to 1.0)
  // If counts are provided (aggregated from history), calculate percentages
  let displayData = [];

  if (counts) {
    const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
    displayData = Object.keys(EMOTION_META).map(key => {
      const count = counts[key] || 0;
      const pct = Math.round((count / total) * 100);
      return {
        key,
        label: EMOTION_META[key].label,
        color: EMOTION_META[key].color,
        percentage: pct,
        count
      };
    });
  } else {
    displayData = Object.keys(EMOTION_META).map(key => {
      const val = probabilities[key] || 0;
      const pct = Math.round(val * 100);
      return {
        key,
        label: EMOTION_META[key].label,
        color: EMOTION_META[key].color,
        percentage: pct
      };
    });
  }

  // Sort descending by percentage
  const sorted = [...displayData].sort((a, b) => b.percentage - a.percentage);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '11px', width: '100%' }}>
      {sorted.map(item => (
        <div key={item.key}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '4px',
            fontSize: '0.8125rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                background: item.color
              }} />
              <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{item.label}</span>
              {item.count !== undefined && (
                <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>({item.count})</span>
              )}
            </div>
            <span style={{
              fontWeight: 600,
              fontFamily: 'var(--font-mono)',
              fontSize: '0.78rem',
              color: item.percentage > 0 ? item.color : 'var(--text-muted)'
            }}>
              {item.percentage}%
            </span>
          </div>

          {/* Progress Bar Track */}
          <div style={{
            width: '100%',
            height: '6px',
            background: 'var(--bg-input)',
            borderRadius: '999px',
            border: '1px solid rgba(148, 163, 184, 0.08)',
            overflow: 'hidden'
          }}>
            <div style={{
              width: `${Math.max(item.percentage, item.percentage > 0 ? 2 : 0)}%`,
              height: '100%',
              background: item.color,
              borderRadius: '999px',
              transition: 'width 0.5s cubic-bezier(0.16, 1, 0.3, 1)'
            }} />
          </div>
        </div>
      ))}
    </div>
  );
}
