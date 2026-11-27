import React, { useState, useEffect } from 'react';
import { LifeBuoy, Phone, ShieldAlert, Wind, X, ArrowRight } from 'lucide-react';

const GROUNDING_STEPS = [
  { count: 5, label: 'Things you can see', hint: 'Look around your workspace. Notice 5 distinct objects, shapes, or light reflections.' },
  { count: 4, label: 'Things you can feel', hint: 'Notice the texture of your chair, your feet on the floor, or the temperature of the air.' },
  { count: 3, label: 'Things you can hear', hint: 'Listen for subtle ambient sounds around you without judging them.' },
  { count: 2, label: 'Things you can smell', hint: 'Take a slow breath and notice any faint scent in your surroundings.' },
  { count: 1, label: 'Thing you can taste', hint: 'Take a sip of water or bring awareness to the sensation in your mouth.' }
];

export default function NeedHelpModal({ isOpen, onClose, isCrisisAlert = false }) {
  const [activeTab, setActiveTab] = useState('support');
  const [groundingStep, setGroundingStep] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setActiveTab('support');
      setGroundingStep(0);
    }
  }, [isOpen, isCrisisAlert]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className="modal-dialog"
        style={{
          maxWidth: '580px',
          border: isCrisisAlert ? '1px solid rgba(245, 158, 11, 0.5)' : '1px solid var(--border-strong)'
        }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: isCrisisAlert ? 'rgba(239, 68, 68, 0.12)' : 'var(--cyan-soft)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: isCrisisAlert ? '#EF4444' : 'var(--cyan-accent)'
            }}>
              {isCrisisAlert ? <ShieldAlert size={20} /> : <LifeBuoy size={20} />}
            </div>
            <div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {isCrisisAlert ? 'Immediate Support Resources' : 'Support & Crisis Resources'}
              </h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Confidential support services available 24/7.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ color: 'var(--text-muted)', padding: '6px', borderRadius: '8px' }}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div style={{
          background: isCrisisAlert ? 'rgba(245, 158, 11, 0.1)' : 'var(--bg-subtle)',
          border: '1px solid var(--border-color)',
          borderLeft: `3px solid ${isCrisisAlert ? '#F59E0B' : 'var(--primary-blue)'}`,
          padding: '14px 16px',
          borderRadius: 'var(--radius-sm)',
          marginBottom: '18px',
          fontSize: '0.85rem',
          lineHeight: 1.55,
          color: 'var(--text-secondary)'
        }}>
          MindSense is a self-awareness workspace and does not provide clinical intervention or emergency response. If you are experiencing distress or a crisis, please contact a trusted person or one of the confidential helplines below.
        </div>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '18px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
          <button
            className={`btn btn-sm ${activeTab === 'support' ? 'btn-secondary' : 'btn-outline'}`}
            style={{ borderColor: activeTab === 'support' ? 'var(--border-strong)' : 'var(--border-color)' }}
            onClick={() => setActiveTab('support')}
          >
            <Phone size={14} /> Helplines
          </button>
          <button
            className={`btn btn-sm ${activeTab === 'grounding' ? 'btn-secondary' : 'btn-outline'}`}
            style={{ borderColor: activeTab === 'grounding' ? 'var(--border-strong)' : 'var(--border-color)' }}
            onClick={() => setActiveTab('grounding')}
          >
            <Wind size={14} /> 5-4-3-2-1 Grounding
          </button>
        </div>

        {activeTab === 'support' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{
              background: 'var(--bg-input)',
              border: '1px solid var(--border-color)',
              padding: '14px 16px',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px'
            }}>
              <div>
                <span className="section-eyebrow">India • National Mental Health</span>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginTop: '2px', color: 'var(--text-primary)' }}>Tele-MANAS Helpline</h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>24/7 toll-free confidential support</p>
              </div>
              <a href="tel:14416" className="btn btn-primary btn-sm tabular-nums">
                14416
              </a>
            </div>

            <div style={{
              background: 'var(--bg-input)',
              border: '1px solid var(--border-color)',
              padding: '14px 16px',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px'
            }}>
              <div>
                <span className="section-eyebrow" style={{ color: 'var(--purple-accent)' }}>US &amp; Canada</span>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginTop: '2px', color: 'var(--text-primary)' }}>988 Suicide &amp; Crisis Lifeline</h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Call or text 988 anytime</p>
              </div>
              <a href="tel:988" className="btn btn-secondary btn-sm tabular-nums">
                988
              </a>
            </div>

            <div style={{
              background: 'var(--bg-input)',
              border: '1px solid var(--border-color)',
              padding: '14px 16px',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px'
            }}>
              <div>
                <span className="section-eyebrow">Global Directory</span>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginTop: '2px', color: 'var(--text-primary)' }}>Find A Helpline</h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Verified international crisis lines by country</p>
              </div>
              <a
                href="https://findahelpline.com/"
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline btn-sm"
              >
                Open Directory
              </a>
            </div>
          </div>
        )}

        {activeTab === 'grounding' && (
          <div style={{
            background: 'var(--bg-input)',
            border: '1px solid var(--border-color)',
            padding: '22px',
            borderRadius: 'var(--radius-md)',
            textAlign: 'center'
          }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '50px',
              height: '50px',
              borderRadius: '50%',
              background: 'var(--cyan-soft)',
              color: 'var(--cyan-accent)',
              fontSize: '1.35rem',
              fontWeight: 700,
              fontFamily: 'var(--font-mono)',
              marginBottom: '12px'
            }}>
              {GROUNDING_STEPS[groundingStep].count}
            </div>
            <h4 style={{ fontSize: '1.08rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>
              {GROUNDING_STEPS[groundingStep].label}
            </h4>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '20px', minHeight: '42px', maxWidth: '420px', marginInline: 'auto' }}>
              {GROUNDING_STEPS[groundingStep].hint}
            </p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
              <button
                className="btn btn-secondary btn-sm"
                disabled={groundingStep === 0}
                onClick={() => setGroundingStep(s => Math.max(0, s - 1))}
              >
                Previous
              </button>
              {groundingStep < GROUNDING_STEPS.length - 1 ? (
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => setGroundingStep(s => Math.min(GROUNDING_STEPS.length - 1, s + 1))}
                >
                  Next <ArrowRight size={14} />
                </button>
              ) : (
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => setGroundingStep(0)}
                >
                  Restart Exercise
                </button>
              )}
            </div>
          </div>
        )}

        <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary btn-sm" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
