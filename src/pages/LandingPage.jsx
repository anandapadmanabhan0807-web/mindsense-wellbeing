import React from 'react';
import {
  SmilePlus, Cpu, LineChart, HeartHandshake,
  ShieldCheck, ArrowRight, Lock, ChevronRight,
  Zap, TrendingUp
} from 'lucide-react';
import Logo from '../components/Logo.jsx';

const CURRENT_YEAR = new Date().getFullYear();

export default function LandingPage({ onStartCheckIn, onOpenAuth, onNavigate }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

      {/* ── Top navigation ───────────────────────────────────────── */}
      <header style={{
        height: '64px',
        borderBottom: '1px solid var(--border-color)',
        background: 'var(--bg-surface)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)'
      }}>
        <div style={{
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          maxWidth: '1160px',
          margin: '0 auto',
          width: '100%'
        }}>
          <Logo size={30} />

          <nav style={{ display: 'flex', alignItems: 'center', gap: '28px' }}>
            <a href="#capabilities" className="landing-nav-link">Capabilities</a>
            <a href="#workflow"     className="landing-nav-link">Workflow</a>
            <button onClick={() => onNavigate('privacy')} className="landing-nav-link">Privacy</button>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button className="btn btn-ghost btn-sm" onClick={(e) => onOpenAuth('login', e)}>
              Sign In
            </button>
            <button className="btn btn-primary btn-sm" onClick={onStartCheckIn}>
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section style={{
        padding: 'clamp(52px, 8vw, 88px) 24px clamp(60px, 8vw, 96px)',
        maxWidth: '1160px',
        margin: '0 auto',
        width: '100%',
        display: 'grid',
        gridTemplateColumns: '1fr',
        gap: '52px',
        alignItems: 'center'
      }} className="hero-grid" id="hero">
        <style>{`
          @media (min-width: 900px) { .hero-grid { grid-template-columns: 1.1fr 0.9fr !important; } }
        `}</style>

        {/* Left copy */}
        <div>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '7px',
            padding: '4px 13px', borderRadius: 'var(--radius-full)',
            background: 'var(--accent-soft)', border: '1px solid var(--accent-border)',
            color: 'var(--accent)', fontSize: '0.72rem', fontWeight: 700,
            marginBottom: '22px', letterSpacing: '0.03em'
          }}>
            <Zap size={11} />
            Local-First Emotional Well-Being Platform
          </div>

          <h1 style={{
            fontSize: 'clamp(2.1rem, 4.5vw, 3.2rem)',
            fontWeight: 800,
            lineHeight: 1.12,
            letterSpacing: '-0.03em',
            marginBottom: '20px',
            color: 'var(--text-primary)'
          }}>
            Understand emotional patterns.{' '}
            <span style={{ color: 'var(--accent)' }}>Protect mental clarity.</span>
          </h1>

          <p style={{
            fontSize: '1.025rem', color: 'var(--text-secondary)',
            lineHeight: 1.68, maxWidth: '500px', marginBottom: '32px'
          }}>
            MindSense brings structured mood check-ins, longitudinal trend analytics,
            private journaling, and recovery routines into one calm, local-first workspace.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
            <button className="btn btn-primary btn-lg" onClick={onStartCheckIn}>
              Start a Check-In <ArrowRight size={16} />
            </button>
            <button className="btn btn-secondary btn-lg" onClick={(e) => onOpenAuth('login', e)}>
              Sign In to Workspace
            </button>
          </div>

          <div style={{ marginTop: '28px', display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
            {[
              { icon: ShieldCheck, text: 'Zero third-party telemetry' },
              { icon: Lock,        text: 'Fully local data storage' },
              { icon: TrendingUp,  text: '7-state affective analysis' }
            ].map(({ icon: Icon, text }) => (
              <div key={text} style={{ display: 'flex', alignItems: 'center', gap: '7px', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                <Icon size={14} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Preview card */}
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '440px', boxShadow: 'var(--shadow-lg)' }}>
            {/* Card header */}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', marginBottom: '16px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--success)', boxShadow: '0 0 0 2px var(--success-soft)' }} />
                <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                  Check-In Evaluation
                </span>
              </div>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--accent)', background: 'var(--accent-soft)', padding: '2px 8px', borderRadius: '4px', border: '1px solid var(--accent-border)' }}>
                Local Engine
              </span>
            </div>

            {/* Sample input */}
            <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '12px 14px', marginBottom: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>Reflection</span>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>Text Input</span>
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-primary)', lineHeight: 1.5, fontStyle: 'italic' }}>
                "Finished a demanding quarterly review and felt steady relief afterward."
              </p>
            </div>

            {/* Result tiles */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '14px' }}>
              {[
                { label: 'Primary State', value: 'Calm',     color: 'var(--emo-calm)',    bg: 'var(--emo-calm-bg)' },
                { label: 'Confidence',    value: '84%',      color: 'var(--text-primary)', bg: 'var(--bg-input)', mono: true },
                { label: 'Signal',        value: 'Balanced', color: 'var(--emo-happy)',   bg: 'var(--emo-happy-bg)' }
              ].map(t => (
                <div key={t.label} style={{ background: t.bg, border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', padding: '10px', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.63rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.04em' }}>{t.label}</div>
                  <div style={{ fontSize: '0.92rem', fontWeight: 700, color: t.color, marginTop: '3px', fontFamily: t.mono ? 'var(--font-mono)' : 'inherit' }}>{t.value}</div>
                </div>
              ))}
            </div>

            {/* Distribution bars */}
            <div style={{ marginBottom: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>Distribution</span>
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>7 states</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {[
                  { label: 'Calm',    pct: 84, color: 'var(--emo-calm)' },
                  { label: 'Happy',   pct: 11, color: 'var(--emo-happy)' },
                  { label: 'Neutral', pct: 4,  color: 'var(--emo-neutral)' },
                  { label: 'Stressed',pct: 1,  color: 'var(--emo-stressed)' }
                ].map(item => (
                  <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem' }}>
                    <span style={{ width: '50px', color: 'var(--text-secondary)', fontWeight: 500 }}>{item.label}</span>
                    <div style={{ flex: 1, height: '5px', background: 'var(--bg-input)', borderRadius: '999px', overflow: 'hidden' }}>
                      <div style={{ width: `${item.pct}%`, height: '100%', background: item.color, borderRadius: '999px' }} />
                    </div>
                    <span className="tabular-nums" style={{ width: '30px', textAlign: 'right', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.72rem' }}>{item.pct}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommendation */}
            <div style={{ background: 'var(--bg-surface-elevated)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', padding: '10px 12px', fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              <strong style={{ color: 'var(--text-primary)' }}>Recommended:</strong> Maintain steady recovery pacing with a short evening screen break.
            </div>
          </div>
        </div>
      </section>

      {/* ── Capabilities ─────────────────────────────────────────── */}
      <section id="capabilities" style={{
        padding: 'clamp(44px,6vw,72px) 24px',
        background: 'var(--bg-surface)',
        borderTop: '1px solid var(--border-color)',
        borderBottom: '1px solid var(--border-color)'
      }}>
        <div style={{ maxWidth: '1160px', margin: '0 auto', width: '100%' }}>
          <div style={{ marginBottom: '36px', maxWidth: '540px' }}>
            <span className="section-eyebrow">Platform Capabilities</span>
            <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 1.9rem)', fontWeight: 700, color: 'var(--text-primary)', marginTop: '6px', letterSpacing: '-0.025em', lineHeight: 1.25 }}>
              Built for daily emotional clarity
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: '8px', fontSize: '0.9rem', lineHeight: 1.65 }}>
              Structured reflection, longitudinal analytics, and practical recovery tools — without distractions or external data exposure.
            </p>
          </div>

          <div className="grid-4">
            {[
              { icon: SmilePlus,    color: 'var(--emo-calm)',    bg: 'var(--emo-calm-bg)',    title: 'Mood Check-Ins',      desc: 'Log reflections via text or voice with immediate multi-state emotional tone evaluation.', meta: 'Text & Voice' },
              { icon: Cpu,         color: 'var(--primary)',     bg: 'var(--primary-subtle)', title: 'Transparent Analysis', desc: 'Lexicon NLP across 7 affective categories with confidence scores, negation, and intensity.', meta: '7 Affective States' },
              { icon: LineChart,   color: 'var(--violet)',      bg: 'var(--violet-soft)',    title: 'Trend Analytics',     desc: 'Monitor 7-day and 30-day trajectories with gated insights after a reliable baseline.', meta: '7D & 30D Views' },
              { icon: HeartHandshake, color: 'var(--success)', bg: 'var(--success-soft)',   title: 'Recovery Tools',      desc: 'Guided breathing pacers, structured reflection prompts, and a fully local private journal.', meta: 'Self-Care Suite' }
            ].map(card => {
              const Icon = card.icon;
              return (
                <div key={card.title} className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: card.bg, color: card.color, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                    <Icon size={18} />
                  </div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '7px', color: 'var(--text-primary)' }}>{card.title}</h3>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.58, flex: 1, marginBottom: '16px' }}>{card.desc}</p>
                  <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '10px', fontSize: '0.69rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontWeight: 600, letterSpacing: '0.03em' }}>
                    {card.meta}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Workflow ─────────────────────────────────────────────── */}
      <section id="workflow" style={{ padding: 'clamp(44px,6vw,72px) 24px', maxWidth: '1160px', margin: '0 auto', width: '100%' }}>
        <div style={{ marginBottom: '36px' }}>
          <span className="section-eyebrow">Workflow</span>
          <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 1.9rem)', fontWeight: 700, marginTop: '6px', letterSpacing: '-0.025em', color: 'var(--text-primary)', lineHeight: 1.25 }}>
            Four-step reflection cycle
          </h2>
        </div>

        <div className="grid-4">
          {[
            { step: '01', stage: 'Capture',  title: 'Log your reflection', desc: 'Describe your day or current focus in natural language.' },
            { step: '02', stage: 'Evaluate', title: 'Identify tone',       desc: 'Lexicon scoring detects primary state, negation context, and intensity.' },
            { step: '03', stage: 'Review',   title: 'Inspect breakdown',   desc: 'View confidence metrics, linguistic markers, and probability distribution.' },
            { step: '04', stage: 'Act',      title: 'Apply recovery',      desc: 'Follow targeted breathing, screen rest, or journaling prompts.' }
          ].map(item => (
            <div key={item.step} className="glass-card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>{item.step}</span>
                <span style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', border: '1px solid var(--border-color)', padding: '2px 7px', borderRadius: '4px', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{item.stage}</span>
              </div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '6px', color: 'var(--text-primary)' }}>{item.title}</h4>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Privacy CTA ──────────────────────────────────────────── */}
      <section style={{ padding: '0 24px clamp(52px,7vw,80px)', maxWidth: '1160px', margin: '0 auto', width: '100%' }}>
        <div className="glass-card" style={{ padding: 'clamp(28px,4vw,44px) clamp(24px,4vw,40px)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '24px', borderColor: 'var(--border-subtle)' }}>
          <div style={{ maxWidth: '600px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'var(--accent-soft)', color: 'var(--accent)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--accent-border)' }}>
                <Lock size={17} />
              </div>
              <h2 style={{ fontSize: 'clamp(1.1rem,2.5vw,1.3rem)', fontWeight: 700, color: 'var(--text-primary)' }}>
                Private by design. Local by default.
              </h2>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.65 }}>
              Your reflections, check-in records, and journal entries stay isolated to your workspace.
              MindSense does not syndicate personal notes to external AI APIs or tracking services.
            </p>
          </div>
          <button className="btn btn-outline" onClick={() => onNavigate('privacy')}>
            Review Privacy Policy <ChevronRight size={15} />
          </button>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────── */}
      <footer style={{
        borderTop: '1px solid var(--border-color)',
        background: 'var(--bg-surface)',
        padding: 'clamp(24px,4vw,36px) 24px',
        marginTop: 'auto'
      }}>
        <div style={{ maxWidth: '1160px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '20px' }}>
            <Logo size={24} />

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              <button onClick={() => onNavigate('privacy')} style={{ color: 'inherit', transition: 'color var(--t-fast)' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
                onMouseLeave={e => e.currentTarget.style.color = ''}>
                Privacy Policy
              </button>
              <button onClick={(e) => onOpenAuth('login', e)} style={{ color: 'inherit', transition: 'color var(--t-fast)' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
                onMouseLeave={e => e.currentTarget.style.color = ''}>
                Sign In
              </button>
              <button onClick={onStartCheckIn} style={{ color: 'inherit', transition: 'color var(--t-fast)' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
                onMouseLeave={e => e.currentTarget.style.color = ''}>
                Guest Access
              </button>
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '8px', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            <span>© {CURRENT_YEAR} MindSense. Self-awareness software — not a substitute for clinical care.</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem' }}>Local-First Architecture · v1.0</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
