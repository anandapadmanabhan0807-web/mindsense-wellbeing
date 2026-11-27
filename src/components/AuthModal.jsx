import React, { useState, useEffect } from 'react';
import { X, Lock, Mail, User as UserIcon, ArrowRight, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import Logo from './Logo.jsx';
import { api } from '../api/client.js';

/**
 * Password strength helper.
 * Returns { score: 0-4, label, color }
 */
function evaluatePassword(pwd) {
  if (!pwd) return { score: 0, label: '', color: 'transparent' };
  let score = 0;
  if (pwd.length >= 8)                    score++;
  if (pwd.length >= 12)                   score++;
  if (/[A-Z]/.test(pwd))                 score++;
  if (/[0-9]/.test(pwd))                 score++;
  if (/[^A-Za-z0-9]/.test(pwd))          score++;

  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
  const colors = ['transparent', '#ef4444', '#f97316', '#eab308', '#22c55e', '#16a34a'];
  return { score, label: labels[Math.min(score, 5)], color: colors[Math.min(score, 5)] };
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess, initialMode = 'login' }) {
  const [mode,     setMode]     = useState(initialMode);
  const [name,     setName]     = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPwd,  setShowPwd]  = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode || 'login');
      setError('');
      setName('');
      setEmail('');
      setPassword('');
      setShowPwd(false);
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const pwdStrength = mode === 'register' ? evaluatePassword(password) : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // ── Client-side validation ──────────────────────────────────────────────
    if (mode === 'register' && !name.trim()) {
      setError('Please provide your full name.');
      return;
    }
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (mode === 'register') {
      if (!password || password.length < 8) {
        setError('Password must be at least 8 characters.');
        return;
      }
      if (!/[A-Z]/.test(password)) {
        setError('Password must contain at least one uppercase letter.');
        return;
      }
      if (!/[0-9]/.test(password)) {
        setError('Password must contain at least one number.');
        return;
      }
    } else {
      if (!password || password.length < 1) {
        setError('Password is required.');
        return;
      }
    }

    setLoading(true);
    try {
      const res = mode === 'register'
        ? await api.register(name, email, password)
        : await api.login(email, password);

      if (res && res.user) {
        onAuthSuccess(res.user);
        onClose();
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleGuest = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.continueAsGuest();
      if (res && res.user) {
        if (res.token) api.setToken(res.token);
        onAuthSuccess(res.user);
        onClose();
      } else {
        setError('Unable to initialize guest workspace. Please try again.');
      }
    } catch (err) {
      // Only show error for real auth failures (wrong credentials etc.),
      // not for missing backend — the API client handles offline fallback.
      if (err?.isHttpError && err?.status !== 404) {
        setError(err.message || 'Unable to initialize guest workspace.');
      } else {
        // Unexpected failure — try one more time with a direct offline guest
        try {
          const fallback = { token: null, user: { id: 'usr_guest_demo', name: 'Guest User', email: 'guest@mindsense.local', isGuest: true } };
          onAuthSuccess(fallback.user);
          onClose();
        } catch {
          setError('Unable to initialize guest workspace. Please try again.');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-dialog" onClick={e => e.stopPropagation()} style={{ maxWidth: '430px' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '22px' }}>
          <Logo size={30} />
          <button onClick={onClose} style={{ color: 'var(--text-muted)', padding: '6px', borderRadius: '8px' }} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div style={{ marginBottom: '22px' }}>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            {mode === 'login' ? 'Sign in to MindSense' : 'Create your workspace'}
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            {mode === 'login'
              ? 'Access your mood history, private journal, and daily plan.'
              : 'Set up an isolated local account for your well-being records.'}
          </p>
        </div>

        {/* Error banner */}
        {error && (
          <div style={{
            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: 'var(--radius-sm)', padding: '10px 14px',
            color: '#EF4444', fontSize: '0.84rem', marginBottom: '16px'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {/* Name (register only) */}
          {mode === 'register' && (
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text" className="form-input"
                  placeholder="Your name"
                  value={name} onChange={e => setName(e.target.value)}
                  style={{ paddingLeft: '38px' }}
                  autoComplete="name"
                />
                <UserIcon size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              </div>
            </div>
          )}

          {/* Email */}
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <input
                type="email" className="form-input"
                placeholder="name@company.com"
                value={email} onChange={e => setEmail(e.target.value)}
                style={{ paddingLeft: '38px' }}
                autoComplete={mode === 'login' ? 'email' : 'email'}
              />
              <Mail size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            </div>
          </div>

          {/* Password */}
          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPwd ? 'text' : 'password'}
                className="form-input"
                placeholder={mode === 'register' ? 'Min 8 chars, 1 uppercase, 1 number' : 'Your password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                style={{ paddingLeft: '38px', paddingRight: '38px' }}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
              <Lock size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <button
                type="button"
                onClick={() => setShowPwd(v => !v)}
                style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer', padding: '2px' }}
                aria-label={showPwd ? 'Hide password' : 'Show password'}
              >
                {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>

            {/* Password strength bar (register only) */}
            {mode === 'register' && password.length > 0 && (
              <div style={{ marginTop: '6px' }}>
                <div style={{ height: '4px', borderRadius: '2px', background: 'var(--border-color)', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    width: `${(pwdStrength.score / 5) * 100}%`,
                    background: pwdStrength.color,
                    transition: 'width 0.3s, background 0.3s'
                  }} />
                </div>
                <span style={{ fontSize: '0.75rem', color: pwdStrength.color, marginTop: '3px', display: 'block' }}>
                  {pwdStrength.label}
                </span>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '11px', marginTop: '6px' }}
            disabled={loading}
          >
            {loading ? <span className="spinner" style={{ width: '18px', height: '18px' }} /> : (
              <>
                {mode === 'login' ? 'Sign In' : 'Create Account'}
                <ArrowRight size={15} />
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '18px 0', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
          <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }} />
          <span>OR</span>
          <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }} />
        </div>

        {/* Guest */}
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleGuest}
          style={{ width: '100%', padding: '10px' }}
          disabled={loading}
        >
          <ShieldCheck size={15} style={{ color: 'var(--cyan-accent)' }} />
          Continue as Guest
        </button>

        {/* Mode switcher */}
        <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
          {mode === 'login' ? (
            <>
              New to MindSense?{' '}
              <button type="button" onClick={() => { setMode('register'); setError(''); }} style={{ color: 'var(--primary-blue)', fontWeight: 600 }}>
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button type="button" onClick={() => { setMode('login'); setError(''); }} style={{ color: 'var(--primary-blue)', fontWeight: 600 }}>
                Sign in
              </button>
            </>
          )}
        </div>

      </div>
    </div>
  );
}
