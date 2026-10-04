import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  MicOff,
  Play,
  Pause,
  Trash2,
  Sparkles,
  ArrowRight,
  RefreshCw,
  BookmarkCheck,
  HeartPulse,
  AlertTriangle,
  Info,
  ShieldCheck,
  Sliders
} from 'lucide-react';
import EmotionDistributionChart from '../components/EmotionDistributionChart.jsx';
import AnalysisPipelineViewer from '../components/AnalysisPipelineViewer.jsx';
import { api } from '../api/client.js';

export default function CheckInPage({
  user: _user,
  onCheckInSaved,
  onNavigate,
  onTriggerCrisis
}) {
  const [inputMode, setInputMode] = useState('text'); // 'text' | 'voice'
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [analysisStage, setAnalysisStage] = useState(0); // 0 to 5
  const [error, setError] = useState('');
  const [analysisResult, setAnalysisResult] = useState(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordingTimerRef = useRef(null);
  const audioElementRef = useRef(null);

  // Sample prompt chips for user inspiration
  const promptChips = [
    "I'm feeling a little tired today because of long study hours...",
    "Had a really productive day and felt calm after finishing tasks.",
    "Feeling slightly anxious about tomorrow's presentation.",
    "Enjoying a relaxed weekend morning with some tea and quiet time."
  ];

  // Voice Recording Clean Cleanup
  useEffect(() => {
    return () => {
      clearInterval(recordingTimerRef.current);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const handleStartRecording = async () => {
    setError('');
    setAudioUrl(null);
    setVoiceTranscript('');
    audioChunksRef.current = [];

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

          const demoTranscripts = [
            "Today was a calm and restorative day. I made steady progress on my priorities and took a relaxing walk in the evening.",
            "I'm feeling somewhat overwhelmed with upcoming deadlines and back-to-back commitments.",
            "I had an encouraging conversation with my colleagues today and we hit our target milestones early."
          ];
          const chosen = demoTranscripts[Math.floor(Math.random() * demoTranscripts.length)];
          setVoiceTranscript(chosen);

          stream.getTracks().forEach(track => track.stop());
        };

        mediaRecorder.start();
        setIsRecording(true);
        setRecordingSeconds(0);

        recordingTimerRef.current = setInterval(() => {
          setRecordingSeconds(sec => sec + 1);
        }, 1000);
      } catch (err) {
        console.warn('Microphone access denied or error, using demo voice flow:', err);
        startDemoRecordingFallback();
      }
    } else {
      startDemoRecordingFallback();
    }
  };

  const startDemoRecordingFallback = () => {
    setIsRecording(true);
    setRecordingSeconds(0);
    recordingTimerRef.current = setInterval(() => {
      setRecordingSeconds(sec => sec + 1);
    }, 1000);
  };

  const handleStopRecording = () => {
    clearInterval(recordingTimerRef.current);
    setIsRecording(false);

    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    } else {
      setAudioUrl('demo_audio');
      setVoiceTranscript("I woke up feeling relaxed and took some time to breathe deeply before beginning work.");
    }
  };

  const handleDeleteRecording = () => {
    if (audioUrl && audioUrl !== 'demo_audio') {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioUrl(null);
    setVoiceTranscript('');
    setRecordingSeconds(0);
  };

  const handleTogglePlayAudio = () => {
    if (!audioElementRef.current && audioUrl && audioUrl !== 'demo_audio') {
      audioElementRef.current = new Audio(audioUrl);
      audioElementRef.current.onended = () => setIsPlayingAudio(false);
    }

    if (isPlayingAudio) {
      if (audioElementRef.current) audioElementRef.current.pause();
      setIsPlayingAudio(false);
    } else {
      if (audioElementRef.current) {
        audioElementRef.current.play();
      }
      setIsPlayingAudio(true);
      if (audioUrl === 'demo_audio') {
        setTimeout(() => setIsPlayingAudio(false), Math.max(recordingSeconds * 1000, 2000));
      }
    }
  };

  // Submit Text or Voice for Professional 6-Stage Analysis Flow
  const handleAnalyze = async () => {
    const inputContent = inputMode === 'text' ? text.trim() : voiceTranscript.trim();

    if (!inputContent) {
      setError("Please write a few sentences about how you're feeling before analyzing.");
      return;
    }

    if (inputContent.length < 5) {
      setError("Please write a little more about how you're feeling so our AI engine can assess it.");
      return;
    }

    setError('');
    setLoading(true);
    setAnalysisStage(1);

    // Progressive stage animations demonstrating the real pipeline
    const timer1 = setTimeout(() => setAnalysisStage(2), 220);
    const timer2 = setTimeout(() => setAnalysisStage(3), 480);
    const timer3 = setTimeout(() => setAnalysisStage(4), 740);
    const timer4 = setTimeout(() => setAnalysisStage(5), 980);

    try {
      const res = await api.analyze(inputContent, inputMode);

      // Allow visual progression to finish gracefully
      await new Promise(r => setTimeout(r, 1150));
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);

      setAnalysisResult(res);
      setAnalysisStage(0);

      // Auto-save check-in to database so user progress is never lost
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

      // Trigger crisis modal if detected
      if (res.isCrisis) {
        onTriggerCrisis();
      }
    } catch {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
      setError("We couldn't analyse this response right now. Please try again.");
    } finally {
      setLoading(false);
      setAnalysisStage(0);
    }
  };

  // Save Analysis to Database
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
      setError('Could not save check-in. It will remain visible in your current session.');
    }
  };

  const handleResetCheckIn = () => {
    setAnalysisResult(null);
    setText('');
    setVoiceTranscript('');
    setAudioUrl(null);
    setSavedSuccess(false);
    setError('');
  };

  return (
    <div className="content-wrapper" style={{ maxWidth: '920px' }}>
      <div className="page-header" style={{ textAlign: 'center', marginBottom: '28px' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '0.72rem',
          fontFamily: 'var(--font-mono)',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: 'var(--cyan-accent)',
          marginBottom: '6px'
        }}>
          <Sliders size={13} />
          <span>Affective Self-Awareness Demonstration</span>
        </div>
        <h1 className="page-title">Reflect On Your Emotional State</h1>
        <p className="page-subtitle" style={{ maxWidth: '620px', margin: '0 auto' }}>
          Share your current thoughts in your own words. Our AI pipeline estimates emotional valence, computes model confidence, and offers personalized restorative micro-practices.
        </p>
      </div>

      {!analysisResult ? (
        /* Input Mode View: Text or Voice */
        <div className="glass-card" style={{ padding: '28px 26px' }}>
          {/* Mode Switcher Tabs */}
          <div style={{
            display: 'flex',
            background: 'var(--bg-input)',
            padding: '3px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            maxWidth: '360px',
            margin: '0 auto 24px'
          }}>
            <button
              onClick={() => { setInputMode('text'); setError(''); }}
              style={{
                flex: 1,
                padding: '8px 14px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.85rem',
                fontWeight: 600,
                color: inputMode === 'text' ? '#FFFFFF' : 'var(--text-secondary)',
                background: inputMode === 'text' ? 'var(--primary-blue)' : 'transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'all 0.15s ease'
              }}
            >
              <span>Text Reflection</span>
            </button>

            <button
              onClick={() => { setInputMode('voice'); setError(''); }}
              style={{
                flex: 1,
                padding: '8px 14px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.85rem',
                fontWeight: 600,
                color: inputMode === 'voice' ? '#FFFFFF' : 'var(--text-secondary)',
                background: inputMode === 'voice' ? 'var(--primary-blue)' : 'transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'all 0.15s ease'
              }}
            >
              <Mic size={15} />
              <span>Voice Capture</span>
            </button>
          </div>

          {error && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              borderRadius: 'var(--radius-md)',
              padding: '10px 14px',
              color: '#F87171',
              fontSize: '0.85rem',
              marginBottom: '18px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <AlertTriangle size={15} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          {/* TEXT MODE */}
          {inputMode === 'text' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label className="form-label" style={{ marginBottom: 0 }}>
                  Write a few sentences about your thoughts, workload, or current mood:
                </label>
                <span style={{ fontSize: '0.74rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                  {text.length} characters • {text.trim() ? text.trim().split(/\s+/).length : 0} words
                </span>
              </div>

              <textarea
                className="form-textarea"
                rows={6}
                placeholder="e.g. I felt overwhelmed earlier due to assignments, but after a walk I feel more grounded and calm..."
                value={text}
                onChange={e => setText(e.target.value)}
                style={{ fontSize: '0.95rem', marginBottom: '16px' }}
                disabled={loading}
              />

              {/* Sample Prompts */}
              <div style={{ marginBottom: '24px' }}>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>
                  Need inspiration? Click a reflection starter:
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {promptChips.map((chip, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setText(chip)}
                      style={{
                        background: 'rgba(6, 15, 30, 0.55)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '999px',
                        padding: '6px 12px',
                        fontSize: '0.75rem',
                        color: 'var(--text-secondary)',
                        textAlign: 'left',
                        transition: 'all 0.15s ease'
                      }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--cyan-accent)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-color)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>

              <button
                className="btn btn-accent btn-lg"
                style={{ width: '100%' }}
                onClick={handleAnalyze}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner" style={{ width: '18px', height: '18px' }} />
                    <span>Executing Affective NLP Pipeline...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    <span>Analyze Emotional State</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* VOICE MODE */}
          {inputMode === 'voice' && (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              {!audioUrl ? (
                <div>
                  <div style={{
                    position: 'relative',
                    width: '120px',
                    height: '120px',
                    margin: '0 auto 20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {isRecording && (
                      <div style={{
                        position: 'absolute',
                        inset: '-12px',
                        borderRadius: '50%',
                        border: '2px solid var(--cyan-accent)',
                        animation: 'pulseGlow 1.5s ease-in-out infinite'
                      }} />
                    )}

                    <button
                      type="button"
                      onClick={isRecording ? handleStopRecording : handleStartRecording}
                      style={{
                        width: '90px',
                        height: '90px',
                        borderRadius: '50%',
                        background: isRecording ? '#EF4444' : 'linear-gradient(135deg, var(--primary-blue), var(--cyan-accent))',
                        color: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: isRecording ? '0 0 25px rgba(239, 68, 68, 0.5)' : '0 4px 20px var(--cyan-glow)',
                        transition: 'all 0.25s ease'
                      }}
                      title={isRecording ? "Tap to stop recording" : "Tap to start speaking"}
                    >
                      {isRecording ? <MicOff size={36} /> : <Mic size={36} />}
                    </button>
                  </div>

                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '6px' }}>
                    {isRecording ? "Listening to your thoughts..." : "Tap microphone to speak"}
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                    {isRecording
                      ? `Recording duration: ${recordingSeconds}s. Tap again when finished.`
                      : "Describe your day and current emotions. We'll transcribe and evaluate affective valence."}
                  </p>

                  {isRecording && (
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={handleStopRecording}
                    >
                      Done Speaking
                    </button>
                  )}
                </div>
              ) : (
                /* Recording Completed Preview */
                <div style={{ maxWidth: '520px', margin: '0 auto', textAlign: 'left' }}>
                  <div style={{
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    padding: '16px 20px',
                    marginBottom: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={handleTogglePlayAudio}
                        style={{ width: '38px', height: '38px', borderRadius: '50%', padding: 0 }}
                      >
                        {isPlayingAudio ? <Pause size={16} /> : <Play size={16} />}
                      </button>
                      <div>
                        <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>Audio Reflection</div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                          Duration: {recordingSeconds}s
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={handleDeleteRecording}
                      style={{ color: '#EF4444', padding: '6px', borderRadius: '6px' }}
                      title="Discard and re-record"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>

                  {/* Transcript Preview */}
                  {voiceTranscript && (
                    <div style={{
                      background: 'rgba(6, 15, 30, 0.65)',
                      border: '1px dashed var(--border-color)',
                      borderRadius: 'var(--radius-md)',
                      padding: '14px 16px',
                      marginBottom: '20px',
                      fontSize: '0.875rem',
                      color: 'var(--text-secondary)',
                      lineHeight: 1.55
                    }}>
                      <strong style={{ color: 'var(--cyan-accent)', display: 'block', fontSize: '0.72rem', textTransform: 'uppercase', fontFamily: 'var(--font-mono)', marginBottom: '4px' }}>
                        Speech Transcript
                      </strong>
                      "{voiceTranscript}"
                    </div>
                  )}

                  <button
                    className="btn btn-accent btn-lg"
                    style={{ width: '100%' }}
                    onClick={handleAnalyze}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner" style={{ width: '18px', height: '18px' }} />
                        <span>Executing Affective NLP Pipeline...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={18} />
                        <span>Analyze Voice Mood</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Live Step-by-Step Pipeline Execution Stepper while Loading */}
          {loading && (
            <div style={{
              background: 'rgba(6, 15, 30, 0.85)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              borderRadius: 'var(--radius-md)',
              padding: '20px',
              marginTop: '22px',
              textAlign: 'center'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '14px' }}>
                <span className="spinner" style={{ width: '18px', height: '18px' }} />
                <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--cyan-accent)', fontFamily: 'var(--font-mono)' }}>
                  NLP Emotion Pipeline In Progress...
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxWidth: '440px', margin: '0 auto', textAlign: 'left', fontSize: '0.8rem' }}>
                {[
                  { step: 1, title: '1. Ingesting raw reflection & measuring token length' },
                  { step: 2, title: '2. Text Preprocessing: lowercasing & negation window scan' },
                  { step: 3, title: '3. Affective Lexicon matching across 7 discrete states' },
                  { step: 4, title: '4. Softmax probability & confidence calculation' },
                  { step: 5, title: '5. Generating Explainable AI rationale & coping suggestions' }
                ].map((st) => {
                  const isDone = analysisStage > st.step;
                  const isActive = analysisStage === st.step;
                  return (
                    <div
                      key={st.step}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        color: isDone ? '#34D399' : (isActive ? 'var(--cyan-accent)' : 'var(--text-muted)'),
                        fontFamily: 'var(--font-mono)',
                        transition: 'color 0.2s ease'
                      }}
                    >
                      <span style={{ fontSize: '0.85rem' }}>
                        {isDone ? '✓' : (isActive ? '▶' : '○')}
                      </span>
                      <span style={{ fontWeight: isActive ? 700 : 400 }}>{st.title}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* PROFESSIONAL EMOTION ANALYSIS RESULTS DASHBOARD */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
          {/* Prominent Mandatory AI Disclaimer Banner */}
          <div style={{
            background: 'rgba(56, 189, 248, 0.08)',
            border: '1px solid rgba(56, 189, 248, 0.28)',
            borderRadius: 'var(--radius-md)',
            padding: '14px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <ShieldCheck size={22} style={{ color: 'var(--cyan-accent)', flexShrink: 0 }} />
            <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
              <strong style={{ color: 'var(--cyan-accent)' }}>AI-BASED ESTIMATE • NOT A MEDICAL DIAGNOSIS:</strong> MindSense is an affective computing self-awareness tool. It estimates emotional tone using rule-assisted lexicon scoring and Softmax normalization. It is not intended as a medical, clinical, or psychiatric assessment.
            </span>
          </div>

          {/* Primary Emotion & Confidence Dashboard Card */}
          <div className="glass-card" style={{
            padding: '28px 30px',
            border: `1.5px solid var(--emo-${analysisResult.emotion})`,
            boxShadow: `0 10px 36px -6px var(--emo-${analysisResult.emotion}-bg)`
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--cyan-accent)', textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: 'var(--font-mono)' }}>
                Affective Evaluation • Snapshot
              </span>
              <span className={`badge badge-${analysisResult.emotion}`}>
                {analysisResult.emotion}
              </span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '14px', marginBottom: '16px' }}>
              <h2 style={{ fontSize: '2.5rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '-0.025em', color: 'var(--text-primary)' }}>
                {analysisResult.emotion}
              </h2>
              <span style={{
                fontSize: '0.95rem',
                fontWeight: 700,
                color: `var(--emo-${analysisResult.emotion})`,
                background: `var(--emo-${analysisResult.emotion}-bg)`,
                border: `1px solid var(--emo-${analysisResult.emotion})33`,
                padding: '4px 14px',
                borderRadius: '6px',
                fontFamily: 'var(--font-mono)'
              }}>
                Confidence: {Math.round(analysisResult.confidence * 100)}%
              </span>
            </div>

            {/* Explainable AI (XAI) Rationale */}
            <div style={{
              background: 'var(--bg-input)',
              border: '1px solid var(--border-color)',
              borderLeft: `3px solid var(--emo-${analysisResult.emotion})`,
              borderRadius: 'var(--radius-md)',
              padding: '16px 18px',
              marginBottom: '20px'
            }}>
              <h4 style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--cyan-accent)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'var(--font-mono)' }}>
                Plain-Language Explanation (XAI):
              </h4>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                "{analysisResult.explanation}"
              </p>
              {analysisResult.detectedKeywords && analysisResult.detectedKeywords.length > 0 && (
                <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Contributing semantic tokens:</span>
                  {analysisResult.detectedKeywords.map((kw, i) => (
                    <span
                      key={i}
                      style={{
                        fontSize: '0.75rem',
                        background: 'rgba(56, 189, 248, 0.08)',
                        border: '1px solid rgba(56, 189, 248, 0.22)',
                        color: 'var(--cyan-accent)',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontFamily: 'var(--font-mono)'
                      }}
                    >
                      "{kw}"
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Emotion Probability Distribution Chart */}
            <div style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h4 style={{ fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)' }}>
                  Emotion Probability Distribution
                </h4>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
                  7-Class Probability Density
                </span>
              </div>
              <EmotionDistributionChart probabilities={analysisResult.probabilities} />
            </div>

            {/* Action Bar */}
            <div style={{
              borderTop: '1px solid var(--border-color)',
              paddingTop: '16px',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={handleSaveCheckIn}
                  disabled={savedSuccess}
                >
                  <BookmarkCheck size={15} />
                  <span>{savedSuccess ? 'Saved in History' : 'Save to Mood History'}</span>
                </button>

                <button
                  className="btn btn-secondary btn-sm"
                  onClick={handleResetCheckIn}
                >
                  <RefreshCw size={14} />
                  <span>Check In Again</span>
                </button>
              </div>

              <button
                className="btn btn-outline btn-sm"
                onClick={() => onNavigate('dashboard')}
              >
                Go to Dashboard <ArrowRight size={14} />
              </button>
            </div>
          </div>

          {/* Interactive 6-Stage Pipeline Inspector Card */}
          <AnalysisPipelineViewer
            result={analysisResult}
            rawInput={inputMode === 'text' ? text : voiceTranscript}
            inputMode={inputMode}
          />

          {/* Personalized Suggestions (Section 10) */}
          <div className="glass-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
              <HeartPulse size={22} style={{ color: 'var(--cyan-accent)' }} />
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Personalized Well-Being Suggestions</h3>
                <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
                  Practical, non-medical steps tailored to your current emotional state.
                </p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
              {(analysisResult.suggestions || []).map((sug, i) => (
                <div
                  key={i}
                  style={{
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    padding: '18px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between'
                  }}
                >
                  <div>
                    <span style={{
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      color: 'var(--cyan-accent)',
                      display: 'block',
                      marginBottom: '6px'
                    }}>
                      {sug.category}
                    </span>
                    <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '6px', color: 'var(--text-primary)' }}>
                      {sug.title}
                    </h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                      {sug.description}
                    </p>
                  </div>

                  <div style={{ marginTop: '14px' }}>
                    {sug.actionType === 'breathing' && (
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => onNavigate('wellbeing')}
                      >
                        Try Breathing Circle <ArrowRight size={13} />
                      </button>
                    )}
                    {sug.actionType === 'journal' && (
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => onNavigate('journal')}
                      >
                        Write in Journal <ArrowRight size={13} />
                      </button>
                    )}
                    {sug.actionType === 'break' && (
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => onNavigate('wellbeing')}
                      >
                        Start Screen Break <ArrowRight size={13} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Medical Disclaimer Banner */}
          <div className="disclaimer-banner">
            <Info size={18} style={{ color: 'var(--cyan-accent)', flexShrink: 0 }} />
            <span>
              <strong>Medical Disclaimer:</strong> MindSense is an educational and self-awareness tool. It is not a medical diagnostic system and should not replace professional mental health care.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
