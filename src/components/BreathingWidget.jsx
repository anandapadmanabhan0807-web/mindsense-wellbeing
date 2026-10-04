import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Wind } from 'lucide-react';


const BREATHING_PATTERNS = {
  '478': [
    { name: 'Breathe In', duration: 4, scale: 1.3, color: 'var(--cyan-accent)' },
    { name: 'Hold', duration: 7, scale: 1.3, color: 'var(--purple-accent)' },
    { name: 'Breathe Out', duration: 8, scale: 0.92, color: 'var(--primary-blue)' }
  ],
  'box': [
    { name: 'Breathe In', duration: 4, scale: 1.3, color: 'var(--cyan-accent)' },
    { name: 'Hold', duration: 4, scale: 1.3, color: 'var(--purple-accent)' },
    { name: 'Breathe Out', duration: 4, scale: 0.92, color: 'var(--primary-blue)' },
    { name: 'Hold Empty', duration: 4, scale: 0.92, color: 'var(--text-muted)' }
  ]
};

export default function BreathingWidget({ onFinish }) {
  const [technique, setTechnique] = useState('478'); // '478' | 'box'
  const [isRunning, setIsRunning] = useState(false);
  const [phase, setPhase] = useState('Ready');
  const [timeLeft, setTimeLeft] = useState(60);
  const [phaseSeconds, setPhaseSeconds] = useState(4);
  const timerRef = useRef(null);
  const cycleRef = useRef(null);

  const currentPattern = BREATHING_PATTERNS[technique] || BREATHING_PATTERNS['478'];

  useEffect(() => {
    if (!isRunning) {
      clearInterval(timerRef.current);
      clearInterval(cycleRef.current);
      return;
    }

    const pattern = BREATHING_PATTERNS[technique] || BREATHING_PATTERNS['478'];

    // Overall 60-second countdown
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setIsRunning(false);
          setPhase('Completed');
          if (onFinish) onFinish();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Phase step logic
    let stepIndex = 0;
    let stepRemaining = pattern[0].duration;

    cycleRef.current = setInterval(() => {
      stepRemaining -= 1;
      if (stepRemaining <= 0) {
        stepIndex = (stepIndex + 1) % pattern.length;
        stepRemaining = pattern[stepIndex].duration;
        setPhase(pattern[stepIndex].name);
      }
      setPhaseSeconds(stepRemaining);
    }, 1000);

    return () => {
      clearInterval(timerRef.current);
      clearInterval(cycleRef.current);
    };
  }, [isRunning, technique, onFinish]);

  const handleToggle = () => {
    if (timeLeft === 0) {
      setTimeLeft(60);
    }
    if (!isRunning) {
      setPhase(currentPattern[0].name);
      setPhaseSeconds(currentPattern[0].duration);
    }
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(60);
    setPhase('Ready');
    setPhaseSeconds(0);
  };

  const activeStep = currentPattern.find(p => p.name === phase) || {
    scale: 1,
    color: 'var(--cyan-accent)'
  };

  return (
    <div className="glass-card" style={{ textAlign: 'center', padding: '28px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '22px', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Wind size={18} style={{ color: 'var(--cyan-accent)' }} />
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Breathing Circle</h3>
        </div>
        <div style={{
          display: 'flex',
          background: 'var(--bg-input)',
          padding: '3px',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--border-color)'
        }}>
          <button
            style={{
              padding: '4px 10px',
              fontSize: '0.72rem',
              fontWeight: 600,
              borderRadius: '4px',
              color: technique === '478' ? 'var(--text-primary)' : 'var(--text-muted)',
              background: technique === '478' ? 'var(--bg-surface-elevated)' : 'transparent',
              transition: 'all 0.15s ease'
            }}
            onClick={() => { setTechnique('478'); handleReset(); }}
          >
            4-7-8 Relax
          </button>
          <button
            style={{
              padding: '4px 10px',
              fontSize: '0.72rem',
              fontWeight: 600,
              borderRadius: '4px',
              color: technique === 'box' ? 'var(--text-primary)' : 'var(--text-muted)',
              background: technique === 'box' ? 'var(--bg-surface-elevated)' : 'transparent',
              transition: 'all 0.15s ease'
            }}
            onClick={() => { setTechnique('box'); handleReset(); }}
          >
            Box (4-4-4-4)
          </button>
        </div>
      </div>

      {/* Visual Breathing Circle Area */}
      <div style={{
        position: 'relative',
        width: '220px',
        height: '220px',
        margin: '0 auto 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {/* Outer Guide Ring */}
        <div style={{
          position: 'absolute',
          width: '210px',
          height: '210px',
          borderRadius: '50%',
          border: '1px dashed var(--border-color)',
          opacity: 0.5
        }} />

        {/* Middle Calibration Ring */}
        <div style={{
          position: 'absolute',
          width: '160px',
          height: '160px',
          borderRadius: '50%',
          border: '1px solid rgba(148, 163, 184, 0.08)'
        }} />

        {/* Animated Expanding/Contracting Breathing Orb */}
        <div
          style={{
            width: '130px',
            height: '130px',
            borderRadius: '50%',
            background: `radial-gradient(circle, ${activeStep.color} 0%, rgba(10, 22, 40, 0.7) 100%)`,
            border: `1.5px solid ${activeStep.color}`,
            boxShadow: isRunning ? `0 0 28px ${activeStep.color}40` : 'none',
            transform: isRunning ? `scale(${activeStep.scale})` : 'scale(1)',
            transition: 'transform 3.5s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 1s ease, border-color 0.4s ease',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2
          }}
        >
          <span style={{
            fontSize: '1rem',
            fontWeight: 700,
            color: '#FFFFFF',
            textShadow: '0 1px 3px rgba(0,0,0,0.6)',
            marginBottom: '2px'
          }}>
            {phase}
          </span>
          {isRunning && phaseSeconds > 0 && (
            <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#FFFFFF', fontFamily: 'var(--font-mono)' }}>
              {phaseSeconds}s
            </span>
          )}
        </div>
      </div>

      {/* Timer and Controls */}
      <div style={{ marginBottom: '18px' }}>
        <span style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
          Session Timer:{' '}
          <strong style={{ color: 'var(--cyan-accent)', fontFamily: 'var(--font-mono)', fontSize: '0.9rem' }}>
            {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
          </strong>
        </span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' }}>
        <button
          className={`btn ${isRunning ? 'btn-secondary' : 'btn-accent'}`}
          onClick={handleToggle}
          style={{ minWidth: '130px' }}
        >
          {isRunning ? (
            <>
              <Pause size={16} /> Pause
            </>
          ) : (
            <>
              <Play size={16} /> {timeLeft === 0 ? 'Start Again' : 'Begin Exercise'}
            </>
          )}
        </button>

        <button
          className="btn btn-outline"
          onClick={handleReset}
          title="Reset timer"
          style={{ padding: '9px 12px' }}
        >
          <RotateCcw size={15} />
        </button>
      </div>
    </div>
  );
}
