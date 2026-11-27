/**
 * MindSense Express API Server
 * ----------------------------------------------------
 * Security-hardened backend:
 *   - Helmet security headers
 *   - CORS restricted to FRONTEND_URL
 *   - JWT-based authentication (1-hour tokens)
 *   - bcrypt password hashing
 *   - Zod input validation
 *   - express-rate-limit on auth + global routes
 *   - CSRF protection via csrf-csrf (double-submit cookie)
 *   - No plaintext passwords, no user-ID tokens
 */

import crypto from 'crypto';
import zlib from 'zlib';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { db } from './db.js';
import { analyzeEmotion } from './services/emotionAnalyzer.js';
import { getSuggestionsForEmotion } from './services/suggestionsEngine.js';

// ─── Structured security logger (never logs passwords, tokens, or PII) ───────
function logSecurityEvent(event, meta = {}) {
  console.warn(JSON.stringify({
    ts: new Date().toISOString(),
    type: 'SECURITY_EVENT',
    event,
    ...meta
  }));
}

// ─── Startup secret validation ───────────────────────────────────────────────
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET || JWT_SECRET.length < 32) {
  console.error(
    '[MindSense] FATAL: JWT_SECRET env var must be set and at least 32 characters long.\n' +
    '           Generate one with: node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))"'
  );
  process.exit(1);
}

const NODE_ENV = process.env.NODE_ENV || 'development';
const IS_PROD  = NODE_ENV === 'production';
const PORT     = parseInt(process.env.PORT || '5001', 10);
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

// ─── App ─────────────────────────────────────────────────────────────────────
const app = express();
app.disable('x-powered-by');

// Trust reverse proxy in production (accurate client IP for rate-limit & req.secure)
if (IS_PROD) {
  app.set('trust proxy', 1);
  app.use((req, res, next) => {
    if (req.secure || req.headers['x-forwarded-proto'] === 'https') return next();
    return res.redirect(301, `https://${req.headers.host}${req.originalUrl}`);
  });
}

// ─── Security headers (Helmet) ───────────────────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc:  ["'self'"],
      styleSrc:   ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      imgSrc:     ["'self'", 'data:'],
      connectSrc: ["'self'"],
      fontSrc:    ["'self'", 'https://fonts.gstatic.com'],
      objectSrc:  ["'none'"],
      frameAncestors: ["'none'"]
    }
  },
  hsts: IS_PROD ? { maxAge: 31536000, includeSubDomains: true, preload: true } : false
}));

// ─── CORS ────────────────────────────────────────────────────────────────────
app.use(cors({
  origin: FRONTEND_URL,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token']
}));

// ─── Body parser (strict size limit) ─────────────────────────────────────────
app.use(express.json({ limit: '50kb' }));

// ─── Response timing, Cache-Control & lightweight Gzip compression ────────────
app.use((req, res, next) => {
  const startNs = process.hrtime.bigint();
  const origEnd = res.end;

  // Default private API responses to no-store; health can cache briefly
  if (req.path === '/api/health') {
    res.setHeader('Cache-Control', 'public, max-age=30');
  } else {
    res.setHeader('Cache-Control', 'no-store');
  }

  const acceptEnc = req.headers['accept-encoding'] || '';
  const origJson = res.json.bind(res);
  res.json = (body) => {
    const durMs = Number(process.hrtime.bigint() - startNs) / 1e6;
    res.setHeader('Server-Timing', `app;dur=${durMs.toFixed(1)}`);
    const payload = JSON.stringify(body);
    if (acceptEnc.includes('gzip') && payload.length > 1024) {
      const gz = zlib.gzipSync(payload);
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Vary', 'Accept-Encoding');
      return res.send(gz);
    }
    return origJson(body);
  };

  res.end = function (...args) {
    if (!res.headersSent) {
      const durMs = Number(process.hrtime.bigint() - startNs) / 1e6;
      res.setHeader('Server-Timing', `app;dur=${durMs.toFixed(1)}`);
    }
    return origEnd.apply(this, args);
  };
  next();
});

