import React from 'react';
import {
  SmilePlus,
  Cpu,
  LineChart,
  HeartHandshake,
  ShieldCheck,
  ArrowRight,
  Lock,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import Logo from '../components/Logo.jsx';

export default function LandingPage({ onStartCheckIn, onOpenAuth, onNavigate }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top Navigation */}
      <header style={{
        height: '76px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        maxWidth: '1200px',
        margin: '0 auto',
        width: '100%'
      }}>
        <Logo size={36} />

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            className="btn btn-outline btn-sm"
            onClick={() => onOpenAuth('login')}
          >
            Sign In
          </button>
          <button
            className="btn btn-primary btn-sm"
            onClick={onStartCheckIn}
          >
            Start Check-In
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section style={{
        padding: '60px 24px 80px',
        maxWidth: '1160px',
        margin: '0 auto',
        width: '100%',
        display: 'grid',
        gridTemplateColumns: '1fr',
        gap: '48px',
        alignItems: 'center'
      }} className="hero-grid">
        <style>{`
          @media (min-width: 900px) {
            .hero-grid { grid-template-columns: 1.15fr 0.85fr !important; }
          }
        `}</style>

        {/* Hero Left Content */}
        <div>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '5px 12px',
            borderRadius: '999px',
            background: 'rgba(56, 189, 248, 0.08)',
            border: '1px solid rgba(56, 189, 248, 0.22)',
            color: 'var(--cyan-accent)',
            fontSize: '0.78rem',
            fontWeight: 600,
            marginBottom: '20px',
            letterSpacing: '0.01em'
          }}>
            <span>Affective Computing • Emotion Intelligence Platform</span>
          </div>

          <h1 style={{
            fontSize: 'clamp(2.3rem, 4.5vw, 3.4rem)',
            fontWeight: 800,
            lineHeight: 1.15,
            letterSpacing: '-0.03em',
            marginBottom: '18px',
            color: 'var(--text-primary)'
          }}>
            Understand your mood.<br />
            <span style={{
              background: 'linear-gradient(135deg, #38BDF8 0%, #60A5FA 50%, #818CF8 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              Take care of your mind.
            </span>
          </h1>

          <p style={{
            fontSize: '1.05rem',
            color: 'var(--text-secondary)',
            lineHeight: 1.6,
            maxWidth: '520px',
            marginBottom: '28px'
          }}>
            MindSense uses simple AI-based emotion analysis and human-centered design to help you reflect on your emotional well-being.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
            <button
              className="btn btn-accent btn-lg"
              onClick={onStartCheckIn}
            >
              Start a Check-In <ArrowRight size={17} />
            </button>

            <a
              href="#features"
              className="btn btn-secondary btn-lg"
            >
              Explore Features
            </a>
          </div>

          {/* Credibility & Disclaimer note */}
          <div style={{ marginTop: '24px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
            <ShieldCheck size={15} style={{ color: 'var(--cyan-accent)', flexShrink: 0 }} />
            <span>Client-isolated data. Educational & self-awareness tool — not medical diagnostic software.</span>
          </div>
        </div>

        {/* Hero Right Visual: Authentic Affective Computing Telemetry Panel (NO PEOPLE) */}
        <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
          <div className="glass-card" style={{
            width: '100%',
            maxWidth: '460px',
            padding: '20px',
            border: '1px solid rgba(56, 189, 248, 0.25)',
            boxShadow: '0 16px 40px -8px rgba(2, 6, 23, 0.7), 0 0 24px rgba(56, 189, 248, 0.12)'
          }}>
            {/* Telemetry Header */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '1px solid var(--border-color)',
              paddingBottom: '12px',
              marginBottom: '14px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10B981', boxShadow: '0 0 8px #10B981' }} />
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                  Affective Telemetry
                </span>
              </div>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--cyan-accent)', background: 'rgba(56, 189, 248, 0.1)', padding: '2px 8px', borderRadius: '4px' }}>
                NLP Lexicon v1.2
              </span>
            </div>

            {/* Input Reflection Sample */}
            <div style={{
              background: 'var(--bg-input)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: '12px 14px',
              marginBottom: '14px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Sample Reflection Input
                </span>
                <span style={{ fontSize: '0.7rem', color: 'var(--cyan-accent)', fontFamily: 'var(--font-mono)' }}>
                  Text • 74 chars
                </span>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', fontStyle: 'italic', lineHeight: 1.45 }}>
                "Finished a demanding presentation today, felt a great sense of relief and calm afterwards."
              </p>
            </div>

            {/* Output State Banner */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '10px',
              marginBottom: '14px'
            }}>
              <div style={{
                background: 'rgba(56, 189, 248, 0.08)',
                border: '1px solid rgba(56, 189, 248, 0.22)',
                borderRadius: 'var(--radius-sm)',
                padding: '8px 10px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Primary State</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--cyan-accent)', marginTop: '2px' }}>CALM</div>
              </div>

              <div style={{
                background: 'rgba(37, 99, 235, 0.08)',
                border: '1px solid rgba(37, 99, 235, 0.22)',
                borderRadius: 'var(--radius-sm)',
                padding: '8px 10px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Confidence</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#93C5FD', fontFamily: 'var(--font-mono)', marginTop: '2px' }}>84.2%</div>
              </div>

              <div style={{
                background: 'rgba(16, 185, 129, 0.08)',
                border: '1px solid rgba(16, 185, 129, 0.22)',
                borderRadius: 'var(--radius-sm)',
                padding: '8px 10px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Valence</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#34D399', fontFamily: 'var(--font-mono)', marginTop: '2px' }}>+0.78</div>
              </div>
            </div>

            {/* Probability Vector Bars */}
            <div style={{ marginBottom: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Affective Density Vector
                </span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
                  7 classes
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {[
                  { label: 'Calm', pct: 84, color: '#38BDF8' },
                  { label: 'Happy', pct: 11, color: '#34D399' },
                  { label: 'Neutral', pct: 4, color: '#94A3B8' },
                  { label: 'Stressed', pct: 1, color: '#FB923C' }
                ].map(item => (
                  <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem' }}>
                    <span style={{ width: '48px', color: 'var(--text-secondary)', fontWeight: 500 }}>{item.label}</span>
                    <div style={{ flex: 1, height: '5px', background: 'var(--bg-input)', borderRadius: '999px', overflow: 'hidden' }}>
                      <div style={{ width: `${item.pct}%`, height: '100%', background: item.color, borderRadius: '999px' }} />
                    </div>
                    <span style={{ width: '30px', textAlign: 'right', fontFamily: 'var(--font-mono)', color: item.color, fontWeight: 600 }}>{item.pct}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Generated Contextual Insight Preview */}
            <div style={{
              background: 'var(--bg-surface-elevated)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              padding: '10px 12px',
              fontSize: '0.78rem',
              color: 'var(--text-secondary)',
              lineHeight: 1.45,
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px'
            }}>
              <span style={{ color: 'var(--cyan-accent)', fontWeight: 700 }}>•</span>
              <span>
                <strong>System Observation:</strong> Positive lexical valence detected. Suggesting continuation of grounding routine.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Feature Cards Section */}
      <section id="features" style={{
        padding: '50px 24px 60px',
        maxWidth: '1160px',
        margin: '0 auto',
        width: '100%'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--cyan-accent)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            System Architecture
          </span>
          <h2 style={{ fontSize: '1.85rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px', letterSpacing: '-0.02em' }}>
            Core AI &amp; Well-Being Features
          </h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '540px', margin: '6px auto 0', fontSize: '0.925rem' }}>
            Empowering emotional self-awareness through transparent natural language processing and restorative practices.
          </p>
        </div>

        <div className="grid-4">
          {/* Card 1: Mood Check-In */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: 'rgba(56, 189, 248, 0.12)',
                color: 'var(--cyan-accent)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px'
              }}>
                <SmilePlus size={20} />
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '6px' }}>1. Mood Check-In</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '14px' }}>
                Capture real-time affective states via freeform text reflections or microphone voice capture with speech transcription.
              </p>
            </div>
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '10px', fontSize: '0.72rem', color: 'var(--cyan-accent)', fontFamily: 'var(--font-mono)' }}>
              Modality: Text + Voice
            </div>
          </div>

          {/* Card 2: Emotion Analysis */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: 'rgba(37, 99, 235, 0.12)',
                color: 'var(--primary-blue)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px'
              }}>
                <Cpu size={20} />
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '6px' }}>2. Emotion Analysis</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '14px' }}>
                A transparent affective lexicon maps input to 7 categories, calculating confidence and linguistic marker contributions.
              </p>
            </div>
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '10px', fontSize: '0.72rem', color: '#60A5FA', fontFamily: 'var(--font-mono)' }}>
              Classes: 7 Affective States
            </div>
          </div>

          {/* Card 3: Personal Insights */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: 'rgba(129, 140, 248, 0.12)',
                color: 'var(--purple-accent)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px'
              }}>
                <LineChart size={20} />
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '6px' }}>3. Personal Insights</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '14px' }}>
                Data-driven longitudinal pattern detection. Trends unlock only after sufficient logs (≥3 check-ins) to prevent false claims.
              </p>
            </div>
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '10px', fontSize: '0.72rem', color: '#A78BFA', fontFamily: 'var(--font-mono)' }}>
              Analysis: Gated Threshold
            </div>
          </div>

          {/* Card 4: Well-being Resources */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: 'rgba(16, 185, 129, 0.12)',
                color: 'var(--emo-happy)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px'
              }}>
                <HeartHandshake size={20} />
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '6px' }}>4. Well-being Resources</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '14px' }}>
                Interactive self-care tools including an animated 60-second breathing pacer, guided reflections, and a private journal.
              </p>
            </div>
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '10px', fontSize: '0.72rem', color: '#34D399', fontFamily: 'var(--font-mono)' }}>
              Self-Care: Non-Clinical Tools
            </div>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section style={{
        padding: '40px 24px 60px',
        maxWidth: '1040px',
        margin: '0 auto',
        width: '100%'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--cyan-accent)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Pipeline
          </span>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '4px', letterSpacing: '-0.02em' }}>How MindSense Works</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>
            A four-stage affective pipeline designed for clarity, safety, and user control.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
          {[
            { step: '01', stage: 'Capture', title: 'Share how you feel', desc: 'Type thoughts or use speech input to express your current state in natural language.' },
            { step: '02', stage: 'Analysis', title: 'AI analyses patterns', desc: 'Affective semantic mapping evaluates lexicon tokens, negations, and emotional intensity.' },
            { step: '03', stage: 'Snapshot', title: 'View your result', desc: 'Inspect your estimated emotional state, confidence score, and clear linguistic rationale.' },
            { step: '04', stage: 'Care', title: 'Simple suggestions', desc: 'Receive safe, non-medical self-care practices tailored to promote emotional grounding.' }
          ].map((item) => (
            <div
              key={item.step}
              className="glass-card"
              style={{ padding: '20px', position: 'relative' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{
                  fontSize: '1.35rem',
                  fontWeight: 800,
                  color: 'var(--cyan-accent)',
                  fontFamily: 'var(--font-mono)'
                }}>
                  {item.step}
                </span>
                <span style={{
                  fontSize: '0.68rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: 'var(--text-muted)',
                  border: '1px solid var(--border-color)',
                  padding: '2px 6px',
                  borderRadius: '4px'
                }}>
                  {item.stage}
                </span>
              </div>
              <h4 style={{ fontSize: '0.98rem', fontWeight: 700, marginBottom: '6px', color: 'var(--text-primary)' }}>{item.title}</h4>
              <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Privacy Section */}
      <section style={{
        padding: '60px 24px',
        maxWidth: '900px',
        margin: '0 auto',
        width: '100%'
      }}>
        <div className="glass-card" style={{
          border: '1px solid var(--border-subtle)',
          padding: '36px 32px',
          textAlign: 'center',
          background: 'linear-gradient(135deg, rgba(18, 36, 64, 0.9) 0%, rgba(11, 31, 63, 0.9) 100%)'
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            background: 'rgba(77, 212, 216, 0.15)',
            color: 'var(--cyan-accent)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '16px'
          }}>
            <Lock size={24} />
          </div>

          <h2 style={{ fontSize: '1.6rem', fontWeight: 700, marginBottom: '12px' }}>
            "Your thoughts are personal."
          </h2>

          <p style={{
            color: 'var(--text-secondary)',
            fontSize: '0.95rem',
            lineHeight: 1.6,
            maxWidth: '640px',
            margin: '0 auto 24px'
          }}>
            MindSense is built with privacy at the core. Your journal entries and check-ins remain isolated to your session. We do not sell user data, train external models on your private notes, or require excessive personal credentials.
          </p>

          <button
            className="btn btn-outline btn-sm"
            onClick={() => onNavigate('privacy')}
          >
            Read Privacy Documentation <ChevronRight size={14} />
          </button>
        </div>
      </section>

      {/* Medical Disclaimer Banner */}
      <div style={{ maxWidth: '1160px', margin: '0 auto 40px', padding: '0 24px', width: '100%' }}>
        <div className="disclaimer-banner">
          <strong>Notice:</strong>
          <span>
            MindSense is an affective self-awareness and emotional well-being tool. It is not a medical diagnostic system and should not replace professional mental health care.
          </span>
        </div>
      </div>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid var(--border-color)',
        padding: '36px 24px',
        marginTop: 'auto',
        background: 'var(--bg-surface)'
      }}>
        <div style={{
          maxWidth: '1160px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px'
        }}>
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '20px'
          }}>
            <Logo size={28} />

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              <button onClick={() => onNavigate('privacy')} style={{ color: 'inherit' }}>Privacy</button>
              <button onClick={() => onNavigate('wellbeing')} style={{ color: 'inherit' }}>Self-Care</button>
              <button onClick={() => onNavigate('admin')} style={{ color: 'inherit' }}>Demo Statistics</button>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                style={{ color: 'inherit', display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                GitHub <ExternalLink size={12} />
              </a>
            </div>
          </div>

          <div style={{
            borderTop: '1px solid var(--border-color)',
            paddingTop: '20px',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.8rem',
            color: 'var(--text-muted)'
          }}>
            <span>© 2026 MindSense — Emotional Well-Being System</span>
            <span>Affective Computing &amp; Emotional Wellness</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
