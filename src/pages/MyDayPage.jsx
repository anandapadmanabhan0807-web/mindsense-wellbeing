import React, { useState, useEffect, useCallback } from 'react';
import {
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Clock,
  Calendar,
  X,
  SkipForward,
  Edit2
} from 'lucide-react';
import { CardListSkeleton } from '../components/SkeletonLoader.jsx';
import { api } from '../api/client.js';
import { sounds } from '../services/soundEffects.js';

export default function MyDayPage() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);

  // Task creation/editing state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('wellbeing');
  const [description, setDescription] = useState('');
  const [reminderTime, setReminderTime] = useState('');
  const [hasReminder, setHasReminder] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const actsRes = await api.getActivities(selectedDate);
      if (actsRes?.activities) setActivities(actsRes.activities);
    } catch (err) {
      console.warn('Error loading daily plan:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggle = async (id) => {
    sounds.playSuccess();
    const prevSnapshot = activities;
    setActivities(prev => prev.map(a => a.id === id ? { ...a, completed: !a.completed, skipped: false } : a));
    try {
      const res = await api.toggleActivity(id);
      if (res?.activity) {
        setActivities(prev => prev.map(a => a.id === id ? res.activity : a));
      }
    } catch (err) {
      setActivities(prevSnapshot);
      console.error(err);
    }
  };

  const handleSkip = async (id) => {
    sounds.playClick();
    const prevSnapshot = activities;
    setActivities(prev => prev.map(a => a.id === id ? { ...a, skipped: true, completed: false } : a));
    try {
      const res = await api.skipActivity(id);
      if (res?.activity) {
        setActivities(prev => prev.map(a => a.id === id ? res.activity : a));
      }
    } catch (err) {
      setActivities(prevSnapshot);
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

  const resetForm = () => {
    setTitle('');
    setCategory('wellbeing');
    setDescription('');
    setReminderTime('');
    setHasReminder(false);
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

  const nonSkipped = activities.filter(a => !a.skipped);
  const completed = activities.filter(a => a.completed);
  const remaining = nonSkipped.length - completed.length;
  const progressPct = nonSkipped.length > 0 ? Math.round((completed.length / nonSkipped.length) * 100) : 0;

  return (
    <div className="content-wrapper">
      {/* Header */}
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <span className="section-eyebrow">Schedule</span>
          <h1 className="page-title">Daily Plan</h1>
          <p className="page-subtitle">
            Organize daily intentions, recovery breaks, and wellness routines at your own pace.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            background: 'var(--bg-input)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-sm)',
            padding: '6px 12px',
            gap: '8px'
          }}>
            <Calendar size={15} style={{ color: 'var(--text-muted)' }} />
            <input
              type="date"
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-primary)',
                fontSize: '0.84rem',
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
          >
            <Plus size={15} /> Add Activity
          </button>
        </div>
      </div>

      {/* Progress Summary */}
      <div className="grid-2" style={{ marginBottom: '20px' }}>
        <div className="glass-card" style={{ padding: '18px 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Completion Progress</span>
            <span className="tabular-nums" style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--cyan-accent)', fontFamily: 'var(--font-mono)' }}>{progressPct}%</span>
          </div>
          <div style={{ height: '7px', background: 'var(--bg-input)', borderRadius: '999px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
            <div
              style={{
                width: `${progressPct}%`,
                height: '100%',
                background: 'var(--primary-blue)',
                borderRadius: '999px',
                transition: 'width 0.3s ease'
              }}
            />
          </div>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '8px' }}>
            {completed.length} of {nonSkipped.length} active items completed
          </div>
        </div>

        <div className="glass-card" style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-around', gap: '12px' }}>
          <div style={{ textAlign: 'center' }}>
            <div className="tabular-nums" style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
              {activities.length}
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Scheduled</div>
          </div>
          <div style={{ width: '1px', height: '32px', background: 'var(--border-color)' }} />
          <div style={{ textAlign: 'center' }}>
            <div className="tabular-nums" style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--emo-happy)', fontFamily: 'var(--font-mono)' }}>
              {completed.length}
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Completed</div>
          </div>
          <div style={{ width: '1px', height: '32px', background: 'var(--border-color)' }} />
          <div style={{ textAlign: 'center' }}>
            <div className="tabular-nums" style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
              {remaining}
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Remaining</div>
          </div>
        </div>
      </div>

      {/* Task List */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            Scheduled Activities
          </h3>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            {activities.length} {activities.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        {loading ? (
          <CardListSkeleton count={3} />
        ) : activities.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '44px 20px', background: 'var(--bg-input)', borderRadius: 'var(--radius-md)', border: '1px dashed var(--border-color)' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '14px' }}>
              No activities scheduled for this date.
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
              <Plus size={14} /> Add Activity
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
                    flexWrap: 'wrap',
                    gap: '12px',
                    padding: '13px 16px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-input)',
                    border: '1px solid',
                    borderColor: isCompleted ? 'var(--border-subtle)' : 'var(--border-color)',
                    opacity: isSkipped ? 0.55 : 1
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: '220px' }}>
                    <button
                      onClick={() => handleToggle(task.id)}
                      style={{
                        color: isCompleted ? 'var(--emo-happy)' : 'var(--text-muted)',
                        display: 'flex',
                        alignItems: 'center'
                      }}
                      aria-label="Toggle task completion"
                    >
                      {isCompleted ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                    </button>

                    <div style={{ flex: 1 }}>
                      <div style={{
                        fontWeight: 600,
                        fontSize: '0.9rem',
                        color: isCompleted ? 'var(--text-muted)' : 'var(--text-primary)',
                        textDecoration: isCompleted ? 'line-through' : 'none'
                      }}>
                        {task.title}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px', flexWrap: 'wrap' }}>
                        {task.description && (
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                            {task.description}
                          </span>
                        )}
                        <span style={{
                          fontSize: '0.68rem',
                          padding: '2px 7px',
                          borderRadius: '4px',
                          background: 'var(--cyan-soft)',
                          color: 'var(--cyan-accent)',
                          textTransform: 'uppercase',
                          fontWeight: 600,
                          fontFamily: 'var(--font-mono)'
                        }}>
                          {task.category}
                        </span>
                        {task.reminderTime && (
                          <span className="tabular-nums" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.74rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                            <Clock size={12} /> {task.reminderTime}
                          </span>
                        )}
                        {isSkipped && (
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                            Skipped
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {!isCompleted && !isSkipped && (
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => handleSkip(task.id)}
                        style={{ padding: '5px 10px', fontSize: '0.75rem' }}
                        title="Skip for today"
                      >
                        <SkipForward size={12} /> Skip
                      </button>
                    )}

                    <button
                      onClick={() => openEditModal(task)}
                      style={{ color: 'var(--text-muted)', padding: '6px', borderRadius: '6px' }}
                      title="Edit activity"
                      aria-label="Edit activity"
                    >
                      <Edit2 size={15} />
                    </button>

                    <button
                      onClick={() => handleDelete(task.id)}
                      style={{ color: 'var(--text-muted)', padding: '6px', borderRadius: '6px' }}
                      title="Delete activity"
                      aria-label="Delete activity"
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

      {/* Add / Edit Task Modal */}
      {isAddModalOpen && (
        <div className="modal-overlay" onClick={() => setIsAddModalOpen(false)}>
          <div className="modal-dialog" onClick={e => e.stopPropagation()} style={{ maxWidth: '460px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {editingTask ? 'Edit Activity' : 'Add Activity'}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                style={{ color: 'var(--text-muted)', padding: '4px' }}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveTask}>
              <div className="form-group">
                <label className="form-label">Title</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. 15-minute walk outdoors"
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
                  <option value="workout">Training</option>
                  <option value="mindfulness">Mindfulness &amp; Rest</option>
                  <option value="journal">Journal</option>
                  <option value="habit">Routine</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Notes (Optional)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Optional details or reminder context"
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
                    style={{ accentColor: 'var(--primary-blue)', cursor: 'pointer' }}
                  />
                  <label htmlFor="hasReminder" style={{ fontSize: '0.85rem', color: 'var(--text-primary)', cursor: 'pointer' }}>
                    Reminder time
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

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setIsAddModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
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
