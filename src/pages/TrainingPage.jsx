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
  Check,
  Info
} from 'lucide-react';
import { api } from '../api/client.js';
import { sounds } from '../services/soundEffects.js';

const AVAILABLE_EXERCISES = [
  { name: 'Push-ups', unit: 'reps', defaultCapacity: 15, prompt: 'How many standard push-ups can you comfortably do?' },
  { name: 'Squats', unit: 'reps', defaultCapacity: 25, prompt: 'How many bodyweight squats can you comfortably do?' },
  { name: 'Plank', unit: 'seconds', defaultCapacity: 30, prompt: 'How many seconds can you comfortably hold a forearm plank?' },
  { name: 'Walking', unit: 'minutes', defaultCapacity: 20, prompt: 'How many minutes of brisk walking feel comfortable?' },
  { name: 'Running', unit: 'minutes', defaultCapacity: 10, prompt: 'How many minutes of light jogging/running feel comfortable?' },
  { name: 'Jumping Jacks', unit: 'reps', defaultCapacity: 20, prompt: 'How many jumping jacks can you comfortably do in one go?' },
  { name: 'Stretching & Mobility', unit: 'minutes', defaultCapacity: 10, prompt: 'How many minutes of gentle stretching do you enjoy?' }
];

export default function TrainingPage({ _user, _onNavigate }) {
  const [plans, setPlans] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Onboarding / Plan customization wizard
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);
  const [selectedExerciseNames, setSelectedExerciseNames] = useState(['Push-ups', 'Squats', 'Plank']);
  const [capacities, setCapacities] = useState({
    'Push-ups': 20,
    'Squats': 30,
    'Plank': 30,
    'Walking': 20
  });

  // Post-workout feedback modal
  const [feedbackSession, setFeedbackSession] = useState(null);
  const [feedbackChoice, setFeedbackChoice] = useState('comfortable');
  const [adjustmentChoice, setAdjustmentChoice] = useState('keep');

  // Modify set modal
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

  // Build or get today's workout session for an exercise plan
  const getSessionForPlan = (plan) => {
    const existing = sessions.find(s => s.exercisePlanId === plan.id);
    if (existing) return existing;

    // Generate initial sets structure from plan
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
          // Prompt post-workout feedback modal
          setFeedbackSession(res.session);
          setFeedbackChoice('comfortable');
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
    // Non-punitive skip for today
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
    sounds.playLevelUp();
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
    <div style={{ maxWidth: '1020px', margin: '0 auto', padding: '32px 24px 80px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '28px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--cyan-accent)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
              Personal Progression System
            </span>
          </div>
          <h1 style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            Daily Training
          </h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Adaptive bodyweight and movement workouts designed around your starting baseline.
          </p>
        </div>

        <button
          className="btn btn-secondary btn-sm"
          onClick={() => {
            sounds.playClick();
            setIsWizardOpen(true);
            setWizardStep(1);
          }}
          style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
        >
          <Sliders size={15} /> Customize My Plan
        </button>
      </div>

      {/* Safety & Responsible Exercise Banner (Section 23) */}
      <div style={{
        background: 'rgba(47, 128, 237, 0.08)',
        border: '1px solid var(--border-color)',
        borderRadius: '12px',
        padding: '14px 18px',
        marginBottom: '26px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        fontSize: '0.835rem',
        color: 'var(--text-secondary)',
        lineHeight: 1.5
      }}>
        <Info size={18} style={{ color: 'var(--cyan-accent)', flexShrink: 0 }} />
        <span>
          <strong>Comfort First:</strong> Recommended activities and progressions are suggestions based on your input. Progress at a comfortable pace. Stop immediately if you experience pain, dizziness, or unusual discomfort.
        </span>
      </div>

      {/* Plans List / Workout Cards */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
          Loading your training schedule...
        </div>
      ) : plans.length === 0 ? (
        <div className="glass-card" style={{ padding: '48px 24px', textAlign: 'center' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(77, 212, 216, 0.12)', color: 'var(--cyan-accent)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
            <Dumbbell size={28} />
          </div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
            Create Your Exercise Plan
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', maxWidth: '480px', margin: '0 auto 20px' }}>
            Select the bodyweight activities you enjoy and enter your comfortable starting numbers. MindSense will build a gradual routine.
          </p>
          <button
            className="btn btn-primary"
            onClick={() => {
              sounds.playClick();
              setIsWizardOpen(true);
            }}
          >
            Start Setup Wizard <ChevronRight size={16} />
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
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
                  padding: '24px',
                  opacity: isSkipped ? 0.6 : 1,
                  border: isAllCompleted ? '1px solid rgba(77, 212, 216, 0.4)' : '1px solid var(--border-color)',
                  transition: 'all 0.2s ease'
                }}
              >
                {/* Exercise Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '12px',
                      background: isAllCompleted ? 'rgba(52, 211, 153, 0.15)' : 'rgba(47, 128, 237, 0.15)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: isAllCompleted ? '#34D399' : 'var(--cyan-accent)'
                    }}>
                      <Dumbbell size={20} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                          {plan.exerciseName}
                        </h3>
                        <span style={{
                          fontSize: '0.7rem',
                          padding: '2px 8px',
                          borderRadius: '6px',
                          background: 'rgba(56, 189, 248, 0.12)',
                          color: 'var(--cyan-accent)',
                          fontWeight: 700
                        }}>
                          Level {plan.currentLevel || 1}
                        </span>
                        {isAllCompleted && (
                          <span style={{ fontSize: '0.72rem', color: '#34D399', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '3px' }}>
                            <CheckCircle2 size={13} /> Completed Today
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        Target: {session.target} • Baseline Capacity: {plan.startingCapacity} {plan.unit}
                      </div>
                    </div>
                  </div>

                  {/* Actions for this exercise */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {!isAllCompleted && !isSkipped && (
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => handleSkipExercise(plan.exerciseName)}
                        style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}
                        title="Skip this exercise for today"
                      >
                        <SkipForward size={13} /> Skip Today
                      </button>
                    )}
                    <button
                      onClick={() => handleRemovePlan(plan.id)}
                      style={{ color: 'var(--text-muted)', background: 'transparent', border: 'none', padding: '6px', cursor: 'pointer' }}
                      title="Remove from routine"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {/* Sets Grid */}
                {!isSkipped && (
                  <div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '14px' }}>
                      {(session.sets || []).map((s, idx) => {
                        const isDone = s.completed;

                        return (
                          <div
                            key={idx}
                            style={{
                              background: isDone ? 'rgba(77, 212, 216, 0.08)' : 'var(--bg-input)',
                              border: '1px solid',
                              borderColor: isDone ? 'rgba(77, 212, 216, 0.3)' : 'var(--border-color)',
                              borderRadius: '12px',
                              padding: '12px 14px',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center'
                            }}
                          >
                            <div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
                                Set {s.setNumber}
                              </div>
                              <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                                {s.completed ? s.completedValue : s.targetValue} {plan.unit === 'seconds' ? 'sec' : plan.unit === 'minutes' ? 'min' : 'reps'}
                              </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              {!isDone ? (
                                <>
                                  <button
                                    className="btn btn-outline btn-sm"
                                    onClick={() => handleOpenModifySet(plan, s, idx)}
                                    style={{ padding: '5px 8px', fontSize: '0.7rem', color: 'var(--text-muted)' }}
                                    title="Modify Target"
                                  >
                                    <Edit3 size={12} />
                                  </button>
                                  <button
                                    className="btn btn-primary btn-sm"
                                    onClick={() => handleCompleteSet(plan, idx)}
                                    style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                                  >
                                    Done
                                  </button>
                                </>
                              ) : (
                                <span style={{ color: 'var(--cyan-accent)', display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', fontWeight: 700 }}>
                                  <Check size={16} />
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Progress summary for this exercise */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      <span>Completed Sets: {completedSetsCount} / {totalSetsCount}</span>
                      {completedSetsCount === totalSetsCount && (
                        <span style={{ color: '#34D399', fontWeight: 600 }}>+20 XP Awarded</span>
                      )}
                    </div>
                  </div>
                )}

                {isSkipped && (
                  <div style={{ padding: '12px', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '8px', fontSize: '0.825rem', color: 'var(--text-muted)' }}>
                    Skipped for today. No progress was lost, and targets remain ready for when you next return.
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
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '12px' }}>
              Adjust Set {modifyingSet.setObj.setNumber} Target
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Modify the target {modifyingSet.plan.unit} for this set if you feel like doing more or less today.
            </p>

            <div className="form-group">
              <label className="form-label">Target {modifyingSet.plan.unit}</label>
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

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '20px' }}>
              <button className="btn btn-secondary btn-sm" onClick={() => setModifyingSet(null)}>
                Cancel
              </button>
              <button className="btn btn-primary btn-sm" onClick={handleSaveModifiedSet}>
                Update Target
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Post-Workout Feedback Modal (Section 8) */}
      {feedbackSession && (
        <div className="modal-overlay" onClick={() => setFeedbackSession(null)}>
          <div className="modal-dialog" onClick={e => e.stopPropagation()} style={{ maxWidth: '440px' }}>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: 'rgba(52, 211, 153, 0.15)', color: '#34D399', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                <CheckCircle2 size={26} />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                Workout Completed!
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                How did the {feedbackSession.exerciseName} sets feel today?
              </p>
            </div>

            {/* Difficulty choices */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', marginBottom: '18px' }}>
              {[
                { id: 'easy', label: 'Easy', desc: 'Could do more reps' },
                { id: 'comfortable', label: 'Comfortable', desc: 'Just the right effort' },
                { id: 'difficult', label: 'Difficult', desc: 'Challenging but completed' },
                { id: 'too_difficult', label: 'Too Difficult', desc: 'Felt strained / fatigued' }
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
                    borderRadius: '10px',
                    background: feedbackChoice === opt.id ? 'rgba(77, 212, 216, 0.12)' : 'var(--bg-input)',
                    border: '1px solid',
                    borderColor: feedbackChoice === opt.id ? 'var(--cyan-accent)' : 'var(--border-color)',
                    color: 'var(--text-primary)',
                    textAlign: 'left',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{opt.label}</div>
                  <div style={{ fontSize: '0.725rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{opt.desc}</div>
                </button>
              ))}
            </div>

            {/* Adaptation question if difficult or easy */}
            {feedbackChoice === 'too_difficult' && (
              <div style={{ background: 'rgba(239, 68, 68, 0.08)', padding: '12px', borderRadius: '10px', marginBottom: '18px', fontSize: '0.825rem' }}>
                <div style={{ fontWeight: 600, color: '#EF4444', marginBottom: '4px' }}>Adaptive Recommendation:</div>
                <div style={{ color: 'var(--text-secondary)', marginBottom: '8px' }}>Would you like to reduce the next session's target slightly?</div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    className={`btn btn-sm ${adjustmentChoice === 'reduce' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setAdjustmentChoice('reduce')}
                    style={{ fontSize: '0.75rem' }}
                  >
                    Reduce Next Target (-10%)
                  </button>
                  <button
                    className={`btn btn-sm ${adjustmentChoice === 'repeat' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setAdjustmentChoice('repeat')}
                    style={{ fontSize: '0.75rem' }}
                  >
                    Repeat Current Target
                  </button>
                </div>
              </div>
            )}

            {feedbackChoice === 'easy' && (
              <div style={{ background: 'rgba(52, 211, 153, 0.08)', padding: '12px', borderRadius: '10px', marginBottom: '18px', fontSize: '0.825rem' }}>
                <div style={{ fontWeight: 600, color: '#34D399', marginBottom: '4px' }}>Ready for a Micro-Progression?</div>
                <div style={{ color: 'var(--text-secondary)', marginBottom: '8px' }}>Would you like to increase the target next time?</div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    className={`btn btn-sm ${adjustmentChoice === 'increase' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setAdjustmentChoice('increase')}
                    style={{ fontSize: '0.75rem' }}
                  >
                    Increase Target Next Time
                  </button>
                  <button
                    className={`btn btn-sm ${adjustmentChoice === 'keep' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setAdjustmentChoice('keep')}
                    style={{ fontSize: '0.75rem' }}
                  >
                    Keep Current Target
                  </button>
                </div>
              </div>
            )}

            <button
              className="btn btn-primary"
              onClick={handleSubmitFeedback}
              style={{ width: '100%', padding: '11px' }}
            >
              Save Feedback &amp; Finish
            </button>
          </div>
        </div>
      )}

      {/* Plan Setup / Customization Wizard (Section 3 & 4) */}
      {isWizardOpen && (
        <div className="modal-overlay" onClick={() => setIsWizardOpen(false)}>
          <div className="modal-dialog" onClick={e => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {wizardStep === 1 ? 'Step 1: Choose Activities' : 'Step 2: Starting Comfortable Capacity'}
              </h3>
              <button
                onClick={() => setIsWizardOpen(false)}
                style={{ color: 'var(--text-muted)', background: 'transparent', border: 'none', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            {wizardStep === 1 ? (
              <div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                  What activities would you like to include in your routine? You can select or skip every exercise.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '22px' }}>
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
                          padding: '12px 14px',
                          borderRadius: '10px',
                          background: isSelected ? 'rgba(77, 212, 216, 0.1)' : 'var(--bg-input)',
                          border: '1px solid',
                          borderColor: isSelected ? 'var(--cyan-accent)' : 'var(--border-color)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          cursor: 'pointer'
                        }}
                      >
                        <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                          {item.name}
                        </span>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {}} // handled by parent div
                          style={{ accentColor: 'var(--cyan-accent)', cursor: 'pointer' }}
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
                    Next: Set Baselines <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                  Enter how many reps, seconds, or minutes you can comfortably perform today. This sets your safe baseline.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '22px' }}>
                  {selectedExerciseNames.map(name => {
                    const item = AVAILABLE_EXERCISES.find(e => e.name === name);
                    if (!item) return null;

                    return (
                      <div key={name} style={{ background: 'var(--bg-input)', padding: '12px 14px', borderRadius: '10px' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: '6px' }}>
                          {item.prompt}
                        </label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <input
                            type="number"
                            className="form-input"
                            min="1"
                            value={capacities[name] ?? item.defaultCapacity}
                            onChange={e => setCapacities({ ...capacities, [name]: e.target.value })}
                            style={{ maxWidth: '140px' }}
                          />
                          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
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
                    Save Routine &amp; Start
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
