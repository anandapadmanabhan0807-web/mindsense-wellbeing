import React, { useState, useEffect } from 'react';
import {
  Trophy,
  RotateCcw,
  Timer,
  Play
} from 'lucide-react';
import { api } from '../api/client.js';
import { sounds } from '../services/soundEffects.js';

// Memory tiles dataset
const MEMORY_ICONS = ['🌿', '💧', '☀️', '🌙', '⭐', '🌸'];

export default function GamesPage({ _user }) {
  const [activeGame, setActiveGame] = useState('memory'); // 'memory' | 'reaction' | 'breath'
  const [scores, setScores] = useState({});

  // Memory game state
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [gameTimer, setGameTimer] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [memoryComplete, setMemoryComplete] = useState(false);

  // Reaction game state
  const [reactionActive, setReactionActive] = useState(false);
  const [reactionTarget, setReactionTarget] = useState(null);
  const [reactionScore, setReactionScore] = useState(0);
  const [reactionSecondsLeft, setReactionSecondsLeft] = useState(15);

  const saveScore = async (game, score, time = null) => {
    try {
      const res = await api.saveGameScore({ game, score, time });
      if (res?.score) {
        setScores(prev => ({ ...prev, [game]: res.score }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadScores = async () => {
    try {
      const res = await api.getGameScores();
      if (res?.scores) {
        const scoreMap = {};
        res.scores.forEach(s => { scoreMap[s.game] = s; });
        setScores(scoreMap);
      }
    } catch (err) {
      console.warn('Failed to load game scores:', err);
    }
  };

  // --- Memory Game Logic ---
  const initMemoryGame = () => {
    const paired = [...MEMORY_ICONS, ...MEMORY_ICONS]
      .sort(() => Math.random() - 0.5)
      .map((emoji, idx) => ({ id: idx, emoji, icon: emoji, key: `${emoji}_${idx}` }));
    setCards(paired);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setGameTimer(0);
    setTimerRunning(false);
    setMemoryComplete(false);
  };

  useEffect(() => {
    loadScores();
    initMemoryGame();
  }, []);

  useEffect(() => {
    let interval;
    if (timerRunning && !memoryComplete) {
      interval = setInterval(() => {
        setGameTimer(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerRunning, memoryComplete]);

  const handleCardClick = (idx) => {
    if (flipped.length === 2 || flipped.includes(idx) || matched.includes(idx)) return;

    if (!timerRunning) setTimerRunning(true);
    sounds.playClick();

    const newFlipped = [...flipped, idx];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      const [first, second] = newFlipped;
      if (cards[first].emoji === cards[second].emoji) {
        // Matched!
        sounds.playSuccess();
        const updatedMatched = [...matched, first, second];
        setMatched(updatedMatched);
        setFlipped([]);

        if (updatedMatched.length === cards.length) {
          // Finished game
          sounds.playLevelUp();
          setTimerRunning(false);
          setMemoryComplete(true);
          const finalScore = Math.max(10, 100 - moves * 3);
          saveScore('memory', finalScore, gameTimer);
        }
      } else {
        // Not matched, flip back after 700ms
        setTimeout(() => {
          setFlipped([]);
        }, 700);
      }
    }
  };

  const reactionScoreRef = React.useRef(0);

  const startReactionGame = () => {
    sounds.playClick();
    reactionScoreRef.current = 0;
    setReactionScore(0);
    setReactionSecondsLeft(15);
    setReactionActive(true);
    spawnTarget();
  };

  const spawnTarget = () => {
    const x = Math.floor(Math.random() * 80) + 10; // 10% to 90%
    const y = Math.floor(Math.random() * 70) + 15; // 15% to 85%
    setReactionTarget({ x, y, id: Date.now() });
  };

  const handleTapTarget = () => {
    sounds.playClick();
    reactionScoreRef.current += 1;
    setReactionScore(reactionScoreRef.current);
    spawnTarget();
  };

  useEffect(() => {
    let interval;
    if (reactionActive) {
      interval = setInterval(() => {
        setReactionSecondsLeft(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            setReactionActive(false);
            sounds.playLevelUp();
            saveScore('reaction', reactionScoreRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [reactionActive]);


  return (
    <div style={{ maxWidth: '880px', margin: '0 auto', padding: '32px 24px 80px' }}>
      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--cyan-accent)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
            Restorative Distraction
          </span>
        </div>
        <h1 style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          Mental Break Games
        </h1>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
          Lightweight, low-pressure games designed to give your mind a calming 2-minute reset.
        </p>
      </div>

      {/* Safety notice (Section 13) */}
      <div style={{
        background: 'rgba(47, 128, 237, 0.08)',
        border: '1px solid var(--border-color)',
        borderRadius: '12px',
        padding: '12px 16px',
        marginBottom: '24px',
        fontSize: '0.8rem',
        color: 'var(--text-secondary)'
      }}>
        <strong>Note:</strong> These mini games are simple casual activities for sensory rest. They are not medical therapies or cognitive tests.
      </div>

      {/* Game Selector Tabs */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {[
          { id: 'memory', label: 'Mindful Memory Match' },
          { id: 'reaction', label: 'Serenity Tap (Focus)' }
        ].map(tab => (
          <button
            key={tab.id}
            className={`btn btn-sm ${activeGame === tab.id ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => {
              sounds.playClick();
              setActiveGame(tab.id);
            }}
            style={{ padding: '8px 18px' }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* GAME 1: Mindful Memory Match */}
      {activeGame === 'memory' && (
        <div className="glass-card" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Moves: <strong style={{ color: 'var(--text-primary)' }}>{moves}</strong>
              </span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <Timer size={14} /> {gameTimer}s
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              {scores.memory && (
                <span style={{ fontSize: '0.8rem', color: 'var(--cyan-accent)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Trophy size={13} /> High Score: {scores.memory.highScore}
                </span>
              )}
              <button
                className="btn btn-outline btn-sm"
                onClick={() => {
                  sounds.playClick();
                  initMemoryGame();
                }}
                style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                <RotateCcw size={13} /> Restart
              </button>
            </div>
          </div>

          {/* Cards Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '12px',
            maxWidth: '480px',
            margin: '0 auto 24px'
          }}>
            {cards.map((card, idx) => {
              const isFlipped = flipped.includes(idx) || matched.includes(idx);
              const isMatched = matched.includes(idx);

              return (
                <div
                  key={idx}
                  onClick={() => handleCardClick(idx)}
                  style={{
                    aspectRatio: '1',
                    borderRadius: '12px',
                    background: isMatched
                      ? 'rgba(52, 211, 153, 0.15)'
                      : isFlipped
                      ? 'rgba(77, 212, 216, 0.2)'
                      : 'var(--bg-input)',
                    border: '1px solid',
                    borderColor: isMatched
                      ? '#34D399'
                      : isFlipped
                      ? 'var(--cyan-accent)'
                      : 'var(--border-color)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.8rem',
                    cursor: isMatched ? 'default' : 'pointer',
                    userSelect: 'none',
                    transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                    transform: isFlipped ? 'scale(1.02)' : 'scale(1)'
                  }}
                >
                  {isFlipped ? (card.emoji || card.icon) : '✨'}
                </div>
              );
            })}
          </div>

          {memoryComplete && (
            <div style={{ textAlign: 'center', padding: '16px', background: 'rgba(52, 211, 153, 0.1)', borderRadius: '12px', border: '1px solid rgba(52, 211, 153, 0.3)' }}>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#34D399', marginBottom: '4px' }}>
                Pairs Matched! Relaxed and Clear.
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Completed in {moves} moves ({gameTimer} seconds). +10 XP added to your account!
              </p>
            </div>
          )}
        </div>
      )}

      {/* GAME 2: Serenity Tap */}
      {activeGame === 'reaction' && (
        <div className="glass-card" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Nodes Tapped: <strong style={{ color: 'var(--text-primary)', fontSize: '1rem' }}>{reactionScore}</strong>
              </span>
              <span style={{ marginLeft: '16px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Time: <strong style={{ color: 'var(--cyan-accent)' }}>{reactionSecondsLeft}s</strong>
              </span>
            </div>

            {scores.reaction && (
              <span style={{ fontSize: '0.8rem', color: 'var(--cyan-accent)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <Trophy size={13} /> High Score: {scores.reaction.highScore}
              </span>
            )}
          </div>

          <div style={{
            position: 'relative',
            height: '320px',
            background: 'var(--bg-input)',
            borderRadius: '16px',
            border: '1px solid var(--border-color)',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {!reactionActive && (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
                  Calm Attention Tap
                </h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: '360px', margin: '0 auto 18px' }}>
                  Tap the glowing water orbs as they gently appear to anchor your focus.
                </p>
                <button className="btn btn-primary" onClick={startReactionGame} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <Play size={16} /> Start 15s Round
                </button>
              </div>
            )}

            {reactionActive && reactionTarget && (
              <button
                onClick={handleTapTarget}
                style={{
                  position: 'absolute',
                  left: `${reactionTarget.x}%`,
                  top: `${reactionTarget.y}%`,
                  transform: 'translate(-50%, -50%)',
                  width: '54px',
                  height: '54px',
                  borderRadius: '50%',
                  background: 'radial-gradient(circle, #4DD4D8 0%, #2F80ED 100%)',
                  border: 'none',
                  boxShadow: '0 0 20px rgba(77, 212, 216, 0.6)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  fontSize: '1.2rem',
                  animation: 'pulse 1.2s infinite'
                }}
              >
                💧
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
