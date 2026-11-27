import React, { useState, useEffect, Suspense, lazy } from 'react';
import { ArrowLeft } from 'lucide-react';
import Sidebar from './components/Sidebar.jsx';
import Navbar from './components/Navbar.jsx';
import MobileNavigation from './components/MobileNavigation.jsx';
import NeedHelpModal from './components/NeedHelpModal.jsx';
import AuthModal from './components/AuthModal.jsx';
import Logo from './components/Logo.jsx';
import { PageSkeleton } from './components/SkeletonLoader.jsx';

import LandingPage from './pages/LandingPage.jsx';

// Route-based code splitting — each page loads on demand
const DashboardPage = lazy(() => import('./pages/DashboardPage.jsx'));
const CheckInPage   = lazy(() => import('./pages/CheckInPage.jsx'));
const HistoryPage   = lazy(() => import('./pages/HistoryPage.jsx'));
const JournalPage   = lazy(() => import('./pages/JournalPage.jsx'));
const InsightsPage  = lazy(() => import('./pages/InsightsPage.jsx'));
const WellbeingPage = lazy(() => import('./pages/WellbeingPage.jsx'));
const SettingsPage  = lazy(() => import('./pages/SettingsPage.jsx'));
const PrivacyPage   = lazy(() => import('./pages/PrivacyPage.jsx'));
const MyDayPage     = lazy(() => import('./pages/MyDayPage.jsx'));
const TrainingPage  = lazy(() => import('./pages/TrainingPage.jsx'));
const DailyQuizPage = lazy(() => import('./pages/DailyQuizPage.jsx'));

import { api } from './api/client.js';
import { sounds } from './services/soundEffects.js';
import { setMotionOrigin } from './utils/motion.js';

function resolveTheme(preference) {
  if (preference === 'system') {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
    return 'dark';
  }
  return preference === 'light' ? 'light' : 'dark';
}

