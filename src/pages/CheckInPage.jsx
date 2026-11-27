import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  MicOff,
  Play,
  Pause,
  Trash2,
  ArrowRight,
  RefreshCw,
  CheckCircle2,
  HeartPulse,
  AlertTriangle,
  Info
} from 'lucide-react';
import EmotionDistributionChart from '../components/EmotionDistributionChart.jsx';
import { api } from '../api/client.js';

const PROMPT_CHIPS = [
  'High workload across meetings today, trying to stay centered and focused.',
  'Completed key deliverables and felt calm after wrapping up on schedule.',
  'Feeling slightly anxious about an upcoming presentation tomorrow.',
  'Had a quiet, restorative morning with steady energy and focus.'
];

export default function CheckInPage({
  onCheckInSaved,
  onNavigate,
  onTriggerCrisis
}) {
  const [inputMode, setInputMode] = useState('text'); // 'text' | 'voice'
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [analysisResult, setAnalysisResult] = useState(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [speechSupported, setSpeechSupported] = useState(true);

  const mediaRecorderRef = useRef(null);
  const recognitionRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordingTimerRef = useRef(null);
  const audioElementRef = useRef(null);

  useEffect(() => {
    return () => {
      clearInterval(recordingTimerRef.current);
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch { /* ignore */ }
      }
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const handleStartRecording = async () => {
    setError('');
    setAudioUrl(null);
    setVoiceTranscript('');
    audioChunksRef.current = [];

    // Try Web Speech API for real browser speech-to-text when supported
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec) {
      try {
        const recognition = new SpeechRec();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';
        recognition.onresult = (event) => {
          let transcript = '';
          for (let i = 0; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript + ' ';
          }
          setVoiceTranscript(transcript.trim());
        };
        recognition.onerror = () => { /* audio recorder remains active */ };
        recognition.start();
        recognitionRef.current = recognition;
        setSpeechSupported(true);
      } catch {
        setSpeechSupported(false);
      }
    } else {
      setSpeechSupported(false);
    }

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        mediaRecorder.onstop = () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const url = URL.createObjectURL(audioBlob);
          setAudioUrl(url);
          stream.getTracks().forEach(track => track.stop());
        };

        mediaRecorder.start();
        setIsRecording(true);
        setRecordingSeconds(0);
        recordingTimerRef.current = setInterval(() => {
          setRecordingSeconds(sec => sec + 1);
        }, 1000);
      } catch {
        setError('Microphone permission is unavailable. You can still type your reflection directly or use Text Reflection mode.');
        if (recognitionRef.current) {
          try { recognitionRef.current.stop(); } catch { /* ignore */ }
        }
      }
    } else {
      setError('Audio capture is not supported in this browser. Please use Text Reflection mode.');
    }
  };

  const handleStopRecording = () => {
    clearInterval(recordingTimerRef.current);
    setIsRecording(false);

    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch { /* ignore */ }
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  };

  const handleDeleteRecording = () => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    if (audioElementRef.current) {
      audioElementRef.current.pause();
      audioElementRef.current = null;
    }
    setAudioUrl(null);
    setVoiceTranscript('');
    setRecordingSeconds(0);
    setIsPlayingAudio(false);
  };

  const handleTogglePlayAudio = () => {
    if (!audioElementRef.current && audioUrl) {
      audioElementRef.current = new Audio(audioUrl);
      audioElementRef.current.onended = () => setIsPlayingAudio(false);
    }

    if (isPlayingAudio) {
      if (audioElementRef.current) audioElementRef.current.pause();
      setIsPlayingAudio(false);
    } else if (audioElementRef.current) {
      audioElementRef.current.play();
      setIsPlayingAudio(true);
    }
  };

  const handleAnalyze = async () => {
    const inputContent = inputMode === 'text' ? text.trim() : voiceTranscript.trim();

    if (!inputContent) {
      setError(
        inputMode === 'voice'
          ? 'Please enter or transcribe a brief summary of your voice note before analyzing.'
          : 'Please enter a few sentences about how you are feeling before analyzing.'
      );
      return;
    }

    if (inputContent.length < 5) {
      setError('Please write a little more context so emotional tone can be evaluated accurately.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const res = await api.analyze(inputContent, inputMode);
      setAnalysisResult(res);

      try {
        await api.saveCheckIn({
          text: inputContent,
          inputType: inputMode,
          detectedEmotion: res.emotion,
          confidence: res.confidence,
          probabilities: res.probabilities,
          explanation: res.explanation
        });
        setSavedSuccess(true);
        if (onCheckInSaved) onCheckInSaved();
      } catch (saveErr) {
        console.warn('Auto-save check-in notice:', saveErr);
        setSavedSuccess(false);
      }

      if (res.isCrisis) {
        onTriggerCrisis();
      }
    } catch {
      setError('Unable to complete the evaluation right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCheckIn = async () => {
    if (!analysisResult) return;

    try {
      await api.saveCheckIn({
        text: inputMode === 'text' ? text : voiceTranscript,
        inputType: inputMode,
        detectedEmotion: analysisResult.emotion,
        confidence: analysisResult.confidence,
        probabilities: analysisResult.probabilities,
        explanation: analysisResult.explanation
      });

      setSavedSuccess(true);
      if (onCheckInSaved) onCheckInSaved();
    } catch {
      setError('Could not save check-in to history.');
    }
  };

  const handleResetCheckIn = () => {
    setAnalysisResult(null);
    setText('');
    handleDeleteRecording();
    setSavedSuccess(false);
    setError('');
  };

  return (
    <div className="content-wrapper">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <span className="section-eyebrow">Check-In</span>
          <h1 className="page-title">Emotional Check-In</h1>
          <p className="page-subtitle">
            Record how your day is going to evaluate emotional tone and receive targeted self-care recommendations.
          </p>
        </div>
      </div>

      {!analysisResult ? (
        <div className="glass-card" style={{ padding: '26px' }}>
          {/* Mode Switcher Tabs */}
          <div style={{
            display: 'inline-flex',
            background: 'var(--bg-input)',
            padding: '3px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            marginBottom: '20px'
          }}>
            <button
              onClick={() => { setInputMode('text'); setError(''); }}
              style={{
                padding: '7px 16px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.84rem',
                fontWeight: 600,
                color: inputMode === 'text' ? '#FFFFFF' : 'var(--text-secondary)',
                background: inputMode === 'text' ? 'var(--primary-blue)' : 'transparent',
                transition: 'all 0.15s ease'
              }}
            >
              Text Reflection
            </button>

            <button
              onClick={() => { setInputMode('voice'); setError(''); }}
              style={{
                padding: '7px 16px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.84rem',
                fontWeight: 600,
                color: inputMode === 'voice' ? '#FFFFFF' : 'var(--text-secondary)',
                background: inputMode === 'voice' ? 'var(--primary-blue)' : 'transparent',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.15s ease'
              }}
            >
              <Mic size={14} />
              <span>Voice Capture</span>
            </button>
          </div>

          {error && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              borderRadius: 'var(--radius-md)',
              padding: '10px 14px',
              color: '#EF4444',
              fontSize: '0.84rem',
              marginBottom: '18px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <AlertTriangle size={15} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          {inputMode === 'text' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
                <label className="form-label" style={{ marginBottom: 0 }}>
                  Current reflection
                </label>
                <span className="tabular-nums" style={{ fontSize: '0.74rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                  {text.length} chars · {text.trim() ? text.trim().split(/\s+/).length : 0} words
                </span>
              </div>

              <textarea
                className="form-textarea"
                rows={6}
                placeholder="Write a few sentences about your workload, mindset, or how you feel right now..."
                value={text}
                onChange={e => setText(e.target.value)}
                style={{ fontSize: '0.93rem', marginBottom: '16px' }}
                disabled={loading}
              />

              <div style={{ marginBottom: '22px' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '8px', fontWeight: 500 }}>
                  Sample starters:
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {PROMPT_CHIPS.map((chip, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setText(chip)}
                      style={{
                        background: 'var(--bg-input)',
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--radius-full)',
                        padding: '5px 12px',
                        fontSize: '0.76rem',
                        color: 'var(--text-secondary)',
                        textAlign: 'left',
                        transition: 'border-color 0.15s ease, color 0.15s ease'
                      }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-strong)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-color)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  className="btn btn-primary btn-lg"
                  onClick={handleAnalyze}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner" style={{ width: '16px', height: '16px' }} />
                      <span>Evaluating...</span>
                    </>
                  ) : (
                    <>
                      <span>Analyze Check-In</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {inputMode === 'voice' && (
            <div style={{ padding: '16px 0' }}>
              {!audioUrl ? (
                <div style={{ textAlign: 'center', padding: '16px 0' }}>
                  <div style={{
                    position: 'relative',
                    width: '108px',
                    height: '108px',
                    margin: '0 auto 18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {isRecording && (
                      <div style={{
                        position: 'absolute',
                        inset: '-8px',
                        borderRadius: '50%',
                        border: '2px solid #EF4444',
                        animation: 'pulseGlow 1.4s ease-in-out infinite'
                      }} />
                    )}

                    <button
                      type="button"
                      onClick={isRecording ? handleStopRecording : handleStartRecording}
                      style={{
                        width: '82px',
                        height: '82px',
                        borderRadius: '50%',
                        background: isRecording ? '#EF4444' : 'var(--primary-blue)',
                        color: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: isRecording ? '0 0 20px rgba(239, 68, 68, 0.4)' : 'var(--shadow-md)',
                        transition: 'all 0.2s ease'
                      }}
                      title={isRecording ? 'Stop recording' : 'Start voice capture'}
                    >
                      {isRecording ? <MicOff size={30} /> : <Mic size={30} />}
                    </button>
                  </div>

                  <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: '6px' }}>
                    {isRecording ? 'Recording active' : 'Record Voice Check-In'}
                  </h3>
                  <p className="tabular-nums" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                    {isRecording
                      ? `Duration: ${recordingSeconds}s — click to stop`
                      : 'Speak freely about your day. Audio stays on your device.'}
                  </p>

                  {isRecording && voiceTranscript && (
                    <div style={{
                      maxWidth: '520px',
                      margin: '0 auto 16px',
                      background: 'var(--bg-input)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '10px 14px',
                      fontSize: '0.84rem',
                      color: 'var(--text-secondary)',
                      textAlign: 'left'
                    }}>
                      {voiceTranscript}
                    </div>
                  )}

                  {isRecording && (
                    <button className="btn btn-danger btn-sm" onClick={handleStopRecording}>
                      Stop Recording
                    </button>
                  )}
                </div>
              ) : (
                <div style={{ maxWidth: '560px', margin: '0 auto' }}>
                  <div style={{
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    padding: '14px 16px',
                    marginBottom: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={handleTogglePlayAudio}
                        style={{ width: '36px', height: '36px', borderRadius: '50%', padding: 0 }}
                        aria-label={isPlayingAudio ? 'Pause playback' : 'Play recording'}
                      >
                        {isPlayingAudio ? <Pause size={15} /> : <Play size={15} />}
                      </button>
                      <div>
                        <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>Recorded Audio</div>
                        <div className="tabular-nums" style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                          {recordingSeconds}s
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={handleDeleteRecording}
                      style={{ color: '#EF4444', padding: '6px', borderRadius: '6px' }}
                      title="Discard recording"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      {speechSupported ? 'Transcript (editable before analysis)' : 'Transcript summary (speech recognition unavailable in browser)'}
                    </label>
                    <textarea
                      className="form-textarea"
                      rows={4}
                      value={voiceTranscript}
                      onChange={e => setVoiceTranscript(e.target.value)}
                      placeholder="Review or type what you shared in your voice note..."
                    />
                  </div>

                  <button
                    className="btn btn-primary btn-lg"
                    style={{ width: '100%' }}
                    onClick={handleAnalyze}
                    disabled={loading}
                  >
                    {loading ? 'Evaluating...' : 'Analyze Voice Check-In'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Primary Result Card */}
          <div className="glass-card peak-celebrate" style={{ padding: '26px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
              <span className="section-eyebrow">Evaluation Result</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {savedSuccess && (
                  <span className="follow-through-ring" style={{
                    fontSize: '0.75rem',
                    color: 'var(--emo-happy)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontWeight: 600,
                    borderRadius: '6px',
                    padding: '2px 6px'
                  }}>
                    <CheckCircle2 size={14} /> Saved to history
                  </span>
                )}
                <span className={`badge badge-${analysisResult.emotion}`}>
                  {analysisResult.emotion}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '14px', marginBottom: '16px' }}>
              <h2 style={{ fontSize: '2.1rem', fontWeight: 800, textTransform: 'capitalize', letterSpacing: '-0.025em', color: 'var(--text-primary)' }}>
                {analysisResult.emotion}
              </h2>
              <span className="tabular-nums" style={{
                fontSize: '0.88rem',
                fontWeight: 600,
                color: 'var(--cyan-accent)',
                background: 'var(--cyan-soft)',
                border: '1px solid var(--border-subtle)',
                padding: '4px 12px',
                borderRadius: '6px',
                fontFamily: 'var(--font-mono)'
              }}>
                {Math.round(analysisResult.confidence * 100)}% confidence
              </span>
            </div>

            <div style={{
              background: 'var(--bg-input)',
              border: '1px solid var(--border-color)',
              borderLeft: `3px solid var(--emo-${analysisResult.emotion})`,
              borderRadius: 'var(--radius-md)',
              padding: '16px',
              marginBottom: '22px'
            }}>
              <h4 style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'var(--font-mono)' }}>
                Rationale
              </h4>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: 1.55 }}>
                {analysisResult.explanation}
              </p>
              {analysisResult.detectedKeywords && analysisResult.detectedKeywords.length > 0 && (
                <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Detected markers:</span>
                  {analysisResult.detectedKeywords.map((kw, i) => (
                    <span
                      key={i}
                      style={{
                        fontSize: '0.74rem',
                        background: 'var(--cyan-soft)',
                        border: '1px solid var(--border-subtle)',
                        color: 'var(--cyan-accent)',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontFamily: 'var(--font-mono)'
                      }}
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h4 style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)' }}>
                  Emotion Distribution
                </h4>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                  7 categories
                </span>
              </div>
              <EmotionDistributionChart probabilities={analysisResult.probabilities} />
            </div>

            <div style={{
              borderTop: '1px solid var(--border-color)',
              paddingTop: '16px',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                {!savedSuccess && (
                  <button className="btn btn-primary btn-sm" onClick={handleSaveCheckIn}>
                    Save to History
                  </button>
                )}
                <button className="btn btn-secondary btn-sm" onClick={handleResetCheckIn}>
                  <RefreshCw size={14} />
                  <span>New Check-In</span>
                </button>
                <button className="btn btn-outline btn-sm" onClick={() => onNavigate('history')}>
                  View History
                </button>
              </div>

              <button className="btn btn-outline btn-sm" onClick={() => onNavigate('dashboard')}>
                Overview <ArrowRight size={14} />
              </button>
            </div>
          </div>

          {/* Tailored Recommendations */}
          <div className="glass-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <HeartPulse size={18} style={{ color: 'var(--cyan-accent)' }} />
              <div>
                <h3 style={{ fontSize: '1.08rem', fontWeight: 700 }}>Recommended Actions</h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Practical next steps matched to your check-in.
                </p>
              </div>
            </div>

            <div className="grid-3 stagger-children">
              {(analysisResult.suggestions || []).map((sug, i) => (
                <div
                  key={i}
                  style={{
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between'
                  }}
                >
                  <div>
                    <span className="section-eyebrow" style={{ display: 'block', marginBottom: '6px' }}>
                      {sug.category}
                    </span>
                    <h4 style={{ fontSize: '0.96rem', fontWeight: 700, marginBottom: '6px', color: 'var(--text-primary)' }}>
                      {sug.title}
                    </h4>
                    <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                      {sug.description}
                    </p>
                  </div>

                  {(sug.actionType === 'breathing' || sug.actionType === 'journal' || sug.actionType === 'break') && (
                    <div style={{ marginTop: '14px' }}>
                      {sug.actionType === 'breathing' && (
                        <button className="btn btn-outline btn-sm" onClick={() => onNavigate('wellbeing')}>
                          Open Breathing Pacer <ArrowRight size={13} />
                        </button>
                      )}
                      {sug.actionType === 'journal' && (
                        <button className="btn btn-outline btn-sm" onClick={() => onNavigate('journal')}>
                          Open Journal <ArrowRight size={13} />
                        </button>
                      )}
                      {sug.actionType === 'break' && (
                        <button className="btn btn-outline btn-sm" onClick={() => onNavigate('wellbeing')}>
                          Start Screen Break <ArrowRight size={13} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="disclaimer-banner">
            <Info size={16} style={{ color: 'var(--primary-blue)', flexShrink: 0 }} />
            <span>
              <strong>Non-clinical estimate:</strong> This evaluation uses rule-based lexical analysis for self-reflection and does not replace professional medical advice.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