// ─── Rate limiters ────────────────────────────────────────────────────────────
// Global: 150 req / 1 min per IP
const globalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 150,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please slow down.' }
});

// Auth routes: 10 attempts / 15 min per IP
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logSecurityEvent('AUTH_RATE_LIMIT', { ip: req.ip, path: req.path });
    return res.status(429).json({ error: 'Too many authentication attempts. Please try again in 15 minutes.' });
  }
});

// Analyze: 30 req / 1 min per IP
const analyzeLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Analysis rate limit reached. Please wait a moment.' }
});

app.use(globalLimiter);
app.use('/api/auth/', authLimiter);

// ─── Cookie & CSRF helpers ────────────────────────────────────────────────────
function parseCookie(cookieHeader, name) {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key === name) {
      try {
        return decodeURIComponent(part.slice(idx + 1).trim());
      } catch {
        return part.slice(idx + 1).trim();
      }
    }
  }
  return null;
}

function setCsrfCookie(res, token) {
  const csrf = token || crypto.randomBytes(32).toString('hex');
  res.cookie('csrfToken', csrf, {
    httpOnly: false, // double-submit cookie must be readable by SPA to mirror in X-CSRF-Token
    secure: IS_PROD,
    sameSite: 'strict',
    maxAge: 60 * 60 * 1000
  });
  return csrf;
}

// Double-submit CSRF protection for state-changing requests authenticated via cookie
function verifyCsrf(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  // Pre-auth endpoints (login/register/guest/logout) issue or clear sessions
  if (req.path.startsWith('/api/auth/') && req.path !== '/api/auth/me') return next();

  const cookieSession = parseCookie(req.headers.cookie, 'session');
  // Only enforce CSRF when a session cookie is present (Bearer-only API clients are immune to CSRF)
  if (!cookieSession) return next();

  const cookieCsrf = parseCookie(req.headers.cookie, 'csrfToken');
  const headerCsrf = req.headers['x-csrf-token'];
  if (
    !cookieCsrf ||
    typeof headerCsrf !== 'string' ||
    cookieCsrf.length !== headerCsrf.length ||
    !crypto.timingSafeEqual(Buffer.from(cookieCsrf), Buffer.from(headerCsrf))
  ) {
    logSecurityEvent('CSRF_VALIDATION_FAILED', { ip: req.ip, method: req.method, path: req.path });
    return res.status(403).json({ error: 'Invalid or missing CSRF token' });
  }
  return next();
}

app.use(verifyCsrf);

// ─── JWT helpers & revocation store ───────────────────────────────────────────
// Tracks revoked JWT IDs (jti -> exp ms) until their natural 1h expiration
const revokedTokens = new Map();
setInterval(() => {
  const now = Date.now();
  for (const [jti, expMs] of revokedTokens.entries()) {
    if (expMs <= now) revokedTokens.delete(jti);
  }
}, 10 * 60 * 1000).unref();

function signToken(userId) {
  return jwt.sign(
    { sub: userId, jti: crypto.randomUUID() },
    JWT_SECRET,
    { expiresIn: '1h', algorithm: 'HS256' }
  );
}

function setCookieToken(res, token) {
  res.cookie('session', token, {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: 'strict',
    maxAge: 60 * 60 * 1000  // 1 hour
  });
  setCsrfCookie(res);
}

function extractToken(req) {
  const cookieToken = parseCookie(req.headers.cookie, 'session');
  if (cookieToken) return cookieToken;
  const authHeader = req.headers.authorization;
  if (authHeader && /^Bearer\s+/i.test(authHeader)) {
    return authHeader.replace(/^Bearer\s+/i, '').trim();
  }
  return null;
}

// ─── Auth middleware ──────────────────────────────────────────────────────────
function authenticate(req, res, next) {
  const token = extractToken(req);
  if (!token) return res.status(401).json({ error: 'Authentication required' });

  try {
    const payload = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
    if (payload.jti && revokedTokens.has(payload.jti)) {
      return res.status(401).json({ error: 'Session has been logged out. Please log in again.' });
    }
    const user = db.findUserById(payload.sub);
    if (!user) return res.status(401).json({ error: 'Session expired or user not found' });
    req.user = user;
    req.jwtPayload = payload;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session. Please log in again.' });
  }
}

