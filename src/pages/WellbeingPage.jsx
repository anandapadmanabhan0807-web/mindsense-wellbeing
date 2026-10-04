import React, { useState, useEffect } from 'react';
import {
  HeartPulse,
  Coffee,
  Moon,
  CheckCircle,
  Clock,
  Sparkles,
  RotateCcw,
  Check
} from 'lucide-react';
import BreathingWidget from '../components/BreathingWidget.jsx';
import { api } from '../api/client.js';

export default function WellbeingPage() {
  // Reflection Questions State
  const [reflectionAnswers, setReflectionAnswers] = useState({
    well: '',
    difficult: '',
    grateful: '',
    improve: ''
  });
  const [reflectionSaved, setReflectionSaved] = useState(false);

  // Short Break Timer State (5 minutes)
  const [breakRunning, setBreakRunning] = useState(false);
  const [breakSeconds, setBreakSeconds] = useState(300); // 5 min

  // Sleep wind-down checklist state
  const [sleepChecks, setSleepChecks] = useState({
    screens: false,
    water: false,
    dark: false,
    temperature: false
  });

  useEffect(() => {
    let interval = null;
    if (breakRunning && breakSeconds > 0) {
      interval = setInterval(() => {
        setBreakSeconds(s => {
          if (s <= 1) {
            setBreakRunning(false);
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [breakRunning, breakSeconds]);

  const handleSaveReflection = async () => {
    const combinedContent = `Daily Reflection:\n\n• What went well today:\n${reflectionAnswers.well || 'N/A'}\n\n• What was difficult:\n${reflectionAnswers.difficult || 'N/A'}\n\n• What I am grateful for:\n${reflectionAnswers.grateful || 'N/A'}\n\n• What I would like to improve tomorrow:\n${reflectionAnswers.improve || 'N/A'}`;

    try {
      await api.saveJournal({
        title: `Evening Reflection (${new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })})`,
        content: combinedContent,
        mood: 'calm'
      });
      setReflectionSaved(true);
      setTimeout(() => setReflectionSaved(false), 4000);
    } catch (err) {
      console.warn('Failed to auto-save reflection:', err);
    }
  };

  const toggleSleepCheck = (key) => {
    setSleepChecks(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const completedSleepCount = Object.values(sleepChecks).filter(Boolean).length;

  return (
    <div className="content-wrapper">
      <div className="page-header">
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '0.72rem',
          fontFamily: 'var(--font-mono)',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: 'var(--cyan-accent)',
          marginBottom: '6px'
        }}>
          <HeartPulse size={13} />
          <span>Evidence-Based Self-Care Modalities</span>
        </div>
        <h1 className="page-title">Well-Being & Physiological Recovery</h1>
        <p className="page-subtitle">
          Scientifically grounded, low-friction micro-practices to regulate autonomic arousal and restore mental clarity during demanding work.
        </p>
      </div>

      {/* Grid: Breathing Pacer + Short Screen Break */}
      <div className="grid-2" style={{ marginBottom: '28px', alignItems: 'stretch' }}>
        {/* Breathing Exercise */}
        <div>
          <BreathingWidget />
        </div>

        {/* Short Break 5-Minute Timer */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '28px 24px' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  background: 'rgba(56, 189, 248, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--cyan-accent)'
                }}>
                  <Coffee size={17} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Cognitive Screen Break</h3>
                  <span style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                    20-20-20 Rule Protocol
                  </span>
                </div>
              </div>

              <span className={`badge ${breakRunning ? 'badge-happy' : 'badge-neutral'}`} style={{ textTransform: 'uppercase' }}>
                {breakRunning ? 'Session Live' : 'Idle'}
              </span>
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.55, marginBottom: '22px' }}>
              Continuous visual fixation on IDEs or documentation depletes attentional capacity. Disengage your gaze, stand up, and look at an object 20 feet away.
            </p>

            {/* Monospaced Precision Countdown Display */}
            <div style={{
              background: 'rgba(6, 15, 30, 0.65)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: '24px 20px',
              textAlign: 'center',
              marginBottom: '20px'
            }}>
              <div style={{
                fontSize: '3.4rem',
                fontWeight: 800,
                fontFamily: 'var(--font-mono)',
                color: breakRunning ? 'var(--cyan-accent)' : 'var(--text-primary)',
                letterSpacing: '-0.02em',
                lineHeight: 1,
                marginBottom: '8px'
              }}>
                {String(Math.floor(breakSeconds / 60)).padStart(2, '0')}:
                {String(breakSeconds % 60).padStart(2, '0')}
              </div>
              <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                {breakRunning ? 'Timer active — hydrate, step outside, relax neck' : 'Standard 5-minute cognitive rest block'}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
            <button
              className={`btn ${breakRunning ? 'btn-secondary' : 'btn-accent'}`}
              onClick={() => setBreakRunning(!breakRunning)}
              style={{ minWidth: '160px' }}
            >
              <Clock size={15} />
              <span>{breakRunning ? 'Pause Interval' : 'Start 5-Min Rest'}</span>
            </button>
            <button
              className="btn btn-outline"
              onClick={() => { setBreakRunning(false); setBreakSeconds(300); }}
              title="Reset to 5:00"
              aria-label="Reset timer"
            >
              <RotateCcw size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Daily Reflection Module */}
      <div className="glass-card" style={{ marginBottom: '28px', padding: '28px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'rgba(37, 99, 235, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--primary-blue)'
              }}>
                <Sparkles size={17} />
              </div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Structured End-of-Day Reflection</h3>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Four targeted cognitive inquiries to transition from task execution to parasympathetic recovery.
            </p>
          </div>

          {reflectionSaved ? (
            <span style={{
              color: 'var(--emo-happy)',
              background: 'rgba(52, 211, 153, 0.12)',
              border: '1px solid rgba(52, 211, 153, 0.3)',
              padding: '6px 12px',
              borderRadius: '999px',
              fontSize: '0.8rem',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <CheckCircle size={14} /> Saved into Journal History
            </span>
          ) : (
            <span style={{ fontSize: '0.74rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
              Auto-syncs as a Mood Journal record
            </span>
          )}
        </div>

        <div className="grid-2" style={{ gap: '18px', marginBottom: '20px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ fontSize: '0.825rem' }}>
              1. What went well today? <span style={{ color: 'var(--text-muted)' }}>(micro-wins, breakthroughs)</span>
            </label>
            <textarea
              className="form-textarea"
              rows={3}
              placeholder="e.g. Debugged an elusive async race condition, attended lecture on time..."
              value={reflectionAnswers.well}
              onChange={e => setReflectionAnswers({ ...reflectionAnswers, well: e.target.value })}
              style={{ minHeight: '85px', fontSize: '0.85rem' }}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ fontSize: '0.825rem' }}>
              2. What felt difficult or demanding? <span style={{ color: 'var(--text-muted)' }}>(stressors, fatigue)</span>
            </label>
            <textarea
              className="form-textarea"
              rows={3}
              placeholder="e.g. Felt overwhelmed with back-to-back commitments..."
              value={reflectionAnswers.difficult}
              onChange={e => setReflectionAnswers({ ...reflectionAnswers, difficult: e.target.value })}
              style={{ minHeight: '85px', fontSize: '0.85rem' }}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ fontSize: '0.825rem' }}>
              3. What is one thing you appreciate right now?
            </label>
            <textarea
              className="form-textarea"
              rows={3}
              placeholder="e.g. A hot cup of tea, a good playlist, a supportive conversation..."
              value={reflectionAnswers.grateful}
              onChange={e => setReflectionAnswers({ ...reflectionAnswers, grateful: e.target.value })}
              style={{ minHeight: '85px', fontSize: '0.85rem' }}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ fontSize: '0.825rem' }}>
              4. One small boundary or adjustment for tomorrow:
            </label>
            <textarea
              className="form-textarea"
              rows={3}
              placeholder="e.g. Close IDE at 10:30 PM, drink water before morning coffee..."
              value={reflectionAnswers.improve}
              onChange={e => setReflectionAnswers({ ...reflectionAnswers, improve: e.target.value })}
              style={{ minHeight: '85px', fontSize: '0.85rem' }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
          <button
            className="btn btn-primary"
            onClick={handleSaveReflection}
            disabled={!reflectionAnswers.well && !reflectionAnswers.difficult && !reflectionAnswers.grateful && !reflectionAnswers.improve}
          >
            <Check size={15} />
            <span>Save to Mood Journal</span>
          </button>
        </div>
      </div>

      {/* Grid: Sleep Wind-down Checklist + Positive Micro-Habits */}
      <div className="grid-2">
        {/* Sleep Wind-Down Checklist */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Moon size={18} style={{ color: 'var(--purple-accent)' }} />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Sleep Wind-Down Protocol</h3>
            </div>
            <span style={{ fontSize: '0.74rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
              {completedSleepCount}/4 Ready
            </span>
          </div>

          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '18px' }}>
            Memory consolidation and emotional equilibrium depend on uninterrupted delta sleep cycles.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { id: 'screens', label: 'Dim blue-light or enable night shift filter 30 min before bed' },
              { id: 'water', label: 'Hydrate with a half-glass of room temperature water' },
              { id: 'dark', label: 'Darken bedroom environment & quiet background audio' },
              { id: 'temperature', label: 'Maintain cool room ventilation (around 19°C / 66°F)' }
            ].map(item => (
              <div
                key={item.id}
                onClick={() => toggleSleepCheck(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  background: sleepChecks[item.id] ? 'rgba(56, 189, 248, 0.06)' : 'rgba(6, 15, 30, 0.5)',
                  borderRadius: 'var(--radius-sm)',
                  border: `1px solid ${sleepChecks[item.id] ? 'rgba(56, 189, 248, 0.3)' : 'var(--border-color)'}`,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <div style={{
                  width: '18px',
                  height: '18px',
                  borderRadius: '4px',
                  border: `2px solid ${sleepChecks[item.id] ? 'var(--cyan-accent)' : 'var(--border-color)'}`,
                  background: sleepChecks[item.id] ? 'var(--cyan-accent)' : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#060F1E',
                  flexShrink: 0
                }}>
                  {sleepChecks[item.id] && <Check size={12} strokeWidth={3} />}
                </div>
                <span style={{
                  fontSize: '0.84rem',
                  color: sleepChecks[item.id] ? 'var(--text-primary)' : 'var(--text-secondary)',
                  textDecoration: sleepChecks[item.id] ? 'line-through' : 'none'
                }}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Positive Micro-Activities */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <HeartPulse size={18} style={{ color: 'var(--emo-happy)' }} />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Physiological Micro-Resets</h3>
          </div>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '18px' }}>
            Immediate somatic interventions that down-regulate sympathetic nervous system tone:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              {
                title: 'Cold Water Vagal Stimulation',
                desc: 'Splash cool water on your face or rinse wrists for 30s to stimulate vagal nerve tone.'
              },
              {
                title: 'Natural Sunlight Exposure',
                desc: 'Step into direct or ambient daylight for 5 minutes to anchor circadian dopamine levels.'
              },
              {
                title: 'Cervical Spine Decompression',
                desc: 'Slowly roll shoulders backward 8 times and gently tilt ears toward shoulders.'
              },
              {
                title: 'Auditory Grounding Track',
                desc: 'Listen to ambient lo-fi or natural rain audio with headphones, closing eyes for 2 minutes.'
              }
            ].map((act, i) => (
              <div
                key={i}
                style={{
                  background: 'rgba(6, 15, 30, 0.5)',
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)'
                }}
              >
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>{act.title}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px', lineHeight: 1.45 }}>{act.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
