import React from 'react';

/**
 * MindSense Abstract Logo
 * Combines neural signal curves + concentric awareness rings + subtle heart/well-being geometry.
 * strictly non-human.
 */
export default function Logo({ size = 34, showText = true, className = '' }) {
  return (
    <div className={`logo-container ${className}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ flexShrink: 0, filter: 'drop-shadow(0 2px 8px rgba(77, 212, 216, 0.35))' }}
      >
        <defs>
          <linearGradient id="mindsenseGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4DD4D8" />
            <stop offset="50%" stopColor="#2F80ED" />
            <stop offset="100%" stopColor="#7657D8" />
          </linearGradient>
          <linearGradient id="innerPulse" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2F80ED" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#4DD4D8" stopOpacity="0.9" />
          </linearGradient>
        </defs>

        {/* Outer subtle concentric signal circle */}
        <circle
          cx="18"
          cy="18"
          r="16"
          stroke="url(#mindsenseGrad)"
          strokeWidth="1.5"
          strokeDasharray="4 3"
          opacity="0.6"
        />

        {/* Brain/Mind Wave Synaptic Curves */}
        <path
          d="M10 18C10 13.58 13.58 10 18 10C22.42 10 26 13.58 26 18C26 21 24 23.5 21.5 24.5C20.5 24.9 19.5 26 18 26C16.5 26 15.5 24.9 14.5 24.5C12 23.5 10 21 10 18Z"
          fill="url(#innerPulse)"
          opacity="0.85"
        />

        {/* Subtle Well-Being / Heart Apex Node */}
        <path
          d="M18 13C16.5 11 13 12 13 15C13 18.5 18 21.5 18 21.5C18 21.5 23 18.5 23 15C23 12 19.5 11 18 13Z"
          fill="#F8FAFF"
          opacity="0.95"
        />

        {/* Core signal node */}
        <circle cx="18" cy="16" r="2.2" fill="#4DD4D8" />
      </svg>

      {showText && (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{
            fontSize: size > 30 ? '1.25rem' : '1.05rem',
            fontWeight: 800,
            letterSpacing: '-0.03em',
            background: 'linear-gradient(135deg, #F8FAFF 30%, #4DD4D8 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            lineHeight: 1.1
          }}>
            MindSense
          </span>
          <span style={{
            fontSize: '0.65rem',
            fontWeight: 600,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--text-muted)'
          }}>
            AI Well-Being
          </span>
        </div>
      )}
    </div>
  );
}