// Optional auth — allows unauthenticated callers but populates req.user if valid token present
function optionalAuth(req, res, next) {
  const token = extractToken(req);
  if (token) {
    try {
      const payload = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
      if (!payload.jti || !revokedTokens.has(payload.jti)) {
        req.user = db.findUserById(payload.sub) || null;
      } else {
        req.user = null;
      }
    } catch {
      req.user = null;
    }
  }
  next();
}

// ─── Input validation schemas (Zod) ──────────────────────────────────────────
const RegisterSchema = z.object({
  name:     z.string().min(1, 'Name is required').max(100),
  email:    z.string().email('A valid email address is required').max(254),
  password: z.string()
              .min(8, 'Password must be at least 8 characters')
              .max(128)
              .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
              .regex(/[0-9]/, 'Password must contain at least one number')
});

const LoginSchema = z.object({
  email:    z.string().email().max(254),
  password: z.string().min(1).max(128)
});

const SettingsUpdateSchema = z.object({
  theme:                z.enum(['dark', 'light', 'system']).optional(),
  notificationsEnabled: z.boolean().optional(),
  notifications:        z.boolean().optional(),
  soundEnabled:         z.boolean().optional(),
  reducedMotion:        z.boolean().optional(),
  remindersEnabled:     z.boolean().optional()
});

const ActivityUpdateSchema = z.object({
  title:         z.string().min(1).max(200).optional(),
  description:   z.string().max(500).optional(),
  category:      z.string().max(50).optional(),
  scheduledDate: z.string().max(20).optional(),
  reminderTime:  z.string().max(20).nullable().optional(),
  completed:     z.boolean().optional(),
  skipped:       z.boolean().optional()
});

const ExercisePlanUpdateSchema = z.object({
  startingCapacity: z.number().finite().min(1).max(10000).optional(),
  currentLevel:     z.number().int().min(1).max(1000).optional(),
  currentSets:      z.number().int().min(1).max(50).optional(),
  currentReps:      z.number().int().min(1).max(1000).optional(),
  active:           z.boolean().optional()
});

const WorkoutSetSchema = z.object({
  setNumber:      z.number().int().min(1).max(50),
  targetValue:    z.number().finite().min(0).max(10000),
  completedValue: z.number().finite().min(0).max(10000),
  completed:      z.boolean()
});

const WorkoutCreateSchema = z.object({
  exercisePlanId: z.string().min(1).max(100),
  exerciseName:   z.string().min(1).max(100),
  date:           z.string().max(20).optional(),
  target:         z.string().max(50).optional(),
  completed:      z.boolean().optional(),
  difficulty:     z.number().int().min(1).max(10).optional(),
  feedback:       z.enum(['easy', 'comfortable', 'difficult', 'too_difficult']).nullable().optional(),
  sets:           z.array(WorkoutSetSchema).max(30).optional()
});

const WorkoutFeedbackSchema = z.object({
  feedback:         z.enum(['easy', 'comfortable', 'difficult', 'too_difficult']),
  adjustmentChoice: z.enum(['keep', 'increase', 'reduce', 'repeat']).nullable().optional()
});

const QuizCreateSchema = z.object({
  score:   z.number().finite().min(0).max(100).optional(),
  energy:  z.string().max(50).optional(),
  focus:   z.string().max(50).optional(),
  sleep:   z.string().max(50).optional(),
  stress:  z.string().max(50).optional(),
  summary: z.string().max(500).optional()
});

// ─── Health Check & CSRF Token ────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/csrf-token', (req, res) => {
  const existing = parseCookie(req.headers.cookie, 'csrfToken');
  const csrfToken = setCsrfCookie(res, existing);
  return res.json({ csrfToken });
});

// ─── Authentication Endpoints ─────────────────────────────────────────────────

