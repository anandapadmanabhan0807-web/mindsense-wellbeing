import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar.jsx';
import Navbar from './components/Navbar.jsx';
import MobileNavigation from './components/MobileNavigation.jsx';
import NeedHelpModal from './components/NeedHelpModal.jsx';
import AuthModal from './components/AuthModal.jsx';
import InteractiveBackground from './components/InteractiveBackground.jsx';

import LandingPage from './pages/LandingPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import CheckInPage from './pages/CheckInPage.jsx';
import HistoryPage from './pages/HistoryPage.jsx';
import JournalPage from './pages/JournalPage.jsx';
import InsightsPage from './pages/InsightsPage.jsx';
import WellbeingPage from './pages/WellbeingPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import PrivacyPage from './pages/PrivacyPage.jsx';

// Feature Expansion Pages
import MyDayPage from './pages/MyDayPage.jsx';
import TrainingPage from './pages/TrainingPage.jsx';
import DailyQuizPage from './pages/DailyQuizPage.jsx';
import GamesPage from './pages/GamesPage.jsx';
import AchievementsPage from './pages/AchievementsPage.jsx';

import { api } from './api/client.js';
import { sounds } from './services/soundEffects.js';

export default function App() {
  const [currentPage, setCurrentPage] = useState('landing');
  const [user, setUser] = useState(null);
  const [checkins, setCheckins] = useState([]);
  const [theme, setTheme] = useState(localStorage.getItem('mindsense_theme') || 'dark');
  const [soundEnabled, setSoundEnabled] = useState(sounds.isEnabled());
  const [reducedMotion, setReducedMotion] = useState(localStorage.getItem('mindsense_reduced_motion') === 'true');

  // Modals
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState('login');
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isCrisisAlert, setIsCrisisAlert] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  // Apply Theme to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('mindsense_theme', theme);
  }, [theme]);

  // Apply Reduced Motion class to document body
  useEffect(() => {
    if (reducedMotion) {
      document.body.classList.add('reduce-motion');
    } else {
      document.body.classList.remove('reduce-motion');
    }
    localStorage.setItem('mindsense_reduced_motion', String(reducedMotion));
  }, [reducedMotion]);

  const fetchUserCheckins = async () => {
    try {
      const res = await api.getCheckIns();
      if (res && res.checkins) {
        setCheckins(res.checkins);
      }
    } catch (err) {
      console.warn('Failed to fetch checkins:', err);
    }
  };

  // Initial user session restoration
  useEffect(() => {
    const initSession = async () => {
      try {
        const res = await api.getMe();
        if (res && res.user) {
          setUser(res.user);
          // If returning user, jump to dashboard
          setCurrentPage('dashboard');
          fetchUserCheckins();
        }
      } catch {
        console.log('No active session, landing page will display.');
      }
    };
    initSession();
  }, []);

  const handleAuthSuccess = (authenticatedUser) => {
    setUser(authenticatedUser);
    setCurrentPage('dashboard');
    fetchUserCheckins();
  };

  const handleLogout = () => {
    api.logout();
    setUser(null);
    setCheckins([]);
    setCurrentPage('landing');
  };

  const handleToggleTheme = () => {
    sounds.playClick();
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleToggleSound = (enabled) => {
    setSoundEnabled(enabled);
    sounds.setEnabled(enabled);
  };

  const handleToggleReducedMotion = (enabled) => {
    setReducedMotion(enabled);
  };

  const handleOpenAuth = (mode = 'login') => {
    setAuthInitialMode(mode);
    setIsAuthOpen(true);
  };

  const handleStartCheckInFromLanding = () => {
    sounds.playClick();
    if (user) {
      setCurrentPage('checkin');
    } else {
      // Allow instant Guest entry or prompt login
      handleAuthSuccess({ id: 'usr_guest_demo', name: 'Guest Explorer', email: 'guest@mindsense.local', isGuest: true });
      setCurrentPage('checkin');
    }
  };

  const handleOpenHelp = (isCrisis = false) => {
    setIsCrisisAlert(isCrisis);
    setIsHelpOpen(true);
  };

  const handleNavigate = (pageId) => {
    sounds.playClick();
    setCurrentPage(pageId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // If user is viewing the landing page without an active session
  if (currentPage === 'landing' && !user) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg-app)', position: 'relative' }}>
        <InteractiveBackground reducedMotion={reducedMotion} />

        <LandingPage
          onStartCheckIn={handleStartCheckInFromLanding}
          onOpenAuth={handleOpenAuth}
          onNavigate={handleNavigate}
        />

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

  return (
    <div className="app-container" style={{ position: 'relative' }}>
      {/* Subtle interactive background aura */}
      <InteractiveBackground reducedMotion={reducedMotion} />

      {/* Desktop Sidebar (Section 21, 22) */}
      <Sidebar
        activePage={currentPage}
        onNavigate={handleNavigate}
        user={user}
        onLogout={handleLogout}
        onOpenHelp={() => handleOpenHelp(false)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      <div className="main-content" style={{ position: 'relative', zIndex: 1 }}>
        {/* Sticky Top Navbar */}
        <Navbar
          user={user}
          onOpenHelp={() => handleOpenHelp(false)}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onNavigate={handleNavigate}
          onOpenMobileMenu={() => setIsMobileDrawerOpen(true)}
        />

        {/* Page Switcher */}
        <main style={{ flex: 1, paddingBottom: '32px' }}>
          {currentPage === 'dashboard' && (
            <DashboardPage
              user={user}
              checkins={checkins}
              onNavigate={handleNavigate}
              onOpenHelp={() => handleOpenHelp(false)}
            />
          )}

          {currentPage === 'checkin' && (
            <CheckInPage
              user={user}
              onCheckInSaved={fetchUserCheckins}
              onNavigate={handleNavigate}
              onTriggerCrisis={() => handleOpenHelp(true)}
            />
          )}

          {currentPage === 'myday' && (
            <MyDayPage
              user={user}
              onNavigate={handleNavigate}
            />
          )}

          {currentPage === 'training' && (
            <TrainingPage
              user={user}
              onNavigate={handleNavigate}
            />
          )}

          {currentPage === 'history' && (
            <HistoryPage
              checkins={checkins}
              onDeleteCheckIn={fetchUserCheckins}
              onNavigate={handleNavigate}
            />
          )}

          {currentPage === 'journal' && (
            <JournalPage user={user} />
          )}

          {currentPage === 'insights' && (
            <InsightsPage onNavigate={handleNavigate} />
          )}

          {currentPage === 'wellbeing' && (
            <WellbeingPage onNavigate={handleNavigate} />
          )}

          {currentPage === 'games' && (
            <GamesPage user={user} />
          )}

          {currentPage === 'quiz' && (
            <DailyQuizPage
              user={user}
              onNavigate={handleNavigate}
            />
          )}

          {currentPage === 'achievements' && (
            <AchievementsPage user={user} />
          )}

          {currentPage === 'settings' && (
            <SettingsPage
              user={user}
              theme={theme}
              onSetTheme={setTheme}
              onLogout={handleLogout}
              onNavigate={handleNavigate}
              onDataDeleted={fetchUserCheckins}
              soundEnabled={soundEnabled}
              onToggleSound={handleToggleSound}
              reducedMotion={reducedMotion}
              onToggleReducedMotion={handleToggleReducedMotion}
            />
          )}

          {currentPage === 'privacy' && (
            <PrivacyPage onDataDeleted={fetchUserCheckins} />
          )}
        </main>
      </div>

      {/* Mobile Navigation Bar & Drawer (Section 21, 22) */}
      <MobileNavigation
        activePage={currentPage}
        onNavigate={handleNavigate}
        isDrawerOpen={isMobileDrawerOpen}
        onCloseDrawer={() => setIsMobileDrawerOpen(false)}
        onOpenDrawer={() => setIsMobileDrawerOpen(true)}
        user={user}
        onLogout={handleLogout}
        onOpenHelp={() => handleOpenHelp(false)}
      />

      {/* Global Modals */}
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
