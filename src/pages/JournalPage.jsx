import React, { useState, useEffect } from 'react';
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
import { api } from '../api/client.js';
import { sounds } from '../services/soundEffects.js';

const AVAILABLE_TAGS = ['Work', 'Rest', 'Gratitude', 'Health', 'Personal', 'Reflection', 'Family', 'Creativity'];

const REFLECTION_PROMPTS = [
  'What brought a sense of relief or quiet accomplishment today?',
  'What is an unresolved thought I can give myself permission to put down tonight?',
  'Where in my body am I holding physical tension, and what would help soften it?',
  'What is one conversation or moment from today that I feel grateful for?',
  'What is something that felt difficult today, and how did I navigate it?'
];

export default function JournalPage({ _user }) {
  const [journals, setJournals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMoodFilter, setSelectedMoodFilter] = useState('all');
  const [selectedTagFilter, setSelectedTagFilter] = useState('all');
  const [selectedDateFilter, setSelectedDateFilter] = useState('');

  // Form State for Create / Edit
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState('calm');
  const [tags, setTags] = useState([]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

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
      setFormError('Please enter your thoughts before saving.');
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
          sounds.playLevelUp();
          setJournals(prev => [res.journal, ...prev]);
        }
      }
      setIsFormOpen(false);
    } catch (err) {
      setFormError(err.message || 'Unable to persist journal entry.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently erase this diary reflection?')) return;
    sounds.playClick();
    try {
      await api.deleteJournal(id);
      setJournals(prev => prev.filter(j => j.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  // Filter journals
  const filteredJournals = journals.filter(entry => {
    const matchesSearch =
      (entry.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (entry.content || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (entry.tags || []).some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesMood = selectedMoodFilter === 'all' || entry.mood === selectedMoodFilter;
    const matchesTag = selectedTagFilter === 'all' || (entry.tags || []).includes(selectedTagFilter);
    const matchesDate = !selectedDateFilter || (entry.createdAt && entry.createdAt.startsWith(selectedDateFilter));

    return matchesSearch && matchesMood && matchesTag && matchesDate;
  });

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '32px 24px 80px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '28px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--cyan-accent)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
              Private Reflection Sanctuary
            </span>
          </div>
          <h1 style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            Personal Diary &amp; Journal
          </h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Capture your daily thoughts, tag reflections, and unpack everyday stressors in complete privacy.
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={handleOpenCreate}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Plus size={16} /> New Reflection
        </button>
      </div>

      {/* Privacy Stance Banner */}
      <div style={{
        background: 'rgba(47, 128, 237, 0.08)',
        border: '1px solid var(--border-color)',
        borderRadius: '12px',
        padding: '12px 18px',
        marginBottom: '26px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        fontSize: '0.825rem',
        color: 'var(--text-secondary)'
      }}>
        <Lock size={16} style={{ color: 'var(--cyan-accent)', flexShrink: 0 }} />
        <span>
          <strong>Encrypted &amp; Isolated:</strong> Your journal content is completely private to your session. It is never processed for advertisements or exposed to external entities.
        </span>
      </div>

      {/* Filter Toolbar (Search, Mood, Tag, Calendar) */}
      <div className="glass-card" style={{ padding: '16px 20px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
          {/* Search */}
          <div style={{ flex: '1 1 200px', position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-input"
              placeholder="Search reflections or #tags..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ paddingLeft: '36px', fontSize: '0.85rem' }}
            />
          </div>

          {/* Date Filter */}
          <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '6px 12px', gap: '8px' }}>
            <Calendar size={14} style={{ color: 'var(--text-muted)' }} />
            <input
              type="date"
              value={selectedDateFilter}
              onChange={e => setSelectedDateFilter(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-primary)',
                fontSize: '0.825rem',
                fontFamily: 'inherit',
                outline: 'none',
                cursor: 'pointer'
              }}
            />
            {selectedDateFilter && (
              <button
                onClick={() => setSelectedDateFilter('')}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0 }}
                title="Clear date filter"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {/* Mood Filter */}
          <select
            className="form-input"
            value={selectedMoodFilter}
            onChange={e => setSelectedMoodFilter(e.target.value)}
            style={{ width: 'auto', fontSize: '0.85rem' }}
          >
            <option value="all">All Moods</option>
            {moodOptions.map(m => (
              <option key={m} value={m}>{m.charAt(0).toUpperCase() + m.slice(1)}</option>
            ))}
          </select>

          {/* Tag Filter */}
          <select
            className="form-input"
            value={selectedTagFilter}
            onChange={e => setSelectedTagFilter(e.target.value)}
            style={{ width: 'auto', fontSize: '0.85rem' }}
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
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
          Loading your journal entries...
        </div>
      ) : filteredJournals.length === 0 ? (
        <div className="glass-card" style={{ padding: '48px 24px', textAlign: 'center' }}>
          <FileText size={32} style={{ color: 'var(--text-muted)', margin: '0 auto 12px' }} />
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>
            No journal entries found
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '18px' }}>
            {searchQuery || selectedMoodFilter !== 'all' || selectedDateFilter
              ? 'Try relaxing your search or filter filters.'
              : 'Take a brief quiet moment to write your first reflection.'}
          </p>
          <button className="btn btn-primary btn-sm" onClick={handleOpenCreate}>
            <Plus size={14} /> Write First Reflection
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredJournals.map(entry => {
            const formattedDate = new Date(entry.createdAt).toLocaleDateString(undefined, {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            });

            return (
              <div
                key={entry.id}
                className="glass-card"
                style={{ padding: '24px', transition: 'transform 0.15s ease' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {entry.title || 'Untitled Reflection'}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={13} /> {formattedDate}
                      </span>
                      {entry.mood && (
                        <span style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: '6px',
                          background: 'rgba(56, 189, 248, 0.12)',
                          color: 'var(--cyan-accent)',
                          textTransform: 'uppercase'
                        }}>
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
                      title="Edit"
                    >
                      <Edit3 size={13} /> Edit
                    </button>
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() => handleDelete(entry.id)}
                      style={{ padding: '5px 10px', fontSize: '0.75rem', color: 'var(--text-muted)' }}
                      title="Delete"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <p style={{
                  fontSize: '0.9rem',
                  lineHeight: 1.6,
                  color: 'var(--text-secondary)',
                  whiteSpace: 'pre-wrap',
                  marginBottom: entry.tags?.length > 0 ? '14px' : 0
                }}>
                  {entry.content}
                </p>

                {/* Tags */}
                {entry.tags && entry.tags.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {entry.tags.map(t => (
                      <span
                        key={t}
                        onClick={() => setSelectedTagFilter(t)}
                        style={{
                          fontSize: '0.72rem',
                          background: 'var(--bg-input)',
                          border: '1px solid var(--border-color)',
                          color: 'var(--text-muted)',
                          padding: '2px 8px',
                          borderRadius: '6px',
                          cursor: 'pointer'
                        }}
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal Form */}
      {isFormOpen && (
        <div className="modal-overlay" onClick={() => setIsFormOpen(false)}>
          <div className="modal-dialog" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {editingId ? 'Edit Reflection' : 'New Journal Entry'}
              </h3>
              <button
                onClick={() => setIsFormOpen(false)}
                style={{ color: 'var(--text-muted)', background: 'transparent', border: 'none', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            {formError && (
              <div style={{ background: 'rgba(239, 68, 68, 0.12)', border: '1px solid #EF4444', borderRadius: '8px', padding: '10px 14px', color: '#EF4444', fontSize: '0.85rem', marginBottom: '16px' }}>
                {formError}
              </div>
            )}

            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Theme / Title (Optional)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Quiet Evening, Morning Clarity, Weekly Reflection"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Primary Felt Emotion</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {moodOptions.map(m => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        setMood(m);
                      }}
                      className={`btn btn-sm ${mood === m ? 'btn-primary' : 'btn-outline'}`}
                      style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                    >
                      {m.charAt(0).toUpperCase() + m.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tags */}
              <div className="form-group">
                <label className="form-label">Tags</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                  {AVAILABLE_TAGS.map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => handleToggleTag(t)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '6px',
                        fontSize: '0.75rem',
                        cursor: 'pointer',
                        border: '1px solid',
                        background: tags.includes(t) ? 'rgba(77, 212, 216, 0.15)' : 'var(--bg-input)',
                        borderColor: tags.includes(t) ? 'var(--cyan-accent)' : 'var(--border-color)',
                        color: tags.includes(t) ? 'var(--cyan-accent)' : 'var(--text-secondary)'
                      }}
                    >
                      #{t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Prompts Inspiration */}
              <div style={{ marginBottom: '14px' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                  Need a spark? Click a prompt to paste:
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {REFLECTION_PROMPTS.slice(0, 3).map((prompt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleApplyPrompt(prompt)}
                      style={{
                        background: 'rgba(255, 255, 255, 0.02)',
                        border: '1px dashed var(--border-color)',
                        borderRadius: '8px',
                        padding: '6px 10px',
                        fontSize: '0.78rem',
                        color: 'var(--text-secondary)',
                        textAlign: 'left',
                        cursor: 'pointer'
                      }}
                    >
                      💡 {prompt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Thought Content</label>
                <textarea
                  className="form-textarea"
                  rows={6}
                  placeholder="Write freely. Your thoughts remain private..."
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsFormOpen(false)}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : editingId ? 'Update Reflection' : 'Save Reflection (+10 XP)'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