export default function App() {
  const [currentPage, setCurrentPage] = useState('landing');
  const [user, setUser]               = useState(null);
  const [checkins, setCheckins]       = useState([]);
  const [theme, setTheme]             = useState(() => localStorage.getItem('mindsense_theme') || 'dark');
  const [resolvedTheme, setResolvedTheme] = useState(() => resolveTheme(localStorage.getItem('mindsense_theme') || 'dark'));
  const [soundEnabled, setSoundEnabled]   = useState(sounds.isEnabled());
  const [reducedMotion, setReducedMotion] = useState(localStorage.getItem('mindsense_reduced_motion') === 'true');

  // Modal state
  const [isAuthOpen,       setIsAuthOpen]       = useState(false);
  const [authInitialMode,  setAuthInitialMode]  = useState('login');
  const [isHelpOpen,       setIsHelpOpen]       = useState(false);
  const [isCrisisAlert,    setIsCrisisAlert]    = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  // ── Theme ──────────────────────────────────────────────────────────
  useEffect(() => {
    const apply = () => {
      const effective = resolveTheme(theme);
      setResolvedTheme(effective);
      document.documentElement.setAttribute('data-theme', effective);
    };
    apply();
    localStorage.setItem('mindsense_theme', theme);

    if (theme === 'system' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: light)');
      mq.addEventListener('change', apply);
      return () => mq.removeEventListener('change', apply);
    }
  }, [theme]);

  // ── Reduced Motion ─────────────────────────────────────────────────
  useEffect(() => {
    document.body.classList.toggle('reduce-motion', reducedMotion);
    localStorage.setItem('mindsense_reduced_motion', String(reducedMotion));
  }, [reducedMotion]);

  // ── Data fetching ──────────────────────────────────────────────────
  const fetchUserCheckins = async () => {
    try {
      const res = await api.getCheckIns();
      if (res?.checkins) setCheckins(res.checkins);
    } catch (err) {
      console.warn('Failed to fetch checkins:', err);
    }
  };

  // ── Session restoration (cookie-based, no localStorage token) ──────
  useEffect(() => {
    const initSession = async () => {
      try {
        const res = await api.getMe();
        if (res?.user) {
          setUser(res.user);
          setCurrentPage('dashboard');
          fetchUserCheckins();
        }
      } catch {
        // No active session — stay on landing
      }
    };
    initSession();
  }, []);

  // ── Handlers ───────────────────────────────────────────────────────
  const handleAuthSuccess = (authenticatedUser) => {
    setUser(authenticatedUser);
    setCurrentPage('dashboard');
    fetchUserCheckins();
  };

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
    setCheckins([]);
    setCurrentPage('landing');
  };

  const handleToggleTheme = () => {
    sounds.playClick();
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  const handleToggleSound        = (enabled) => { setSoundEnabled(enabled); sounds.setEnabled(enabled); };
  const handleToggleReducedMotion = (enabled) => setReducedMotion(enabled);
  const handleOpenAuth           = (mode = 'login', event = null) => { if (event) setMotionOrigin(event); setAuthInitialMode(mode); setIsAuthOpen(true); };
  const handleOpenHelp           = (isCrisis = false, event = null) => { if (event) setMotionOrigin(event); setIsCrisisAlert(isCrisis); setIsHelpOpen(true); };

  const handleNavigate = (pageId) => {
    sounds.playClick();
    setCurrentPage(pageId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Guest start — works with live backend (JWT) or offline fallback (localStorage)
  const handleStartCheckInFromLanding = async () => {
    sounds.playClick();
    if (user) {
      setCurrentPage('checkin');
      return;
    }
    try {
      const res = await api.continueAsGuest();
      // Accept both a real JWT session and the offline guest fallback
      // (offline fallback returns token: null but user is still set)
      if (res?.user) {
        if (res.token) api.setToken(res.token);
        setUser(res.user);
        setCurrentPage('checkin');
        fetchUserCheckins();
      } else {
        // No backend and no fallback user — open sign-in as last resort
        handleOpenAuth('login');
      }
    } catch (err) {
      console.warn('Guest session failed — please sign in:', err.message);
      handleOpenAuth('login');
    }
  };

  // ── Public (unauthenticated) views ─────────────────────────────────
  if (!user) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg-app)', position: 'relative' }}>
        {currentPage === 'privacy' ? (
          <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <header style={{
              height: '64px',
              borderBottom: '1px solid var(--border-color)',
              background: 'var(--bg-surface)',
              display: 'flex',
              alignItems: 'center'
            }}>
              <div style={{
                maxWidth: '1140px', margin: '0 auto', padding: '0 24px',
                width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between'
              }}>
                <div onClick={() => setCurrentPage('landing')} style={{ cursor: 'pointer' }}>
                  <Logo size={28} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => setCurrentPage('landing')}>
                    <ArrowLeft size={14} /> Back to Home
                  </button>
                  <button className="btn btn-primary btn-sm" onClick={(e) => handleOpenAuth('login', e)}>
                    Sign In
                  </button>
                </div>
              </div>
            </header>
            <main style={{ flex: 1 }} className="rubber-scroll">
              <Suspense fallback={<PageSkeleton />}>
                <PrivacyPage isPublic onDataDeleted={fetchUserCheckins} />
              </Suspense>
            </main>
          </div>
        ) : (
          <LandingPage
            onStartCheckIn={handleStartCheckInFromLanding}
            onOpenAuth={handleOpenAuth}
            onNavigate={handleNavigate}
          />
        )}

        <AuthModal
          isOpen={isAuthOpen}
          onClose={() => setIsAuthOpen(false)}
          onAuthSuccess={handleAuthSuccess}
          initialMode={authInitialMode}
        />
        <NeedHelpModal
          isOpen={isHelpOpen}
          onClose={() => setIsHelpOpen(false)}
          isCrisisAlert={isCrisisAlert}
        />
      </div>
    );
  }

  // ── Authenticated app shell ────────────────────────────────────────
  return (
    <div className="app-container">
      <Sidebar
        activePage={currentPage}
        onNavigate={handleNavigate}
        user={user}
        onLogout={handleLogout}
      />

      <div className="main-content">
        <Navbar
          activePage={currentPage}
          user={user}
          onOpenHelp={(e) => handleOpenHelp(false, e)}
          resolvedTheme={resolvedTheme}
          onToggleTheme={handleToggleTheme}
          onNavigate={handleNavigate}
          onOpenMobileMenu={() => setIsMobileDrawerOpen(true)}
        />

        <main style={{ flex: 1 }} className="rubber-scroll">
          <Suspense fallback={<PageSkeleton />}>
            {currentPage === 'dashboard'  && <DashboardPage user={user} checkins={checkins} onNavigate={handleNavigate} />}
            {currentPage === 'checkin'    && <CheckInPage user={user} onCheckInSaved={fetchUserCheckins} onNavigate={handleNavigate} onTriggerCrisis={() => handleOpenHelp(true)} />}
            {currentPage === 'myday'      && <MyDayPage user={user} onNavigate={handleNavigate} />}
            {currentPage === 'training'   && <TrainingPage user={user} onNavigate={handleNavigate} />}
            {currentPage === 'history'    && <HistoryPage checkins={checkins} onDeleteCheckIn={fetchUserCheckins} onNavigate={handleNavigate} />}
            {currentPage === 'journal'    && <JournalPage user={user} />}
            {currentPage === 'insights'   && <InsightsPage onNavigate={handleNavigate} />}
            {currentPage === 'wellbeing'  && <WellbeingPage onNavigate={handleNavigate} />}
            {currentPage === 'quiz'       && <DailyQuizPage user={user} onNavigate={handleNavigate} />}
            {currentPage === 'settings'   && (
              <SettingsPage
                user={user} theme={theme} onSetTheme={setTheme} onLogout={handleLogout}
                onNavigate={handleNavigate} onDataDeleted={fetchUserCheckins}
                soundEnabled={soundEnabled} onToggleSound={handleToggleSound}
                reducedMotion={reducedMotion} onToggleReducedMotion={handleToggleReducedMotion}
              />
            )}
            {currentPage === 'privacy' && <PrivacyPage onDataDeleted={fetchUserCheckins} />}
          </Suspense>
        </main>
      </div>

      <MobileNavigation
        activePage={currentPage}
        onNavigate={handleNavigate}
        isDrawerOpen={isMobileDrawerOpen}
        onCloseDrawer={() => setIsMobileDrawerOpen(false)}
        onOpenDrawer={() => setIsMobileDrawerOpen(true)}
        onLogout={handleLogout}
        onOpenHelp={(e) => handleOpenHelp(false, e)}
      />

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} onAuthSuccess={handleAuthSuccess} initialMode={authInitialMode} />
      <NeedHelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} isCrisisAlert={isCrisisAlert} />
    </div>
  );
}
