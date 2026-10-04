/**
 * MindSense Client-Side Emotion Analysis Engine
 * ----------------------------------------------------
 * Mirrors server NLP logic for offline/guest operation.
 */

const EMOTION_LEXICON = {
  happy: [
    'happy', 'joy', 'joyful', 'great', 'awesome', 'excited', 'fantastic', 'wonderful',
    'glad', 'delighted', 'cheerful', 'grateful', 'proud', 'accomplished', 'optimistic',
    'blessed', 'love', 'loving', 'smiling', 'fun', 'energized', 'thriving', 'good', 'pleased',
    'contented', 'celebrating', 'win', 'winning', 'bright', 'hopeful', 'bliss', 'sunny'
  ],
  calm: [
    'calm', 'peaceful', 'relaxed', 'serene', 'tranquil', 'rested', 'comfortable', 'grounded',
    'easygoing', 'soothing', 'quiet', 'composed', 'mindful', 'balanced', 'unhurried', 'chill',
    'cozy', 'gentle', 'settled', 'clear', 'mellow', 'content', 'at ease', 'breathe', 'smooth'
  ],
  neutral: [
    'okay', 'fine', 'normal', 'average', 'routine', 'usual', 'regular', 'standard',
    'alright', 'plain', 'moderate', 'working', 'doing', 'sitting', 'reading', 'studying',
    'everyday', 'neutral', 'so-so', 'typical', 'nothing special'
  ],
  sad: [
    'sad', 'unhappy', 'down', 'blue', 'gloomy', 'crying', 'lonely', 'isolated', 'heartbroken',
    'grief', 'depressed', 'hopeless', 'empty', 'drained', 'exhausted', 'miserable', 'homesick',
    'disappointed', 'loss', 'hurting', 'tearful', 'low', 'heavy', 'bummed', 'deflated'
  ],
  stressed: [
    'stressed', 'overwhelmed', 'pressure', 'deadline', 'burdened', 'hectic', 'rush', 'busy',
    'burned out', 'burnout', 'overworked', 'swamped', 'frantic', 'fatigued', 'stretched',
    'taxing', 'demanding', 'chores', 'exam', 'assignments', 'too much', 'cramming', 'sleepless'
  ],
  angry: [
    'angry', 'mad', 'furious', 'annoyed', 'irritated', 'frustrated', 'enraged', 'pissed',
    'resentful', 'bitter', 'infuriated', 'hostile', 'offended', 'agitated', 'fuming',
    'unfair', 'argue', 'argument', 'cheated', 'disgusted', 'provoked'
  ],
  anxious: [
    'anxious', 'nervous', 'worried', 'panicky', 'panic', 'scared', 'fearful', 'dread',
    'restless', 'fidgety', 'uneasy', 'apprehensive', 'shaky', 'jittery', 'overthinking',
    'racing thoughts', 'hesitant', 'uncertain', 'insecure', 'alarmed', 'tense'
  ]
};

const INTENSIFIERS = {
  'very': 1.5, 'extremely': 1.8, 'super': 1.5, 'really': 1.4, 'so': 1.3,
  'deeply': 1.6, 'incredibly': 1.7, 'totally': 1.5, 'completely': 1.6,
  'somewhat': 0.7, 'slightly': 0.6, 'a bit': 0.6, 'kind of': 0.6, 'sort of': 0.6
};

const NEGATIONS = ['not', "don't", 'didnt', "didn't", 'never', 'hardly', 'barely', 'no', 'without', 'cannot', "can't"];

const CRISIS_MARKERS = [
  'kill myself', 'suicide', 'end my life', 'want to die', 'harm myself',
  'self harm', 'cut myself', 'better off dead', 'ending it all', 'no reason to live'
];

