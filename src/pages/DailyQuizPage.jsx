import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  ArrowRight,
  RotateCcw,
  Award
} from 'lucide-react';
import { api } from '../api/client.js';
import { sounds } from '../services/soundEffects.js';

const QUIZ_QUESTIONS = [
  {
    id: 'energy',
    question: 'How is your physical energy level today?',
    options: [
      { label: 'Very Low', score: 1, desc: 'Drained, needing deep rest' },
      { label: 'Low', score: 2, desc: 'Slightly depleted' },
      { label: 'Moderate', score: 3, desc: 'Balanced and steady' },
      { label: 'High', score: 4, desc: 'Active and motivated' },
      { label: 'Very High', score: 5, desc: 'Full of vitality' }
    ]
  },
  {
    id: 'sleep',
    question: 'How restorative was your sleep last night?',
    options: [
      { label: 'Restless / Poor', score: 1, desc: 'Woke up tired or unrefreshed' },
      { label: 'Adequate', score: 2, desc: 'Got some sleep, manageable' },
      { label: 'Good & Refreshing', score: 3, desc: 'Woke up feeling recovered' },
      { label: 'Deep & Exceptional', score: 4, desc: 'Full restful cycle' }
    ]
  },
  {
    id: 'stress',
    question: 'How would you rate your mental load / demands right now?',
    options: [
      { label: 'Very Light', score: 4, desc: 'Plenty of breathing room' },
      { label: 'Manageable', score: 3, desc: 'Normal day-to-day rhythm' },
      { label: 'Demanding', score: 2, desc: 'Juggling multiple deadlines' },
      { label: 'Intense', score: 1, desc: 'Feeling pressed for time or strained' }
    ]
  },
  {
    id: 'focus',
    question: 'How clear does your attention feel today?',
    options: [
      { label: 'Scattered / Foggy', score: 1, desc: 'Hard to anchor on one thing' },
      { label: 'Occasional Drift', score: 2, desc: 'Normal mild wandering' },
      { label: 'Clear & Focused', score: 3, desc: 'Able to complete intentions' },
      { label: 'Laser Sharp', score: 4, desc: 'Deep uninterrupted flow' }
    ]
  },
  {
    id: 'selfCompassion',
    question: 'Have you given yourself permission to pause when tired?',
    options: [
      { label: 'Not really, kept pushing', score: 1 },
      { label: 'A little bit', score: 2 },
      { label: 'Yes, took mindful breaks', score: 3 }
    ]
  }
];

