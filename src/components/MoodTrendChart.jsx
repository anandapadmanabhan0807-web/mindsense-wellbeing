import React, { useState } from 'react';

const EMOTION_Y_VALUES = {
  happy: 6,
  calm: 5,
  neutral: 4,
  anxious: 3,
  stressed: 2,
  sad: 1,
  angry: 0
};

const EMOTION_COLORS = {
  happy: 'var(--emo-happy)',
  calm: 'var(--emo-calm)',
  neutral: 'var(--emo-neutral)',
  sad: 'var(--emo-sad)',
  stressed: 'var(--emo-stressed)',
  angry: 'var(--emo-angry)',
  anxious: 'var(--emo-anxious)'
};

export default React.memo(function MoodTrendChart({ checkins = [], height = 220 }) {
  const [hoveredPoint, setHoveredPoint] = useState(null);

  if (!checkins || checkins.length === 0) {
    return (
      <div style={{
        height: `${height}px`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-input)',
        borderRadius: 'var(--radius-md)',
        border: '1px dashed var(--border-color)',
        color: 'var(--text-muted)',
        fontSize: '0.9rem'
      }}>
        <p>No mood check-ins recorded yet.</p>
        <span style={{ fontSize: '0.8rem', marginTop: '4px' }}>Complete your first check-in to see your 7-day trend.</span>
      </div>
    );
  }

  // Sort ascending by date for chronological trend
  const sorted = [...checkins]
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    .slice(-7); // Take up to latest 7 check-ins

  const svgWidth = 560;
  const svgHeight = height;
  const paddingX = 64; // Space for Y-axis labels
  const paddingY = 24;

  const chartW = svgWidth - paddingX - 24;
  const chartH = svgHeight - paddingY - 26;

  // Generate points
  const points = sorted.map((item, idx) => {
    const x = sorted.length === 1 
      ? paddingX + chartW / 2 
      : paddingX + (idx / (sorted.length - 1)) * chartW;
    const yVal = EMOTION_Y_VALUES[item.detectedEmotion] ?? 4;
    const y = paddingY + chartH - (yVal / 6) * chartH;
    return { ...item, x, y };
  });

  // SVG Path generator
  let pathD = '';
  if (points.length > 1) {
    pathD = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      const cx = (prev.x + curr.x) / 2;
      pathD += ` C ${cx} ${prev.y}, ${cx} ${curr.y}, ${curr.x} ${curr.y}`;
    }
  }

  const yLabels = [
    { level: 6, label: 'Happy' },
    { level: 5, label: 'Calm' },
    { level: 4, label: 'Neutral' },
    { level: 2, label: 'Stressed' },
    { level: 1, label: 'Sad' }
  ];

  return (
    <div style={{ position: 'relative', width: '100%', overflow: 'hidden' }}>
      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        style={{ width: '100%', height: 'auto', display: 'block' }}
      >
        <defs>
          <linearGradient id="trendAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Horizontal Guide Lines & Left Y-Axis Labels */}
        {[0, 1, 2, 3, 4, 5, 6].map(level => {
          const y = paddingY + chartH - (level / 6) * chartH;
          const matchLabel = yLabels.find(l => l.level === level);
          return (
            <g key={level}>
              {matchLabel && (
                <text
                  x={paddingX - 10}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="9"
                  fill="var(--text-muted)"
                  fontFamily="var(--font-mono)"
                  letterSpacing="0.02em"
                >
                  {matchLabel.label}
                </text>
              )}
              <line
                x1={paddingX}
                y1={y}
                x2={svgWidth - 20}
                y2={y}
                stroke="var(--border-color)"
                strokeDasharray="2 3"
                strokeWidth="1"
                opacity="0.6"
              />
            </g>
          );
        })}

        {/* Filled gradient area under curve */}
        {points.length > 1 && (
          <path
            d={`${pathD} L ${points[points.length - 1].x} ${paddingY + chartH} L ${points[0].x} ${paddingY + chartH} Z`}
            fill="url(#trendAreaGrad)"
          />
        )}

        {/* Trend Line */}
        {points.length > 1 && (
          <path
            d={pathD}
            fill="none"
            stroke="var(--cyan-accent)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        )}

        {/* Hover Vertical Guide Line */}
        {hoveredPoint && (
          <line
            x1={hoveredPoint.x}
            y1={paddingY}
            x2={hoveredPoint.x}
            y2={paddingY + chartH}
            stroke="rgba(56, 189, 248, 0.4)"
            strokeDasharray="3 3"
            strokeWidth="1.5"
          />
        )}

        {/* Data Points */}
        {points.map((pt, idx) => {
          const color = EMOTION_COLORS[pt.detectedEmotion] || 'var(--cyan-accent)';
          const isHovered = hoveredPoint && hoveredPoint.id === pt.id;

          return (
            <g
              key={pt.id || idx}
              style={{ cursor: 'pointer' }}
              onMouseEnter={() => setHoveredPoint(pt)}
              onMouseLeave={() => setHoveredPoint(null)}
            >
              {isHovered && (
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="10"
                  fill="rgba(56, 189, 248, 0.15)"
                />
              )}
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isHovered ? 6 : 4.5}
                fill={color}
                stroke="var(--bg-app)"
                strokeWidth={isHovered ? 2.5 : 2}
                style={{ transition: 'all 0.15s ease' }}
              />
              {/* Date label at bottom */}
              <text
                x={pt.x}
                y={svgHeight - 6}
                textAnchor="middle"
                fontSize="9.5"
                fill={isHovered ? 'var(--text-primary)' : 'var(--text-muted)'}
                fontWeight={isHovered ? '700' : '500'}
                fontFamily="var(--font-mono)"
              >
                {new Date(pt.createdAt).toLocaleDateString(undefined, { weekday: 'short' })}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Tooltip Overlay */}
      {hoveredPoint && (
        <div style={{
          position: 'absolute',
          top: '10px',
          right: '12px',
          background: 'var(--bg-surface-elevated)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-sm)',
          padding: '8px 12px',
          boxShadow: 'var(--shadow-md)',
          fontSize: '0.8rem',
          pointerEvents: 'none',
          animation: 'fadeIn 0.12s ease',
          zIndex: 10
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: EMOTION_COLORS[hoveredPoint.detectedEmotion]
            }} />
            <strong style={{ textTransform: 'capitalize', color: 'var(--text-primary)' }}>
              {hoveredPoint.detectedEmotion}
            </strong>
            <span style={{ color: 'var(--cyan-accent)', fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
              {Math.round((hoveredPoint.confidence || 0.8) * 100)}%
            </span>
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem', fontFamily: 'var(--font-mono)' }}>
            {new Date(hoveredPoint.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })} • {hoveredPoint.inputType || 'text'}
          </div>
        </div>
      )}
    </div>
  );
});
