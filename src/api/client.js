/**
 * MindSense API Client
 * ----------------------------------------------------
 * Connects to the Express backend.
 * Tokens are stored in memory only — the HttpOnly session cookie
 * set by the server handles persistent authentication.
 * localStorage is used only for non-sensitive UI preferences.
 */

import { analyzeEmotionClient } from '../services/emotionAnalyzerClient.js';

const API_BASE =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) || '/api';

class ApiClient {
  constructor() {
    // Token kept in memory only — NOT localStorage.
    // The server also sets an HttpOnly cookie for browser requests.
    this._memToken = null;
    // In-flight GET request deduplication map
    this._inflight = new Map();
  }

  setToken(token) {
    this._memToken = token || null;
    // No localStorage — tokens must not be accessible to JavaScript on the page.
  }

  getToken() {
    return this._memToken;
  }

  clearToken() {
    this._memToken = null;
  }

  _getCookie(name) {
    if (typeof document === 'undefined') return null;
    const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
    return match ? decodeURIComponent(match[1]) : null;
  }

  async request(endpoint, options = {}) {
    const method = (options.method || 'GET').toUpperCase();
    const isGet = method === 'GET';
    const isMutating = !['GET', 'HEAD', 'OPTIONS'].includes(method);
    const csrfToken = isMutating ? this._getCookie('csrfToken') : null;

    // Deduplicate concurrent identical GET requests
    if (isGet && this._inflight.has(endpoint)) {
      return this._inflight.get(endpoint);
    }

    const headers = {
      'Content-Type': 'application/json',
      // Send token in Authorization header for SPA requests.
      // The server also reads the HttpOnly cookie — both methods are supported.
      ...(this._memToken ? { Authorization: `Bearer ${this._memToken}` } : {}),
      ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
      ...(options.headers || {})
    };

    const runFetch = async () => {
      const controller = new AbortController();
      const timeoutMs = options.timeoutMs || 10000;
      const timer = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const res = await fetch(`${API_BASE}${endpoint}`, {
          ...options,
          headers,
          signal: options.signal || controller.signal,
          credentials: 'include'  // include HttpOnly session cookie
        });

        if (!res.ok) {
          // For auth/guest and analyze, treat server-absent (404/502/503) as
          // an offline condition and use the client-side fallback instead of
          // throwing — this keeps guest mode working on static deployments.
          const isOfflineStatus = [404, 502, 503, 504].includes(res.status);
          const isOfflineFallbackEndpoint = endpoint === '/auth/guest' || endpoint === '/analyze';
          if (isOfflineStatus && isOfflineFallbackEndpoint) {
            console.warn(`API ${endpoint} unreachable (${res.status}), using offline fallback.`);
            return this._handleFallback(endpoint, options);
          }
          const errorData = await res.json().catch(() => ({}));
          const httpErr = new Error(errorData.error || `HTTP error ${res.status}`);
          httpErr.isHttpError = true;
          httpErr.status = res.status;
          throw httpErr;
        }

        return await res.json();
      } catch (err) {
        if (err.isHttpError) {
          throw err;
        }
        console.warn(`API call ${endpoint} failed or server offline, falling back:`, err.message);
        return this._handleFallback(endpoint, options);
      } finally {
        clearTimeout(timer);
        if (isGet) this._inflight.delete(endpoint);
      }
    };