// Register
app.post('/api/auth/register', async (req, res) => {
  const parsed = RegisterSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors.map(e => e.message).join(', ') });
  }
  const { name, email, password } = parsed.data;

  const existing = db.findUserByEmail(email);
  if (existing) {
    return res.status(400).json({ error: 'An account with this email already exists' });
  }

  try {
    const user = await db.createUser(name, email, password);
    const token = signToken(user.id);
    setCookieToken(res, token);
    return res.status(201).json({
      token,
      user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt }
    });
  } catch (err) {
    console.error('[Register error]', err);
    return res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  const parsed = LoginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  const { email, password } = parsed.data;

  const user = db.findUserByEmail(email);
  // Always run bcrypt to prevent timing-based user-enumeration
  const hashToCompare = user?.password || '$2b$12$invalidhashfortimingnormalizationXXXXXXXXXXXXXXXX';
  const match = await bcrypt.compare(password, hashToCompare);

  if (!user || !match) {
    logSecurityEvent('LOGIN_FAILED', { ip: req.ip });
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = signToken(user.id);
  setCookieToken(res, token);
  return res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt }
  });
});

// Guest session — issues a real short-lived JWT (1h), no hardcoded string bypass
app.post('/api/auth/guest', (req, res) => {
  const token = signToken('usr_guest_demo');
  setCookieToken(res, token);
  return res.json({
    token,
    user: { id: 'usr_guest_demo', name: 'Guest Explorer', email: 'guest@mindsense.local', isGuest: true }
  });
});

// Logout — revokes JWT and clears cookies
app.post('/api/auth/logout', (req, res) => {
  const token = extractToken(req);
  if (token) {
    try {
      const payload = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
      if (payload.jti) {
        revokedTokens.set(payload.jti, (payload.exp || 0) * 1000 || Date.now() + 3600000);
      }
    } catch {
      // Token already invalid/expired
    }
  }
  res.clearCookie('session', { httpOnly: true, secure: IS_PROD, sameSite: 'strict' });
  res.clearCookie('csrfToken', { httpOnly: false, secure: IS_PROD, sameSite: 'strict' });
  return res.json({ success: true });
});

// Me
app.get('/api/auth/me', authenticate, (req, res) => {
  const settings = db.getUserSettings(req.user.id);
  return res.json({
    user: {
      id:      req.user.id,
      name:    req.user.name,
      email:   req.user.email,
      isGuest: req.user.id === 'usr_guest_demo'
    },
    settings
  });
});

// ─── NLP Emotion Analysis ─────────────────────────────────────────────────────
app.post('/api/analyze', analyzeLimiter, optionalAuth, (req, res) => {
  const { text, inputType } = req.body;

  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    return res.status(400).json({ error: "Please write a few words about how you're feeling." });
  }
  if (text.trim().length < 4) {
    return res.status(400).json({ error: "Please write a little more so we can analyze it." });
  }
  if (text.length > 5000) {
    return res.status(400).json({ error: 'Please keep your entry under 5000 characters.' });
  }

  try {
    const analysis = analyzeEmotion(text);
    const suggestions = getSuggestionsForEmotion(analysis.emotion);

    // Strip internal debug data before sending to client
    const { pipeline: _pipeline, ...safeAnalysis } = analysis;

    return res.json({
      ...safeAnalysis,
      suggestions,
      inputType: inputType || 'text',
      analyzedAt: new Date().toISOString()
    });
  } catch (err) {
    console.error('[Emotion analysis error]', err);
    return res.status(500).json({ error: "We couldn't analyze this response right now. Please try again." });
  }
});

// ─── Check-in Endpoints ───────────────────────────────────────────────────────
app.get('/api/checkins', authenticate, (req, res) => {
  const days = req.query.days ? parseInt(req.query.days, 10) : null;
  if (days !== null && (isNaN(days) || days < 1 || days > 365)) {
    return res.status(400).json({ error: 'days must be between 1 and 365' });
  }
  const all = db.getUserCheckIns(req.user.id, days);
  const page = req.query.page ? Math.max(1, parseInt(req.query.page, 10) || 1) : null;
  const limit = req.query.limit ? Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 50)) : null;

  if (page && limit) {
    const start = (page - 1) * limit;
    const checkins = all.slice(start, start + limit);
    return res.json({ checkins, total: all.length, page, limit, hasMore: start + limit < all.length });
  }
  return res.json({ checkins: all, total: all.length });
});

