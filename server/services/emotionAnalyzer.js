/**
 * MindSense Emotion Analysis Module
 * ----------------------------------------------------
 * Affective Computing & Emotional Self-Awareness Architecture
 * Purpose: Lexicon-assisted NLP semantic analysis for emotional self-awareness.
 * Note: Educational & reflective tool only; NOT a clinical diagnostic system.
 */

// Categorized affective lexicon with valence weights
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

// Intensifiers multiply emotional weight
const INTENSIFIERS = {
  'very': 1.5,
  'extremely': 1.8,
  'super': 1.5,
  'really': 1.4,
  'so': 1.3,
  'deeply': 1.6,
  'incredibly': 1.7,
  'totally': 1.5,
  'completely': 1.6,
  'somewhat': 0.7,
  'slightly': 0.6,
  'a bit': 0.6,
  'kind of': 0.6,
  'sort of': 0.6
};

// Negation flips or dampens target emotion
const NEGATIONS = ['not', "don't", 'didnt', "didn't", 'never', 'hardly', 'barely', 'no', 'without', 'cannot', "can't"];

// Crisis / Safety keywords (Triggers compassionate support modal)
const CRISIS_MARKERS = [
  'kill myself', 'suicide', 'end my life', 'want to die', 'harm myself',
  'self harm', 'cut myself', 'better off dead', 'ending it all', 'no reason to live'
];

/**
 * Check if text contains acute distress / crisis markers
 */
export function detectCrisis(text) {
  if (!text) return false;
  const lower = text.toLowerCase();
  return CRISIS_MARKERS.some(marker => lower.includes(marker));
}

/**
 * Analyze text using NLP lexicon, valence weighting & softmax distribution
 * @param {string} text - User reflection or check-in response
 * @returns {object} Analysis result with emotion, confidence, probabilities, and plain-language explanation
 */
export function analyzeEmotion(text) {
  if (!text || typeof text !== 'string') {
    return createDefaultAnalysis('neutral', 'No input provided.');
  }

  const rawText = text.trim();
  if (rawText.length < 3) {
    return createDefaultAnalysis('neutral', 'Response is very short; defaulted to a balanced state.');
  }

  // Check safety first
  const isCrisis = detectCrisis(rawText);

  const cleanText = rawText.toLowerCase().replace(/[^a-z0-9'\s]/g, ' ');
  const tokens = cleanText.split(/\s+/).filter(Boolean);

  // Raw score accumulator
  const scores = {
    happy: 0.1,
    calm: 0.1,
    neutral: 0.15,
    sad: 0.1,
    stressed: 0.1,
    angry: 0.1,
    anxious: 0.1
  };

  const detectedTokens = {
    happy: [],
    calm: [],
    neutral: [],
    sad: [],
    stressed: [],
    angry: [],
    anxious: []
  };

  // N-gram and window search
  for (let i = 0; i < tokens.length; i++) {
    const word = tokens[i];
    const prevWord = i > 0 ? tokens[i - 1] : '';
    const prevPrevWord = i > 1 ? tokens[i - 2] : '';

    // Check negation in previous 2 tokens
    const isNegated = NEGATIONS.includes(prevWord) || NEGATIONS.includes(prevPrevWord);

    // Check intensifier
    let multiplier = 1.0;
    if (INTENSIFIERS[prevWord]) multiplier = INTENSIFIERS[prevWord];
    else if (INTENSIFIERS[prevPrevWord]) multiplier = INTENSIFIERS[prevPrevWord];

    for (const [emotion, keywords] of Object.entries(EMOTION_LEXICON)) {
      // Direct word match or phrase match
      if (keywords.includes(word)) {
        if (isNegated) {
          // If negated positive, redirect weight to lower mood/stress
          if (emotion === 'happy' || emotion === 'calm') {
            scores.sad += 1.0 * multiplier;
            detectedTokens.sad.push(`not ${word}`);
          } else {
            // Negated negative word relaxes towards neutral/calm
            scores.calm += 0.8 * multiplier;
            detectedTokens.calm.push(`not ${word}`);
          }
        } else {
          scores[emotion] += 1.6 * multiplier;
          detectedTokens[emotion].push(word);
        }
      }
    }
  }

  // Punctuation cues
  const exclamationCount = (rawText.match(/!/g) || []).length;
  const questionCount = (rawText.match(/\?/g) || []).length;
  const ellipsisCount = (rawText.match(/\.\.\./g) || []).length;

  if (exclamationCount > 1) {
    if (scores.happy > scores.sad && scores.happy > scores.stressed) {
      scores.happy += 0.4;
    } else if (scores.angry > 0.3 || scores.stressed > 0.3) {
      scores.stressed += 0.4;
      scores.angry += 0.3;
    }
  }
  if (ellipsisCount > 0) {
    scores.sad += 0.3;
    scores.calm += 0.2;
  }
  if (questionCount > 1) {
    scores.anxious += 0.4;
  }

  // Temperature-scaled Softmax to compute smooth probabilities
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

  // Normalize rounding difference so sum equals 1.00
  const probSum = Object.values(probabilities).reduce((a, b) => a + b, 0);
  const diff = Number((1.0 - probSum).toFixed(2));
  // Adjust highest emotion with rounding diff
  let topEmotion = 'neutral';
  let maxProb = -1;
  for (const [emo, prob] of Object.entries(probabilities)) {
    if (prob > maxProb) {
      maxProb = prob;
      topEmotion = emo;
    }
  }
  probabilities[topEmotion] = Math.max(0, Number((probabilities[topEmotion] + diff).toFixed(2)));

  // If top probability is very close to second, adjust confidence gracefully
  const sortedProbs = Object.values(probabilities).sort((a, b) => b - a);
  const margin = (sortedProbs[0] - (sortedProbs[1] || 0));
  
  // Calculate confidence between 55% and 94%
  let confidence = Math.min(0.95, Math.max(0.55, Number((0.55 + margin * 0.55 + Math.min(tokens.length * 0.015, 0.12)).toFixed(2))));

  // Format plain language explanation
  const explanation = generateExplanation(topEmotion, detectedTokens[topEmotion], rawText);

  return {
    emotion: topEmotion,
    confidence: confidence,
    probabilities: probabilities,
    detectedKeywords: detectedTokens[topEmotion].slice(0, 5),
    explanation: explanation,
    isCrisis: isCrisis,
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
        temperature: temperature,
        margin: Number(margin.toFixed(2)),
        tokenFactor: Number(Math.min(tokens.length * 0.015, 0.12).toFixed(2)),
        confidencePercent: Math.round(confidence * 100)
      },
      distribution: probabilities,
      explanation: explanation
    },
    modelInfo: {
      engine: 'MindSense Affective NLP Lexicon Engine v2.1',
      type: 'rule-based-statistical-hybrid',
      note: 'Extensible to external FastAPI / Hugging Face endpoints'
    }
  };
}

