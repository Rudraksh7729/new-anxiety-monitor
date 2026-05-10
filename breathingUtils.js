// Breathing exercise utility functions

/**
 * Breathing phases configuration
 */
export const BREATHING_PHASES = {
  INHALE: {
    name: 'inhale',
    icon: '💚',
    text: 'Inhale',
    color: '#10b981',
    instruction: 'Breathe in slowly',
    duration: 4
  },
  HOLD: {
    name: 'hold',
    icon: '💛',
    text: 'Hold',
    color: '#f59e0b',
    instruction: 'Hold your breath',
    duration: 4
  },
  EXHALE: {
    name: 'exhale',
    icon: '💗',
    text: 'Exhale',
    color: '#ef4444',
    instruction: 'Breathe out slowly',
    duration: 4
  }
};

/**
 * Get the next breathing phase
 * @param {string} currentPhase - Current phase name
 * @returns {string} - Next phase name
 */
export const getNextPhase = (currentPhase) => {
  const phases = ['inhale', 'hold', 'exhale'];
  const currentIndex = phases.indexOf(currentPhase);
  const nextIndex = (currentIndex + 1) % phases.length;
  return phases[nextIndex];
};

/**
 * Get breathing phase information
 * @param {string} phase - Phase name
 * @returns {object} - Phase configuration
 */
export const getPhaseInfo = (phase) => {
  const phaseUpper = phase.toUpperCase();
  return BREATHING_PHASES[phaseUpper] || BREATHING_PHASES.INHALE;
};

/**
 * Calculate total breathing cycle duration
 * @returns {number} - Total duration in seconds
 */
export const getTotalCycleDuration = () => {
  return Object.values(BREATHING_PHASES).reduce(
    (total, phase) => total + phase.duration,
    0
  );
};

/**
 * Get breathing exercise steps for UI display
 * @returns {array} - Array of step objects
 */
export const getBreathingSteps = () => {
  return [
    {
      number: 1,
      icon: '💚',
      title: 'Inhale',
      description: 'Slowly through your nose for 4 seconds'
    },
    {
      number: 2,
      icon: '💛',
      title: 'Hold',
      description: 'Hold your breath for 4 seconds'
    },
    {
      number: 3,
      icon: '💗',
      title: 'Exhale',
      description: 'Slowly through your mouth for 4 seconds'
    }
  ];
};

/**
 * Validate breathing phase
 * @param {string} phase - Phase name to validate
 * @returns {boolean} - True if valid phase
 */
export const isValidPhase = (phase) => {
  const validPhases = ['inhale', 'hold', 'exhale'];
  return validPhases.includes(phase);
};

/**
 * Get breathing exercise completion message
 * @param {number} cyclesCompleted - Number of completed cycles
 * @returns {string} - Completion message
 */
export const getCompletionMessage = (cyclesCompleted = 1) => {
  const messages = [
    'Great job! You completed the breathing exercise.',
    `Excellent! You completed ${cyclesCompleted} breathing cycles.`,
    'Well done! Your breathing exercise is complete.',
    'Fantastic! Take a moment to notice how you feel.'
  ];
  return messages[cyclesCompleted % messages.length];
};