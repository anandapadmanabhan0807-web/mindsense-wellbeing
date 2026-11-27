import React, { useState, useEffect } from 'react';
import {
  Activity,
  ArrowRight,
  RotateCcw
} from 'lucide-react';
import { api } from '../api/client.js';
import { sounds } from '../services/soundEffects.js';

const PULSE_QUESTIONS = [
  {
    id: 'energy',
    question: 'How is your physical energy level today?',
    options: [
      { label: 'Very Low', score: 1, desc: 'Depleted, needing extended rest' },
      { label: 'Low', score: 2, desc: 'Below normal capacity' },
      { label: 'Moderate', score: 3, desc: 'Balanced and steady' },
      { label: 'High', score: 4, desc: 'Active and engaged' },
      { label: 'Very High', score: 5, desc: 'Strong physical vitality' }
    ]
  },
  {
    id: 'sleep',
    question: 'How restorative was your sleep last night?',
    options: [
      { label: 'Restless', score: 1, desc: 'Woke up unrefreshed' },
      { label: 'Fair', score: 2, desc: 'Manageable but fragmented' },
      { label: 'Good', score: 3, desc: 'Rested and recovered' },
      { label: 'Deep & Restorative', score: 4, desc: 'Full uninterrupted rest' }
    ]
  },
  {
    id: 'stress',
    question: 'How manageable is your current workload?',
    options: [
      { label: 'Light', score: 4, desc: 'Ample capacity and buffer' },
      { label: 'Manageable', score: 3, desc: 'Normal workday pace' },
      { label: 'Demanding', score: 2, desc: 'Balancing competing deadlines' },
      { label: 'High Strain', score: 1, desc: 'Pressed for time or overloaded' }
    ]
  },
  {
    id: 'focus',
    question: 'How clear does your concentration feel today?',
    options: [
      { label: 'Scattered', score: 1, desc: 'Difficult to sustain attention' },
      { label: 'Variable', score: 2, desc: 'Occasional distraction' },
      { label: 'Clear', score: 3, desc: 'Able to complete priorities' },
      { label: 'Deep Focus', score: 4, desc: 'Sustained uninterrupted flow' }
    ]
  },
  {
    id: 'selfCompassion',
    question: 'Have you taken short breaks to reset today?',
    options: [
      { label: 'Not yet', score: 1 },
      { label: 'Briefly', score: 2 },
      { label: 'Yes, regularly', score: 3 }
    ]
  }
];

