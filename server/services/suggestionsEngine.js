/**
 * MindSense Personalized Suggestions Engine
 * ----------------------------------------------------
 * Generates safe, practical, evidence-informed self-care recommendations
 * based on detected emotional patterns.
 * IMPORTANT: Non-medical, non-clinical.
 */

export const EMOTION_SUGGESTIONS = {
  happy: [
    {
      title: 'Anchor the Moment',
      description: 'Take 30 seconds to write down what specifically made you feel good today so you can revisit it later.',
      category: 'Reflection',
      actionType: 'journal'
    },
    {
      title: 'Share the Good Energy',
      description: 'Send a quick appreciative message or gratitude note to a friend, family member, or classmate.',
      category: 'Social Connection',
      actionType: 'social'
    },
    {
      title: 'Channel Positive Momentum',
      description: 'Use this uplifted focus to tackle creative pursuits or meaningful goals you enjoy.',
      category: 'Focus',
      actionType: 'activity'
    }
  ],
  calm: [
    {
      title: 'Maintain Your Gentle Rhythm',
      description: 'Notice what supported your calm today—a quiet space, good sleep, or finished tasks—and protect that routine.',
      category: 'Routine',
      actionType: 'reflection'
    },
    {
      title: 'Gentle Mindful Breathing',
      description: 'Spend 2 minutes with our rhythmic breathing circle to anchor this tranquil state.',
      category: 'Mindfulness',
      actionType: 'breathing'
    },
    {
      title: 'Reflective Journaling',
      description: 'Capture your thoughts while your mind is unhurried and clear.',
      category: 'Journaling',
      actionType: 'journal'
    }
  ],
  neutral: [
    {
      title: 'Gentle Body Check-In',
      description: 'Unclench your jaw, drop your shoulders, stretch your wrists, and drink a glass of water.',
      category: 'Physical Well-being',
      actionType: 'physical'
    },
    {
      title: 'Daily Reflection Prompt',
      description: 'Ask yourself: "What is one small thing that would make today feel a little more meaningful?"',
      category: 'Reflection',
      actionType: 'journal'
    },
    {
      title: 'Micro-Break from Screens',
      description: 'Look out a window or gaze 20 feet away for 20 seconds to give your visual senses a pause.',
      category: 'Sensory Rest',
      actionType: 'break'
    }
  ],
  sad: [
    {
      title: 'Reach Out to Someone You Trust',
      description: 'Consider sending a short text to a close friend or family member. You do not have to carry feelings all alone.',
      category: 'Support',
      actionType: 'social'
    },
    {
      title: 'Change Your Physical Environment',
      description: 'Take a gentle 10-minute stroll outside or simply move to a sunlit room with fresh air.',
      category: 'Gentle Movement',
      actionType: 'activity'
    },
    {
      title: 'Comfort and Low-Pressure Self-Care',
      description: 'Give yourself permission to slow down. Listen to comforting music, wrap up warmly, or take a warm shower.',
      category: 'Comfort',
      actionType: 'rest'
    }
  ],
  stressed: [
    {
      title: '2-Minute Box Breathing',
      description: 'Regulate your nervous system with our guided breathing exercise (Inhale 4s, Hold 4s, Exhale 4s, Rest 4s).',
      category: 'Regulation',
      actionType: 'breathing'
    },
    {
      title: 'Step Away from the Screen',
      description: 'Step away from academic or work screens for 5 minutes. Let your eyes and posture reset.',
      category: 'Pacing',
      actionType: 'break'
    },
    {
      title: 'Externalize Your Worries',
      description: 'Write down the single most pressing item on your mind. Breaking it into one tiny next step reduces overwhelm.',
      category: 'Cognitive Offloading',
      actionType: 'journal'
    }
  ],
  anxious: [
    {
      title: '5-4-3-2-1 Sensory Grounding',
      description: 'Name 5 things you see, 4 you can touch, 3 you can hear, 2 you smell, and 1 you taste to return to the present.',
      category: 'Grounding',
      actionType: 'grounding'
    },
    {
      title: 'Slow Diaphragmatic Breathing',
      description: 'Longer exhales signal safety to the autonomic nervous system. Try our breathing visualizer.',
      category: 'Physiology',
      actionType: 'breathing'
    },
    {
      title: 'Release Physical Tension',
      description: 'Shake out your hands, roll your shoulders back, or do light stretches to release pent-up nervous energy.',
      category: 'Physical',
      actionType: 'physical'
    }
  ],
  angry: [
    {
      title: 'Pause Before Reacting',
      description: 'Give yourself a deliberate 5-minute cooling off period before responding to whatever triggered your anger.',
      category: 'Impulse Management',
      actionType: 'break'
    },
    {
      title: 'Physical Discharge of Energy',
      description: 'Go for a brisk walk, do some jumping jacks, or wash your face with cool water.',
      category: 'Somatic Reset',
      actionType: 'physical'
    },
    {
      title: 'Unfiltered Private Journaling',
      description: 'Write everything out in the private journal to vent emotions without judgement.',
      category: 'Catharsis',
      actionType: 'journal'
    }
  ]
};

export function getSuggestionsForEmotion(emotion) {
  const normalized = (emotion || 'neutral').toLowerCase();
  return EMOTION_SUGGESTIONS[normalized] || EMOTION_SUGGESTIONS.neutral;
}
