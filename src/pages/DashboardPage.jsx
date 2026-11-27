import React, { useState, useEffect } from 'react';
import {
  SmilePlus,
  ArrowRight,
  CheckCircle2,
  Circle,
  Dumbbell,
  Activity,
  BarChart3
} from 'lucide-react';
import MoodTrendChart from '../components/MoodTrendChart.jsx';
import { api } from '../api/client.js';
import { sounds } from '../services/soundEffects.js';

export default function DashboardPage({
  user,
  checkins = [],
  onNavigate
}) {
  const [todayActivities, setTodayActivities] = useState([]);
  const [trainingPlans, setTrainingPlans] = useState([]);

  const loadDashboardExtras = async () => {
    try {
      const [actsRes, plansRes] = await Promise.all([
        api.getActivities(),
        api.getExercisePlans()
      ]);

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
    const prevSnapshot = todayActivities;
    setTodayActivities(prev => prev.map(a => a.id === taskId ? { ...a, completed: !a.completed, skipped: false } : a));
    try {
      const res = await api.toggleActivity(taskId);
      if (res?.activity) {
        setTodayActivities(prev => prev.map(a => a.id === taskId ? res.activity : a));
      }
    } catch (err) {
      setTodayActivities(prevSnapshot);
      console.error(err);
    }
  };

  const [greeting] = useState(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  });

  const displayName = user?.name ? user.name.split(' ')[0] : 'there';
  const latestCheckin = checkins.length > 0 ? checkins[0] : null;

  // Weekly check-in count
  const [nowMs] = useState(() => Date.now());
  const weeklyCheckins = checkins.filter(c => (nowMs - new Date(c.createdAt).getTime()) <= 7 * 24 * 60 * 60 * 1000).length;

  // Activity stats
  const completedTasks = todayActivities.filter(a => a.completed).length;
  const totalTasks = todayActivities.filter(a => !a.skipped).length;
  const taskPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="content-wrapper">
      {/* Top Header & Quick Action */}
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 className="page-title">
            {greeting}, {displayName}
          </h1>
          <p className="page-subtitle">
            Monitor emotional trends, daily tasks, and recovery routines in one place.
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={() => {
            sounds.playClick();
            onNavigate('checkin');
          }}
        >
          <SmilePlus size={16} />
          <span>New Check-In</span>
        </button>
      </div>

      {/* Top Executive KPI Cards */}
      <div className="grid-3 stagger-children" style={{ marginBottom: '20px' }}>
        {/* Card 1: Current Emotional State */}
        <div
          className="glass-card glass-card-interactive"
          onClick={() => onNavigate('checkin')}
          style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', gap: '14px' }}
        >
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '10px',
            background: 'var(--cyan-soft)',
            color: 'var(--cyan-accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <Activity size={20} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Latest State
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '2px' }}>
              <span style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', textTransform: 'capitalize' }}>
                {latestCheckin ? latestCheckin.detectedEmotion : 'No logs yet'}
              </span>
              {latestCheckin && (
                <span className="tabular-nums" style={{ fontSize: '0.78rem', color: 'var(--cyan-accent)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                  {Math.round((latestCheckin.confidence || 0.8) * 100)}%
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Card 2: Weekly Check-In Volume */}
        <div
          className="glass-card glass-card-interactive"
          onClick={() => onNavigate('history')}
          style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', gap: '14px' }}
        >
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '10px',
            background: 'var(--primary-blue-glow)',
            color: 'var(--primary-blue)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <BarChart3 size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              7-Day Check-Ins
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '2px' }}>
              <span className="tabular-nums" style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                {weeklyCheckins}
              </span>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                of {checkins.length} total
              </span>
            </div>
          </div>
        </div>

        {/* Card 3: Daily Plan Progress */}
        <div
          className="glass-card glass-card-interactive"
          onClick={() => onNavigate('myday')}
          style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', gap: '14px' }}
        >
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '10px',
            background: 'var(--emo-happy-bg)',
            color: 'var(--emo-happy)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <CheckCircle2 size={20} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Daily Plan
              </span>
              <span className="tabular-nums" style={{ fontSize: '0.8rem', color: 'var(--emo-happy)', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                {completedTasks}/{totalTasks}
              </span>
            </div>
            <div style={{ height: '6px', background: 'var(--bg-input)', borderRadius: '999px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
              <div style={{ width: `${taskPct}%`, height: '100%', background: 'var(--emo-happy)', borderRadius: '999px', transition: 'width 0.3s ease' }} />
            </div>
          </div>
        </div>
      </div>

      {/* Middle Grid: Snapshot & Mood Trend */}
      <div className="grid-2" style={{ marginBottom: '20px' }}>
        {/* Latest Mood Status */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <span className="section-eyebrow">Latest Reflection</span>
              {latestCheckin && (
                <span className={`badge badge-${latestCheckin.detectedEmotion}`}>
                  {latestCheckin.detectedEmotion}
                </span>
              )}
            </div>

            {latestCheckin ? (
              <div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginBottom: '10px' }}>
                  <h2 style={{ fontSize: '1.75rem', fontWeight: 800, textTransform: 'capitalize', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
                    {latestCheckin.detectedEmotion}
                  </h2>
                  <span className="tabular-nums" style={{
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    color: 'var(--cyan-accent)',
                    background: 'var(--cyan-soft)',
                    border: '1px solid var(--border-subtle)',
                    padding: '2px 8px',
                    borderRadius: '6px',
                    fontFamily: 'var(--font-mono)'
                  }}>
                    {Math.round((latestCheckin.confidence || 0.8) * 100)}% confidence
                  </span>
                </div>

                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.55, marginBottom: '14px' }}>
                  {latestCheckin.explanation}
                </p>

                {latestCheckin.text && (
                  <div style={{
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-color)',
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.84rem',
                    color: 'var(--text-primary)',
                    lineHeight: 1.5
                  }}>
                    "{latestCheckin.text.length > 140 ? latestCheckin.text.slice(0, 140) + '...' : latestCheckin.text}"
                  </div>
                )}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '32px 16px' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  background: 'var(--cyan-soft)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 12px',
                  color: 'var(--cyan-accent)'
                }}>
                  <SmilePlus size={22} />
                </div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '4px' }}>No Check-Ins Yet</h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', maxWidth: '280px', margin: '0 auto' }}>
                  Complete your first reflection to track patterns over time.
                </p>
              </div>
            )}
          </div>

          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px', marginTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {latestCheckin ? new Date(latestCheckin.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Ready when you are'}
            </span>
            <button
              onClick={() => onNavigate('checkin')}
              style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--primary-blue)', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              {latestCheckin ? 'Log New Check-In' : 'Start Check-In'} <ArrowRight size={13} />
            </button>
          </div>
        </div>

        {/* 7-Day Trend Chart */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <div>
              <span className="section-eyebrow">Trajectory</span>
              <h3 style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                7-Day Mood Trend
              </h3>
            </div>
            <button
              className="btn btn-outline btn-sm"
              onClick={() => onNavigate('history')}
              style={{ fontSize: '0.75rem', padding: '4px 10px' }}
            >
              View History
            </button>
          </div>
          <MoodTrendChart checkins={checkins} height={210} />
        </div>
      </div>

      {/* Bottom Row: Daily Plan & Activity Training */}
      <div className="grid-2">
        {/* Daily Plan Tasks */}
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <div>
              <span className="section-eyebrow">Schedule</span>
              <h3 style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                Today's Plan
              </h3>
            </div>
            <button
              className="btn btn-outline btn-sm"
              onClick={() => onNavigate('myday')}
              style={{ fontSize: '0.75rem', padding: '4px 10px' }}
            >
              Manage Plan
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
                    padding: '9px 12px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-input)',
                    border: '1px solid',
                    borderColor: task.completed ? 'var(--border-subtle)' : 'var(--border-color)',
                    fontSize: '0.85rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                    <button
                      onClick={() => handleToggleTask(task.id)}
                      style={{ color: task.completed ? 'var(--emo-happy)' : 'var(--text-muted)', display: 'flex', alignItems: 'center' }}
                      aria-label={`Mark ${task.title} complete`}
                    >
                      {task.completed ? <CheckCircle2 size={17} /> : <Circle size={17} />}
                    </button>
                    <span style={{
                      color: task.completed ? 'var(--text-muted)' : 'var(--text-primary)',
                      textDecoration: task.completed ? 'line-through' : 'none',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                      {task.title}
                    </span>
                  </div>
                  {task.reminderTime && (
                    <span className="tabular-nums" style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', flexShrink: 0 }}>
                      {task.reminderTime}
                    </span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              No activities scheduled for today.
            </div>
          )}
        </div>

        {/* Training Routine Snapshot */}
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <div>
              <span className="section-eyebrow">Movement</span>
              <h3 style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                Activity Training
              </h3>
            </div>
            <button
              className="btn btn-outline btn-sm"
              onClick={() => onNavigate('training')}
              style={{ fontSize: '0.75rem', padding: '4px 10px' }}
            >
              Open Training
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
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-color)',
                    fontSize: '0.85rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Dumbbell size={15} style={{ color: 'var(--cyan-accent)' }} />
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{p.exerciseName}</span>
                  </div>
                  <span className="tabular-nums" style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                    {p.currentSets || 3} × {p.currentReps || 8} {p.unit === 'seconds' ? 'sec' : p.unit === 'minutes' ? 'min' : 'reps'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              No active training plan configured.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
