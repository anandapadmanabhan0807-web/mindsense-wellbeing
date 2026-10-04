/**
 * MindSense Express API Server
 * ----------------------------------------------------
 * Emotional Self-Awareness API Server
 */

import express from 'express';
import cors from 'cors';
import { db } from './db.js';
import { analyzeEmotion } from './services/emotionAnalyzer.js';
import { getSuggestionsForEmotion } from './services/suggestionsEngine.js';

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Simple auth middleware reading user ID from Authorization header
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: 'Authorization header required' });
  }

  // Token format: "Bearer usr_..." or "Bearer guest"
  const token = authHeader.replace(/^Bearer\s+/i, '');
  if (!token) {
    return res.status(401).json({ error: 'Invalid token format' });
  }

  if (token === 'guest' || token === 'usr_guest_demo') {
    req.user = { id: 'usr_guest_demo', name: 'Guest Explorer', email: 'guest@mindsense.local' };
    return next();
  }

  const user = db.findUserById(token);
  if (!user) {
    return res.status(401).json({ error: 'Session expired or user not found' });
  }

  req.user = user;
  next();
}

// Optional auth (allows unauthenticated callers or guest)
function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader) {
    const token = authHeader.replace(/^Bearer\s+/i, '');
    if (token === 'guest' || token === 'usr_guest_demo') {
      req.user = { id: 'usr_guest_demo', name: 'Guest Explorer', email: 'guest@mindsense.local' };
    } else {
      req.user = db.findUserById(token) || null;
    }
  }
  next();
}

// ----------------------------------------------------
// Health Check
// ----------------------------------------------------
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    application: 'MindSense',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    nlpEngine: 'MindSense Affective NLP Lexicon Engine'
  });
});

// ----------------------------------------------------
// Authentication Endpoints
// ----------------------------------------------------
app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Name is required' });
  }
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'A valid email address is required' });
  }
  if (!password || password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  const existing = db.findUserByEmail(email);
  if (existing) {
    return res.status(400).json({ error: 'An account with this email already exists' });
  }

  const user = db.createUser(name, email, password);
  res.status(201).json({
    token: user.id,
    user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt }
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = db.findUserByEmail(email);
  if (!user || user.password !== password) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  res.json({
    token: user.id,
    user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt }
  });
});

app.post('/api/auth/guest', (req, res) => {
  res.json({
    token: 'usr_guest_demo',
    user: { id: 'usr_guest_demo', name: 'Guest Explorer', email: 'guest@mindsense.local', isGuest: true }
  });
});

app.get('/api/auth/me', authenticate, (req, res) => {
  const settings = db.getUserSettings(req.user.id);
  res.json({
    user: { id: req.user.id, name: req.user.name, email: req.user.email, isGuest: req.user.id === 'usr_guest_demo' },
    settings
  });
});

// ----------------------------------------------------
// NLP Emotion Analysis Endpoint
// ----------------------------------------------------
app.post('/api/analyze', optionalAuth, (req, res) => {
  const { text, inputType } = req.body;

  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    return res.status(400).json({ error: "Please write a few words about how you're feeling." });
  }

  if (text.trim().length < 4) {
    return res.status(400).json({ error: "Please write a little more about how you're feeling so we can analyze it." });
  }

  try {
    const analysis = analyzeEmotion(text);
    const suggestions = getSuggestionsForEmotion(analysis.emotion);

    res.json({
      ...analysis,
      suggestions,
      inputType: inputType || 'text',
      analyzedAt: new Date().toISOString()
    });
  } catch (err) {
    console.error('Emotion analysis error:', err);
    res.status(500).json({ error: "We couldn't analyze this response right now. Please try again." });
  }
});

// ----------------------------------------------------
// Check-in Endpoints
// ----------------------------------------------------
app.get('/api/checkins', authenticate, (req, res) => {
  const days = req.query.days ? parseInt(req.query.days, 10) : null;
  const checkins = db.getUserCheckIns(req.user.id, days);
  res.json({ checkins });
});

app.post('/api/checkins', authenticate, (req, res) => {
  const { text, inputType, detectedEmotion, confidence, probabilities, explanation } = req.body;

  if (!detectedEmotion) {
    return res.status(400).json({ error: 'Detected emotion is required to save a check-in' });
  }

  const checkin = db.addCheckIn(req.user.id, {
    text: text || '',
    inputType: inputType || 'text',
    detectedEmotion,
    confidence: confidence || 0.8,
    probabilities: probabilities || {},
    explanation: explanation || ''
  });

  res.status(201).json({ checkin });
});

app.delete('/api/checkins/:id', authenticate, (req, res) => {
  const deleted = db.deleteCheckIn(req.user.id, req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: 'Check-in not found' });
  }
  res.json({ success: true, message: 'Check-in removed' });
});

