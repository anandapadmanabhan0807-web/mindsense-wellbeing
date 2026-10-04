import React, { useState } from 'react';
import { HeartHandshake, Phone, ShieldAlert, Sparkles, X, ArrowRight } from 'lucide-react';

export default function NeedHelpModal({ isOpen, onClose, isCrisisAlert = false }) {
  const [activeTab, setActiveTab] = useState(isCrisisAlert ? 'hotlines' : 'support');
  const [groundingStep, setGroundingStep] = useState(0);

  if (!isOpen) return null;

  const groundingSteps = [
    { count: 5, label: 'Things you can SEE', hint: 'Look around. Notice 5 objects, colors, or shadows in your room.' },
    { count: 4, label: 'Things you can TOUCH', hint: 'Feel the fabric of your clothes, the surface of your desk, or your feet on the floor.' },
    { count: 3, label: 'Things you can HEAR', hint: 'Listen carefully for distant traffic, a clock ticking, or your own breath.' },
    { count: 2, label: 'Things you can SMELL', hint: 'Notice any scent in the air, fresh air from a window, or coffee/tea.' },
    { count: 1, label: 'Thing you can TASTE', hint: 'Take a sip of water or notice the current taste in your mouth.' }
  ];

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className="modal-dialog"
        style={{ maxWidth: '600px', border: isCrisisAlert ? '1px solid rgba(249, 115, 22, 0.5)' : '1px solid var(--border-color)' }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              background: isCrisisAlert ? 'rgba(239, 68, 68, 0.15)' : 'rgba(77, 212, 216, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: isCrisisAlert ? '#EF4444' : 'var(--cyan-accent)'
            }}>
              {isCrisisAlert ? <ShieldAlert size={24} /> : <HeartHandshake size={24} />}
            </div>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {isCrisisAlert ? 'We Are Thinking of You' : 'Support & Safety Resources'}
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                You do not have to carry heavy moments on your own.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              color: 'var(--text-muted)',
              padding: '6px',
              borderRadius: '8px',
              transition: 'color 0.2s'
            }}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Calm Support Alert */}
        <div style={{
          background: isCrisisAlert ? 'rgba(249, 115, 22, 0.12)' : 'rgba(18, 36, 64, 0.8)',
          borderLeft: `4px solid ${isCrisisAlert ? '#F97316' : 'var(--cyan-accent)'}`,
          padding: '16px',
          borderRadius: '8px',
          marginBottom: '20px',
          fontSize: '0.9rem',
          lineHeight: '1.5',
          color: 'var(--text-primary)'
        }}>
          <p style={{ marginBottom: '8px', fontWeight: 600 }}>
            "It sounds like you may be going through something difficult."
          </p>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            MindSense is a self-awareness tool and does not provide emergency, clinical, or crisis intervention. If you or someone you know is in distress, please consider reaching out to a trusted person, counselor, or one of the confidential resources below.
          </p>
        </div>

        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
          <button
            className={`btn btn-sm ${activeTab === 'support' ? 'btn-secondary' : 'btn-outline'}`}
            style={{ borderColor: activeTab === 'support' ? 'var(--cyan-accent)' : 'var(--border-color)' }}
            onClick={() => setActiveTab('support')}
          >
            <Phone size={14} /> Immediate Hotlines
          </button>
          <button
            className={`btn btn-sm ${activeTab === 'grounding' ? 'btn-secondary' : 'btn-outline'}`}
            style={{ borderColor: activeTab === 'grounding' ? 'var(--cyan-accent)' : 'var(--border-color)' }}
            onClick={() => setActiveTab('grounding')}
          >
            <Sparkles size={14} /> 5-4-3-2-1 Grounding
          </button>
        </div>

        {activeTab === 'support' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* India / National Tele-MANAS */}
            <div style={{
              background: 'var(--bg-input)',
              border: '1px solid var(--border-color)',
              padding: '14px 16px',
              borderRadius: '12px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--cyan-accent)', fontWeight: 700, textTransform: 'uppercase' }}>
                  National Mental Health (India)
                </span>
                <h4 style={{ fontSize: '1rem', fontWeight: 600, marginTop: '2px' }}>Tele-MANAS Helpline</h4>
                <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>24/7 free, confidential psychological assistance</p>
              </div>
              <a
                href="tel:14416"
                className="btn btn-primary btn-sm"
                style={{ padding: '8px 14px' }}
              >
                14416
              </a>
            </div>


            {/* International 988 */}
            <div style={{
              background: 'var(--bg-input)',
              border: '1px solid var(--border-color)',
              padding: '14px 16px',
              borderRadius: '12px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--emo-anxious)', fontWeight: 700, textTransform: 'uppercase' }}>
                  US / International Lifeline
                </span>
                <h4 style={{ fontSize: '1rem', fontWeight: 600, marginTop: '2px' }}>988 Suicide & Crisis Lifeline</h4>
                <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>Call or text 988 anytime</p>
              </div>
              <a
                href="tel:988"
                className="btn btn-secondary btn-sm"
                style={{ padding: '8px 14px' }}
              >
                988
              </a>
            </div>

            {/* Community Counselor Notice */}
            <div style={{
              padding: '12px 14px',
              background: 'rgba(47, 128, 237, 0.08)',
              borderRadius: '10px',
              border: '1px dashed var(--border-subtle)',
              fontSize: '0.825rem',
              color: 'var(--text-secondary)'
            }}>
              <strong>Confidential Support Note:</strong> You can also reach out to licensed local counselors, wellness centers, or community support resources in your area.
            </div>
          </div>
        )}

        {activeTab === 'grounding' && (
          <div style={{
            background: 'var(--bg-input)',
            border: '1px solid var(--border-color)',
            padding: '20px',
            borderRadius: '14px',
            textAlign: 'center'
          }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: 'rgba(77, 212, 216, 0.15)',
              color: 'var(--cyan-accent)',
              fontSize: '1.5rem',
              fontWeight: 800,
              marginBottom: '12px'
            }}>
              {groundingSteps[groundingStep].count}
            </div>
            <h4 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
              {groundingSteps[groundingStep].label}
            </h4>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '20px', minHeight: '44px' }}>
              {groundingSteps[groundingStep].hint}
            </p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
              <button
                className="btn btn-secondary btn-sm"
                disabled={groundingStep === 0}
                onClick={() => setGroundingStep(s => Math.max(0, s - 1))}
              >
                Previous
              </button>
              {groundingStep < groundingSteps.length - 1 ? (
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => setGroundingStep(s => Math.min(groundingSteps.length - 1, s + 1))}
                >
                  Next Step <ArrowRight size={14} />
                </button>
              ) : (
                <button
                  className="btn btn-accent btn-sm"
                  onClick={() => setGroundingStep(0)}
                >
                  Start Over
                </button>
              )}
            </div>
          </div>
        )}

        <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
