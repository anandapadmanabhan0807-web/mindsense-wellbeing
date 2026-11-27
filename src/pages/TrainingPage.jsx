import React, { useState, useEffect } from 'react';
import {
  Dumbbell,
  CheckCircle2,
  ChevronRight,
  SkipForward,
  Trash2,
  Edit3,
  X,
  Sliders,
  Check
} from 'lucide-react';
import { CardListSkeleton } from '../components/SkeletonLoader.jsx';
import { api } from '../api/client.js';
import { sounds } from '../services/soundEffects.js';

const AVAILABLE_EXERCISES = [
  { name: 'Push-ups', unit: 'reps', defaultCapacity: 15, prompt: 'Comfortable standard push-up capacity?' },
  { name: 'Squats', unit: 'reps', defaultCapacity: 25, prompt: 'Comfortable bodyweight squat capacity?' },
  { name: 'Plank', unit: 'seconds', defaultCapacity: 30, prompt: 'Comfortable forearm plank hold (seconds)?' },
  { name: 'Walking', unit: 'minutes', defaultCapacity: 20, prompt: 'Comfortable brisk walking duration (minutes)?' },
  { name: 'Running', unit: 'minutes', defaultCapacity: 10, prompt: 'Comfortable light jogging duration (minutes)?' },
  { name: 'Jumping Jacks', unit: 'reps', defaultCapacity: 20, prompt: 'Comfortable jumping jacks per set?' },
  { name: 'Stretching & Mobility', unit: 'minutes', defaultCapacity: 10, prompt: 'Preferred mobility session duration (minutes)?' }
];