export default function DailyQuizPage({ onNavigate }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [summary, setSummary] = useState(null);

  const loadPrevious = async () => {
    try {
      const res = await api.getQuizResults();
      if (res?.results) {
        const today = new Date().toISOString().split('T')[0];
        const todays = res.results.find(r => r.quizDate === today);
        if (todays) {
          setSummary(todays);
          setIsCompleted(true);
        }
      }
    } catch (err) {
      console.warn('Failed to load readiness pulse:', err);
    }
  };

  useEffect(() => {
    loadPrevious();
  }, []);

  const finishPulse = async (finalAnswers) => {
    sounds.playSuccess();

    const energy = finalAnswers.energy?.label || 'Moderate';
    const sleep = finalAnswers.sleep?.label || 'Good';
    const stress = finalAnswers.stress?.label || 'Manageable';
    const focus = finalAnswers.focus?.label || 'Clear';

    let summaryText = `Today's pulse reflects ${energy.toLowerCase()} energy and ${sleep.toLowerCase()} sleep recovery. `;
    if (stress === 'High Strain' || stress === 'Demanding') {
      summaryText += 'With elevated workload demand, schedule short 5-minute screen breaks and prioritize essentials.';
    } else {
      summaryText += 'Your pacing looks steady. Maintain regular breaks and protect evening wind-down time.';
    }

    const quizData = {
      score: 85,
      energy,
      sleep,
      stress,
      focus,
      summary: summaryText
    };

    try {
      const res = await api.saveQuizResult(quizData);
      if (res?.quizResult) {
        setSummary(res.quizResult);
        setIsCompleted(true);
      } else {
        setSummary(quizData);
        setIsCompleted(true);
      }
    } catch {
      setSummary(quizData);
      setIsCompleted(true);
    }
  };

  const handleSelectOption = (questionId, option) => {
    sounds.playClick();
    const updated = { ...answers, [questionId]: option };
    setAnswers(updated);

    if (currentStep < PULSE_QUESTIONS.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      finishPulse(updated);
    }
  };

  const handleRetake = () => {
    sounds.playClick();
    setAnswers({});
    setCurrentStep(0);
    setIsCompleted(false);
  };

  const currentQ = PULSE_QUESTIONS[currentStep];

  return (
    <div className="content-wrapper">
      <div className="page-header">
        <span className="section-eyebrow">Check-In</span>
        <h1 className="page-title">Readiness Pulse</h1>
        <p className="page-subtitle">
          A 60-second check across physical energy, sleep quality, workload demand, and focus.
        </p>
      </div>

      {!isCompleted ? (
        <div className="glass-card" style={{ padding: '28px', maxWidth: '760px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span className="tabular-nums" style={{ fontSize: '0.76rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
              Question {currentStep + 1} of {PULSE_QUESTIONS.length}
            </span>
            <span className="tabular-nums" style={{ fontSize: '0.78rem', color: 'var(--cyan-accent)', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
              {Math.round(((currentStep + 1) / PULSE_QUESTIONS.length) * 100)}%
            </span>
          </div>

          <div style={{ height: '6px', background: 'var(--bg-input)', borderRadius: '999px', overflow: 'hidden', marginBottom: '24px', border: '1px solid var(--border-color)' }}>
            <div
              style={{
                width: `${((currentStep + 1) / PULSE_QUESTIONS.length) * 100}%`,
                height: '100%',
                background: 'var(--primary-blue)',
                transition: 'width 0.3s ease'
              }}
            />
          </div>

          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '18px' }}>
            {currentQ.question}
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {currentQ.options.map((opt, idx) => (
              <button
                key={idx}
                onClick={() => handleSelectOption(currentQ.id, opt)}
                style={{
                  padding: '14px 18px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-primary)',
                  textAlign: 'left',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  transition: 'border-color 0.15s ease, background-color 0.15s ease'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = 'var(--border-subtle)';
                  e.currentTarget.style.background = 'var(--bg-surface-elevated)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'var(--border-color)';
                  e.currentTarget.style.background = 'var(--bg-input)';
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{opt.label}</div>
                  {opt.desc && (
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                      {opt.desc}
                    </div>
                  )}
                </div>
                <ArrowRight size={15} style={{ color: 'var(--cyan-accent)', flexShrink: 0 }} />
              </button>
            ))}
          </div>

          {currentStep > 0 && (
            <div style={{ marginTop: '18px' }}>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => setCurrentStep(prev => prev - 1)}
              >
                Previous Question
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="glass-card" style={{ padding: '28px', maxWidth: '760px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              background: 'var(--cyan-soft)',
              color: 'var(--cyan-accent)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Activity size={20} />
            </div>
            <div>
              <span className="section-eyebrow">Completed Today</span>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                Readiness Summary
              </h2>
            </div>
          </div>

          {summary && (
            <>
              <div className="grid-4" style={{ gap: '12px', marginBottom: '20px' }}>
                <div style={{ background: 'var(--bg-input)', padding: '14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>Energy</div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px' }}>{summary.energy}</div>
                </div>
                <div style={{ background: 'var(--bg-input)', padding: '14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>Sleep</div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px' }}>{summary.sleep}</div>
                </div>
                <div style={{ background: 'var(--bg-input)', padding: '14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>Workload</div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px' }}>{summary.stress}</div>
                </div>
                <div style={{ background: 'var(--bg-input)', padding: '14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>Focus</div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px' }}>{summary.focus}</div>
                </div>
              </div>

              <div style={{
                background: 'var(--cyan-soft)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: '16px',
                marginBottom: '20px'
              }}>
                <h4 style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--cyan-accent)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
                  Observation
                </h4>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-primary)', lineHeight: 1.55 }}>
                  {summary.summary}
                </p>
              </div>
            </>
          )}

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button className="btn btn-outline btn-sm" onClick={handleRetake}>
              <RotateCcw size={14} /> Retake Pulse
            </button>
            <button className="btn btn-primary btn-sm" onClick={() => onNavigate('myday')}>
              Open Daily Plan <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
