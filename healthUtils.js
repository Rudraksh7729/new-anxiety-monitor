// Health monitoring utility functions

/**
 * Calculate stress level based on heart rate and GSR
 * @param {number} heartRate - Heart rate in BPM
 * @param {number} gsr - Galvanic Skin Response in microsiemens
 * @returns {string} - Stress level: 'Normal', 'Elevated', or 'High'
 */
export const calculateStressLevel = (heartRate, gsr) => {
  const heartRateThresholdNormal = 85;
  const heartRateThresholdHigh = 95;
  const gsrThresholdNormal = 550;
  const gsrThresholdHigh = 580;

  if (heartRate > heartRateThresholdHigh || gsr > gsrThresholdHigh) {
    return 'High';
  }
  if (heartRate > heartRateThresholdNormal || gsr > gsrThresholdNormal) {
    return 'Elevated';
  }
  return 'Normal';
};

/**
 * Get color based on stress level
 * @param {string} stressLevel - Current stress level
 * @returns {string} - CSS color value
 */
export const getStressColor = (stressLevel) => {
  const colors = {
    Normal: '#10b981',
    Elevated: '#f59e0b',
    High: '#ef4444'
  };
  return colors[stressLevel] || '#667eea';
};

/**
 * Generate random health data for simulation
 * @returns {object} - Simulated health metrics
 */
export const generateSimulatedHealthData = () => {
  const heartRate = Math.floor(Math.random() * (95 - 65 + 1)) + 65;
  const spO2 = Math.floor(Math.random() * (99 - 94 + 1)) + 94;
  const gsr = Math.floor(Math.random() * (600 - 450 + 1)) + 450;

  return {
    heartRate,
    spO2,
    gsr,
    stressLevel: calculateStressLevel(heartRate, gsr)
  };
};

/**
 * Validate health metrics ranges
 * @param {object} data - Health data to validate
 * @returns {boolean} - True if data is valid
 */
export const validateHealthData = (data) => {
  const { heartRate, spO2, gsr } = data;

  return (
    heartRate >= 40 && heartRate <= 200 &&
    spO2 >= 70 && spO2 <= 100 &&
    gsr >= 0 && gsr <= 1000
  );
};

/**
 * Format health data for display
 * @param {object} data - Raw health data
 * @returns {object} - Formatted health data
 */
export const formatHealthData = (data) => {
  return {
    heartRate: {
      value: data.heartRate,
      unit: 'BPM',
      label: 'Heart Rate',
      icon: '❤️',
      color: '#ef4444'
    },
    spO2: {
      value: data.spO2,
      unit: '%',
      label: 'SpO2',
      icon: '🫁',
      color: '#3b82f6'
    },
    gsr: {
      value: data.gsr,
      unit: 'μS',
      label: 'GSR',
      icon: '✋',
      color: '#10b981'
    },
    stressLevel: {
      value: data.stressLevel,
      label: 'Stress Level',
      icon: '⚠️',
      color: getStressColor(data.stressLevel)
    }
  };
};