app.post('/api/checkins', authenticate, (req, res) => {
  const { text, inputType, detectedEmotion, confidence, probabilities, explanation } = req.body;

  if (!detectedEmotion) {
    return res.status(400).json({ error: 'Detected emotion is required to save a check-in' });
  }
  if (text && text.length > 5000) {
    return res.status(400).json({ error: 'Check-in text must be under 5000 characters' });
  }

  const checkin = db.addCheckIn(req.user.id, {
    text: (text || '').slice(0, 5000),
    inputType: inputType || 'text',
    detectedEmotion,
    confidence: confidence || 0.8,
    probabilities: probabilities || {},
    explanation: (explanation || '').slice(0, 1000)
  });
  return res.status(201).json({ checkin });
});

app.delete('/api/checkins/:id', authenticate, (req, res) => {
  const deleted = db.deleteCheckIn(req.user.id, req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Check-in not found' });
  return res.json({ success: true, message: 'Check-in removed' });
});

// ─── Journal Endpoints ────────────────────────────────────────────────────────
app.get('/api/journals', authenticate, (req, res) => {
  const all = db.getUserJournals(req.user.id);
  const page = req.query.page ? Math.max(1, parseInt(req.query.page, 10) || 1) : null;
  const limit = req.query.limit ? Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 50)) : null;

  if (page && limit) {
    const start = (page - 1) * limit;
    const journals = all.slice(start, start + limit);
    return res.json({ journals, total: all.length, page, limit, hasMore: start + limit < all.length });
  }
  return res.json({ journals: all, total: all.length });
});

app.post('/api/journals', authenticate, (req, res) => {
  const { title, content, mood, tags } = req.body;

  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'Journal content cannot be empty' });
  }
  if (content.length > 10000) {
    return res.status(400).json({ error: 'Journal content must be under 10,000 characters' });
  }
  if (title && title.length > 200) {
    return res.status(400).json({ error: 'Title must be under 200 characters' });
  }
  if (tags && (!Array.isArray(tags) || tags.length > 20)) {
    return res.status(400).json({ error: 'Tags must be an array of at most 20 items' });
  }

  const entry = db.addJournal(req.user.id, { title, content, mood, tags });
  return res.status(201).json({ journal: entry });
});

app.put('/api/journals/:id', authenticate, (req, res) => {
  const { title, content, mood, tags } = req.body;
  if (content && content.length > 10000) {
    return res.status(400).json({ error: 'Journal content must be under 10,000 characters' });
  }
  const updated = db.updateJournal(req.user.id, req.params.id, { title, content, mood, tags });
  if (!updated) return res.status(404).json({ error: 'Journal entry not found' });
  return res.json({ journal: updated });
});

app.delete('/api/journals/:id', authenticate, (req, res) => {
  const deleted = db.deleteJournal(req.user.id, req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Journal entry not found' });
  return res.json({ success: true, message: 'Journal entry deleted' });
});

// ─── Settings & Privacy ───────────────────────────────────────────────────────
app.get('/api/settings', authenticate, (req, res) => {
  return res.json({ settings: db.getUserSettings(req.user.id) });
});

app.put('/api/settings', authenticate, (req, res) => {
  const parsed = SettingsUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors.map(e => e.message).join(', ') });
  }
  const payload = { ...parsed.data };
  if (payload.notifications !== undefined && payload.notificationsEnabled === undefined) {
    payload.notificationsEnabled = payload.notifications;
  }
  const updated = db.updateUserSettings(req.user.id, payload);
  return res.json({ settings: updated });
});