// ----------------------------------------------------
// Mood Journal Endpoints
// ----------------------------------------------------
app.get('/api/journals', authenticate, (req, res) => {
  const journals = db.getUserJournals(req.user.id);
  res.json({ journals });
});

app.post('/api/journals', authenticate, (req, res) => {
  const { title, content, mood, tags } = req.body;

  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'Journal content cannot be empty' });
  }

  const entry = db.addJournal(req.user.id, { title, content, mood, tags });
  res.status(201).json({ journal: entry });
});

app.put('/api/journals/:id', authenticate, (req, res) => {
  const { title, content, mood, tags } = req.body;
  const updated = db.updateJournal(req.user.id, req.params.id, { title, content, mood, tags });
  if (!updated) {
    return res.status(404).json({ error: 'Journal entry not found' });
  }
  res.json({ journal: updated });
});

app.delete('/api/journals/:id', authenticate, (req, res) => {
  const deleted = db.deleteJournal(req.user.id, req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: 'Journal entry not found' });
  }
  res.json({ success: true, message: 'Journal entry deleted' });
});

// ----------------------------------------------------
// User Settings & Privacy Endpoints
// ----------------------------------------------------
app.get('/api/settings', authenticate, (req, res) => {
  const settings = db.getUserSettings(req.user.id);
  res.json({ settings });
});

app.put('/api/settings', authenticate, (req, res) => {
  const updated = db.updateUserSettings(req.user.id, req.body);
  res.json({ settings: updated });
});

app.post('/api/settings/delete-data', authenticate, (req, res) => {
  const result = db.deleteUserData(req.user.id);
  res.json(result);
});

