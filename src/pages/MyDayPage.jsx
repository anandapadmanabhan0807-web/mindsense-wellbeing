import React, { useState, useEffect, useCallback } from 'react';
import {
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Clock,
  Sparkles,
  Calendar,
  X,
  SkipForward,
  Edit2,
  Flame,
  Award,
  Dumbbell
} from 'lucide-react';
import { api } from '../api/client.js';
import { sounds } from '../services/soundEffects.js';

export default function MyDayPage({ _user, onNavigate }) {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [gamification, setGamification] = useState({ xp: 0, level: 1, currentStreak: 1 });
  const [recentCheckin, setRecentCheckin] = useState(null);

  // Task creation/editing state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('wellbeing');
  const [description, setDescription] = useState('');
  const [reminderTime, setReminderTime] = useState('');
  const [hasReminder, setHasReminder] = useState(false);

  // Smart suggestions dismissed tracking
  const [dismissedSuggestion, setDismissedSuggestion] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [actsRes, gameRes, checkinsRes] = await Promise.all([
        api.getActivities(selectedDate),
        api.getGamification(),
        api.getCheckIns(1)
      ]);

      if (actsRes?.activities) setActivities(actsRes.activities);
      if (gameRes?.gamification) setGamification(gameRes.gamification);
      if (checkinsRes?.checkins?.length > 0) setRecentCheckin(checkinsRes.checkins[0]);
    } catch (err) {
      console.warn('Error loading My Day data:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggle = async (id) => {
    sounds.playSuccess();
    try {
      const res = await api.toggleActivity(id);
      if (res?.activity) {
        setActivities(prev => prev.map(a => a.id === id ? res.activity : a));
        // refresh gamification for XP
        const gameRes = await api.getGamification();
        if (gameRes?.gamification) setGamification(gameRes.gamification);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSkip = async (id) => {
    sounds.playClick();
    try {
      const res = await api.skipActivity(id);
      if (res?.activity) {
        setActivities(prev => prev.map(a => a.id === id ? res.activity : a));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    sounds.playClick();
    try {
      await api.deleteActivity(id);
      setActivities(prev => prev.filter(a => a.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    sounds.playClick();
    try {
      const payload = {
        title,
        category,
        description,
        scheduledDate: selectedDate,
        reminderTime: hasReminder ? reminderTime : null
      };

      if (editingTask) {
        const res = await api.updateActivity(editingTask.id, payload);
        if (res?.activity) {
          setActivities(prev => prev.map(a => a.id === editingTask.id ? res.activity : a));
        }
      } else {
        const res = await api.addActivity(payload);
        if (res?.activity) {
          setActivities(prev => [...prev, res.activity]);
        }
      }

      setIsAddModalOpen(false);
      setEditingTask(null);
      resetForm();
    } catch (err) {
      console.error(err);
    }
  };

  const resetForm = () => {
    setTitle('');
    setCategory('wellbeing');
    setDescription('');
    setReminderTime('');
    setHasReminder(false);
  };

  const openEditModal = (task) => {
    sounds.playClick();
    setEditingTask(task);
    setTitle(task.title);
    setCategory(task.category);
    setDescription(task.description || '');
    setReminderTime(task.reminderTime || '18:00');
    setHasReminder(Boolean(task.reminderTime));
    setIsAddModalOpen(true);
  };

  // Smart suggestion based on mood check-in
  const getContextualSuggestion = () => {
    const emo = recentCheckin?.detectedEmotion || 'neutral';
    if (emo === 'stressed' || emo === 'anxious') {
      return {
        title: '2-Minute Box Breathing Session',
        category: 'mindfulness',
        reason: 'Recommended for settling your autonomic nervous system after high demand.',
        actionPage: 'wellbeing'
      };
    }
    if (emo === 'sad') {
      return {
        title: 'Short Gratitude Reflection',
        category: 'journal',
        reason: 'Gently shifts focus to one comforting or steady element in your day.',
        actionPage: 'journal'
      };
    }
    if (emo === 'happy' || emo === 'calm') {
      return {
        title: 'Record What Supported Your Calm Today',
        category: 'journal',
        reason: 'Anchor positive momentum into a lasting mindful routine.',
        actionPage: 'journal'
      };
    }
    return {
      title: 'Midday Physical Stretch & Water Break',
      category: 'habit',
      reason: 'A gentle reset to prevent physical and mental fatigue.',
      actionPage: 'wellbeing'
    };
  };

  const handleAddSuggestion = async () => {
    const sug = getContextualSuggestion();
    sounds.playSuccess();
    try {
      const res = await api.addActivity({
        title: sug.title,
        category: sug.category,
        description: sug.reason,
        scheduledDate: selectedDate,
        reminderTime: '16:00'
      });
      if (res?.activity) {
        setActivities(prev => [...prev, res.activity]);
        setDismissedSuggestion(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Calculations
  const nonSkipped = activities.filter(a => !a.skipped);
  const completed = activities.filter(a => a.completed);
  const progressPct = nonSkipped.length > 0 ? Math.round((completed.length / nonSkipped.length) * 100) : 0;

  const suggestion = getContextualSuggestion();

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '32px 24px 80px' }}>
      {/* Header banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '28px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--cyan-accent)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
              Personal Day Planner
            </span>
          </div>
          <h1 style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            My Day
          </h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            You control your schedule. Add, skip, or modify activities at your own comfortable pace.
          </p>
        </div>

        {/* Date Selector & Add Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '6px 12px', gap: '8px' }}>
            <Calendar size={15} style={{ color: 'var(--text-muted)' }} />
            <input
              type="date"
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-primary)',
                fontSize: '0.85rem',
                fontFamily: 'inherit',
                outline: 'none',
                cursor: 'pointer'
              }}
            />
          </div>

          <button
            className="btn btn-primary btn-sm"
            onClick={() => {
              sounds.playClick();
              setEditingTask(null);
              resetForm();
              setIsAddModalOpen(true);
            }}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 16px' }}
          >
            <Plus size={16} /> Add Task
          </button>
        </div>
      </div>

      {/* Progress & Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Daily Progress</span>
            <span style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--cyan-accent)' }}>{progressPct}%</span>
          </div>
          <div style={{ height: '8px', background: 'var(--bg-input)', borderRadius: '999px', overflow: 'hidden' }}>
            <div
              style={{
                width: `${progressPct}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #2F80ED, #4DD4D8)',
                borderRadius: '999px',
                transition: 'width 0.4s ease'
              }}
            />
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px' }}>
            {completed.length} of {nonSkipped.length} tasks completed
          </div>
        </div>

        <div className="glass-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(249, 115, 22, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#F97316' }}>
            <Flame size={22} />
          </div>
          <div>
            <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              {gamification.currentStreak || 1} Day Streak
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Consistency without pressure
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(77, 212, 216, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--cyan-accent)' }}>
            <Award size={22} />
          </div>
          <div>
            <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              Level {gamification.level || 1}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              {gamification.xp || 0} XP Earned
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Optional Smart Suggestion Banner */}
      {!dismissedSuggestion && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(47, 128, 237, 0.12) 0%, rgba(77, 212, 216, 0.08) 100%)',
          border: '1px solid rgba(77, 212, 216, 0.25)',
          borderRadius: '16px',
          padding: '18px 22px',
          marginBottom: '28px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px'
        }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', maxWidth: '650px' }}>
            <div style={{ marginTop: '2px', color: 'var(--cyan-accent)' }}>
              <Sparkles size={20} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--cyan-accent)', fontWeight: 700 }}>
                  Optional Well-Being Suggestion
                </span>
              </div>
              <h4 style={{ fontSize: '0.98rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {suggestion.title}
              </h4>
              <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                {suggestion.reason}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              className="btn btn-outline btn-sm"
              onClick={() => {
                sounds.playClick();
                setDismissedSuggestion(true);
              }}
              style={{ fontSize: '0.78rem' }}
            >
              Not Interested
            </button>
            <button
              className="btn btn-primary btn-sm"
              onClick={handleAddSuggestion}
              style={{ fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '5px' }}
            >
              <Plus size={14} /> Add to My Day
            </button>
          </div>
        </div>
      )}

      {/* Today's Tasks List */}
      <div className="glass-card" style={{ padding: '24px', marginBottom: '28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            Today's Plan
          </h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {activities.length} total item{activities.length === 1 ? '' : 's'}
          </span>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            Loading your schedule...
          </div>
        ) : activities.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 20px', background: 'var(--bg-input)', borderRadius: '14px', border: '1px dashed var(--border-color)' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '12px' }}>
              No tasks scheduled for this day yet. You have full freedom to design today's plan.
            </p>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => {
                sounds.playClick();
                setEditingTask(null);
                resetForm();
                setIsAddModalOpen(true);
              }}
            >
              <Plus size={14} /> Add First Activity
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {activities.map(task => {
              const isCompleted = task.completed;
              const isSkipped = task.skipped;

              return (
                <div
                  key={task.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '14px 16px',
                    borderRadius: '12px',
                    background: isCompleted ? 'rgba(77, 212, 216, 0.05)' : isSkipped ? 'rgba(255, 255, 255, 0.02)' : 'var(--bg-input)',
                    border: '1px solid',
                    borderColor: isCompleted ? 'rgba(77, 212, 216, 0.25)' : isSkipped ? 'transparent' : 'var(--border-color)',
                    opacity: isSkipped ? 0.5 : 1,
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1 }}>
                    <button
                      onClick={() => handleToggle(task.id)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: isCompleted ? 'var(--cyan-accent)' : 'var(--text-muted)',
                        cursor: 'pointer',
                        padding: 0,
                        display: 'flex',
                        alignItems: 'center'
                      }}
                      aria-label="Toggle task completion"
                    >
                      {isCompleted ? <CheckCircle2 size={22} /> : <Circle size={22} />}
                    </button>

                    <div style={{ flex: 1 }}>
                      <div style={{
                        fontWeight: 600,
                        fontSize: '0.925rem',
                        color: isCompleted ? 'var(--text-muted)' : 'var(--text-primary)',
                        textDecoration: isCompleted ? 'line-through' : 'none'
                      }}>
                        {task.title}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '3px', flexWrap: 'wrap' }}>
                        {task.description && (
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                            {task.description}
                          </span>
                        )}
                        <span style={{
                          fontSize: '0.68rem',
                          padding: '2px 8px',
                          borderRadius: '6px',
                          background: 'rgba(47, 128, 237, 0.12)',
                          color: 'var(--cyan-accent)',
                          textTransform: 'uppercase',
                          fontWeight: 700
                        }}>
                          {task.category}
                        </span>
                        {task.reminderTime && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            <Clock size={12} /> {task.reminderTime}
                          </span>
                        )}
                        {isSkipped && (
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                            (Skipped for today)
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions: Complete, Skip, Edit, Delete */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {!isCompleted && !isSkipped && (
                      <>
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => handleToggle(task.id)}
                          style={{ padding: '6px 12px', fontSize: '0.75rem', color: 'var(--cyan-accent)', borderColor: 'var(--border-subtle)' }}
                        >
                          Complete
                        </button>
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => handleSkip(task.id)}
                          style={{ padding: '6px 10px', fontSize: '0.75rem', color: 'var(--text-muted)' }}
                          title="Skip for today"
                        >
                          <SkipForward size={13} /> Skip
                        </button>
                      </>
                    )}

                    <button
                      onClick={() => openEditModal(task)}
                      style={{ color: 'var(--text-muted)', background: 'transparent', border: 'none', padding: '6px', cursor: 'pointer', borderRadius: '6px' }}
                      title="Edit task"
                    >
                      <Edit2 size={15} />
                    </button>

                    <button
                      onClick={() => handleDelete(task.id)}
                      style={{ color: 'var(--text-muted)', background: 'transparent', border: 'none', padding: '6px', cursor: 'pointer', borderRadius: '6px' }}
                      title="Delete task"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick Link Card to Training */}
      <div
        className="glass-card"
        style={{
          padding: '22px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          background: 'linear-gradient(135deg, rgba(11, 31, 63, 0.7) 0%, rgba(18, 36, 64, 0.7) 100%)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(47, 128, 237, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--cyan-accent)' }}>
            <Dumbbell size={24} />
          </div>
          <div>
            <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              Ready for Daily Training?
            </h4>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
              Track progressive sets for Push-ups, Squats, and Plank calibrated to your comfortable level.
            </p>
          </div>
        </div>

        <button
          className="btn btn-secondary btn-sm"
          onClick={() => {
            sounds.playClick();
            onNavigate('training');
          }}
          style={{ padding: '8px 16px' }}
        >
          Open Training View →
        </button>
      </div>

      {/* Add / Edit Task Modal */}
      {isAddModalOpen && (
        <div className="modal-overlay" onClick={() => setIsAddModalOpen(false)}>
          <div className="modal-dialog" onClick={e => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {editingTask ? 'Edit Activity' : 'Add New Activity'}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                style={{ color: 'var(--text-muted)', background: 'transparent', border: 'none', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveTask}>
              <div className="form-group">
                <label className="form-label">Activity Title</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. 15-minute gentle stretch"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  autoFocus
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-input"
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                >
                  <option value="wellbeing">Well-Being</option>
                  <option value="workout">Workout / Training</option>
                  <option value="mindfulness">Mindfulness & Rest</option>
                  <option value="journal">Journal Reflection</option>
                  <option value="habit">Healthy Habit</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Description / Note (Optional)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Drink a glass of water first"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                />
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <input
                    type="checkbox"
                    id="hasReminder"
                    checked={hasReminder}
                    onChange={e => setHasReminder(e.target.checked)}
                    style={{ accentColor: 'var(--cyan-accent)', cursor: 'pointer' }}
                  />
                  <label htmlFor="hasReminder" style={{ fontSize: '0.875rem', color: 'var(--text-primary)', cursor: 'pointer' }}>
                    Set Reminder Time
                  </label>
                </div>

                {hasReminder && (
                  <input
                    type="time"
                    className="form-input"
                    value={reminderTime}
                    onChange={e => setReminderTime(e.target.value)}
                  />
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsAddModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingTask ? 'Save Changes' : 'Add Activity'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