app.post('/api/settings/delete-data', authenticate, (req, res) => {
  // Prevent guest account self-deletion
  if (req.user.id === 'usr_guest_demo') {
    return res.status(403).json({ error: 'Guest data cannot be deleted' });
  }
  logSecurityEvent('USER_DATA_DELETED', { ip: req.ip, userId: req.user.id });
  const result = db.deleteUserData(req.user.id);
  return res.json(result);
});

// ─── Insights ─────────────────────────────────────────────────────────────────
app.get('/api/insights', authenticate, (req, res) => {
  const checkins = db.getUserCheckIns(req.user.id);

  if (checkins.length < 3) {
    return res.json({
      hasEnoughData: false,
      currentCount: checkins.length,
      minimumRequired: 3,
      message: 'You need a few more check-ins before meaningful trends can be shown.'
    });
  }

  const counts = {};
  let totalConfidence = 0;
  let voiceCount = 0;
  let textCount = 0;
  const weekdayCounts = { weekday: 0, weekend: 0 };
  const weekdayEmotions = { weekday: {}, weekend: {} };

  checkins.forEach(c => {
    counts[c.detectedEmotion] = (counts[c.detectedEmotion] || 0) + 1;
    totalConfidence += (c.confidence || 0.8);
    if (c.inputType === 'voice') voiceCount++; else textCount++;

    const day = new Date(c.createdAt).getDay();
    const bucket = (day === 0 || day === 6) ? 'weekend' : 'weekday';
    weekdayCounts[bucket]++;
    weekdayEmotions[bucket][c.detectedEmotion] = (weekdayEmotions[bucket][c.detectedEmotion] || 0) + 1;
  });

  let topEmotion = 'calm';
  let topCount = 0;
  for (const [emo, count] of Object.entries(counts)) {
    if (count > topCount) { topCount = count; topEmotion = emo; }
  }

  const topEmotionPercentage = Math.round((topCount / checkins.length) * 100);
  const avgConfidence = Math.round((totalConfidence / checkins.length) * 100);
  const now = new Date();
  const past7Days = checkins.filter(c => (now - new Date(c.createdAt)) / 86400000 <= 7);

  const observations = [
    `"${topEmotion.charAt(0).toUpperCase() + topEmotion.slice(1)}" was your most frequent detected emotion (${topEmotionPercentage}% of recent check-ins).`,
    `You completed ${past7Days.length} check-in${past7Days.length === 1 ? '' : 's'} over the past 7 days.`,
    weekdayCounts.weekday > 0 && weekdayCounts.weekend > 0
      ? 'Your emotional patterns show healthy variety between weekdays and weekends.'
      : 'Regular daily check-ins help illuminate steady patterns across routine and rest days.'
  ];

  return res.json({
    hasEnoughData: true,
    totalCheckins: checkins.length,
    past7DaysCount: past7Days.length,
    topEmotion,
    topEmotionPercentage,
    avgConfidence,
    emotionDistribution: counts,
    inputMethodDistribution: { text: textCount, voice: voiceCount },
    observations
  });
});

// ─── Activities / My Day Missions ─────────────────────────────────────────────
app.get('/api/activities', authenticate, (req, res) => {
  const date = req.query.date || null;
  return res.json({ activities: db.getUserActivities(req.user.id, date) });
});

app.post('/api/activities', authenticate, (req, res) => {
  const { title, category, description, scheduledDate, reminderTime } = req.body;
  if (!title || !title.trim()) return res.status(400).json({ error: 'Activity title is required' });
  if (title.length > 200)      return res.status(400).json({ error: 'Title must be under 200 characters' });
  const activity = db.addActivity(req.user.id, { title, category, description, scheduledDate, reminderTime });
  return res.status(201).json({ activity });
});

app.put('/api/activities/:id', authenticate, (req, res) => {
  const parsed = ActivityUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors.map(e => e.message).join(', ') });
  }
  const updated = db.updateActivity(req.user.id, req.params.id, parsed.data);
  if (!updated) return res.status(404).json({ error: 'Activity not found' });
  return res.json({ activity: updated });
});

