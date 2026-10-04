import React, { useState, useEffect } from 'react';
import {
  SmilePlus,
  ArrowRight,
  HelpCircle,
  Flame,
  CheckCircle2,
  Circle,
  Dumbbell,
  Sparkles,
  Gamepad2,
  BookOpen
} from 'lucide-react';
import MoodTrendChart from '../components/MoodTrendChart.jsx';
import { api } from '../api/client.js';
import { sounds } from '../services/soundEffects.js';

export default function DashboardPage({
  user,
  checkins = [],
  onNavigate,
  onOpenHelp
}) {
  const [gamification, setGamification] = useState({ xp: 380, level: 3, currentStreak: 5 });
  const [todayActivities, setTodayActivities] = useState([]);
  const [trainingPlans, setTrainingPlans] = useState([]);
  const [dismissedSuggestion, setDismissedSuggestion] = useState(false);

  const loadDashboardExtras = async () => {
    try {
      const [gameRes, actsRes, plansRes] = await Promise.all([
        api.getGamification(),
        api.getActivities(),
        api.getExercisePlans()
      ]);

      if (gameRes?.gamification) setGamification(gameRes.gamification);
      if (actsRes?.activities) setTodayActivities(actsRes.activities);
      if (plansRes?.plans) setTrainingPlans(plansRes.plans);
    } catch (err) {
      console.warn('Dashboard extras load error:', err);
    }
  };

  useEffect(() => {
    loadDashboardExtras();
  }, []);

  const handleToggleTask = async (taskId) => {
    sounds.playSuccess();
    try {
      const res = await api.toggleActivity(taskId);
      if (res?.activity) {
        setTodayActivities(prev => prev.map(a => a.id === taskId ? res.activity : a));
        const gameRes = await api.getGamification();
        if (gameRes?.gamification) setGamification(gameRes.gamification);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const [greeting] = useState(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  });

  const getGreeting = () => greeting;

  const displayName = user?.name ? user.name.split(' ')[0] : 'there';
  const latestCheckin = checkins.length > 0 ? checkins[0] : null;

  // Level XP calculations
  const level = gamification.level || 1;
  const xp = gamification.xp || 0;
  const baseXP = (level - 1) * (level - 1) * 35;
  const targetXP = level * level * 35;
  const levelPct = Math.min(100, Math.round(((xp - baseXP) / Math.max(1, targetXP - baseXP)) * 100));

  // Activity stats
  const completedTasks = todayActivities.filter(a => a.completed).length;
  const totalTasks = todayActivities.filter(a => !a.skipped).length;
  const taskPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Contextual suggestion
  const getContextualSuggestion = () => {
    const emo = latestCheckin?.detectedEmotion || 'neutral';
    if (emo === 'stressed' || emo === 'anxious') {
      return {
        title: '2-Minute Box Breathing Session',
        category: 'mindfulness',
        reason: 'Recommended to help lower autonomic tension.'
      };
    }
    if (emo === 'sad') {
      return {
        title: 'Brief Unhurried Journal Reflection',
        category: 'journal',
        reason: 'Recommended to gently externalize feelings without judgment.'
      };
    }
    return {
      title: 'Mindful 10-Minute Walk',
      category: 'wellbeing',
      reason: 'Recommended to keep your relaxed, balanced momentum.'
    };
  };

  const suggestion = getContextualSuggestion();

  const handleAddSuggestionToMyDay = async () => {
    sounds.playSuccess();
    try {
      const res = await api.addActivity({
        title: suggestion.title,
        category: suggestion.category,
        description: suggestion.reason
      });
      if (res?.activity) {
        setTodayActivities(prev => [...prev, res.activity]);
        setDismissedSuggestion(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="content-wrapper">
      {/* Top Header & Quick Action */}
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '22px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <h1 className="page-title" style={{ margin: 0 }}>
              {getGreeting()}, {displayName}
            </h1>
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '2px 8px',
              borderRadius: '4px',
              background: 'rgba(16, 185, 129, 0.08)',
              border: '1px solid rgba(16, 185, 129, 0.22)',
              fontSize: '0.68rem',
              color: '#34D399',
              fontFamily: 'var(--font-mono)'
            }}>
              <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#34D399' }} />
              Local NLP Active
            </span>
          </div>
          <p className="page-subtitle">
            "How are you feeling today?" Take a quiet moment to reflect.
          </p>
        </div>

        {/* Primary prominent Check My Mood button */}
        <button
          className="btn btn-primary"
          onClick={() => {
            sounds.playClick();
            onNavigate('checkin');
          }}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', fontSize: '0.95rem' }}
        >
          <SmilePlus size={18} />
          <span>Check My Mood</span>
        </button>
      </div>

      {/* Top Gamification Bar: Level, XP, Streak (Section 15, 16, 22) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px', marginBottom: '22px' }}>
        {/* Level & XP */}
        <div
          className="glass-card glass-card-interactive"
          onClick={() => {
            sounds.playClick();
            onNavigate('achievements');
          }}
          style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '14px', cursor: 'pointer' }}
        >
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, rgba(47, 128, 237, 0.2) 0%, rgba(77, 212, 216, 0.15) 100%)',
            border: '1px solid rgba(77, 212, 216, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--cyan-accent)',
            fontSize: '1.2rem',
            fontWeight: 800,
            flexShrink: 0
          }}>
            {level}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <span style={{ fontSize: '0.825rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                Level {level} • Pathfinder
              </span>
              <span style={{ fontSize: '0.78rem', color: 'var(--cyan-accent)', fontWeight: 700 }}>
                {xp} XP
              </span>
            </div>
            <div style={{ height: '6px', background: 'var(--bg-input)', borderRadius: '999px', overflow: 'hidden' }}>
              <div style={{ width: `${levelPct}%`, height: '100%', background: 'linear-gradient(90deg, #2F80ED, #4DD4D8)', borderRadius: '999px' }} />
            </div>
          </div>
        </div>

        {/* Gentle Streak */}
        <div
          className="glass-card glass-card-interactive"
          onClick={() => {
            sounds.playClick();
            onNavigate('achievements');
          }}
          style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '14px', cursor: 'pointer' }}
        >
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            background: 'rgba(249, 115, 22, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#F97316',
            flexShrink: 0
          }}>
            <Flame size={22} />
          </div>
          <div>
            <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              🔥 {gamification.currentStreak || 1} Day Streak
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Self-care without pressure
            </div>
          </div>
        </div>

        {/* Daily Plan Snapshot */}
        <div
          className="glass-card glass-card-interactive"
          onClick={() => {
            sounds.playClick();
            onNavigate('myday');
          }}
          style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '14px', cursor: 'pointer' }}
        >
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            background: 'rgba(52, 211, 153, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#34D399',
            flexShrink: 0
          }}>
            <CheckCircle2 size={22} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <span style={{ fontSize: '0.825rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                Today's Plan
              </span>
              <span style={{ fontSize: '0.78rem', color: '#34D399', fontWeight: 700 }}>
                {completedTasks}/{totalTasks}
              </span>
            </div>
            <div style={{ height: '6px', background: 'var(--bg-input)', borderRadius: '999px', overflow: 'hidden' }}>
              <div style={{ width: `${taskPct}%`, height: '100%', background: '#34D399', borderRadius: '999px' }} />
            </div>
          </div>
        </div>
      </div>

      {/* Optional Smart Suggestion Banner (Section 2 & 22) */}
      {!dismissedSuggestion && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(47, 128, 237, 0.1) 0%, rgba(77, 212, 216, 0.08) 100%)',
          border: '1px solid rgba(77, 212, 216, 0.22)',
          borderRadius: '14px',
          padding: '14px 18px',
          marginBottom: '22px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Sparkles size={18} style={{ color: 'var(--cyan-accent)' }} />
            <div>
              <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--cyan-accent)', fontWeight: 700 }}>
                Suggested Well-Being Activity
              </span>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {suggestion.title} — <span style={{ fontWeight: 400, color: 'var(--text-secondary)', fontSize: '0.82rem' }}>{suggestion.reason}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              className="btn btn-outline btn-sm"
              onClick={() => {
                sounds.playClick();
                setDismissedSuggestion(true);
              }}
              style={{ fontSize: '0.75rem', padding: '5px 10px' }}
            >
              Dismiss
            </button>
            <button
              className="btn btn-primary btn-sm"
              onClick={handleAddSuggestionToMyDay}
              style={{ fontSize: '0.75rem', padding: '5px 12px' }}
            >
              + Add to My Day
            </button>
          </div>
        </div>
      )}

      {/* Middle Grid: Snapshot & Mood Trend */}
      <div className="grid-2" style={{ marginBottom: '22px' }}>
        {/* Card 1: Today's Snapshot */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--cyan-accent)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Latest Mood Status
              </span>
              {latestCheckin && (
                <span className={`badge badge-${latestCheckin.detectedEmotion}`}>
                  {latestCheckin.detectedEmotion}
                </span>
              )}
            </div>

            {latestCheckin ? (
              <div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginBottom: '12px' }}>
                  <h2 style={{ fontSize: '2rem', fontWeight: 800, textTransform: 'capitalize', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
                    {latestCheckin.detectedEmotion}
                  </h2>
                  <span style={{
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    color: 'var(--cyan-accent)',
                    background: 'rgba(56, 189, 248, 0.1)',
                    border: '1px solid rgba(56, 189, 248, 0.2)',
                    padding: '2px 8px',
                    borderRadius: '6px',
                    fontFamily: 'var(--font-mono)'
                  }}>
                    {Math.round((latestCheckin.confidence || 0.8) * 100)}% Confidence
                  </span>
                </div>

                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '16px' }}>
                  {latestCheckin.explanation}
                </p>

                {latestCheckin.text && (
                  <div style={{
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-color)',
                    padding: '12px 14px',
                    borderRadius: '8px',
                    fontStyle: 'italic',
                    fontSize: '0.825rem',
                    color: 'var(--text-primary)',
                    lineHeight: 1.45,
                    marginBottom: '16px'
                  }}>
                    "{latestCheckin.text.length > 130 ? latestCheckin.text.slice(0, 130) + '...' : latestCheckin.text}"
                  </div>
                )}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '36px 16px' }}>
                <div style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  background: 'rgba(77, 212, 216, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 12px',
                  color: 'var(--cyan-accent)'
                }}>
                  <SmilePlus size={26} />
                </div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '6px' }}>No Check-Ins Yet</h3>
                <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', maxWidth: '280px', margin: '0 auto' }}>
                  Record your first reflection to activate real-time emotional insights.
                </p>
              </div>
            )}
          </div>

          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px', marginTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {latestCheckin ? `Logged on ${new Date(latestCheckin.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}` : 'Ready when you are'}
            </span>
            <button
              onClick={() => onNavigate('checkin')}
              style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--cyan-accent)', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              {latestCheckin ? 'Update Mood' : 'Start Check-In'} <ArrowRight size={13} />
            </button>
          </div>
        </div>

        {/* Card 2: Longitudinal Trend Chart */}
        <MoodTrendChart checkins={checkins} onNavigate={onNavigate} />
      </div>

      {/* Middle Row 2: Today's Plan Checklist & Training Snapshot */}
      <div className="grid-2" style={{ marginBottom: '22px' }}>
        {/* Today's Plan Tasks Snapshot */}
        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <div>
              <span style={{ fontSize: '0.72rem', color: 'var(--cyan-accent)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                My Day Checklist
              </span>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>Today's Tasks</h3>
            </div>
            <button
              className="btn btn-outline btn-sm"
              onClick={() => onNavigate('myday')}
              style={{ fontSize: '0.75rem', padding: '4px 10px' }}
            >
              Open My Day →
            </button>
          </div>

          {todayActivities.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {todayActivities.slice(0, 4).map(task => (
                <div
                  key={task.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    background: task.completed ? 'rgba(77, 212, 216, 0.04)' : 'var(--bg-input)',
                    border: '1px solid',
                    borderColor: task.completed ? 'rgba(77, 212, 216, 0.2)' : 'var(--border-color)',
                    fontSize: '0.85rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <button
                      onClick={() => handleToggleTask(task.id)}
                      style={{ background: 'transparent', border: 'none', color: task.completed ? 'var(--cyan-accent)' : 'var(--text-muted)', cursor: 'pointer', padding: 0 }}
                    >
                      {task.completed ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                    </button>
                    <span style={{ color: task.completed ? 'var(--text-muted)' : 'var(--text-primary)', textDecoration: task.completed ? 'line-through' : 'none' }}>
                      {task.title}
                    </span>
                  </div>
                  {task.reminderTime && (
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      {task.reminderTime}
                    </span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              No tasks scheduled for today yet.
            </div>
          )}
        </div>

        {/* Training Routine Snapshot */}
        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <div>
              <span style={{ fontSize: '0.72rem', color: 'var(--cyan-accent)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Progression System
              </span>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>Daily Training</h3>
            </div>
            <button
              className="btn btn-outline btn-sm"
              onClick={() => onNavigate('training')}
              style={{ fontSize: '0.75rem', padding: '4px 10px' }}
            >
              Start Workout →
            </button>
          </div>

          {trainingPlans.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {trainingPlans.slice(0, 3).map(p => (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-color)',
                    fontSize: '0.85rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Dumbbell size={16} style={{ color: 'var(--cyan-accent)' }} />
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{p.exerciseName}</span>
                  </div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                    {p.currentSets || 3} × {p.currentReps || 8} {p.unit === 'seconds' ? 'sec' : p.unit === 'minutes' ? 'min' : 'reps'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              No active training plan set up.
            </div>
          )}
        </div>
      </div>

      {/* Feature Navigation Hub */}
      <div style={{ marginBottom: '22px' }}>
        <h3 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px' }}>
          Explore Modules
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
          <button
            className="glass-card glass-card-interactive"
            onClick={() => onNavigate('training')}
            style={{ textAlign: 'left', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '12px' }}
          >
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(37, 99, 235, 0.15)', color: 'var(--cyan-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Dumbbell size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-primary)' }}>Training</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Adaptive workouts</div>
            </div>
          </button>

          <button
            className="glass-card glass-card-interactive"
            onClick={() => onNavigate('quiz')}
            style={{ textAlign: 'left', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '12px' }}
          >
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(52, 211, 153, 0.15)', color: '#34D399', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Sparkles size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-primary)' }}>Daily Quiz</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>60s reflection check</div>
            </div>
          </button>

          <button
            className="glass-card glass-card-interactive"
            onClick={() => onNavigate('games')}
            style={{ textAlign: 'left', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '12px' }}
          >
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(168, 85, 247, 0.15)', color: '#C084FC', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Gamepad2 size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-primary)' }}>Mental Break</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Relaxing mini-games</div>
            </div>
          </button>

          <button
            className="glass-card glass-card-interactive"
            onClick={() => onNavigate('journal')}
            style={{ textAlign: 'left', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '12px' }}
          >
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(249, 115, 22, 0.15)', color: '#FB923C', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <BookOpen size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-primary)' }}>Diary</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Private reflections</div>
            </div>
          </button>
        </div>
      </div>

      {/* Safety Notice Callout */}
      <div style={{
        background: 'rgba(18, 36, 64, 0.6)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-md)',
        padding: '16px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: 'rgba(249, 115, 22, 0.15)',
            color: '#F97316',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <HelpCircle size={18} />
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
              Need support or going through a tough time?
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              MindSense cannot replace professional guidance. Reach out to confidential helplines anytime.
            </div>
          </div>
        </div>

        <button
          className="btn btn-outline btn-sm"
          onClick={onOpenHelp}
          style={{ borderColor: 'rgba(249, 115, 22, 0.4)', color: '#F97316' }}
        >
          View Resources
        </button>
      </div>
    </div>
  );
}