export default function DailyQuizPage({ _user, onNavigate }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [_previousResults, setPreviousResults] = useState([]);
  const [summary, setSummary] = useState(null);

  const loadPrevious = async () => {
    try {
      const res = await api.getQuizResults();
      if (res?.results) {
        setPreviousResults(res.results);
        // check if already did today's quiz
        const today = new Date().toISOString().split('T')[0];
        const todays = res.results.find(r => r.quizDate === today);
        if (todays) {
          setSummary(todays);
          setIsCompleted(true);
        }
      }
    } catch (err) {
      console.warn('Failed to load quiz results:', err);
    }
  };

  useEffect(() => {
    loadPrevious();
  }, []);

  const handleSelectOption = (questionId, option) => {
    sounds.playClick();
    const updated = { ...answers, [questionId]: option };
    setAnswers(updated);

    if (currentStep < QUIZ_QUESTIONS.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      finishQuiz(updated);
    }
  };

  const finishQuiz = async (finalAnswers) => {
    sounds.playLevelUp();

    // Generate gentle summary
    const energy = finalAnswers.energy?.label || 'Moderate';
    const sleep = finalAnswers.sleep?.label || 'Good';
    const stress = finalAnswers.stress?.label || 'Manageable';
    const focus = finalAnswers.focus?.label || 'Clear';

    let summaryText = `Your reflection highlights ${energy.toLowerCase()} physical energy and ${sleep.toLowerCase()} rest. `;
    if (stress === 'Intense' || stress === 'Demanding') {
      summaryText += 'With higher demands today, prioritize short 5-minute screen pauses and gentle hydration.';
    } else {
      summaryText += 'Your cognitive pacing looks steady. Protect this balanced state and enjoy your evening.';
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
        setPreviousResults(prev => [res.quizResult, ...prev]);
        setIsCompleted(true);
      }
    } catch {
      setSummary(quizData);
      setIsCompleted(true);
    }
  };

  const handleRetake = () => {
    sounds.playClick();
    setAnswers({});
    setCurrentStep(0);
    setIsCompleted(false);
  };

  const currentQ = QUIZ_QUESTIONS[currentStep];

  return (
    <div style={{ maxWidth: '820px', margin: '0 auto', padding: '32px 24px 80px' }}>
      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--cyan-accent)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
            Daily Reflection
          </span>
        </div>
        <h1 style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          Daily Reflection Quiz
        </h1>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
          A 60-second check-in to notice how your body and mind are pacing today.
        </p>
      </div>

      {/* Safety notice (Section 12) */}
      <div style={{
        background: 'rgba(47, 128, 237, 0.08)',
        border: '1px solid var(--border-color)',
        borderRadius: '12px',
        padding: '12px 16px',
        marginBottom: '24px',
        fontSize: '0.8rem',
        color: 'var(--text-secondary)'
      }}>
        <strong>Note:</strong> This quiz is a personal habit and self-reflection exercise. It is not a clinical psychological test or diagnostic assessment.
      </div>

      {/* Quiz Container */}
      {!isCompleted ? (
        <div className="glass-card" style={{ padding: '32px' }}>
          {/* Progress bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
              Question {currentStep + 1} of {QUIZ_QUESTIONS.length}
            </span>
            <span style={{ fontSize: '0.8rem', color: 'var(--cyan-accent)', fontWeight: 700 }}>
              {Math.round(((currentStep + 1) / QUIZ_QUESTIONS.length) * 100)}%
            </span>
          </div>

          <div style={{ height: '6px', background: 'var(--bg-input)', borderRadius: '999px', overflow: 'hidden', marginBottom: '28px' }}>
            <div
              style={{
                width: `${((currentStep + 1) / QUIZ_QUESTIONS.length) * 100}%`,
                height: '100%',
                background: 'var(--cyan-accent)',
                transition: 'width 0.3s ease'
              }}
            />
          </div>

          {/* Question title */}
          <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '22px' }}>
            {currentQ.question}
          </h2>

          {/* Option Buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {currentQ.options.map((opt, idx) => (
              <button
                key={idx}
                onClick={() => handleSelectOption(currentQ.id, opt)}
                style={{
                  padding: '16px 20px',
                  borderRadius: '12px',
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-primary)',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = 'var(--cyan-accent)';
                  e.currentTarget.style.background = 'rgba(77, 212, 216, 0.08)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'var(--border-color)';
                  e.currentTarget.style.background = 'var(--bg-input)';
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{opt.label}</div>
                  {opt.desc && (
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                      {opt.desc}
                    </div>
                  )}
                </div>
                <ArrowRight size={16} style={{ color: 'var(--cyan-accent)' }} />
              </button>
            ))}
          </div>

          {currentStep > 0 && (
            <div style={{ marginTop: '20px' }}>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => setCurrentStep(prev => prev - 1)}
                style={{ fontSize: '0.78rem' }}
              >
                ← Previous Question
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Completed Summary Card */
        <div className="glass-card" style={{ padding: '32px' }}>
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(77, 212, 216, 0.15)', color: 'var(--cyan-accent)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
              <Sparkles size={28} />
            </div>
            <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              Today's Self-Reflection Summary
            </h2>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(52, 211, 153, 0.12)', color: '#34D399', padding: '4px 12px', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 700, marginTop: '8px' }}>
              <Award size={14} /> +15 XP Awarded
            </div>
          </div>

          {/* Metrics Overview */}
          {summary && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginBottom: '22px' }}>
                <div style={{ background: 'var(--bg-input)', padding: '14px', borderRadius: '12px', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Energy</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>{summary.energy}</div>
                </div>
                <div style={{ background: 'var(--bg-input)', padding: '14px', borderRadius: '12px', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Sleep</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>{summary.sleep}</div>
                </div>
                <div style={{ background: 'var(--bg-input)', padding: '14px', borderRadius: '12px', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Stress Load</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>{summary.stress}</div>
                </div>
                <div style={{ background: 'var(--bg-input)', padding: '14px', borderRadius: '12px', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Focus</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>{summary.focus}</div>
                </div>
              </div>

              <div style={{ background: 'rgba(77, 212, 216, 0.08)', border: '1px solid rgba(77, 212, 216, 0.25)', borderRadius: '12px', padding: '18px', marginBottom: '24px' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--cyan-accent)', marginBottom: '4px' }}>
                  Reflection Observation
                </h4>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-primary)', lineHeight: 1.55 }}>
                  {summary.summary}
                </p>
              </div>
            </>
          )}

          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
            <button className="btn btn-outline btn-sm" onClick={handleRetake} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <RotateCcw size={14} /> Retake Quiz
            </button>
            <button className="btn btn-primary btn-sm" onClick={() => onNavigate('myday')}>
              Go to My Day Plan →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