app.patch('/api/activities/:id/toggle', authenticate, (req, res) => {
  const toggled = db.toggleActivity(req.user.id, req.params.id);
  if (!toggled) return res.status(404).json({ error: 'Activity not found' });
  return res.json({ activity: toggled });
});

app.patch('/api/activities/:id/skip', authenticate, (req, res) => {
  const skipped = db.skipActivity(req.user.id, req.params.id);
  if (!skipped) return res.status(404).json({ error: 'Activity not found' });
  return res.json({ activity: skipped });
});

app.delete('/api/activities/:id', authenticate, (req, res) => {
  const deleted = db.deleteActivity(req.user.id, req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Activity not found' });
  return res.json({ success: true, message: 'Activity deleted' });
});

// ─── Exercise Plans ───────────────────────────────────────────────────────────
app.get('/api/exercise-plans', authenticate, (req, res) => {
  return res.json({ plans: db.getUserExercisePlans(req.user.id) });
});

app.post('/api/exercise-plans', authenticate, (req, res) => {
  const { exerciseName, unit, startingCapacity } = req.body;
  if (!exerciseName) return res.status(400).json({ error: 'Exercise name required' });
  if (exerciseName.length > 100) return res.status(400).json({ error: 'Exercise name too long' });
  const plan = db.createExercisePlan(req.user.id, { exerciseName, unit, startingCapacity });
  return res.status(201).json({ plan });
});

app.put('/api/exercise-plans/:id', authenticate, (req, res) => {
  const parsed = ExercisePlanUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors.map(e => e.message).join(', ') });
  }
  const plan = db.updateExercisePlan(req.user.id, req.params.id, parsed.data);
  if (!plan) return res.status(404).json({ error: 'Plan not found' });
  return res.json({ plan });
});

app.delete('/api/exercise-plans/:id', authenticate, (req, res) => {
  const deleted = db.deleteExercisePlan(req.user.id, req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Plan not found' });
  return res.json({ success: true, message: 'Exercise plan removed' });
});

// ─── Workout Sessions ─────────────────────────────────────────────────────────
app.get('/api/workouts', authenticate, (req, res) => {
  const date = req.query.date || null;
  return res.json({ sessions: db.getUserWorkoutSessions(req.user.id, date) });
});

app.post('/api/workouts', authenticate, (req, res) => {
  const parsed = WorkoutCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors.map(e => e.message).join(', ') });
  }
  const session = db.saveWorkoutSession(req.user.id, parsed.data);
  if (!session) return res.status(404).json({ error: 'Exercise plan not found' });
  return res.status(201).json({ session });
});

app.patch('/api/workouts/:id/feedback', authenticate, (req, res) => {
  const parsed = WorkoutFeedbackSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors.map(e => e.message).join(', ') });
  }
  const result = db.updateWorkoutSessionFeedback(req.user.id, req.params.id, parsed.data);
  if (!result) return res.status(404).json({ error: 'Workout session not found' });
  return res.json(result);
});

// ─── Daily Quiz ───────────────────────────────────────────────────────────────
app.get('/api/quiz', authenticate, (req, res) => {
  return res.json({ results: db.getUserQuizResults(req.user.id) });
});

app.post('/api/quiz', authenticate, (req, res) => {
  const parsed = QuizCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors.map(e => e.message).join(', ') });
  }
  const result = db.saveQuizResult(req.user.id, parsed.data);
  return res.status(201).json({ quizResult: result });
});

// ─── Global error handler ─────────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Malformed JSON payload' });
  }
  console.error('[MindSense Server Error]', err);
  // Never leak stack traces or internal messages to clients in production
  return res.status(err.status || 500).json({
    error: IS_PROD ? 'Internal server error' : (err.message || 'Internal server error')
  });
});

// ─── Start ────────────────────────────────────────────────────────────────────
const HOST = process.env.HOST || (IS_PROD ? '0.0.0.0' : '127.0.0.1');
app.listen(PORT, HOST, () => {
  console.log(`[MindSense API] running on http://${HOST}:${PORT} (${NODE_ENV})`);
});
