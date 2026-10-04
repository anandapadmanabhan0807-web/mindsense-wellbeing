/**
 * MindSense API Client
 * ----------------------------------------------------
 * Connects to the Express backend with automatic fallback to client-side
 * storage and local NLP evaluation when running standalone.
 */

import { analyzeEmotionClient } from '../services/emotionAnalyzerClient.js';

const API_BASE = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) || '/api';

class ApiClient {
  constructor() {
    this.token = localStorage.getItem('mindsense_token') || 'usr_alex_demo_01';
  }

  setToken(token) {
    this.token = token;
    if (token) {
      localStorage.setItem('mindsense_token', token);
    } else {
      localStorage.removeItem('mindsense_token');
    }
  }

  getToken() {
    return this.token;
  }

  async request(endpoint, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}),
      ...(options.headers || {})
    };

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error ${res.status}`);
      }

      return await res.json();
    } catch (err) {
      console.warn(`API call ${endpoint} failed or server offline, falling back:`, err.message);
      return this.handleFallback(endpoint, options);
    }
  }

  // Graceful client-side fallback if server is offline or in pure client mode
  handleFallback(endpoint, options) {
    if (endpoint === '/analyze') {
      const body = JSON.parse(options.body || '{}');
      return analyzeEmotionClient(body.text, body.inputType);
    }

    if (endpoint === '/auth/guest') {
      this.setToken('usr_guest_demo');
      return {
        token: 'usr_guest_demo',
        user: { id: 'usr_guest_demo', name: 'Guest Explorer', email: 'guest@mindsense.local', isGuest: true }
      };
    }

    // LocalStorage backed fallbacks for activities
    if (endpoint.startsWith('/activities')) {
      const stored = JSON.parse(localStorage.getItem('mindsense_offline_activities') || '[]');
      if (options.method === 'POST') {
        const item = { id: 'act_' + Date.now(), ...JSON.parse(options.body), completed: false, skipped: false };
        stored.push(item);
        localStorage.setItem('mindsense_offline_activities', JSON.stringify(stored));
        return { activity: item };
      }
      return { activities: stored };
    }

    // LocalStorage backed fallbacks for exercise plans
    if (endpoint.startsWith('/exercise-plans')) {
      const stored = JSON.parse(localStorage.getItem('mindsense_offline_plans') || '[]');
      if (options.method === 'POST') {
        const plan = { id: 'exp_' + Date.now(), ...JSON.parse(options.body), currentLevel: 1, currentSets: 3, currentReps: 8, active: true };
        stored.push(plan);
        localStorage.setItem('mindsense_offline_plans', JSON.stringify(stored));
        return { plan };
      }
      return { plans: stored };
    }

    if (endpoint.startsWith('/gamification')) {
      return {
        gamification: {
          xp: 380,
          level: 3,
          currentStreak: 5,
          unlockedAchievements: ['first_checkin', 'first_workout', 'first_mission', 'streak_3', 'streak_5']
        }
      };
    }

    if (endpoint.startsWith('/quiz')) {
      return { results: [] };
    }

    if (endpoint.startsWith('/games')) {
      return { scores: [] };
    }

    // Default empty array/object
    return { fallback: true };
  }

  // --- Auth ---
  async login(email, password) {
    const res = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    if (res.token) this.setToken(res.token);
    return res;
  }

  async register(name, email, password) {
    const res = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    });
    if (res.token) this.setToken(res.token);
    return res;
  }

  async continueAsGuest() {
    const res = await this.request('/auth/guest', { method: 'POST' });
    if (res.token) this.setToken(res.token);
    return res;
  }

  async getMe() {
    return this.request('/auth/me');
  }

  logout() {
    this.setToken(null);
  }

  // --- Emotion Analysis ---
  async analyze(text, inputType = 'text') {
    return this.request('/analyze', {
      method: 'POST',
      body: JSON.stringify({ text, inputType })
    });
  }

  // --- Check-Ins ---
  async getCheckIns(days = null) {
    const query = days ? `?days=${days}` : '';
    return this.request(`/checkins${query}`);
  }

  async saveCheckIn(checkinData) {
    return this.request('/checkins', {
      method: 'POST',
      body: JSON.stringify(checkinData)
    });
  }

  async deleteCheckIn(id) {
    return this.request(`/checkins/${id}`, { method: 'DELETE' });
  }

  // --- Journals / Diary ---
  async getJournals() {
    return this.request('/journals');
  }

  async saveJournal({ title, content, mood, tags }) {
    return this.request('/journals', {
      method: 'POST',
      body: JSON.stringify({ title, content, mood, tags })
    });
  }

  async updateJournal(id, { title, content, mood, tags }) {
    return this.request(`/journals/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ title, content, mood, tags })
    });
  }

  async deleteJournal(id) {
    return this.request(`/journals/${id}`, { method: 'DELETE' });
  }

  // --- Activities / My Day Missions (Section 1 & 10) ---
  async getActivities(date = null) {
    const query = date ? `?date=${date}` : '';
    return this.request(`/activities${query}`);
  }

  async addActivity(data) {
    return this.request('/activities', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async updateActivity(id, updates) {
    return this.request(`/activities/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
  }

  async toggleActivity(id) {
    return this.request(`/activities/${id}/toggle`, {
      method: 'PATCH'
    });
  }

  async skipActivity(id) {
    return this.request(`/activities/${id}/skip`, {
      method: 'PATCH'
    });
  }

  async deleteActivity(id) {
    return this.request(`/activities/${id}`, {
      method: 'DELETE'
    });
  }

  // --- Exercise Plans (Section 3-6) ---
  async getExercisePlans() {
    return this.request('/exercise-plans');
  }

  async createExercisePlan(data) {
    return this.request('/exercise-plans', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async updateExercisePlan(id, updates) {
    return this.request(`/exercise-plans/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
  }

  async deleteExercisePlan(id) {
    return this.request(`/exercise-plans/${id}`, {
      method: 'DELETE'
    });
  }

  // --- Workout Sessions & Feedback (Section 7-9) ---
  async getWorkouts(date = null) {
    const query = date ? `?date=${date}` : '';
    return this.request(`/workouts${query}`);
  }

  async saveWorkoutSession(sessionData) {
    return this.request('/workouts', {
      method: 'POST',
      body: JSON.stringify(sessionData)
    });
  }

  async submitWorkoutFeedback(id, feedback, adjustmentChoice = null) {
    return this.request(`/workouts/${id}/feedback`, {
      method: 'PATCH',
      body: JSON.stringify({ feedback, adjustmentChoice })
    });
  }

  // --- Gamification, XP & Streaks (Section 15-16) ---
  async getGamification() {
    return this.request('/gamification');
  }

  async addXP(amount, reason = '') {
    return this.request('/gamification/add-xp', {
      method: 'POST',
      body: JSON.stringify({ amount, reason })
    });
  }

  // --- Daily Quiz (Section 12) ---
  async getQuizResults() {
    return this.request('/quiz');
  }

  async saveQuizResult(quizData) {
    return this.request('/quiz', {
      method: 'POST',
      body: JSON.stringify(quizData)
    });
  }

  // --- Mini Games (Section 13) ---
  async getGameScores() {
    return this.request('/games');
  }

  async saveGameScore(gameData) {
    return this.request('/games', {
      method: 'POST',
      body: JSON.stringify(gameData)
    });
  }

  // --- Insights ---
  async getInsights() {
    return this.request('/insights');
  }

  // --- Settings & Privacy ---
  async getSettings() {
    return this.request('/settings');
  }

  async updateSettings(settings) {
    return this.request('/settings', {
      method: 'PUT',
      body: JSON.stringify(settings)
    });
  }

  async deleteUserData() {
    return this.request('/settings/delete-data', { method: 'POST' });
  }
}

export const api = new ApiClient();