/**
 * Generate clear, non-clinical explanations for users
 */
function generateExplanation(emotion, keywords, _originalText) {
  const kwList = keywords && keywords.length > 0 
    ? `words like "${keywords.slice(0, 3).join('", "')}"`
    : null;

  switch (emotion) {
    case 'happy':
      return kwList 
        ? `Your response contains ${kwList}, expressing positive energy, gratitude, or satisfaction.`
        : 'Your response reflects an upbeat and optimistic emotional tone.';
    case 'calm':
      return kwList
        ? `Your response contains ${kwList}, indicating tranquility, balanced pacing, and relaxed thoughts.`
        : 'Your language suggests a steady, relaxed, and mindful emotional state.';
    case 'stressed':
      return kwList
        ? `Your response contains ${kwList}, indicating pressure, heavy demands, or feeling rushed.`
        : 'Your text shows phrasing commonly linked to stress or feeling overwhelmed.';
    case 'sad':
      return kwList
        ? `Your response contains ${kwList}, reflecting lower energy, disappointment, or feeling down.`
        : 'Your response appears to reflect a quieter, lower mood or heavy emotional weight.';
    case 'anxious':
      return kwList
        ? `Your response contains ${kwList}, suggesting uncertainty, racing thoughts, or anticipation.`
        : 'Your text shows phrasing commonly associated with nervousness or worry.';
    case 'angry':
      return kwList
        ? `Your response contains ${kwList}, showing frustration, irritation, or grievance.`
        : 'Your words indicate feelings of frustration or heightened annoyance.';
    case 'neutral':
    default:
      return 'Your response appears steady and balanced without extreme emotional markers.';
  }
}

function createDefaultAnalysis(defaultEmotion = 'neutral', reason = '') {
  return {
    emotion: defaultEmotion,
    confidence: 0.65,
    probabilities: {
      happy: 0.12,
      calm: 0.20,
      neutral: 0.44,
      sad: 0.08,
      stressed: 0.08,
      angry: 0.04,
      anxious: 0.04
    },
    detectedKeywords: [],
    explanation: reason || 'Your response indicates a calm, neutral baseline.',
    isCrisis: false,
    modelInfo: {
      engine: 'MindSense Affective NLP Lexicon Engine v2.1',
      type: 'default-fallback'
    }
  };
}