export default function TrainingPage() {
  const [plans, setPlans] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);
  const [selectedExerciseNames, setSelectedExerciseNames] = useState(['Push-ups', 'Squats', 'Plank']);
  const [capacities, setCapacities] = useState({
    'Push-ups': 20,
    'Squats': 30,
    'Plank': 30,
    'Walking': 20
  });

  const [feedbackSession, setFeedbackSession] = useState(null);
  const [feedbackChoice, setFeedbackChoice] = useState('comfortable');
  const [adjustmentChoice, setAdjustmentChoice] = useState('keep');

  const [modifyingSet, setModifyingSet] = useState(null);
  const [modifiedValue, setModifiedValue] = useState(8);

  const loadTrainingData = async () => {
    setLoading(true);
    try {
      const [plansRes, sessionsRes] = await Promise.all([
        api.getExercisePlans(),
        api.getWorkouts()
      ]);

      if (plansRes?.plans) setPlans(plansRes.plans);
      if (sessionsRes?.sessions) setSessions(sessionsRes.sessions);
    } catch (err) {
      console.warn('Failed to load training:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTrainingData();
  }, []);

  const getSessionForPlan = (plan) => {
    const existing = sessions.find(s => s.exercisePlanId === plan.id);
    if (existing) return existing;

    const sets = [];
    const count = plan.currentSets || 3;
    const reps = plan.currentReps || 8;
    for (let i = 1; i <= count; i++) {
      sets.push({
        setNumber: i,
        targetValue: reps,
        completedValue: 0,
        completed: false
      });
    }

    return {
      exercisePlanId: plan.id,
      exerciseName: plan.exerciseName,
      target: `${count} × ${reps} ${plan.unit === 'seconds' ? 'sec' : plan.unit === 'minutes' ? 'min' : ''}`,
      completed: false,
      sets
    };
  };

  const handleCompleteSet = async (plan, setIndex) => {
    sounds.playSetComplete();
    const currentSession = getSessionForPlan(plan);
    const updatedSets = currentSession.sets.map((s, idx) => {
      if (idx === setIndex) {
        return {
          ...s,
          completed: true,
          completedValue: s.targetValue
        };
      }
      return s;
    });

    const allSetsDone = updatedSets.every(s => s.completed);

    try {
      const payload = {
        ...currentSession,
        exercisePlanId: plan.id,
        exerciseName: plan.exerciseName,
        sets: updatedSets,
        completed: allSetsDone
      };

      const res = await api.saveWorkoutSession(payload);
      if (res?.session) {
        setSessions(prev => {
          const filtered = prev.filter(s => s.exercisePlanId !== plan.id);
          return [...filtered, res.session];
        });

        if (allSetsDone) {
          sounds.playSuccess();
          setFeedbackSession(res.session);
          setFeedbackChoice('comfortable');
          setAdjustmentChoice('keep');
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenModifySet = (plan, setObj, index) => {
    sounds.playClick();
    setModifyingSet({ plan, setObj, index });
    setModifiedValue(setObj.targetValue);
  };

  const handleSaveModifiedSet = async () => {
    if (!modifyingSet) return;
    sounds.playClick();
    const { plan, index } = modifyingSet;
    const currentSession = getSessionForPlan(plan);

    const updatedSets = currentSession.sets.map((s, idx) => {
      if (idx === index) {
        return {
          ...s,
          targetValue: Number(modifiedValue) || s.targetValue,
          completedValue: s.completed ? Number(modifiedValue) : s.completedValue
        };
      }
      return s;
    });

    try {
      const payload = {
        ...currentSession,
        exercisePlanId: plan.id,
        exerciseName: plan.exerciseName,
        sets: updatedSets
      };
      const res = await api.saveWorkoutSession(payload);
      if (res?.session) {
        setSessions(prev => {
          const filtered = prev.filter(s => s.exercisePlanId !== plan.id);
          return [...filtered, res.session];
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setModifyingSet(null);
    }
  };

  const handleSkipExercise = (planName) => {
    sounds.playClick();
    setSessions(prev => [
      ...prev.filter(s => s.exerciseName !== planName),
      {
        exerciseName: planName,
        completed: false,
        skipped: true,
        sets: []
      }
    ]);
  };

  const handleRemovePlan = async (planId) => {
    sounds.playClick();
    try {
      await api.deleteExercisePlan(planId);
      setPlans(prev => prev.filter(p => p.id !== planId));
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitFeedback = async () => {
    if (!feedbackSession) return;
    sounds.playClick();
    try {
      await api.submitWorkoutFeedback(feedbackSession.id, feedbackChoice, adjustmentChoice);
      await loadTrainingData();
    } catch (err) {
      console.error(err);
    } finally {
      setFeedbackSession(null);
    }
  };

  const handleFinishWizard = async () => {
    sounds.playSuccess();
    try {
      for (const name of selectedExerciseNames) {
        const item = AVAILABLE_EXERCISES.find(e => e.name === name);
        if (item) {
          const cap = capacities[name] || item.defaultCapacity;
          await api.createExercisePlan({
            exerciseName: item.name,
            unit: item.unit,
            startingCapacity: cap
          });
        }
      }
      setIsWizardOpen(false);
      await loadTrainingData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="content-wrapper">
      {/* Header */}
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <span className="section-eyebrow">Movement</span>
          <h1 className="page-title">Activity Training</h1>
          <p className="page-subtitle">
            Adaptive bodyweight sessions calibrated to your baseline capacity and post-session feedback.
          </p>
        </div>

        <button
          className="btn btn-secondary btn-sm"
          onClick={() => {
            sounds.playClick();
            setIsWizardOpen(true);
            setWizardStep(1);
          }}
        >
          <Sliders size={14} /> Configure Routine
        </button>
      </div>

      {/* Plans List */}
      {loading ? (
        <CardListSkeleton count={2} />
      ) : plans.length === 0 ? (
        <div className="glass-card" style={{ padding: '44px 24px', textAlign: 'center' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--cyan-soft)', color: 'var(--cyan-accent)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
            <Dumbbell size={24} />
          </div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>
            Set Up an Activity Plan
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', maxWidth: '460px', margin: '0 auto 20px' }}>
            Choose movements you enjoy and specify a comfortable starting baseline. Targets adjust gradually based on your feedback.
          </p>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => {
              sounds.playClick();
              setIsWizardOpen(true);
            }}
          >
            Configure Routine <ChevronRight size={15} />
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {plans.map(plan => {
            const session = getSessionForPlan(plan);
            const isSkipped = session.skipped;
            const completedSetsCount = (session.sets || []).filter(s => s.completed).length;
            const totalSetsCount = (session.sets || []).length;
            const isAllCompleted = session.completed;

            return (
              <div
                key={plan.id}
                className="glass-card"
                style={{
                  opacity: isSkipped ? 0.6 : 1,
                  borderColor: isAllCompleted ? 'var(--border-subtle)' : 'var(--border-color)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '10px',
                      background: isAllCompleted ? 'var(--emo-happy-bg)' : 'var(--cyan-soft)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: isAllCompleted ? 'var(--emo-happy)' : 'var(--cyan-accent)'
                    }}>
                      <Dumbbell size={18} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <h3 style={{ fontSize: '1.08rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                          {plan.exerciseName}
                        </h3>
                        <span style={{
                          fontSize: '0.7rem',
                          padding: '2px 7px',
                          borderRadius: '4px',
                          background: 'var(--bg-input)',
                          border: '1px solid var(--border-color)',
                          color: 'var(--text-secondary)',
                          fontFamily: 'var(--font-mono)',
                          fontWeight: 600
                        }}>
                          Stage {plan.currentLevel || 1}
                        </span>
                        {isAllCompleted && (
                          <span style={{ fontSize: '0.75rem', color: 'var(--emo-happy)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <CheckCircle2 size={13} /> Completed
                          </span>
                        )}
                      </div>
                      <div className="tabular-nums" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        Target: {session.target} · Baseline: {plan.startingCapacity} {plan.unit}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {!isAllCompleted && !isSkipped && (
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => handleSkipExercise(plan.exerciseName)}
                        style={{ fontSize: '0.75rem' }}
                      >
                        <SkipForward size={13} /> Skip Today
                      </button>
                    )}
                    <button
                      onClick={() => handleRemovePlan(plan.id)}
                      style={{ color: 'var(--text-muted)', padding: '6px' }}
                      title="Remove from routine"
                      aria-label="Remove exercise"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {!isSkipped ? (
                  <div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '12px' }}>
                      {(session.sets || []).map((s, idx) => {
                        const isDone = s.completed;
                        return (
                          <div
                            key={idx}
                            style={{
                              background: 'var(--bg-input)',
                              border: '1px solid',
                              borderColor: isDone ? 'var(--border-subtle)' : 'var(--border-color)',
                              borderRadius: 'var(--radius-md)',
                              padding: '12px 14px',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center'
                            }}
                          >
                            <div>
                              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600, fontFamily: 'var(--font-mono)' }}>
                                Set {s.setNumber}
                              </div>
                              <div className="tabular-nums" style={{ fontSize: '0.98rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                                {s.completed ? s.completedValue : s.targetValue} {plan.unit === 'seconds' ? 'sec' : plan.unit === 'minutes' ? 'min' : 'reps'}
                              </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              {!isDone ? (
                                <>
                                  <button
                                    className="btn btn-outline btn-sm"
                                    onClick={() => handleOpenModifySet(plan, s, idx)}
                                    style={{ padding: '5px 8px', fontSize: '0.7rem' }}
                                    title="Adjust target"
                                  >
                                    <Edit3 size={12} />
                                  </button>
                                  <button
                                    className="btn btn-primary btn-sm"
                                    onClick={() => handleCompleteSet(plan, idx)}
                                    style={{ padding: '5px 12px', fontSize: '0.75rem' }}
                                  >
                                    Done
                                  </button>
                                </>
                              ) : (
                                <span style={{ color: 'var(--emo-happy)', display: 'inline-flex', alignItems: 'center' }}>
                                  <Check size={16} />
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="tabular-nums" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      Completed sets: {completedSetsCount} / {totalSetsCount}
                    </div>
                  </div>
                ) : (
                  <div style={{ padding: '12px', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)', fontSize: '0.825rem', color: 'var(--text-muted)' }}>
                    Skipped for today. Your targets remain unchanged for your next session.
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modify Set Target Modal */}
      {modifyingSet && (
        <div className="modal-overlay" onClick={() => setModifyingSet(null)}>
          <div className="modal-dialog" onClick={e => e.stopPropagation()} style={{ maxWidth: '380px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '10px' }}>
              Adjust Set {modifyingSet.setObj.setNumber} Target
            </h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Update the target {modifyingSet.plan.unit} for this set.
            </p>

            <div className="form-group">
              <label className="form-label">Target ({modifyingSet.plan.unit})</label>
              <input
                type="number"
                className="form-input"
                min="1"
                max="500"
                value={modifiedValue}
                onChange={e => setModifiedValue(e.target.value)}
                autoFocus
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '18px' }}>
              <button className="btn btn-secondary btn-sm" onClick={() => setModifyingSet(null)}>
                Cancel
              </button>
              <button className="btn btn-primary btn-sm" onClick={handleSaveModifiedSet}>
                Update
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Post-Workout Feedback Modal */}
      {feedbackSession && (
        <div className="modal-overlay" onClick={() => setFeedbackSession(null)}>
          <div className="modal-dialog" onClick={e => e.stopPropagation()} style={{ maxWidth: '440px' }}>
            <div style={{ textAlign: 'center', marginBottom: '18px' }}>
              <div className="peak-celebrate follow-through-ring" style={{ width: '46px', height: '46px', borderRadius: '12px', background: 'var(--emo-happy-bg)', color: 'var(--emo-happy)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '10px' }}>
                <CheckCircle2 size={22} />
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                Session Complete
              </h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                How did the {feedbackSession.exerciseName} sets feel?
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', marginBottom: '18px' }}>
              {[
                { id: 'easy', label: 'Light', desc: 'Could add volume' },
                { id: 'comfortable', label: 'Comfortable', desc: 'Appropriate pace' },
                { id: 'difficult', label: 'Challenging', desc: 'High effort' },
                { id: 'too_difficult', label: 'Overexerting', desc: 'Felt strained' }
              ].map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    setFeedbackChoice(opt.id);
                  }}
                  style={{
                    padding: '12px',
                    borderRadius: 'var(--radius-sm)',
                    background: feedbackChoice === opt.id ? 'var(--cyan-soft)' : 'var(--bg-input)',
                    border: '1px solid',
                    borderColor: feedbackChoice === opt.id ? 'var(--cyan-accent)' : 'var(--border-color)',
                    color: 'var(--text-primary)',
                    textAlign: 'left',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{opt.label}</div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{opt.desc}</div>
                </button>
              ))}
            </div>

            {feedbackChoice === 'too_difficult' && (
              <div style={{ background: 'var(--emo-angry-bg)', padding: '12px', borderRadius: 'var(--radius-sm)', marginBottom: '16px', fontSize: '0.82rem' }}>
                <div style={{ fontWeight: 600, color: 'var(--emo-angry)', marginBottom: '6px' }}>Adjust next session target?</div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    className={`btn btn-sm ${adjustmentChoice === 'reduce' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setAdjustmentChoice('reduce')}
                    style={{ fontSize: '0.75rem' }}
                  >
                    Reduce Target (-10%)
                  </button>
                  <button
                    className={`btn btn-sm ${adjustmentChoice === 'repeat' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setAdjustmentChoice('repeat')}
                    style={{ fontSize: '0.75rem' }}
                  >
                    Keep Current
                  </button>
                </div>
              </div>
            )}

            {feedbackChoice === 'easy' && (
              <div style={{ background: 'var(--emo-happy-bg)', padding: '12px', borderRadius: 'var(--radius-sm)', marginBottom: '16px', fontSize: '0.82rem' }}>
                <div style={{ fontWeight: 600, color: 'var(--emo-happy)', marginBottom: '6px' }}>Increase next session target?</div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    className={`btn btn-sm ${adjustmentChoice === 'increase' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setAdjustmentChoice('increase')}
                    style={{ fontSize: '0.75rem' }}
                  >
                    Increase Slightly
                  </button>
                  <button
                    className={`btn btn-sm ${adjustmentChoice === 'keep' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setAdjustmentChoice('keep')}
                    style={{ fontSize: '0.75rem' }}
                  >
                    Keep Current
                  </button>
                </div>
              </div>
            )}

            <button
              className="btn btn-primary"
              onClick={handleSubmitFeedback}
              style={{ width: '100%' }}
            >
              Save Feedback
            </button>
          </div>
        </div>
      )}

      {/* Setup Wizard */}
      {isWizardOpen && (
        <div className="modal-overlay" onClick={() => setIsWizardOpen(false)}>
          <div className="modal-dialog" onClick={e => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {wizardStep === 1 ? 'Select Exercises' : 'Set Starting Baselines'}
              </h3>
              <button
                onClick={() => setIsWizardOpen(false)}
                style={{ color: 'var(--text-muted)', padding: '4px' }}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {wizardStep === 1 ? (
              <div>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                  Select activities to include in your routine.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
                  {AVAILABLE_EXERCISES.map(item => {
                    const isSelected = selectedExerciseNames.includes(item.name);
                    return (
                      <div
                        key={item.name}
                        onClick={() => {
                          sounds.playClick();
                          setSelectedExerciseNames(prev =>
                            isSelected ? prev.filter(n => n !== item.name) : [...prev, item.name]
                          );
                        }}
                        style={{
                          padding: '11px 14px',
                          borderRadius: 'var(--radius-sm)',
                          background: isSelected ? 'var(--cyan-soft)' : 'var(--bg-input)',
                          border: '1px solid',
                          borderColor: isSelected ? 'var(--cyan-accent)' : 'var(--border-color)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          cursor: 'pointer'
                        }}
                      >
                        <span style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-primary)' }}>
                          {item.name}
                        </span>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => { }}
                          style={{ accentColor: 'var(--primary-blue)', cursor: 'pointer' }}
                        />
                      </div>
                    );
                  })}
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => setIsWizardOpen(false)}>
                    Cancel
                  </button>
                  <button
                    className="btn btn-primary btn-sm"
                    disabled={selectedExerciseNames.length === 0}
                    onClick={() => {
                      sounds.playClick();
                      setWizardStep(2);
                    }}
                  >
                    Next <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                  Enter a comfortable starting target for each selected exercise.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
                  {selectedExerciseNames.map(name => {
                    const item = AVAILABLE_EXERCISES.find(e => e.name === name);
                    if (!item) return null;

                    return (
                      <div key={name} style={{ background: 'var(--bg-input)', padding: '12px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
                        <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>
                          {item.prompt}
                        </label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <input
                            type="number"
                            className="form-input"
                            min="1"
                            value={capacities[name] ?? item.defaultCapacity}
                            onChange={e => setCapacities({ ...capacities, [name]: e.target.value })}
                            style={{ maxWidth: '130px' }}
                          />
                          <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                            {item.unit}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      sounds.playClick();
                      setWizardStep(1);
                    }}
                  >
                    Back
                  </button>
                  <button className="btn btn-primary btn-sm" onClick={handleFinishWizard}>
                    Save Routine
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
