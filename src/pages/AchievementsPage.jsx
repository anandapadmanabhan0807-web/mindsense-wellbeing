import React, { useState, useEffect } from 'react';
import {
  Flame,
  CheckCircle2,
  Lock,
  SmilePlus,
  Dumbbell,
  BookOpen,
  Info
} from 'lucide-react';
import { api } from '../api/client.js';

const ACHIEVEMENTS_LIST = [
  {
    id: 'first_checkin',
    title: 'First Mood Check-In',
    desc: 'Began your journey of emotional self-awareness.',
    icon: SmilePlus,
    xpReward: 10
  },
  {
    id: 'first_workout',
    title: 'First Training Session',
    desc: 'Completed your first set of comfortable bodyweight movements.',
    icon: Dumbbell,
    xpReward: 20
  },
  {
    id: 'first_mission',
    title: 'Mission Complete',
    desc: 'Checked off an activity from your personal My Day plan.',
    icon: CheckCircle2,
    xpReward: 10
  },
  {
    id: 'first_journal',
    title: 'Private Reflection',
    desc: 'Wrote your first entry in the private journal.',
    icon: BookOpen,
    xpReward: 10
  },
  {
    id: 'streak_3',
    title: '3-Day Rhythm',
    desc: 'Returned for three consecutive days of mindful awareness.',
    icon: Flame,
    xpReward: 25
  },
  {
    id: 'streak_5',
    title: '5-Day Momentum',
    desc: 'Built a consistent week of self-care.',
    icon: Flame,
    xpReward: 35
  },
  {
    id: 'streak_7',
    title: 'Full Week Milestone',
    desc: 'Maintained 7 days of daily check-ins and reflection.',
    icon: Flame,
    xpReward: 50
  },
  {
    id: 'workouts_5',
    title: 'Active Consistency',
    desc: 'Completed 5 distinct training sessions.',
    icon: Dumbbell,
    xpReward: 40
  },
  {
    id: 'journals_10',
    title: 'Deep Inquirer',
    desc: 'Recorded 10 reflective journal entries.',
    icon: BookOpen,
    xpReward: 50
  }
];

export default function AchievementsPage({ _user }) {
  const [gamification, setGamification] = useState({
    xp: 380,
    level: 3,
    currentStreak: 5,
    unlockedAchievements: ['first_checkin', 'first_workout', 'first_mission', 'streak_3', 'streak_5']
  });
  const [_loading, setLoading] = useState(true);

  const loadGamification = async () => {
    try {
      const res = await api.getGamification();
      if (res?.gamification) {
        setGamification(res.gamification);
      }
    } catch (err) {
      console.warn('Failed to load gamification:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGamification();
  }, []);

  const currentLevel = gamification.level || 1;
  const currentXP = gamification.xp || 0;
  // Calculate next level threshold: level * level * 35
  const currentTierBase = (currentLevel - 1) * (currentLevel - 1) * 35;
  const nextTierTarget = currentLevel * currentLevel * 35;
  const progressInLevel = Math.max(0, currentXP - currentTierBase);
  const spanInLevel = Math.max(1, nextTierTarget - currentTierBase);
  const pct = Math.min(100, Math.round((progressInLevel / spanInLevel) * 100));

  const unlocked = gamification.unlockedAchievements || [];

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '32px 24px 80px' }}>
      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--cyan-accent)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
            Personal Growth
          </span>
        </div>
        <h1 style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          Progression &amp; Milestones
        </h1>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
          Gentle milestones celebrating your small daily acts of self-care and movement.
        </p>
      </div>

      {/* Crucial Ethical / Responsible Gamification Notice (Section 15) */}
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
        color: 'var(--text-secondary)',
        lineHeight: 1.5
      }}>
        <Info size={18} style={{ color: 'var(--cyan-accent)', flexShrink: 0 }} />
        <span>
          <strong>Motivational Purpose:</strong> This progression system is designed for light personal motivation. It does not measure your mental health, psychological status, or personal worth.
        </span>
      </div>

      {/* Level & XP Overview Card */}
      <div className="glass-card" style={{ padding: '28px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, rgba(47, 128, 237, 0.25) 0%, rgba(77, 212, 216, 0.2) 100%)',
              border: '1px solid rgba(77, 212, 216, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--cyan-accent)',
              fontSize: '1.4rem',
              fontWeight: 800
            }}>
              {currentLevel}
            </div>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>
                Current Level
              </div>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                Level {currentLevel} • Mindful Pathfinder
              </h3>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--cyan-accent)' }}>
              {currentXP} XP
            </span>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Next Level at {nextTierTarget} XP
            </div>
          </div>
        </div>

        {/* Level XP Bar */}
        <div style={{ height: '10px', background: 'var(--bg-input)', borderRadius: '999px', overflow: 'hidden' }}>
          <div
            style={{
              width: `${pct}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #2F80ED, #4DD4D8)',
              borderRadius: '999px',
              transition: 'width 0.4s ease'
            }}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px' }}>
          <span>{currentTierBase} XP</span>
          <span>{pct}% to Level {currentLevel + 1}</span>
          <span>{nextTierTarget} XP</span>
        </div>
      </div>

      {/* Gentle Streak Card (Section 16) */}
      <div
        className="glass-card"
        style={{
          padding: '24px',
          marginBottom: '28px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: 'rgba(249, 115, 22, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#F97316'
          }}>
            <Flame size={26} />
          </div>
          <div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              🔥 {gamification.currentStreak || 1} Day Activity Streak
            </div>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Welcome back. Consistency is about returning whenever you're ready, not rigid perfection.
            </p>
          </div>
        </div>

        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', background: 'var(--bg-input)', padding: '6px 14px', borderRadius: '8px' }}>
          Daily Check-In, Training, or Journal counts
        </div>
      </div>

      {/* Achievements Grid */}
      <div>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '16px' }}>
          Badges &amp; Achievements
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
          {ACHIEVEMENTS_LIST.map(ach => {
            const isUnlocked = unlocked.includes(ach.id);
            const Icon = ach.icon;

            return (
              <div
                key={ach.id}
                style={{
                  padding: '18px',
                  borderRadius: '14px',
                  background: isUnlocked ? 'rgba(77, 212, 216, 0.05)' : 'var(--bg-input)',
                  border: '1px solid',
                  borderColor: isUnlocked ? 'rgba(77, 212, 216, 0.25)' : 'var(--border-color)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '14px',
                  opacity: isUnlocked ? 1 : 0.65,
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '10px',
                  background: isUnlocked ? 'rgba(77, 212, 216, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                  color: isUnlocked ? 'var(--cyan-accent)' : 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  {isUnlocked ? <Icon size={20} /> : <Lock size={18} />}
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h4 style={{ fontSize: '0.925rem', fontWeight: 700, color: isUnlocked ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                      {ach.title}
                    </h4>
                    <span style={{ fontSize: '0.72rem', color: isUnlocked ? '#34D399' : 'var(--text-muted)', fontWeight: 700 }}>
                      +{ach.xpReward} XP
                    </span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: 1.4 }}>
                    {ach.desc}
                  </p>
                  {isUnlocked && (
                    <div style={{ fontSize: '0.7rem', color: 'var(--cyan-accent)', fontWeight: 600, marginTop: '6px' }}>
                      ✓ Unlocked
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