    const promise = runFetch();
    if (isGet) this._inflight.set(endpoint, promise);
    return promise;
  }

  // Graceful client-side fallback when server is offline / running standalone
  _handleFallback(endpoint, options) {
    if (endpoint === '/analyze') {
      const body = JSON.parse(options.body || '{}');
      return analyzeEmotionClient(body.text, body.inputType);
    }

    if (endpoint === '/auth/guest') {
      // In offline mode, return a temporary guest object — no token stored
      return {
        token: null,
        user: { id: 'usr_guest_demo', name: 'Guest User', email: 'guest@mindsense.local', isGuest: true }
      };
    }

    if (endpoint === '/auth/me' && !this._memToken) {
      return { fallback: true };
    }

    // LocalStorage backed fallbacks for activities (offline only)
    if (endpoint.startsWith('/activities')) {
      const stored = JSON.parse(localStorage.getItem('mindsense_offline_activities') || '[]');
      if (options.method === 'POST') {
        const body = JSON.parse(options.body || '{}');
        const item = { id: 'act_' + Date.now(), ...body, completed: false, skipped: false };
        stored.push(item);
        localStorage.setItem('mindsense_offline_activities', JSON.stringify(stored));
        return { activity: item };
      }
      return { activities: stored };
    }

    // LocalStorage backed fallbacks for exercise plans (offline only)
    if (endpoint.startsWith('/exercise-plans')) {
      const stored = JSON.parse(localStorage.getItem('mindsense_offline_plans') || '[]');
      if (options.method === 'POST') {
        const body = JSON.parse(options.body || '{}');
        const plan = { id: 'exp_' + Date.now(), ...body, currentLevel: 1, currentSets: 3, currentReps: 8, active: true };
        stored.push(plan);
        localStorage.setItem('mindsense_offline_plans', JSON.stringify(stored));
        return { plan };
      }
      return { plans: stored };
    }

    if (endpoint.startsWith('/quiz')) return { results: [] };

    return { fallback: true };
  }

  // ─── Auth ────────────────────────────────────────────────────────────────
  async login(email, password) {
    const res = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    // Store token in memory for Authorization header on subsequent requests.
    // The server also sets an HttpOnly cookie — the cookie handles page refreshes.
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
    // If no real API URL is configured (Vercel static deploy), skip the
    // network round-trip entirely and return an offline guest instantly.
    const hasRealApi = typeof import.meta !== 'undefined'
      && import.meta.env
      && import.meta.env.VITE_API_URL
      && import.meta.env.VITE_API_URL.length > 0;

    if (!hasRealApi) {
      // Pure frontend / static deploy — guest works offline immediately.
      return {
        token: null,
        user: { id: 'usr_guest_demo', name: 'Guest User', email: 'guest@mindsense.local', isGuest: true }
      };
    }

    try {
      const res = await this.request('/auth/guest', { method: 'POST' });
      if (res.token) this.setToken(res.token);
      return res;
    } catch {
      // Backend unreachable — fall back to offline guest
      return {
        token: null,
        user: { id: 'usr_guest_demo', name: 'Guest User', email: 'guest@mindsense.local', isGuest: true }
      };
    }
  }

  async getMe() {
    return this.request('/auth/me');
  }

  async logout() {
    try {
      // Tell the server to revoke the token and clear HttpOnly cookies
      await this.request('/auth/logout', { method: 'POST' });
    } catch {
      // Ignore network errors on logout
    } finally {
      this.clearToken();
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem('mindsense_offline_activities');
        localStorage.removeItem('mindsense_offline_plans');
      }
    }
  }

  // ─── Emotion Analysis ────────────────────────────────────────────────────
  async analyze(text, inputType = 'text') {
    return this.request('/analyze', {
      method: 'POST',
      body: JSON.stringify({ text, inputType })
    });
  }

  // ─── Check-Ins ───────────────────────────────────────────────────────────
  async getCheckIns(days = null, { page, limit } = {}) {
    const params = new URLSearchParams();
    if (days) params.set('days', String(days));
    if (page) params.set('page', String(page));
    if (limit) params.set('limit', String(limit));
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.request(`/checkins${query}`);
  }

  async saveCheckIn(checkinData) {
    return this.request('/checkins', { method: 'POST', body: JSON.stringify(checkinData) });
  }

  async deleteCheckIn(id) {
    return this.request(`/checkins/${id}`, { method: 'DELETE' });
  }

  // ─── Journals ────────────────────────────────────────────────────────────
  async getJournals({ page, limit } = {}) {
    const params = new URLSearchParams();
    if (page) params.set('page', String(page));
    if (limit) params.set('limit', String(limit));
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.request(`/journals${query}`);
  }

  async saveJournal({ title, content, mood, tags }) {
    return this.request('/journals', { method: 'POST', body: JSON.stringify({ title, content, mood, tags }) });
  }

  async updateJournal(id, { title, content, mood, tags }) {
    return this.request(`/journals/${id}`, { method: 'PUT', body: JSON.stringify({ title, content, mood, tags }) });
  }

  async deleteJournal(id) {
    return this.request(`/journals/${id}`, { method: 'DELETE' });
  }

  // ─── Activities ──────────────────────────────────────────────────────────
  async getActivities(date = null) {
    const query = date ? `?date=${date}` : '';
    return this.request(`/activities${query}`);
  }

  async addActivity(data) {
    return this.request('/activities', { method: 'POST', body: JSON.stringify(data) });
  }

  async updateActivity(id, updates) {
    return this.request(`/activities/${id}`, { method: 'PUT', body: JSON.stringify(updates) });
  }

  async toggleActivity(id) {
    return this.request(`/activities/${id}/toggle`, { method: 'PATCH' });
  }

  async skipActivity(id) {
    return this.request(`/activities/${id}/skip`, { method: 'PATCH' });
  }

  async deleteActivity(id) {
    return this.request(`/activities/${id}`, { method: 'DELETE' });
  }

  // ─── Exercise Plans ──────────────────────────────────────────────────────
  async getExercisePlans() {
    return this.request('/exercise-plans');
  }

  async createExercisePlan(data) {
    return this.request('/exercise-plans', { method: 'POST', body: JSON.stringify(data) });
  }

  async updateExercisePlan(id, updates) {
    return this.request(`/exercise-plans/${id}`, { method: 'PUT', body: JSON.stringify(updates) });
  }

  async deleteExercisePlan(id) {
    return this.request(`/exercise-plans/${id}`, { method: 'DELETE' });
  }

  // ─── Workout Sessions ────────────────────────────────────────────────────
  async getWorkouts(date = null) {
    const query = date ? `?date=${date}` : '';
    return this.request(`/workouts${query}`);
  }

  async saveWorkoutSession(sessionData) {
    return this.request('/workouts', { method: 'POST', body: JSON.stringify(sessionData) });
  }

  async submitWorkoutFeedback(id, feedback, adjustmentChoice = null) {
    return this.request(`/workouts/${id}/feedback`, {
      method: 'PATCH',
      body: JSON.stringify({ feedback, adjustmentChoice })
    });
  }

  // ─── Daily Quiz ──────────────────────────────────────────────────────────
  async getQuizResults() {
    return this.request('/quiz');
  }

  async saveQuizResult(quizData) {
    return this.request('/quiz', { method: 'POST', body: JSON.stringify(quizData) });
  }

  // ─── Insights ────────────────────────────────────────────────────────────
  async getInsights() {
    return this.request('/insights');
  }

  // ─── Settings & Privacy ──────────────────────────────────────────────────
  async getSettings() {
    return this.request('/settings');
  }

  async updateSettings(settings) {
    return this.request('/settings', { method: 'PUT', body: JSON.stringify(settings) });
  }

  async deleteUserData() {
    return this.request('/settings/delete-data', { method: 'POST' });
  }
}

export const api = new ApiClient();
