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
  const [reflectionAnswers, setReflectionAnswers] = useState({
    well: '',
    difficult: '',
    grateful: '',
    improve: ''
  });
  const [reflectionSaved, setReflectionSaved] = useState(false);

  const [breakRunning, setBreakRunning] = useState(false);
  const [breakSeconds, setBreakSeconds] = useState(300);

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
    const combinedContent = `Daily Reflection:\n\n• What went well today:\n${reflectionAnswers.well || 'N/A'}\n\n• What felt demanding:\n${reflectionAnswers.difficult || 'N/A'}\n\n• Appreciation:\n${reflectionAnswers.grateful || 'N/A'}\n\n• Boundary for tomorrow:\n${reflectionAnswers.improve || 'N/A'}`;

    try {
      await api.saveJournal({
        title: `Evening Reflection (${new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })})`,
        content: combinedContent,
        mood: 'calm'
      });
      setReflectionSaved(true);
      setTimeout(() => setReflectionSaved(false), 4000);
    } catch (err) {
      console.warn('Failed to save reflection:', err);
    }
  };

  const toggleSleepCheck = (key) => {
    setSleepChecks(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const completedSleepCount = Object.values(sleepChecks).filter(Boolean).length;

  return (
    <div className="content-wrapper">
      <div className="page-header">
        <span className="section-eyebrow">Recovery</span>
        <h1 className="page-title">Well-Being Tools</h1>
        <p className="page-subtitle">
          Structured breathing pacers, screen rest timers, and end-of-day wind-down practices.
        </p>
      </div>

      {/* Breathing Pacer + Cognitive Break Timer */}
      <div className="grid-2" style={{ marginBottom: '22px', alignItems: 'stretch' }}>
        <div>
          <BreathingWidget />
        </div>

        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '24px' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  background: 'var(--cyan-soft)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--cyan-accent)'
                }}>
                  <Coffee size={16} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>Screen Break Timer</h3>
                  <span style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                    5-Minute Reset
                  </span>
                </div>
              </div>

              <span className={`badge ${breakRunning ? 'badge-happy' : 'badge-neutral'}`}>
                {breakRunning ? 'Active' : 'Ready'}
              </span>
            </div>

            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.55, marginBottom: '20px' }}>
              Step away from sustained screen focus, relax your shoulders, and rest your eyes on a distant point.
            </p>

            <div style={{
              background: 'var(--bg-input)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: '22px 20px',
              textAlign: 'center',
              marginBottom: '20px'
            }}>
              <div className="tabular-nums" style={{
                fontSize: '3.1rem',
                fontWeight: 700,
                fontFamily: 'var(--font-mono)',
                color: breakRunning ? 'var(--cyan-accent)' : 'var(--text-primary)',
                letterSpacing: '-0.02em',
                lineHeight: 1,
                marginBottom: '8px'
              }}>
                {String(Math.floor(breakSeconds / 60)).padStart(2, '0')}:
                {String(breakSeconds % 60).padStart(2, '0')}
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                {breakRunning ? 'Rest interval running' : '5-minute recovery block'}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
            <button
              className={`btn ${breakRunning ? 'btn-secondary' : 'btn-primary'} btn-sm`}
              onClick={() => setBreakRunning(!breakRunning)}
              style={{ minWidth: '140px' }}
            >
              <Clock size={14} />
              <span>{breakRunning ? 'Pause' : 'Start 5-Min Break'}</span>
            </button>
            <button
              className="btn btn-outline btn-sm"
              onClick={() => { setBreakRunning(false); setBreakSeconds(300); }}
              title="Reset to 5:00"
              aria-label="Reset timer"
            >
              <RotateCcw size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* End-of-Day Reflection */}
      <div className="glass-card" style={{ marginBottom: '22px', padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={17} style={{ color: 'var(--primary-blue)' }} />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>End-of-Day Reflection</h3>
            </div>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Close out the workday with four brief prompts. Entries save directly to your Journal.
            </p>
          </div>

          {reflectionSaved && (
            <span style={{
              color: 'var(--emo-happy)',
              background: 'var(--emo-happy-bg)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              padding: '5px 12px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.78rem',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <CheckCircle size={13} /> Saved to Journal
            </span>
          )}
        </div>

        <div className="grid-2" style={{ gap: '16px', marginBottom: '18px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">1. What went well today?</label>
            <textarea
              className="form-textarea"
              rows={3}
              placeholder="e.g. Resolved a key project blocker, kept clear focus..."
              value={reflectionAnswers.well}
              onChange={e => setReflectionAnswers({ ...reflectionAnswers, well: e.target.value })}
              style={{ minHeight: '80px', fontSize: '0.85rem' }}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">2. What felt demanding?</label>
            <textarea
              className="form-textarea"
              rows={3}
              placeholder="e.g. Back-to-back meetings left little recovery buffer..."
              value={reflectionAnswers.difficult}
              onChange={e => setReflectionAnswers({ ...reflectionAnswers, difficult: e.target.value })}
              style={{ minHeight: '80px', fontSize: '0.85rem' }}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">3. One thing you appreciate today:</label>
            <textarea
              className="form-textarea"
              rows={3}
              placeholder="e.g. Supportive colleague feedback, quiet lunch break..."
              value={reflectionAnswers.grateful}
              onChange={e => setReflectionAnswers({ ...reflectionAnswers, grateful: e.target.value })}
              style={{ minHeight: '80px', fontSize: '0.85rem' }}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">4. One boundary for tomorrow:</label>
            <textarea
              className="form-textarea"
              rows={3}
              placeholder="e.g. Disconnect from laptop by 7:00 PM..."
              value={reflectionAnswers.improve}
              onChange={e => setReflectionAnswers({ ...reflectionAnswers, improve: e.target.value })}
              style={{ minHeight: '80px', fontSize: '0.85rem' }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            className="btn btn-primary btn-sm"
            onClick={handleSaveReflection}
            disabled={!reflectionAnswers.well && !reflectionAnswers.difficult && !reflectionAnswers.grateful && !reflectionAnswers.improve}
          >
            <Check size={14} />
            <span>Save to Journal</span>
          </button>
        </div>
      </div>

      {/* Sleep Checklist + Micro-Resets */}
      <div className="grid-2">
        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Moon size={17} style={{ color: 'var(--purple-accent)' }} />
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Evening Wind-Down</h3>
            </div>
            <span className="tabular-nums" style={{ fontSize: '0.74rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
              {completedSleepCount}/4 complete
            </span>
          </div>

          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
            Consistent evening cues support deeper restorative sleep.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[
              { id: 'screens', label: 'Dim displays or enable night shift 30 minutes before sleep' },
              { id: 'water', label: 'Drink a small glass of water' },
              { id: 'dark', label: 'Reduce ambient light and background noise' },
              { id: 'temperature', label: 'Cool bedroom ventilation (around 19°C / 66°F)' }
            ].map(item => (
              <div
                key={item.id}
                onClick={() => toggleSleepCheck(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 12px',
                  background: 'var(--bg-input)',
                  borderRadius: 'var(--radius-sm)',
                  border: `1px solid ${sleepChecks[item.id] ? 'var(--border-subtle)' : 'var(--border-color)'}`,
                  cursor: 'pointer'
                }}
              >
                <div style={{
                  width: '17px',
                  height: '17px',
                  borderRadius: '4px',
                  border: `1.5px solid ${sleepChecks[item.id] ? 'var(--primary-blue)' : 'var(--border-strong)'}`,
                  background: sleepChecks[item.id] ? 'var(--primary-blue)' : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                  flexShrink: 0
                }}>
                  {sleepChecks[item.id] && <Check size={11} strokeWidth={3} />}
                </div>
                <span style={{
                  fontSize: '0.83rem',
                  color: sleepChecks[item.id] ? 'var(--text-muted)' : 'var(--text-primary)',
                  textDecoration: sleepChecks[item.id] ? 'line-through' : 'none'
                }}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
            <HeartPulse size={17} style={{ color: 'var(--emo-happy)' }} />
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Quick Physical Resets</h3>
          </div>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
            Short physical resets for high-intensity workdays:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[
              {
                title: 'Cool Water Reset',
                desc: 'Splash cool water on your face or wrists for 20–30 seconds to slow down stress arousal.'
              },
              {
                title: 'Natural Daylight Exposure',
                desc: 'Step outside or near a window for 5 minutes to support alertness and circadian rhythm.'
              },
              {
                title: 'Neck & Shoulder Release',
                desc: 'Roll shoulders back slowly and gently stretch neck tension after prolonged desk focus.'
              },
              {
                title: 'Two-Minute Quiet Pause',
                desc: 'Close your eyes for two minutes between demanding blocks to reset attention.'
              }
            ].map((act, i) => (
              <div
                key={i}
                style={{
                  background: 'var(--bg-input)',
                  padding: '11px 14px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)'
                }}
              >
                <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-primary)' }}>{act.title}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px', lineHeight: 1.45 }}>{act.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