export const CLIENT_SUGGESTIONS = {
  happy: [
    { title: 'Anchor the Moment', description: 'Take 30 seconds to write down what specifically made you feel good today.', category: 'Reflection', actionType: 'journal' },
    { title: 'Share the Good Energy', description: 'Send an appreciative message to a friend or family member.', category: 'Social Connection', actionType: 'social' },
    { title: 'Channel Positive Momentum', description: 'Use this uplifted focus to tackle creative pursuits or meaningful tasks.', category: 'Focus', actionType: 'activity' }
  ],
  calm: [
    { title: 'Maintain Your Gentle Rhythm', description: 'Notice what supported your calm today and protect that routine.', category: 'Routine', actionType: 'reflection' },
    { title: 'Gentle Mindful Breathing', description: 'Spend 2 minutes with our rhythmic breathing circle to anchor this tranquility.', category: 'Mindfulness', actionType: 'breathing' },
    { title: 'Reflective Journaling', description: 'Capture your thoughts while your mind is unhurried and clear.', category: 'Journaling', actionType: 'journal' }
  ],
  neutral: [
    { title: 'Gentle Body Check-In', description: 'Unclench your jaw, drop your shoulders, and drink a glass of water.', category: 'Physical Well-being', actionType: 'physical' },
    { title: 'Daily Reflection Prompt', description: 'Ask yourself: "What is one small thing that would brighten today?"', category: 'Reflection', actionType: 'journal' },
    { title: 'Micro-Break from Screens', description: 'Gaze 20 feet away for 20 seconds to give your eyes a rest.', category: 'Sensory Rest', actionType: 'break' }
  ],
  sad: [
    { title: 'Reach Out to Someone You Trust', description: 'Consider texting a close friend or family member. You are not alone.', category: 'Support', actionType: 'social' },
    { title: 'Change Your Physical Environment', description: 'Take a gentle 10-minute stroll outside or step into fresh air.', category: 'Gentle Movement', actionType: 'activity' },
    { title: 'Low-Pressure Self-Care', description: 'Give yourself permission to rest. Listen to soothing music or take a warm shower.', category: 'Comfort', actionType: 'rest' }
  ],
  stressed: [
    { title: '2-Minute Box Breathing', description: 'Regulate your nervous system with our guided breathing exercise (4s in, 4s hold, 4s out, 4s rest).', category: 'Regulation', actionType: 'breathing' },
    { title: 'Step Away from the Screen', description: 'Step away from screens for 5 minutes. Let your eyes and posture reset.', category: 'Pacing', actionType: 'break' },
    { title: 'Externalize Your Worries', description: 'Write down the main thing stressing you out right now to reduce mental friction.', category: 'Cognitive Offloading', actionType: 'journal' }
  ],
  anxious: [
    { title: '5-4-3-2-1 Sensory Grounding', description: 'Name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, and 1 you taste.', category: 'Grounding', actionType: 'grounding' },
    { title: 'Slow Diaphragmatic Breathing', description: 'Longer exhales signal safety to your autonomic nervous system.', category: 'Physiology', actionType: 'breathing' },
    { title: 'Release Physical Tension', description: 'Shake out your hands and roll your shoulders back to let go of nervous energy.', category: 'Physical', actionType: 'physical' }
  ],
  angry: [
    { title: 'Pause Before Reacting', description: 'Take a 5-minute cooling off period before responding to whatever triggered you.', category: 'Impulse Management', actionType: 'break' },
    { title: 'Physical Discharge of Energy', description: 'Go for a brisk walk or splash cool water on your face.', category: 'Somatic Reset', actionType: 'physical' },
    { title: 'Unfiltered Private Journaling', description: 'Write everything out in the private journal to vent without judgment.', category: 'Catharsis', actionType: 'journal' }
  ]
};

