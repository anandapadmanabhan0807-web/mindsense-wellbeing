import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  Trash2,
  Edit3,
  Calendar,
  Lock,
  Search,
  X,
  FileText
} from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { CardListSkeleton } from '../components/SkeletonLoader.jsx';
import { api } from '../api/client.js';
import { sounds } from '../services/soundEffects.js';

const AVAILABLE_TAGS = ['Work', 'Rest', 'Gratitude', 'Health', 'Personal', 'Reflection', 'Family', 'Focus'];

const REFLECTION_PROMPTS = [
  'What brought a sense of relief or steady progress today?',
  'What unresolved concern can I set down for tonight?',
  'Where am I holding physical tension, and what would ease it?'
];

export default function JournalPage() {
  const [journals, setJournals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 200);
    return () => clearTimeout(timer);
  }, [searchQuery]);
  const [selectedMoodFilter, setSelectedMoodFilter] = useState('all');
  const [selectedTagFilter, setSelectedTagFilter] = useState('all');
  const [selectedDateFilter, setSelectedDateFilter] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState('calm');
  const [tags, setTags] = useState([]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [deleteTargetId, setDeleteTargetId] = useState(null);

  const moodOptions = ['happy', 'calm', 'neutral', 'sad', 'stressed', 'angry', 'anxious'];

  const fetchJournals = async () => {
    setLoading(true);
    try {
      const res = await api.getJournals();
      if (res && res.journals) {
        setJournals(res.journals);
      }
    } catch (err) {
      console.warn('Failed to load journals:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJournals();
  }, []);

  const handleOpenCreate = () => {
    sounds.playClick();
    setEditingId(null);
    setTitle('');
    setContent('');
    setMood('calm');
    setTags([]);
    setFormError('');
    setIsFormOpen(true);
  };

  const handleOpenEdit = (entry) => {
    sounds.playClick();
    setEditingId(entry.id);
    setTitle(entry.title || '');
    setContent(entry.content || '');
    setMood(entry.mood || 'calm');
    setTags(entry.tags || []);
    setFormError('');
    setIsFormOpen(true);
  };

  const handleApplyPrompt = (prompt) => {
    sounds.playClick();
    setContent(prev => (prev ? `${prev}\n\n${prompt}\n` : `${prompt}\n`));
  };

  const handleToggleTag = (tag) => {
    sounds.playClick();
    setTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!content.trim()) {
      setFormError('Please enter your reflection before saving.');
      return;
    }

    setSaving(true);
    setFormError('');

    try {
      if (editingId) {
        const res = await api.updateJournal(editingId, { title, content, mood, tags });
        if (res.journal) {
          sounds.playSuccess();
          setJournals(prev => prev.map(j => (j.id === editingId ? res.journal : j)));
        }
      } else {
        const res = await api.saveJournal({ title, content, mood, tags });
        if (res.journal) {
          sounds.playSuccess();
          setJournals(prev => [res.journal, ...prev]);
        }
      }
      setIsFormOpen(false);
    } catch (err) {
      setFormError(err.message || 'Unable to save journal entry.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    sounds.playClick();
    try {
      await api.deleteJournal(deleteTargetId);
      setJournals(prev => prev.filter(j => j.id !== deleteTargetId));
    } catch (err) {
      console.error(err);
    } finally {
      setDeleteTargetId(null);
    }
  };

  const filteredJournals = useMemo(() => {
    const q = debouncedSearch.toLowerCase();
    return journals.filter(entry => {
      const matchesSearch =
        !q ||
        (entry.title || '').toLowerCase().includes(q) ||
        (entry.content || '').toLowerCase().includes(q) ||
        (entry.tags || []).some(t => t.toLowerCase().includes(q));

      const matchesMood = selectedMoodFilter === 'all' || entry.mood === selectedMoodFilter;
      const matchesTag = selectedTagFilter === 'all' || (entry.tags || []).includes(selectedTagFilter);
      const matchesDate = !selectedDateFilter || (entry.createdAt && entry.createdAt.startsWith(selectedDateFilter));

      return matchesSearch && matchesMood && matchesTag && matchesDate;
    });
  }, [journals, debouncedSearch, selectedMoodFilter, selectedTagFilter, selectedDateFilter]);

  return (
    <div className="content-wrapper">
      {/* Header */}
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span className="section-eyebrow">Private Workspace</span>
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '0.7rem',
              color: 'var(--text-muted)',
              fontFamily: 'var(--font-mono)'
            }}>
              <Lock size={11} /> Local storage only
            </span>
          </div>
          <h1 className="page-title">Private Journal</h1>
          <p className="page-subtitle">
            Record reflections, organize with tags, and filter entries across your personal log.
          </p>
        </div>

        <button className="btn btn-primary btn-sm" onClick={handleOpenCreate}>
          <Plus size={15} /> New Entry
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="glass-card" style={{ padding: '14px 18px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
          <div style={{ flex: '1 1 200px', position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-input"
              placeholder="Search entries or tags..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ paddingLeft: '36px', fontSize: '0.84rem' }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '8px 12px', gap: '8px' }}>
            <Calendar size={14} style={{ color: 'var(--text-muted)' }} />
            <input
              type="date"
              value={selectedDateFilter}
              onChange={e => setSelectedDateFilter(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-primary)',
                fontSize: '0.82rem',
                outline: 'none',
                cursor: 'pointer'
              }}
            />
            {selectedDateFilter && (
              <button
                onClick={() => setSelectedDateFilter('')}
                style={{ color: 'var(--text-muted)' }}
                title="Clear date filter"
              >
                <X size={13} />
              </button>
            )}
          </div>

          <select
            className="form-select"
            value={selectedMoodFilter}
            onChange={e => setSelectedMoodFilter(e.target.value)}
            style={{ width: 'auto', fontSize: '0.84rem' }}
          >
            <option value="all">All Moods</option>
            {moodOptions.map(m => (
              <option key={m} value={m}>{m.charAt(0).toUpperCase() + m.slice(1)}</option>
            ))}
          </select>

          <select
            className="form-select"
            value={selectedTagFilter}
            onChange={e => setSelectedTagFilter(e.target.value)}
            style={{ width: 'auto', fontSize: '0.84rem' }}
          >
            <option value="all">All Tags</option>
            {AVAILABLE_TAGS.map(t => (
              <option key={t} value={t}>#{t}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Entries List */}
      {loading ? (
        <CardListSkeleton count={3} />
      ) : filteredJournals.length === 0 ? (
        <div className="glass-card" style={{ padding: '44px 24px', textAlign: 'center' }}>
          <FileText size={28} style={{ color: 'var(--text-muted)', margin: '0 auto 12px' }} />
          <h3 style={{ fontSize: '1.08rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>
            No entries found
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '18px' }}>
            {searchQuery || selectedMoodFilter !== 'all' || selectedTagFilter !== 'all' || selectedDateFilter
              ? 'Try clearing or adjusting your active filters.'
              : 'Create your first private journal entry.'}
          </p>
          <button className="btn btn-primary btn-sm" onClick={handleOpenCreate}>
            <Plus size={14} /> New Entry
          </button>
        </div>
      ) : (
        <div className="stagger-children" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {filteredJournals.map(entry => {
            const formattedDate = new Date(entry.createdAt).toLocaleDateString(undefined, {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            });

            return (
              <div key={entry.id} className="glass-card" style={{ padding: '22px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.08rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {entry.title || 'Untitled Entry'}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '4px', fontFamily: 'var(--font-mono)' }}>
                        <Calendar size={12} /> {formattedDate}
                      </span>
                      {entry.mood && (
                        <span className={`badge badge-${entry.mood}`}>
                          {entry.mood}
                        </span>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() => handleOpenEdit(entry)}
                      style={{ padding: '5px 10px', fontSize: '0.75rem' }}
                    >
                      <Edit3 size={12} /> Edit
                    </button>
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() => setDeleteTargetId(entry.id)}
                      style={{ padding: '5px 9px', fontSize: '0.75rem' }}
                      aria-label="Delete entry"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <p style={{
                  fontSize: '0.88rem',
                  lineHeight: 1.6,
                  color: 'var(--text-secondary)',
                  whiteSpace: 'pre-wrap',
                  marginBottom: entry.tags?.length > 0 ? '14px' : 0
                }}>
                  {entry.content}
                </p>

                {entry.tags && entry.tags.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {entry.tags.map(t => (
                      <button
                        key={t}
                        onClick={() => setSelectedTagFilter(t)}
                        style={{
                          fontSize: '0.72rem',
                          background: 'var(--bg-input)',
                          border: '1px solid var(--border-color)',
                          color: 'var(--text-muted)',
                          padding: '2px 8px',
                          borderRadius: '4px',
                          fontFamily: 'var(--font-mono)'
                        }}
                      >
                        #{t}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {isFormOpen && (
        <div className="modal-overlay" onClick={() => setIsFormOpen(false)}>
          <div className="modal-dialog" onClick={e => e.stopPropagation()} style={{ maxWidth: '580px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {editingId ? 'Edit Journal Entry' : 'New Journal Entry'}
              </h3>
              <button
                onClick={() => setIsFormOpen(false)}
                style={{ color: 'var(--text-muted)', padding: '4px' }}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {formError && (
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', color: '#EF4444', fontSize: '0.84rem', marginBottom: '16px' }}>
                {formError}
              </div>
            )}

            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Title (Optional)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Weekly Review, Evening Reflection"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Mood Context</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {moodOptions.map(m => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        setMood(m);
                      }}
                      className={`btn btn-sm ${mood === m ? 'btn-primary' : 'btn-outline'}`}
                      style={{ padding: '5px 11px', fontSize: '0.76rem' }}
                    >
                      {m.charAt(0).toUpperCase() + m.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Tags</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {AVAILABLE_TAGS.map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => handleToggleTag(t)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '6px',
                        fontSize: '0.74rem',
                        border: '1px solid',
                        background: tags.includes(t) ? 'var(--cyan-soft)' : 'var(--bg-input)',
                        borderColor: tags.includes(t) ? 'var(--cyan-accent)' : 'var(--border-color)',
                        color: tags.includes(t) ? 'var(--cyan-accent)' : 'var(--text-secondary)',
                        fontFamily: 'var(--font-mono)'
                      }}
                    >
                      #{t}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px', fontWeight: 500 }}>
                  Guided prompts:
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {REFLECTION_PROMPTS.map((prompt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleApplyPrompt(prompt)}
                      style={{
                        background: 'var(--bg-input)',
                        border: '1px dashed var(--border-color)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '7px 10px',
                        fontSize: '0.78rem',
                        color: 'var(--text-secondary)',
                        textAlign: 'left'
                      }}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Entry Content</label>
                <textarea
                  className="form-textarea"
                  rows={6}
                  placeholder="Write your thoughts..."
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '18px' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setIsFormOpen(false)}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : editingId ? 'Update Entry' : 'Save Entry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTargetId)}
        title="Delete Journal Entry"
        message="This will permanently remove this journal entry from your local records. This action cannot be undone."
        confirmLabel="Delete Entry"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
