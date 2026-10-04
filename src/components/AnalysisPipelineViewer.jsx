import React, { useState } from 'react';
import {
  FileText,
  Binary,
  Cpu,
  Calculator,
  BarChart3,
  HelpCircle,
  ArrowRight,
  Info,
  ShieldCheck
} from 'lucide-react';

export default function AnalysisPipelineViewer({ result, rawInput, inputMode = 'text' }) {
  const [activeTab, setActiveTab] = useState('summary'); // 'summary' | 'input' | 'preprocessing' | 'classification' | 'confidence' | 'distribution' | 'explanation'

  if (!result) return null;

  const pipeline = result.pipeline || {};
  const inputData = pipeline.input || {
    raw: rawInput || '',
    charCount: rawInput?.length || 0,
    wordCount: rawInput ? rawInput.trim().split(/\s+/).length : 0
  };
  const preproc = pipeline.preprocessing || {
    tokens: rawInput ? rawInput.toLowerCase().replace(/[^a-z0-9'\s]/g, ' ').split(/\s+/).slice(0, 14) : [],
    totalTokens: rawInput ? rawInput.trim().split(/\s+/).length : 0,
    negationsDetected: [],
    intensifiersDetected: []
  };
  const classification = pipeline.classification || {
    primaryClass: result.emotion || 'neutral',
    matchedKeywords: result.detectedKeywords || [],
    rawScores: {}
  };
  const confData = pipeline.confidenceCalculation || {
    temperature: 1.2,
    margin: 0.25,
    confidencePercent: Math.round((result.confidence || 0.8) * 100)
  };

  const steps = [
    { id: 'input', number: '1', title: 'Input', subtitle: 'Reflection Capture', icon: FileText },
    { id: 'preprocessing', number: '2', title: 'Text Preprocessing', subtitle: 'Tokenization & Negation', icon: Binary },
    { id: 'classification', number: '3', title: 'Emotion Classification', subtitle: 'Lexical Valence Match', icon: Cpu },
    { id: 'confidence', number: '4', title: 'Confidence Calculation', subtitle: 'Softmax Margin Scaling', icon: Calculator },
    { id: 'distribution', number: '5', title: 'Emotional Distribution', subtitle: '7-Class Probabilities', icon: BarChart3 },
    { id: 'explanation', number: '6', title: 'Simple Explanation', subtitle: 'Explainable AI Rationale', icon: HelpCircle }
  ];

  return (
    <div className="glass-card" style={{ padding: '24px', marginBottom: '22px' }}>
      {/* Educational Header & AI Disclaimer */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        flexWrap: 'wrap',
        gap: '12px',
        marginBottom: '18px',
        paddingBottom: '16px',
        borderBottom: '1px solid var(--border-color)'
      }}>
        <div>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.72rem',
            fontFamily: 'var(--font-mono)',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'var(--cyan-accent)',
            marginBottom: '4px'
          }}>
            <span>Affective Computing Pipeline • AI System</span>
          </div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
            Transparent AI Analysis Flow
          </h3>
        </div>

        {/* Clear Non-Clinical Diagnosis Badge */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 12px',
          background: 'rgba(56, 189, 248, 0.08)',
          border: '1px solid rgba(56, 189, 248, 0.25)',
          borderRadius: '999px',
          fontSize: '0.75rem',
          color: 'var(--cyan-accent)',
          fontFamily: 'var(--font-mono)'
        }}>
          <ShieldCheck size={14} />
          <span>AI-Based Estimate • Non-Clinical Tool</span>
        </div>
      </div>

      {/* Pipeline Stepper Navigation */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
        gap: '8px',
        marginBottom: '20px'
      }}>
        <button
          onClick={() => setActiveTab('summary')}
          style={{
            background: activeTab === 'summary' ? 'var(--primary-blue)' : 'rgba(6, 15, 30, 0.55)',
            border: `1px solid ${activeTab === 'summary' ? 'var(--cyan-accent)' : 'var(--border-color)'}`,
            borderRadius: 'var(--radius-sm)',
            padding: '10px 12px',
            textAlign: 'left',
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
        >
          <div style={{ fontSize: '0.68rem', fontFamily: 'var(--font-mono)', color: activeTab === 'summary' ? '#FFFFFF' : 'var(--cyan-accent)', textTransform: 'uppercase' }}>
            Flow Overview
          </div>
          <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#FFFFFF', marginTop: '2px' }}>
            Full Pipeline
          </div>
        </button>

        {steps.map((st) => {
          const Icon = st.icon;
          const isSelected = activeTab === st.id;
          return (
            <button
              key={st.id}
              onClick={() => setActiveTab(st.id)}
              style={{
                background: isSelected ? 'rgba(56, 189, 248, 0.12)' : 'rgba(6, 15, 30, 0.55)',
                border: `1px solid ${isSelected ? 'var(--cyan-accent)' : 'var(--border-color)'}`,
                borderRadius: 'var(--radius-sm)',
                padding: '10px 12px',
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.68rem', fontFamily: 'var(--font-mono)', color: isSelected ? 'var(--cyan-accent)' : 'var(--text-muted)' }}>
                  STEP 0{st.number}
                </span>
                <Icon size={12} style={{ color: isSelected ? 'var(--cyan-accent)' : 'var(--text-muted)' }} />
              </div>
              <div style={{ fontSize: '0.82rem', fontWeight: 600, color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {st.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT: FULL PIPELINE SUMMARY */}
      {activeTab === 'summary' && (
        <div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            overflowX: 'auto',
            padding: '14px 10px',
            background: 'rgba(6, 15, 30, 0.45)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            marginBottom: '16px'
          }}>
            {steps.map((st, i) => (
              <React.Fragment key={st.id}>
                <div
                  onClick={() => setActiveTab(st.id)}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    minWidth: '110px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    padding: '6px 8px',
                    borderRadius: '6px',
                    transition: 'background 0.15s ease'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(56, 189, 248, 0.08)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <div style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: 'rgba(56, 189, 248, 0.12)',
                    border: '1px solid rgba(56, 189, 248, 0.3)',
                    color: 'var(--cyan-accent)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.75rem',
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 700,
                    marginBottom: '6px'
                  }}>
                    {st.number}
                  </div>
                  <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-primary)' }}>{st.title}</span>
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '2px' }}>{st.subtitle}</span>
                </div>
                {i < steps.length - 1 && (
                  <ArrowRight size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                )}
              </React.Fragment>
            ))}
          </div>

          <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
            <Info size={13} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '5px', color: 'var(--cyan-accent)' }} />
            Click on any individual pipeline stage button above to inspect how tokens were parsed, matched, and normalized into the final confidence score.
          </p>
        </div>
      )}

      {/* TAB CONTENT: STEP 1 INPUT */}
      {activeTab === 'input' && (
        <div style={{ background: 'rgba(6, 15, 30, 0.55)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
              Stage 1: Input Ingestion
            </h4>
            <span style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--cyan-accent)' }}>
              Modality: {inputMode.toUpperCase()}
            </span>
          </div>
          <div style={{
            background: 'var(--bg-app)',
            padding: '12px 14px',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-subtle)',
            fontSize: '0.88rem',
            color: 'var(--text-primary)',
            fontStyle: 'italic',
            marginBottom: '14px'
          }}>
            "{inputData.raw || rawInput}"
          </div>
          <div style={{ display: 'flex', gap: '16px', fontSize: '0.78rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
            <span>Characters: <strong style={{ color: 'var(--text-primary)' }}>{inputData.charCount}</strong></span>
            <span>Estimated Words: <strong style={{ color: 'var(--text-primary)' }}>{inputData.wordCount}</strong></span>
          </div>
        </div>
      )}

      {/* TAB CONTENT: STEP 2 TEXT PREPROCESSING */}
      {activeTab === 'preprocessing' && (
        <div style={{ background: 'rgba(6, 15, 30, 0.55)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
          <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
            Stage 2: Text Preprocessing &amp; Tokenization
          </h4>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
            Normalizes casing, strips non-alphanumeric punctuation, splits into lexical tokens, and scans a 2-token sliding negation window.
          </p>
          <div style={{ marginBottom: '12px' }}>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', display: 'block', marginBottom: '6px' }}>
              PARSED TOKEN STREAM:
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {(preproc.tokens || []).map((t, idx) => (
                <span
                  key={idx}
                  style={{
                    fontSize: '0.75rem',
                    fontFamily: 'var(--font-mono)',
                    background: 'rgba(56, 189, 248, 0.08)',
                    border: '1px solid rgba(56, 189, 248, 0.2)',
                    padding: '3px 8px',
                    borderRadius: '4px',
                    color: 'var(--cyan-accent)'
                  }}
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '18px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            <span>Negation window matches: <strong style={{ color: preproc.negationsDetected?.length > 0 ? '#F59E0B' : 'var(--text-primary)' }}>{preproc.negationsDetected?.length || 0}</strong></span>
            <span>Intensifiers matched: <strong style={{ color: 'var(--text-primary)' }}>{preproc.intensifiersDetected?.length || 0}</strong></span>
          </div>
        </div>
      )}

      {/* TAB CONTENT: STEP 3 EMOTION CLASSIFICATION */}
      {activeTab === 'classification' && (
        <div style={{ background: 'rgba(6, 15, 30, 0.55)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
          <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
            Stage 3: Lexicon Valence Classification
          </h4>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
            Evaluates tokens against the calibrated affective lexicon (happy, calm, neutral, sad, stressed, angry, anxious) with contextual valence inversion for negated terms.
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Classified Target:</span>
            <span className={`badge badge-${result.emotion}`} style={{ fontSize: '0.85rem', textTransform: 'uppercase' }}>
              {result.emotion}
            </span>
          </div>
          {classification.matchedKeywords && classification.matchedKeywords.length > 0 ? (
            <div>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', display: 'block', marginBottom: '6px' }}>
                CONTRIBUTING LEXICAL MARKERS:
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {classification.matchedKeywords.map((kw, i) => (
                  <span
                    key={i}
                    style={{
                      fontSize: '0.78rem',
                      fontFamily: 'var(--font-mono)',
                      background: `var(--emo-${result.emotion}-bg)`,
                      border: `1px solid var(--emo-${result.emotion})44`,
                      color: `var(--emo-${result.emotion})`,
                      padding: '3px 8px',
                      borderRadius: '4px'
                    }}
                  >
                    "{kw}"
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Baseline vocabulary matched without extreme polarity markers.</span>
          )}
        </div>
      )}

      {/* TAB CONTENT: STEP 4 CONFIDENCE CALCULATION */}
      {activeTab === 'confidence' && (
        <div style={{ background: 'rgba(6, 15, 30, 0.55)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
          <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
            Stage 4: Confidence &amp; Softmax Temperature Scaling
          </h4>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
            Probabilities are computed via temperature-scaled exponential normalization: <code style={{ fontFamily: 'var(--font-mono)', background: 'rgba(255,255,255,0.05)', padding: '2px 5px', borderRadius: '3px' }}>&sigma;(z)_i = e^(z_i / &tau;) / &sum; e^(z_j / &tau;)</code> with temperature parameter &tau; = 1.2.
          </p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '12px',
            fontSize: '0.8rem'
          }}>
            <div style={{ background: 'var(--bg-app)', padding: '10px 12px', borderRadius: '6px' }}>
              <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.72rem' }}>Calculated Confidence:</span>
              <strong style={{ fontSize: '1.2rem', fontFamily: 'var(--font-mono)', color: 'var(--cyan-accent)' }}>
                {Math.round((result.confidence || 0.8) * 100)}%
              </strong>
            </div>
            <div style={{ background: 'var(--bg-app)', padding: '10px 12px', borderRadius: '6px' }}>
              <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.72rem' }}>Probability Margin:</span>
              <strong style={{ fontSize: '1.2rem', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                {confData.margin ?? 0.24}
              </strong>
            </div>
            <div style={{ background: 'var(--bg-app)', padding: '10px 12px', borderRadius: '6px' }}>
              <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.72rem' }}>Certainty Bracket:</span>
              <strong style={{ fontSize: '0.95rem', color: (result.confidence || 0.8) > 0.75 ? '#34D399' : '#F59E0B' }}>
                {(result.confidence || 0.8) > 0.75 ? 'Distinct Signal' : 'Multi-Class Blend'}
              </strong>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: STEP 5 EMOTIONAL DISTRIBUTION */}
      {activeTab === 'distribution' && (
        <div style={{ background: 'rgba(6, 15, 30, 0.55)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
          <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
            Stage 5: 7-Class Probability Vector
          </h4>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginBottom: '14px' }}>
            Every check-in is evaluated continuously across all 7 supported affective categories, summing to 100% total density:
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '8px' }}>
            {Object.entries(result.probabilities || {}).map(([emo, val]) => (
              <div
                key={emo}
                style={{
                  background: emo === result.emotion ? 'rgba(56, 189, 248, 0.12)' : 'var(--bg-app)',
                  border: `1px solid ${emo === result.emotion ? 'var(--cyan-accent)' : 'var(--border-subtle)'}`,
                  padding: '8px 10px',
                  borderRadius: '6px',
                  textAlign: 'center'
                }}
              >
                <span style={{ fontSize: '0.75rem', textTransform: 'capitalize', color: 'var(--text-secondary)', display: 'block' }}>
                  {emo}
                </span>
                <span style={{ fontSize: '1rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: emo === result.emotion ? 'var(--cyan-accent)' : 'var(--text-primary)' }}>
                  {Math.round(val * 100)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT: STEP 6 EXPLANATION */}
      {activeTab === 'explanation' && (
        <div style={{ background: 'rgba(6, 15, 30, 0.55)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
          <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
            Stage 6: Explainable AI (XAI) Synthesis
          </h4>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
            Converts mathematical scoring vectors into a transparent human-understandable explanation:
          </p>
          <div style={{
            background: 'var(--bg-app)',
            borderLeft: '3px solid var(--cyan-accent)',
            padding: '12px 14px',
            borderRadius: '4px',
            fontSize: '0.88rem',
            color: 'var(--text-primary)',
            lineHeight: 1.55
          }}>
            "{result.explanation}"
          </div>
        </div>
      )}
    </div>
  );
}