export function analyzeEmotionClient(text, inputType = 'text') {
  if (!text) {
    return {
      emotion: 'neutral',
      confidence: 0.65,
      probabilities: { happy: 0.12, calm: 0.20, neutral: 0.44, sad: 0.08, stressed: 0.08, angry: 0.04, anxious: 0.04 },
      detectedKeywords: [],
      explanation: 'Your response indicates a calm, neutral baseline.',
      isCrisis: false,
      suggestions: CLIENT_SUGGESTIONS.neutral,
      inputType
    };
  }

  const rawText = text.trim();
  const lower = rawText.toLowerCase();
  const isCrisis = CRISIS_MARKERS.some(marker => lower.includes(marker));

  const cleanText = lower.replace(/[^a-z0-9'\s]/g, ' ');
  const tokens = cleanText.split(/\s+/).filter(Boolean);

  const scores = {
    happy: 0.1,
    calm: 0.1,
    neutral: 0.15,
    sad: 0.1,
    stressed: 0.1,
    angry: 0.1,
    anxious: 0.1
  };

  const detectedTokens = { happy: [], calm: [], neutral: [], sad: [], stressed: [], angry: [], anxious: [] };

  for (let i = 0; i < tokens.length; i++) {
    const word = tokens[i];
    const prevWord = i > 0 ? tokens[i - 1] : '';
    const prevPrevWord = i > 1 ? tokens[i - 2] : '';

    const isNegated = NEGATIONS.includes(prevWord) || NEGATIONS.includes(prevPrevWord);

    let multiplier = 1.0;
    if (INTENSIFIERS[prevWord]) multiplier = INTENSIFIERS[prevWord];
    else if (INTENSIFIERS[prevPrevWord]) multiplier = INTENSIFIERS[prevPrevWord];

    for (const [emo, keywords] of Object.entries(EMOTION_LEXICON)) {
      if (keywords.includes(word)) {
        if (isNegated) {
          if (emo === 'happy' || emo === 'calm') {
            scores.sad += 1.0 * multiplier;
            detectedTokens.sad.push(`not ${word}`);
          } else {
            scores.calm += 0.8 * multiplier;
            detectedTokens.calm.push(`not ${word}`);
          }
        } else {
          scores[emo] += 1.6 * multiplier;
          detectedTokens[emo].push(word);
        }
      }
    }
  }

  const temperature = 1.2;
  const expScores = {};
  let sumExp = 0;

  for (const [emo, val] of Object.entries(scores)) {
    const expVal = Math.exp(val / temperature);
    expScores[emo] = expVal;
    sumExp += expVal;
  }

  const probabilities = {};
  for (const emo of Object.keys(scores)) {
    probabilities[emo] = Number((expScores[emo] / sumExp).toFixed(2));
  }

  const probSum = Object.values(probabilities).reduce((a, b) => a + b, 0);
  const diff = Number((1.0 - probSum).toFixed(2));

  let topEmotion = 'neutral';
  let maxProb = -1;
  for (const [emo, prob] of Object.entries(probabilities)) {
    if (prob > maxProb) {
      maxProb = prob;
      topEmotion = emo;
    }
  }
  probabilities[topEmotion] = Math.max(0, Number((probabilities[topEmotion] + diff).toFixed(2)));

  const sortedProbs = Object.values(probabilities).sort((a, b) => b - a);
  const margin = (sortedProbs[0] - (sortedProbs[1] || 0));
  const confidence = Math.min(0.95, Math.max(0.55, Number((0.55 + margin * 0.55 + Math.min(tokens.length * 0.015, 0.12)).toFixed(2))));

  const kwList = detectedTokens[topEmotion].length > 0 
    ? `words like "${detectedTokens[topEmotion].slice(0, 3).join('", "')}"`
    : null;

  let explanation = 'Your response indicates a calm, neutral baseline.';
  if (topEmotion === 'happy') {
    explanation = kwList ? `Your response contains ${kwList}, expressing positive mood and satisfaction.` : 'Your response reflects an upbeat and optimistic emotional tone.';
  } else if (topEmotion === 'calm') {
    explanation = kwList ? `Your response contains ${kwList}, indicating tranquility and balanced thoughts.` : 'Your language suggests a steady, relaxed, and mindful emotional state.';
  } else if (topEmotion === 'stressed') {
    explanation = kwList ? `Your response contains ${kwList}, indicating pressure or feeling rushed.` : 'Your text shows phrasing commonly linked to stress or feeling overwhelmed.';
  } else if (topEmotion === 'sad') {
    explanation = kwList ? `Your response contains ${kwList}, reflecting lower energy or disappointment.` : 'Your response appears to reflect a quieter, lower mood or heavy emotional weight.';
  } else if (topEmotion === 'anxious') {
    explanation = kwList ? `Your response contains ${kwList}, suggesting uncertainty or anticipation.` : 'Your text shows phrasing commonly associated with nervousness or worry.';
  } else if (topEmotion === 'angry') {
    explanation = kwList ? `Your response contains ${kwList}, showing frustration or grievance.` : 'Your words indicate feelings of frustration or heightened annoyance.';
  }

  return {
    emotion: topEmotion,
    confidence,
    probabilities,
    detectedKeywords: detectedTokens[topEmotion].slice(0, 5),
    explanation,
    isCrisis,
    pipeline: {
      input: {
        raw: rawText,
        charCount: rawText.length,
        wordCount: tokens.length
      },
      preprocessing: {
        tokens: tokens.slice(0, 16),
        totalTokens: tokens.length,
        negationsDetected: tokens.filter(t => NEGATIONS.includes(t)),
        intensifiersDetected: tokens.filter(t => INTENSIFIERS[t])
      },
      classification: {
        rawScores: scores,
        primaryClass: topEmotion,
        matchedKeywords: detectedTokens[topEmotion] || []
      },
      confidenceCalculation: {
        temperature: 1.2,
        margin: Number(margin.toFixed(2)),
        tokenFactor: Number(Math.min(tokens.length * 0.015, 0.12).toFixed(2)),
        confidencePercent: Math.round(confidence * 100)
      },
      distribution: probabilities,
      explanation
    },
    suggestions: CLIENT_SUGGESTIONS[topEmotion] || CLIENT_SUGGESTIONS.neutral,
    inputType,
    analyzedAt: new Date().toISOString()
  };
}