// ----------------------------------------------------
// Insights Endpoint (Real data-driven calculations with gating)
// ----------------------------------------------------
app.get('/api/insights', authenticate, (req, res) => {
  const checkins = db.getUserCheckIns(req.user.id);

  // Require at least 3 check-ins for meaningful trends
  if (checkins.length < 3) {
    return res.json({
      hasEnoughData: false,
      currentCount: checkins.length,
      minimumRequired: 3,
      message: 'You need a few more check-ins before meaningful trends can be shown.'
    });
  }

  // Tally emotions
  const counts = {};
  let totalConfidence = 0;
  let voiceCount = 0;
  let textCount = 0;

  const weekdayCounts = { weekday: 0, weekend: 0 };
  const weekdayEmotions = { weekday: {}, weekend: {} };

  checkins.forEach(c => {
    counts[c.detectedEmotion] = (counts[c.detectedEmotion] || 0) + 1;
    totalConfidence += (c.confidence || 0.8);
    if (c.inputType === 'voice') voiceCount++;
    else textCount++;

    const date = new Date(c.createdAt);
    const day = date.getDay(); // 0 is Sun, 6 is Sat
    const isWeekend = day === 0 || day === 6;
    const bucket = isWeekend ? 'weekend' : 'weekday';

    weekdayCounts[bucket]++;
    weekdayEmotions[bucket][c.detectedEmotion] = (weekdayEmotions[bucket][c.detectedEmotion] || 0) + 1;
  });

  // Top emotion
  let topEmotion = 'calm';
  let topCount = 0;
  for (const [emo, count] of Object.entries(counts)) {
    if (count > topCount) {
      topCount = count;
      topEmotion = emo;
    }
  }

  const topEmotionPercentage = Math.round((topCount / checkins.length) * 100);
  const avgConfidence = Math.round((totalConfidence / checkins.length) * 100);

  // Recent 7-day streak
  const now = new Date();
  const past7Days = checkins.filter(c => {
    const diffDays = (now - new Date(c.createdAt)) / (1000 * 60 * 60 * 24);
    return diffDays <= 7;
  });

  const observations = [
    `"${topEmotion.charAt(0).toUpperCase() + topEmotion.slice(1)}" was your most frequent detected emotion (${topEmotionPercentage}% of recent check-ins).`,
    `You completed ${past7Days.length} check-in${past7Days.length === 1 ? '' : 's'} over the past 7 days.`,
    weekdayCounts.weekday > 0 && weekdayCounts.weekend > 0
      ? 'Your emotional patterns show healthy variety between weekdays and weekends.'
      : 'Regular daily check-ins help illuminate steady patterns across routine and rest days.'
  ];

  res.json({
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

// ----------------------------------------------------
// Section 1 & 10: User-controlled Daily Missions / Activities
// ----------------------------------------------------
app.get('/api/activities', authenticate, (req, res) => {
  const date = req.query.date || null;
  const activities = db.getUserActivities(req.user.id, date);
  res.json({ activities });
});

app.post('/api/activities', authenticate, (req, res) => {
  const { title, category, description, scheduledDate, reminderTime } = req.body;
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Activity title is required' });
  }
  const activity = db.addActivity(req.user.id, { title, category, description, scheduledDate, reminderTime });
  res.status(201).json({ activity });
});

app.put('/api/activities/:id', authenticate, (req, res) => {
  const updated = db.updateActivity(req.user.id, req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Activity not found' });
  res.json({ activity: updated });
});

app.patch('/api/activities/:id/toggle', authenticate, (req, res) => {
  const toggled = db.toggleActivity(req.user.id, req.params.id);
  if (!toggled) return res.status(404).json({ error: 'Activity not found' });
  res.json({ activity: toggled });
});

app.patch('/api/activities/:id/skip', authenticate, (req, res) => {
  const skipped = db.skipActivity(req.user.id, req.params.id);
  if (!skipped) return res.status(404).json({ error: 'Activity not found' });
  res.json({ activity: skipped });
});

app.delete('/api/activities/:id', authenticate, (req, res) => {
  const deleted = db.deleteActivity(req.user.id, req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Activity not found' });
  res.json({ success: true, message: 'Activity deleted' });
});

// ----------------------------------------------------
// Section 3-6: Personalized Exercise Plans & Capacities
// ----------------------------------------------------
app.get('/api/exercise-plans', authenticate, (req, res) => {
  const plans = db.getUserExercisePlans(req.user.id);
  res.json({ plans });
});

app.post('/api/exercise-plans', authenticate, (req, res) => {
  const { exerciseName, unit, startingCapacity } = req.body;
  if (!exerciseName) return res.status(400).json({ error: 'Exercise name required' });
  const plan = db.createExercisePlan(req.user.id, { exerciseName, unit, startingCapacity });
  res.status(201).json({ plan });
});

app.put('/api/exercise-plans/:id', authenticate, (req, res) => {
  const plan = db.updateExercisePlan(req.user.id, req.params.id, req.body);
  if (!plan) return res.status(404).json({ error: 'Plan not found' });
  res.json({ plan });
});

app.delete('/api/exercise-plans/:id', authenticate, (req, res) => {
  const deleted = db.deleteExercisePlan(req.user.id, req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Plan not found' });
  res.json({ success: true, message: 'Exercise plan removed' });
});

// ----------------------------------------------------
// Section 7-8: Daily Workout Sessions & Feedback
// ----------------------------------------------------
app.get('/api/workouts', authenticate, (req, res) => {
  const date = req.query.date || null;
  const sessions = db.getUserWorkoutSessions(req.user.id, date);
  res.json({ sessions });
});

app.post('/api/workouts', authenticate, (req, res) => {
  const session = db.saveWorkoutSession(req.user.id, req.body);
  res.status(201).json({ session });
});

app.patch('/api/workouts/:id/feedback', authenticate, (req, res) => {
  const { feedback, adjustmentChoice } = req.body;
  const result = db.updateWorkoutSessionFeedback(req.user.id, req.params.id, { feedback, adjustmentChoice });
  if (!result) return res.status(404).json({ error: 'Workout session not found' });
  res.json(result);
});

// ----------------------------------------------------
// Section 15-16: Gamification, XP & Streaks
// ----------------------------------------------------
app.get('/api/gamification', authenticate, (req, res) => {
  const gamification = db.getUserGamification(req.user.id);
  res.json({ gamification });
});

app.post('/api/gamification/add-xp', authenticate, (req, res) => {
  const { amount, reason } = req.body;
  const result = db.addXP(req.user.id, Number(amount) || 5, reason);
  const gamification = db.getUserGamification(req.user.id);
  res.json({ ...result, gamification });
});

// ----------------------------------------------------
// Section 12: Daily Quiz / Self-Reflection Quiz
// ----------------------------------------------------
app.get('/api/quiz', authenticate, (req, res) => {
  const results = db.getUserQuizResults(req.user.id);
  res.json({ results });
});

app.post('/api/quiz', authenticate, (req, res) => {
  const result = db.saveQuizResult(req.user.id, req.body);
  res.status(201).json({ quizResult: result });
});

// ----------------------------------------------------
// Section 13: Mini Games ("Mental Break")
// ----------------------------------------------------
app.get('/api/games', authenticate, (req, res) => {
  const scores = db.getUserGameScores(req.user.id);
  res.json({ scores });
});

app.post('/api/games', authenticate, (req, res) => {
  const { game, score, time } = req.body;
  if (!game) return res.status(400).json({ error: 'Game identifier required' });
  const result = db.saveGameScore(req.user.id, { game, score: Number(score) || 0, time });
  res.status(201).json({ score: result });
});

// Global Error Handler (Graceful JSON response for malformed bodies and server errors)
app.use((err, req, res, _next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Malformed JSON payload provided' });
  }
  console.error('[MindSense Server Error]', err);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

// Start Express server
app.listen(PORT, () => {
  console.log(`[MindSense API Server] running on http://localhost:${PORT}`);
});
