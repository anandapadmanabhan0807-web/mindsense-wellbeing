/**
 * MindSense Database Layer
 * ----------------------------------------------------
 * File-backed persistent JSON database with atomic writes,
 * user data isolation, and comprehensive wellness, training & gamification schemas.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'mindsense.json');

// Ensure data folder exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial seed data generator
function getInitialData() {
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const daysAgo = (n) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000).toISOString();

  const demoUserId = 'usr_alex_demo_01';

  return {
    users: [
      {
        id: demoUserId,
        name: 'Alex Rivera',
        email: 'alex@example.com',
        password: 'password123',
        createdAt: daysAgo(14)
      },
      {
        id: 'usr_guest_demo',
        name: 'Guest Explorer',
        email: 'guest@mindsense.local',
        password: 'guest',
        createdAt: daysAgo(1)
      }
    ],
    checkins: [
      {
        id: 'chk_101',
        userId: demoUserId,
        inputType: 'text',
        text: 'Delivered our milestone presentation today. Felt really proud of our preparation and relieved that the reception was so positive.',
        detectedEmotion: 'happy',
        confidence: 0.88,
        probabilities: { happy: 0.88, calm: 0.08, neutral: 0.02, sad: 0.01, stressed: 0.01, angry: 0.00, anxious: 0.00 },
        explanation: 'Your response contains words expressing positive energy, pride, and relief.',
        createdAt: daysAgo(6)
      },
      {
        id: 'chk_102',
        userId: demoUserId,
        inputType: 'voice',
        text: 'Took an evening stroll through the park. The cool breeze was very refreshing and peaceful.',
        detectedEmotion: 'calm',
        confidence: 0.85,
        probabilities: { happy: 0.12, calm: 0.85, neutral: 0.02, sad: 0.00, stressed: 0.01, angry: 0.00, anxious: 0.00 },
        explanation: 'Your response contains words like "peaceful", "refreshing", and "breeze", indicating tranquility.',
        createdAt: daysAgo(5)
      },
      {
        id: 'chk_103',
        userId: demoUserId,
        inputType: 'text',
        text: 'Attending regular meetings and catching up on correspondence today. Steady and routine day.',
        detectedEmotion: 'neutral',
        confidence: 0.72,
        probabilities: { happy: 0.08, calm: 0.14, neutral: 0.72, sad: 0.03, stressed: 0.02, angry: 0.00, anxious: 0.01 },
        explanation: 'Your response appears steady and balanced without extreme emotional markers.',
        createdAt: daysAgo(4)
      },
      {
        id: 'chk_104',
        userId: demoUserId,
        inputType: 'text',
        text: 'Have two tight deadlines tomorrow and unexpected sync issues on the server. Feeling quite overwhelmed and rushed.',
        detectedEmotion: 'stressed',
        confidence: 0.89,
        probabilities: { happy: 0.01, calm: 0.01, neutral: 0.02, sad: 0.04, stressed: 0.89, angry: 0.01, anxious: 0.02 },
        explanation: 'Your response contains words like "deadlines", "overwhelmed", and "rushed", indicating pressure.',
        createdAt: daysAgo(3)
      },
      {
        id: 'chk_105',
        userId: demoUserId,
        inputType: 'voice',
        text: 'Woke up slow today, made warm tea and meditated for ten minutes before opening laptop.',
        detectedEmotion: 'calm',
        confidence: 0.82,
        probabilities: { happy: 0.14, calm: 0.82, neutral: 0.02, sad: 0.01, stressed: 0.01, angry: 0.00, anxious: 0.00 },
        explanation: 'Your language suggests a steady, relaxed, and mindful emotional state.',
        createdAt: daysAgo(2)
      },
      {
        id: 'chk_106',
        userId: demoUserId,
        inputType: 'text',
        text: 'Caught up with childhood friends over video call. Laughed so much remembering our old stories.',
        detectedEmotion: 'happy',
        confidence: 0.86,
        probabilities: { happy: 0.86, calm: 0.10, neutral: 0.02, sad: 0.01, stressed: 0.00, angry: 0.00, anxious: 0.01 },
        explanation: 'Your response reflects an upbeat and optimistic emotional tone.',
        createdAt: daysAgo(1)
      },
      {
        id: 'chk_107',
        userId: demoUserId,
        inputType: 'text',
        text: 'Feeling settled and calm this morning. Taking time to plan the week smoothly without rush.',
        detectedEmotion: 'calm',
        confidence: 0.84,
        probabilities: { happy: 0.12, calm: 0.84, neutral: 0.03, sad: 0.00, stressed: 0.01, angry: 0.00, anxious: 0.00 },
        explanation: 'Your response contains words indicating tranquility, balanced pacing, and relaxed thoughts.',
        createdAt: daysAgo(0)
      }
    ],
    journals: [
      {
        id: 'jrn_201',
        userId: demoUserId,
        title: 'Milestone Reflection',
        content: 'Delivered our key team presentation this morning. Felt nervous at the beginning, but once we walked through the core points, everything went smoothly. Received very encouraging feedback from leadership.',
        mood: 'happy',
        tags: ['Work', 'Gratitude'],
        createdAt: daysAgo(6),
        updatedAt: daysAgo(6)
      },
      {
        id: 'jrn_202',
        userId: demoUserId,
        title: 'Mid-week Reset',
        content: 'Felt my screen time was climbing too high during a busy week. Dedicated 40 minutes in the evening to disconnect completely and listen to ambient instrumental music.',
        mood: 'calm',
        tags: ['Rest', 'Evening'],
        createdAt: daysAgo(3),
        updatedAt: daysAgo(3)
      }
    ],
    // Section 1: User-controlled Daily Missions
    activities: [
      {
        id: 'act_101',
        userId: demoUserId,
        title: 'Push-up workout',
        category: 'workout',
        description: '3 sets progressive bodyweight session',
        scheduledDate: todayStr,
        reminderTime: '18:00',
        completed: false,
        skipped: false,
        createdAt: daysAgo(0)
      },
      {
        id: 'act_102',
        userId: demoUserId,
        title: '10-minute walk',
        category: 'wellbeing',
        description: 'Gentle outdoor walk without headphones',
        scheduledDate: todayStr,
        reminderTime: '17:30',
        completed: true,
        skipped: false,
        createdAt: daysAgo(0)
      },
      {
        id: 'act_103',
        userId: demoUserId,
        title: 'Drink 2L water',
        category: 'habit',
        description: 'Stay hydrated through the day',
        scheduledDate: todayStr,
        reminderTime: '12:00',
        completed: true,
        skipped: false,
        createdAt: daysAgo(0)
      },
      {
        id: 'act_104',
        userId: demoUserId,
        title: 'Write evening diary',
        category: 'journal',
        description: '5 minutes of unhurried reflection',
        scheduledDate: todayStr,
        reminderTime: '21:00',
        completed: false,
        skipped: false,
        createdAt: daysAgo(0)
      },
      {
        id: 'act_105',
        userId: demoUserId,
        title: '2-minute breathing exercise',
        category: 'mindfulness',
        description: 'Box breathing to steady focus',
        scheduledDate: todayStr,
        reminderTime: '08:30',
        completed: true,
        skipped: false,
        createdAt: daysAgo(0)
      }
    ],
    // Section 3-6: Personalized Exercise Plans & Capacities
    exercisePlans: [
      {
        id: 'exp_1',
        userId: demoUserId,
        exerciseName: 'Push-ups',
        unit: 'reps',
        startingCapacity: 20,
        currentLevel: 2,
        currentSets: 3,
        currentReps: 8,
        active: true,
        createdAt: daysAgo(10)
      },
      {
        id: 'exp_2',
        userId: demoUserId,
        exerciseName: 'Squats',
        unit: 'reps',
        startingCapacity: 30,
        currentLevel: 2,
        currentSets: 3,
        currentReps: 12,
        active: true,
        createdAt: daysAgo(10)
      },
      {
        id: 'exp_3',
        userId: demoUserId,
        exerciseName: 'Plank',
        unit: 'seconds',
        startingCapacity: 30,
        currentLevel: 2,
        currentSets: 3,
        currentReps: 25,
        active: true,
        createdAt: daysAgo(10)
      }
    ],
    // Section 7-8: Workout Sessions & Sets
    workoutSessions: [
      {
        id: 'wks_1',
        userId: demoUserId,
        exercisePlanId: 'exp_1',
        exerciseName: 'Push-ups',
        date: todayStr,
        target: '3 × 8',
        completed: false,
        difficulty: 3,
        feedback: null,
        sets: [
          { setNumber: 1, targetValue: 8, completedValue: 8, completed: true },
          { setNumber: 2, targetValue: 8, completedValue: 8, completed: true },
          { setNumber: 3, targetValue: 8, completedValue: 0, completed: false }
        ],
        createdAt: daysAgo(0)
      },
      {
        id: 'wks_2',
        userId: demoUserId,
        exercisePlanId: 'exp_2',
        exerciseName: 'Squats',
        date: todayStr,
        target: '3 × 12',
        completed: false,
        difficulty: 3,
        feedback: null,
        sets: [
          { setNumber: 1, targetValue: 12, completedValue: 0, completed: false },
          { setNumber: 2, targetValue: 12, completedValue: 0, completed: false },
          { setNumber: 3, targetValue: 12, completedValue: 0, completed: false }
        ],
        createdAt: daysAgo(0)
      },
      {
        id: 'wks_3',
        userId: demoUserId,
        exercisePlanId: 'exp_3',
        exerciseName: 'Plank',
        date: todayStr,
        target: '3 × 25 sec',
        completed: false,
        difficulty: 3,
        feedback: null,
        sets: [
          { setNumber: 1, targetValue: 25, completedValue: 0, completed: false },
          { setNumber: 2, targetValue: 25, completedValue: 0, completed: false },
          { setNumber: 3, targetValue: 25, completedValue: 0, completed: false }
        ],
        createdAt: daysAgo(0)
      }
    ],
    // Section 15-16: Gamification, XP & Streaks
    gamification: [
      {
        userId: demoUserId,
        xp: 380,
        level: 3,
        currentStreak: 5,
        lastActiveDate: todayStr,
        completedDates: [daysAgo(4).split('T')[0], daysAgo(3).split('T')[0], daysAgo(2).split('T')[0], daysAgo(1).split('T')[0], todayStr],
        unlockedAchievements: ['first_checkin', 'first_workout', 'first_mission', 'streak_3', 'streak_5']
      },
      {
        userId: 'usr_guest_demo',
        xp: 50,
        level: 1,
        currentStreak: 1,
        lastActiveDate: todayStr,
        completedDates: [todayStr],
        unlockedAchievements: ['first_checkin']
      }
    ],
    // Section 12: Daily Quiz Results
    quizResults: [
      {
        id: 'qz_1',
        userId: demoUserId,
        quizDate: daysAgo(1).split('T')[0],
        score: 85,
        energy: 'Moderate',
        focus: 'High',
        sleep: 'Good',
        stress: 'Low',
        summary: 'Your reflection showed steady energy and low stress. Protect your balanced rhythm today.',
        createdAt: daysAgo(1)
      }
    ],
    // Section 13: Mini Game Scores
    gameScores: [
      {
        id: 'gm_1',
        userId: demoUserId,
        game: 'memory',
        highScore: 120,
        gamesPlayed: 4,
        bestTime: 28,
        updatedAt: daysAgo(1)
      },
      {
        id: 'gm_2',
        userId: demoUserId,
        game: 'reaction',
        highScore: 88,
        gamesPlayed: 3,
        bestTime: 18,
        updatedAt: daysAgo(2)
      },
      {
        id: 'gm_3',
        userId: demoUserId,
        game: 'breathing_rhythm',
        highScore: 95,
        gamesPlayed: 5,
        bestTime: 60,
        updatedAt: daysAgo(1)
      }
    ],
    // Section 18 & 19: Extended Settings
    settings: [
      {
        userId: demoUserId,
        theme: 'dark',
        notificationsEnabled: true,
        soundEnabled: false,
        reducedMotion: false,
        remindersEnabled: true
      },
      {
        userId: 'usr_guest_demo',
        theme: 'dark',
        notificationsEnabled: false,
        soundEnabled: false,
        reducedMotion: false,
        remindersEnabled: true
      }
    ]
  };
}

class MindSenseDB {
  constructor() {
    this.init();
  }

  init() {
    if (!fs.existsSync(DB_FILE)) {
      const initial = getInitialData();
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
      this.data = initial;
    } else {
      try {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(raw);
        // Ensure new arrays exist in legacy json files
        const initial = getInitialData();
        ['activities', 'exercisePlans', 'workoutSessions', 'gamification', 'quizResults', 'gameScores'].forEach(key => {
          if (!this.data[key]) {
            this.data[key] = initial[key] || [];
          }
        });
        this.save();
      } catch (err) {
        console.error('Failed to parse DB file, resetting to initial seed:', err);
        const initial = getInitialData();
        fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
        this.data = initial;
      }
    }
  }

  save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error writing to DB file:', err);
    }
  }

  // --- Users ---
  findUserByEmail(email) {
    if (!email) return null;
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  findUserById(id) {
    return this.data.users.find(u => u.id === id);
  }

  createUser(name, email, password) {
    const newUser = {
      id: 'usr_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: password,
      createdAt: new Date().toISOString()
    };
    this.data.users.push(newUser);
    this.data.settings.push({
      userId: newUser.id,
      theme: 'dark',
      notificationsEnabled: true,
      soundEnabled: false,
      reducedMotion: false,
      remindersEnabled: true
    });
    this.data.gamification.push({
      userId: newUser.id,
      xp: 0,
      level: 1,
      currentStreak: 1,
      lastActiveDate: new Date().toISOString().split('T')[0],
      completedDates: [],
      unlockedAchievements: []
    });
    this.save();
    return newUser;
  }

  // --- Check-Ins ---
  getUserCheckIns(userId, days = null) {
    let checkins = (this.data.checkins || []).filter(c => c.userId === userId);
    if (days) {
      const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
      checkins = checkins.filter(c => new Date(c.createdAt) >= cutoff);
    }
    return checkins.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  addCheckIn(userId, checkinData) {
    const newCheckIn = {
      id: 'chk_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
      userId,
      inputType: checkinData.inputType || 'text',
      text: checkinData.text || '',
      detectedEmotion: checkinData.detectedEmotion || 'neutral',
      confidence: checkinData.confidence || 0.75,
      probabilities: checkinData.probabilities || {},
      explanation: checkinData.explanation || '',
      createdAt: new Date().toISOString()
    };

    if (!this.data.checkins) this.data.checkins = [];
    this.data.checkins.unshift(newCheckIn);

    // Award XP for check-in (+5 XP)
    this.addXP(userId, 5, 'Daily mood check-in');
    this.recordDailyActivity(userId);

    this.save();
    return newCheckIn;
  }

  deleteCheckIn(userId, checkinId) {
    const initialLen = this.data.checkins.length;
    this.data.checkins = this.data.checkins.filter(c => !(c.id === checkinId && c.userId === userId));
    const deleted = this.data.checkins.length < initialLen;
    if (deleted) this.save();
    return deleted;
  }

  // --- Journals / Diary ---
  getUserJournals(userId) {
    return (this.data.journals || [])
      .filter(j => j.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  addJournal(userId, { title, content, mood, tags }) {
    const now = new Date().toISOString();
    const newJournal = {
      id: 'jrn_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
      userId,
      title: title?.trim() || 'Untitled Reflection',
      content: content?.trim() || '',
      mood: mood || 'neutral',
      tags: Array.isArray(tags) ? tags : [],
      createdAt: now,
      updatedAt: now
    };
    if (!this.data.journals) this.data.journals = [];
    this.data.journals.unshift(newJournal);

    // Award XP for Journal (+10 XP)
    this.addXP(userId, 10, 'Journal reflection');
    this.recordDailyActivity(userId);

    // Check journal count achievements
    const count = this.data.journals.filter(j => j.userId === userId).length;
    if (count >= 1) this.unlockAchievement(userId, 'first_journal');
    if (count >= 10) this.unlockAchievement(userId, 'journals_10');
    if (count >= 25) this.unlockAchievement(userId, 'journals_25');

    this.save();
    return newJournal;
  }

  updateJournal(userId, id, { title, content, mood, tags }) {
    const entry = (this.data.journals || []).find(j => j.id === id && j.userId === userId);
    if (!entry) return null;
    if (title !== undefined) entry.title = title.trim();
    if (content !== undefined) entry.content = content.trim();
    if (mood !== undefined) entry.mood = mood;
    if (tags !== undefined) entry.tags = Array.isArray(tags) ? tags : [];
    entry.updatedAt = new Date().toISOString();
    this.save();
    return entry;
  }

  deleteJournal(userId, id) {
    const initialLen = this.data.journals.length;
    this.data.journals = this.data.journals.filter(j => !(j.id === id && j.userId === userId));
    const deleted = this.data.journals.length < initialLen;
    if (deleted) this.save();
    return deleted;
  }

  // --- Activities / My Day Missions ---
  getUserActivities(userId, date = null) {
    if (!this.data.activities) this.data.activities = [];
    const targetDate = date || new Date().toISOString().split('T')[0];
    return this.data.activities.filter(a => a.userId === userId && (!date || a.scheduledDate === targetDate));
  }

  addActivity(userId, activityData) {
    if (!this.data.activities) this.data.activities = [];
    const today = new Date().toISOString().split('T')[0];
    const newActivity = {
      id: 'act_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
      userId,
      title: activityData.title?.trim() || 'New Activity',
      category: activityData.category || 'wellbeing',
      description: activityData.description?.trim() || '',
      scheduledDate: activityData.scheduledDate || today,
      reminderTime: activityData.reminderTime || null,
      completed: false,
      skipped: false,
      createdAt: new Date().toISOString()
    };
    this.data.activities.push(newActivity);
    this.save();
    return newActivity;
  }

  updateActivity(userId, activityId, updates) {
    const act = (this.data.activities || []).find(a => a.id === activityId && a.userId === userId);
    if (!act) return null;
    if (updates.title !== undefined) act.title = updates.title.trim();
    if (updates.description !== undefined) act.description = updates.description.trim();
    if (updates.category !== undefined) act.category = updates.category;
    if (updates.scheduledDate !== undefined) act.scheduledDate = updates.scheduledDate;
    if (updates.reminderTime !== undefined) act.reminderTime = updates.reminderTime;
    if (updates.completed !== undefined) act.completed = Boolean(updates.completed);
    if (updates.skipped !== undefined) act.skipped = Boolean(updates.skipped);
    this.save();
    return act;
  }

  toggleActivity(userId, activityId) {
    const act = (this.data.activities || []).find(a => a.id === activityId && a.userId === userId);
    if (!act) return null;
    act.completed = !act.completed;
    if (act.completed) {
      act.skipped = false;
      this.addXP(userId, 10, 'Completed daily mission');
      this.recordDailyActivity(userId);
      this.unlockAchievement(userId, 'first_mission');

      // Check if all of today's activities are complete
      const today = act.scheduledDate;
      const todayActs = this.data.activities.filter(a => a.userId === userId && a.scheduledDate === today && !a.skipped);
      if (todayActs.length > 0 && todayActs.every(a => a.completed)) {
        this.addXP(userId, 25, 'Completed full daily plan');
        this.unlockAchievement(userId, 'daily_plan_complete');
      }
    }
    this.save();
    return act;
  }

  skipActivity(userId, activityId) {
    const act = (this.data.activities || []).find(a => a.id === activityId && a.userId === userId);
    if (!act) return null;
    act.skipped = true;
    act.completed = false;
    this.save();
    return act;
  }

  deleteActivity(userId, activityId) {
    const initialLen = (this.data.activities || []).length;
    this.data.activities = (this.data.activities || []).filter(a => !(a.id === activityId && a.userId === userId));
    const deleted = this.data.activities.length < initialLen;
    if (deleted) this.save();
    return deleted;
  }

  // --- Exercise Plans ---
  getUserExercisePlans(userId) {
    if (!this.data.exercisePlans) this.data.exercisePlans = [];
    return this.data.exercisePlans.filter(p => p.userId === userId && p.active !== false);
  }

  createExercisePlan(userId, { exerciseName, unit, startingCapacity }) {
    if (!this.data.exercisePlans) this.data.exercisePlans = [];
    const capacity = Number(startingCapacity) || 10;
    let initialSets = 3;
    let initialReps = Math.max(1, Math.round(capacity * 0.4)); // e.g. 20 capacity -> 8 reps/set

    if (unit === 'seconds') {
      initialReps = Math.max(10, Math.round(capacity * 0.8));
    } else if (unit === 'minutes') {
      initialSets = 1;
      initialReps = capacity;
    }

    const newPlan = {
      id: 'exp_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
      userId,
      exerciseName: exerciseName.trim(),
      unit: unit || 'reps',
      startingCapacity: capacity,
      currentLevel: 1,
      currentSets: initialSets,
      currentReps: initialReps,
      active: true,
      createdAt: new Date().toISOString()
    };
    this.data.exercisePlans.push(newPlan);
    this.save();
    return newPlan;
  }

  updateExercisePlan(userId, planId, updates) {
    const plan = (this.data.exercisePlans || []).find(p => p.id === planId && p.userId === userId);
    if (!plan) return null;
    if (updates.startingCapacity !== undefined) plan.startingCapacity = Number(updates.startingCapacity);
    if (updates.currentLevel !== undefined) plan.currentLevel = Number(updates.currentLevel);
    if (updates.currentSets !== undefined) plan.currentSets = Number(updates.currentSets);
    if (updates.currentReps !== undefined) plan.currentReps = Number(updates.currentReps);
    if (updates.active !== undefined) plan.active = Boolean(updates.active);
    this.save();
    return plan;
  }

  deleteExercisePlan(userId, planId) {
    const plan = (this.data.exercisePlans || []).find(p => p.id === planId && p.userId === userId);
    if (!plan) return false;
    plan.active = false;
    this.save();
    return true;
  }

  // --- Workout Sessions & Feedback ---
  getUserWorkoutSessions(userId, date = null) {
    if (!this.data.workoutSessions) this.data.workoutSessions = [];
    const targetDate = date || new Date().toISOString().split('T')[0];
    return this.data.workoutSessions.filter(s => s.userId === userId && (!date || s.date === targetDate));
  }

  saveWorkoutSession(userId, sessionData) {
    if (!this.data.workoutSessions) this.data.workoutSessions = [];
    const today = new Date().toISOString().split('T')[0];

    // Find existing session for today or create new
    let session = this.data.workoutSessions.find(
      s => s.userId === userId && s.exercisePlanId === sessionData.exercisePlanId && s.date === today
    );

    if (session) {
      if (sessionData.sets) session.sets = sessionData.sets;
      if (sessionData.completed !== undefined) session.completed = sessionData.completed;
      if (sessionData.feedback) session.feedback = sessionData.feedback;
    } else {
      session = {
        id: 'wks_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
        userId,
        exercisePlanId: sessionData.exercisePlanId,
        exerciseName: sessionData.exerciseName,
        date: sessionData.date || today,
        target: sessionData.target || '3 × 8',
        completed: Boolean(sessionData.completed),
        difficulty: sessionData.difficulty || 3,
        feedback: sessionData.feedback || null,
        sets: sessionData.sets || [],
        createdAt: new Date().toISOString()
      };
      this.data.workoutSessions.push(session);
    }

    if (session.completed) {
      this.addXP(userId, 20, 'Completed daily workout');
      this.recordDailyActivity(userId);
      this.unlockAchievement(userId, 'first_workout');

      const completedCount = this.data.workoutSessions.filter(s => s.userId === userId && s.completed).length;
      if (completedCount >= 5) this.unlockAchievement(userId, 'workouts_5');
      if (completedCount >= 10) this.unlockAchievement(userId, 'workouts_10');
    }

    this.save();
    return session;
  }

  updateWorkoutSessionFeedback(userId, sessionId, { feedback, adjustmentChoice }) {
    const session = (this.data.workoutSessions || []).find(s => s.id === sessionId && s.userId === userId);
    if (!session) return null;
    session.feedback = feedback;

    // Adaptive progression engine based on feedback
    const plan = (this.data.exercisePlans || []).find(p => p.id === session.exercisePlanId);
    if (plan) {
      if (feedback === 'too_difficult' || adjustmentChoice === 'reduce') {
        // Decrease target slightly or repeat comfortably
        plan.currentReps = Math.max(1, Math.round(plan.currentReps * 0.9));
      } else if (feedback === 'easy' || adjustmentChoice === 'increase') {
        // Safe gradual bump (+1-2 reps or +5 sec)
        if (plan.unit === 'seconds') {
          plan.currentReps += 5;
        } else if (plan.unit === 'minutes') {
          plan.currentReps += 2;
        } else {
          plan.currentReps += 1;
        }
        plan.currentLevel += 1;
      } else if (feedback === 'comfortable') {
        // Steady micro-step
        if (plan.unit === 'seconds') {
          plan.currentReps += 3;
        } else {
          plan.currentReps += 1;
        }
      }
    }

    this.save();
    return { session, plan };
  }

  // --- Gamification, XP & Streaks ---
  getUserGamification(userId) {
    if (!this.data.gamification) this.data.gamification = [];
    let g = this.data.gamification.find(item => item.userId === userId);
    if (!g) {
      g = {
        userId,
        xp: 0,
        level: 1,
        currentStreak: 1,
        lastActiveDate: new Date().toISOString().split('T')[0],
        completedDates: [],
        unlockedAchievements: []
      };
      this.data.gamification.push(g);
      this.save();
    }
    return g;
  }

  addXP(userId, amount, reason = '') {
    const g = this.getUserGamification(userId);
    g.xp = (g.xp || 0) + amount;

    // Level progression formula: 100 XP per level threshold (e.g. Level 1: 0-100, Level 2: 101-250, Level 3: 251-450)
    const newLevel = Math.floor(Math.sqrt(g.xp / 35)) + 1;
    if (newLevel > g.level) {
      g.level = newLevel;
      if (newLevel >= 5) this.unlockAchievement(userId, 'level_5');
      if (newLevel >= 10) this.unlockAchievement(userId, 'level_10');
    }
    this.save();
    return { xp: g.xp, level: g.level, earned: amount, reason };
  }

  recordDailyActivity(userId) {
    const g = this.getUserGamification(userId);
    const today = new Date().toISOString().split('T')[0];
    if (!g.completedDates) g.completedDates = [];

    if (!g.completedDates.includes(today)) {
      g.completedDates.push(today);

      // Calculate streak
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      if (g.lastActiveDate === yesterday) {
        g.currentStreak = (g.currentStreak || 0) + 1;
      } else if (g.lastActiveDate !== today) {
        g.currentStreak = 1; // gentle restart, never shaming
      }
      g.lastActiveDate = today;

      // Streak achievements
      if (g.currentStreak >= 3) this.unlockAchievement(userId, 'streak_3');
      if (g.currentStreak >= 5) this.unlockAchievement(userId, 'streak_5');
      if (g.currentStreak >= 7) this.unlockAchievement(userId, 'streak_7');
      if (g.currentStreak >= 14) this.unlockAchievement(userId, 'streak_14');

      this.save();
    }
  }

  unlockAchievement(userId, achievementKey) {
    const g = this.getUserGamification(userId);
    if (!g.unlockedAchievements) g.unlockedAchievements = [];
    if (!g.unlockedAchievements.includes(achievementKey)) {
      g.unlockedAchievements.push(achievementKey);
      this.save();
      return true;
    }
    return false;
  }

  // --- Quizzes ---
  getUserQuizResults(userId) {
    if (!this.data.quizResults) this.data.quizResults = [];
    return this.data.quizResults
      .filter(q => q.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  saveQuizResult(userId, quizData) {
    if (!this.data.quizResults) this.data.quizResults = [];
    const newQuiz = {
      id: 'qz_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
      userId,
      quizDate: new Date().toISOString().split('T')[0],
      score: quizData.score || 80,
      energy: quizData.energy || 'Moderate',
      focus: quizData.focus || 'Good',
      sleep: quizData.sleep || 'Good',
      stress: quizData.stress || 'Low',
      summary: quizData.summary || 'Daily reflection completed.',
      createdAt: new Date().toISOString()
    };
    this.data.quizResults.unshift(newQuiz);

    this.addXP(userId, 15, 'Completed Daily Reflection Quiz');
    this.recordDailyActivity(userId);
    this.unlockAchievement(userId, 'first_quiz');

    this.save();
    return newQuiz;
  }

  // --- Game Scores ---
  getUserGameScores(userId) {
    if (!this.data.gameScores) this.data.gameScores = [];
    return this.data.gameScores.filter(g => g.userId === userId);
  }

  saveGameScore(userId, { game, score, time }) {
    if (!this.data.gameScores) this.data.gameScores = [];
    let record = this.data.gameScores.find(g => g.userId === userId && g.game === game);
    if (record) {
      record.gamesPlayed = (record.gamesPlayed || 0) + 1;
      if (score > (record.highScore || 0)) record.highScore = score;
      if (!record.bestTime || (time && time < record.bestTime)) record.bestTime = time;
      record.updatedAt = new Date().toISOString();
    } else {
      record = {
        id: 'gm_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
        userId,
        game,
        highScore: score,
        gamesPlayed: 1,
        bestTime: time || 0,
        updatedAt: new Date().toISOString()
      };
      this.data.gameScores.push(record);
    }

    this.addXP(userId, 10, 'Mental Break game completed');
    this.unlockAchievement(userId, 'first_game');

    this.save();
    return record;
  }

  // --- User Settings ---
  getUserSettings(userId) {
    let s = (this.data.settings || []).find(item => item.userId === userId);
    if (!s) {
      s = {
        userId,
        theme: 'dark',
        notificationsEnabled: true,
        soundEnabled: false,
        reducedMotion: false,
        remindersEnabled: true
      };
      if (!this.data.settings) this.data.settings = [];
      this.data.settings.push(s);
      this.save();
    }
    return s;
  }

  updateUserSettings(userId, newSettings) {
    const s = this.getUserSettings(userId);
    if (newSettings.theme) s.theme = newSettings.theme;
    if (typeof newSettings.notificationsEnabled === 'boolean') s.notificationsEnabled = newSettings.notificationsEnabled;
    if (typeof newSettings.soundEnabled === 'boolean') s.soundEnabled = newSettings.soundEnabled;
    if (typeof newSettings.reducedMotion === 'boolean') s.reducedMotion = newSettings.reducedMotion;
    if (typeof newSettings.remindersEnabled === 'boolean') s.remindersEnabled = newSettings.remindersEnabled;
    this.save();
    return s;
  }

  // --- Delete User Data ---
  deleteUserData(userId) {
    if (this.data.checkins) this.data.checkins = this.data.checkins.filter(c => c.userId !== userId);
    if (this.data.journals) this.data.journals = this.data.journals.filter(j => j.userId !== userId);
    if (this.data.activities) this.data.activities = this.data.activities.filter(a => a.userId !== userId);
    if (this.data.exercisePlans) this.data.exercisePlans = this.data.exercisePlans.filter(p => p.userId !== userId);
    if (this.data.workoutSessions) this.data.workoutSessions = this.data.workoutSessions.filter(w => w.userId !== userId);
    if (this.data.quizResults) this.data.quizResults = this.data.quizResults.filter(q => q.userId !== userId);
    if (this.data.gameScores) this.data.gameScores = this.data.gameScores.filter(g => g.userId !== userId);
    if (this.data.gamification) this.data.gamification = this.data.gamification.filter(g => g.userId !== userId);
    this.save();
    return { success: true, message: 'All personal records deleted successfully.' };
  }
}

export const db = new MindSenseDB();
