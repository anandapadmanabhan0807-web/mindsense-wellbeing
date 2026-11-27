import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Wind } from 'lucide-react';

const BREATHING_PATTERNS = {
  '478': [
    { name: 'Breathe In', duration: 4, scale: 1.28, color: 'var(--emo-calm)' },
    { name: 'Hold', duration: 7, scale: 1.28, color: 'var(--purple-accent)' },
    { name: 'Breathe Out', duration: 8, scale: 0.92, color: 'var(--primary-blue)' }
  ],
  'box': [
    { name: 'Breathe In', duration: 4, scale: 1.28, color: 'var(--emo-calm)' },
    { name: 'Hold', duration: 4, scale: 1.28, color: 'var(--purple-accent)' },
    { name: 'Breathe Out', duration: 4, scale: 0.92, color: 'var(--primary-blue)' },
    { name: 'Hold Empty', duration: 4, scale: 0.92, color: 'var(--text-muted)' }
  ]
};

export default function BreathingWidget({ onFinish }) {
  const [technique, setTechnique] = useState('478');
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
    color: 'var(--primary-blue)'
  };

  return (
    <div className="glass-card" style={{ textAlign: 'center', padding: '24px', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Wind size={18} style={{ color: 'var(--cyan-accent)' }} />
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>Breathing Pacer</h3>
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
              background: technique === '478' ? 'var(--bg-surface-elevated)' : 'transparent'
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
              background: technique === 'box' ? 'var(--bg-surface-elevated)' : 'transparent'
            }}
            onClick={() => { setTechnique('box'); handleReset(); }}
          >
            Box (4-4-4-4)
          </button>
        </div>
      </div>

      {/* Breathing Circle */}
      <div style={{
        position: 'relative',
        width: '210px',
        height: '210px',
        margin: '0 auto 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{
          position: 'absolute',
          width: '200px',
          height: '200px',
          borderRadius: '50%',
          border: '1px dashed var(--border-strong)',
          opacity: 0.55
        }} />

        <div style={{
          position: 'absolute',
          width: '154px',
          height: '154px',
          borderRadius: '50%',
          border: '1px solid var(--border-color)'
        }} />

        <div
          style={{
            width: '126px',
            height: '126px',
            borderRadius: '50%',
            background: 'var(--bg-surface-elevated)',
            border: `2px solid ${activeStep.color}`,
            boxShadow: isRunning ? `0 0 24px ${activeStep.color}33` : 'var(--shadow-sm)',
            transform: isRunning ? `scale(${activeStep.scale})` : 'scale(1)',
            transition: 'transform 3.5s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.8s ease, border-color 0.4s ease',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2
          }}
        >
          <span style={{
            fontSize: '0.95rem',
            fontWeight: 700,
            color: 'var(--text-primary)',
            marginBottom: '2px'
          }}>
            {phase}
          </span>
          {isRunning && phaseSeconds > 0 && (
            <span className="tabular-nums" style={{ fontSize: '1.2rem', fontWeight: 700, color: activeStep.color, fontFamily: 'var(--font-mono)' }}>
              {phaseSeconds}s
            </span>
          )}
        </div>
      </div>

      <div>
        <div style={{ marginBottom: '16px' }}>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Remaining:{' '}
            <strong className="tabular-nums" style={{ color: 'var(--cyan-accent)', fontFamily: 'var(--font-mono)', fontSize: '0.88rem' }}>
              {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
            </strong>
          </span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' }}>
          <button
            className={`btn ${isRunning ? 'btn-secondary' : 'btn-primary'} btn-sm`}
            onClick={handleToggle}
            style={{ minWidth: '130px' }}
          >
            {isRunning ? (
              <>
                <Pause size={15} /> Pause
              </>
            ) : (
              <>
                <Play size={15} /> {timeLeft === 0 ? 'Restart' : 'Begin Session'}
              </>
            )}
          </button>

          <button
            className="btn btn-outline btn-sm"
            onClick={handleReset}
            title="Reset timer"
            aria-label="Reset breathing timer"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
