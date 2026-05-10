import { createContext, useContext, useState, useEffect } from 'react';

const HealthGoalsContext = createContext();

export const useHealthGoals = () => {
  const context = useContext(HealthGoalsContext);
  if (!context) {
    throw new Error('useHealthGoals must be used within a HealthGoalsProvider');
  }
  return context;
};

export const HealthGoalsProvider = ({ children }) => {
  const [goals, setGoals] = useState(() => {
    const saved = localStorage.getItem('healthGoals');
    return saved ? JSON.parse(saved) : {
      dailyBreathingExercises: 3,
      targetHeartRate: 75,
      targetSpO2: 98,
      stressFreeDays: 5,
      weeklyExerciseMinutes: 150
    };
  });

  const [progress, setProgress] = useState(() => {
    const saved = localStorage.getItem('healthProgress');
    return saved ? JSON.parse(saved) : {
      breathingExercisesToday: 0,
      stressFreeDays: 0,
      exerciseMinutesThisWeek: 0,
      lastExerciseDate: null,
      healthScore: 75
    };
  });

  const [healthHistory, setHealthHistory] = useState(() => {
    const saved = localStorage.getItem('healthHistory');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('healthGoals', JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem('healthProgress', JSON.stringify(progress));
  }, [progress]);

  useEffect(() => {
    localStorage.setItem('healthHistory', JSON.stringify(healthHistory));
  }, [healthHistory]);

  const updateGoal = (goalName, value) => {
    setGoals(prev => ({ ...prev, [goalName]: value }));
  };

  const recordBreathingExercise = () => {
    setProgress(prev => ({
      ...prev,
      breathingExercisesToday: prev.breathingExercisesToday + 1
    }));
  };

  const recordHealthData = (healthData) => {
    const newEntry = {
      ...healthData,
      timestamp: new Date().toISOString(),
      date: new Date().toLocaleDateString()
    };

    setHealthHistory(prev => [...prev, newEntry].slice(-100)); // Keep last 100 entries

    // Calculate health score
    const newScore = calculateHealthScore(healthData, goals);
    setProgress(prev => ({ ...prev, healthScore: newScore }));
  };

  const calculateHealthScore = (healthData, goals) => {
    let score = 100;

    // Heart rate score
    const heartRateDiff = Math.abs(healthData.heartRate - goals.targetHeartRate);
    score -= Math.min(heartRateDiff, 20);

    // SpO2 score
    const spO2Diff = Math.abs(healthData.spO2 - goals.targetSpO2);
    score -= Math.min(spO2Diff * 2, 20);

    // Stress level penalty
    if (healthData.stressLevel === 'High') score -= 15;
    else if (healthData.stressLevel === 'Elevated') score -= 8;

    return Math.max(0, Math.min(100, score));
  };

  const getProgressPercentage = (goalName) => {
    switch (goalName) {
      case 'dailyBreathingExercises':
        return Math.min((progress.breathingExercisesToday / goals.dailyBreathingExercises) * 100, 100);
      case 'weeklyExerciseMinutes':
        return Math.min((progress.exerciseMinutesThisWeek / goals.weeklyExerciseMinutes) * 100, 100);
      case 'stressFreeDays':
        return Math.min((progress.stressFreeDays / goals.stressFreeDays) * 100, 100);
      default:
        return 0;
    }
  };

  const resetDailyProgress = () => {
    setProgress(prev => ({
      ...prev,
      breathingExercisesToday: 0
    }));
  };

  return (
    <HealthGoalsContext.Provider value={{
      goals,
      progress,
      healthHistory,
      updateGoal,
      recordBreathingExercise,
      recordHealthData,
      getProgressPercentage,
      resetDailyProgress
    }}>
      {children}
    </HealthGoalsContext.Provider>
  );
};