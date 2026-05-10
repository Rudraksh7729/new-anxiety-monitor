import { useState, useEffect, useRef } from 'react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { motion } from 'framer-motion';
import { Heart, Activity, Droplets, AlertTriangle, Sun, Moon, Settings, LogOut, Bell, Target, TrendingUp, Phone, Mail, MapPin, X, Play, Mic, MicOff, Download, FileText, Printer, Share2 } from 'lucide-react';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { HealthGoalsProvider, useHealthGoals } from './contexts/HealthGoalsContext';
import { soundEffects } from './utils/soundEffects';
import { dataExporter } from './utils/dataExport';
import { voiceAssistant } from './utils/voiceAssistant';
import './App.css';

// Main App Component
function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <HealthGoalsProvider>
          <AppContent />
        </HealthGoalsProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

function AppContent() {
  const { isDarkMode, toggleTheme } = useTheme();
  const { isAuthenticated, isLoading, login, logout, user } = useAuth();
  const { goals, progress, healthHistory, recordBreathingExercise, recordHealthData, getProgressPercentage } = useHealthGoals();

  const [currentScreen, setCurrentScreen] = useState(isAuthenticated ? 'dashboard' : 'login');
  const [showBreathing, setShowBreathing] = useState(false);
  const [healthData, setHealthData] = useState({
    heartRate: 75,
    spO2: 97,
    gsr: 520,
    stressLevel: 'Normal'
  });
  const [widgetOrder, setWidgetOrder] = useState(['heartRate', 'spO2', 'gsr', 'stress', 'goals', 'chart']);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [showEmergency, setShowEmergency] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Voice Assistant State
  const [isListening, setIsListening] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [voiceResponse, setVoiceResponse] = useState('');
  const [showVoicePanel, setShowVoicePanel] = useState(false);

  // Export State
  const [exportStatus, setExportStatus] = useState({ type: '', status: '', message: '' });

  useEffect(() => {
    if (isAuthenticated) {
      setCurrentScreen('dashboard');
    }
  }, [isAuthenticated]);

  // Simulate real-time health data
  useEffect(() => {
    if (currentScreen === 'dashboard') {
      const interval = setInterval(() => {
        setIsLoadingData(true);

        setTimeout(() => {
          const newHeartRate = Math.floor(Math.random() * (95 - 65 + 1)) + 65;
          const newSpO2 = Math.floor(Math.random() * (99 - 94 + 1)) + 94;
          const newGSR = Math.floor(Math.random() * (600 - 450 + 1)) + 450;

          let stressLevel = 'Normal';
          if (newHeartRate > 85 || newGSR > 550) {
            stressLevel = 'Elevated';
          }
          if (newHeartRate > 95 || newGSR > 580) {
            stressLevel = 'High';
          }

          const newData = {
            heartRate: newHeartRate,
            spO2: newSpO2,
            gsr: newGSR,
            stressLevel: stressLevel
          };

          setHealthData(newData);
          recordHealthData(newData);
          setIsLoadingData(false);
        }, 500);
      }, 3000);

      return () => clearInterval(interval);
    }
  }, [currentScreen, recordHealthData]);

  const handleBreathingComplete = () => {
    if (soundEnabled) {
      soundEffects.playCompleteSound();
    }
    recordBreathingExercise();
    setShowBreathing(false);
  };

  const handleEmergency = (type) => {
    if (soundEnabled) {
      soundEffects.playEmergencyAlert();
    }
    alert(`Emergency ${type} activated! Help is on the way.`);
    setShowEmergency(false);
  };

  const handleWidgetReorder = (fromIndex, toIndex) => {
    const newOrder = [...widgetOrder];
    const [removed] = newOrder.splice(fromIndex, 1);
    newOrder.splice(toIndex, 0, removed);
    setWidgetOrder(newOrder);
    localStorage.setItem('widgetOrder', JSON.stringify(newOrder));
  };

  // Voice Assistant Setup
  useEffect(() => {
    voiceAssistant.onCommandCallback(handleVoiceCommand);
    voiceAssistant.onTranscriptCallback((transcript) => {
      setVoiceTranscript(transcript);
    });

    return () => {
      voiceAssistant.destroy();
    };
  }, [healthData, progress, isDarkMode, showBreathing]);

  const handleVoiceCommand = (commandType, data = {}) => {
    console.log('Voice command received:', commandType, data);

    // Generate and speak response
    const response = voiceAssistant.generateResponse(commandType, {
      stressLevel: healthData.stressLevel,
      heartRate: healthData.heartRate,
      spO2: healthData.spO2,
      gsr: healthData.gsr,
      breathingExercises: progress.breathingExercisesToday,
      breathingTarget: goals.dailyBreathingExercises,
      healthScore: progress.healthScore,
      transcript: data.transcript
    });

    setVoiceResponse(response);
    if (soundEnabled) {
      voiceAssistant.speak(response);
    }

    // Execute command actions
    switch (commandType) {
      case 'START_BREATHING':
        setShowBreathing(true);
        break;
      case 'STOP_BREATHING':
        setShowBreathing(false);
        break;
      case 'DARK_MODE':
        if (!isDarkMode) toggleTheme();
        break;
      case 'LIGHT_MODE':
        if (isDarkMode) toggleTheme();
        break;
      case 'TOGGLE_THEME':
        toggleTheme();
        break;
      case 'EMERGENCY':
        setShowEmergency(true);
        break;
      case 'GENERATE_REPORT':
        handleExportToPDF();
        break;
      case 'EMAIL_REPORT':
        setShowExportModal(true);
        break;
      default:
        // For informational commands, just speak the response
        break;
    }
  };

  const toggleVoiceListening = () => {
    if (isListening) {
      voiceAssistant.stopListening();
      setIsListening(false);
    } else {
      const success = voiceAssistant.startListening();
      if (success) {
        setIsListening(true);
        setVoiceTranscript('Listening...');
        setVoiceResponse('');
        setShowVoicePanel(true); // Auto-show panel when listening starts
      } else {
        alert('Voice recognition is not supported in your browser. Please try Chrome or Edge.');
      }
    }
  };

  // Data Export Handlers
  const handleExportToPDF = async () => {
    setExportStatus({ type: 'pdf', status: 'loading', message: 'Generating PDF...' });

    const result = await dataExporter.exportToPDF(
      healthData,
      healthHistory,
      goals,
      progress,
      user?.email
    );

    if (result.success) {
      setExportStatus({ type: 'pdf', status: 'success', message: `PDF exported: ${result.fileName}` });
      setTimeout(() => setExportStatus({ type: '', status: '', message: '' }), 3000);
    } else {
      setExportStatus({ type: 'pdf', status: 'error', message: `Error: ${result.error}` });
    }
  };

  const handleExportToCSV = async () => {
    setExportStatus({ type: 'csv', status: 'loading', message: 'Generating CSV...' });

    const result = await dataExporter.exportToCSV(healthHistory, user?.email);

    if (result.success) {
      setExportStatus({ type: 'csv', status: 'success', message: `CSV exported: ${result.fileName}` });
      setTimeout(() => setExportStatus({ type: '', status: '', message: '' }), 3000);
    } else {
      setExportStatus({ type: 'csv', status: 'error', message: `Error: ${result.error}` });
    }
  };

  const handleExportToExcel = async () => {
    setExportStatus({ type: 'excel', status: 'loading', message: 'Generating Excel...' });

    const result = await dataExporter.exportToExcel(
      healthHistory,
      goals,
      progress,
      user?.email
    );

    if (result.success) {
      setExportStatus({ type: 'excel', status: 'success', message: `Excel exported: ${result.fileName}` });
      setTimeout(() => setExportStatus({ type: '', status: '', message: '' }), 3000);
    } else {
      setExportStatus({ type: 'excel', status: 'error', message: `Error: ${result.error}` });
    }
  };

  const handlePrintReport = async () => {
    setExportStatus({ type: 'print', status: 'loading', message: 'Preparing print...' });

    const result = await dataExporter.printReport(
      healthData,
      healthHistory,
      goals,
      progress
    );

    if (result.success) {
      setExportStatus({ type: 'print', status: 'success', message: 'Print dialog opened' });
      setTimeout(() => setExportStatus({ type: '', status: '', message: '' }), 3000);
    } else {
      setExportStatus({ type: 'print', status: 'error', message: `Error: ${result.error}` });
    }
  };

  const handleEmailReport = async (recipientEmail) => {
    if (!recipientEmail) {
      setExportStatus({ type: 'email', status: 'error', message: 'Please enter an email address' });
      return;
    }

    setExportStatus({ type: 'email', status: 'loading', message: 'Sending email...' });

    const result = await dataExporter.emailReport(
      healthData,
      healthHistory,
      goals,
      progress,
      recipientEmail,
      user?.email
    );

    if (result.success) {
      setExportStatus({ type: 'email', status: 'success', message: 'Email prepared successfully' });
      setTimeout(() => setExportStatus({ type: '', status: '', message: '' }), 3000);
    } else {
      setExportStatus({ type: 'email', status: 'error', message: `Error: ${result.error}` });
    }
  };

  return (
    <div className={`app ${isDarkMode ? 'dark-mode' : ''}`}>
      {currentScreen === 'login' && (
        <LoginScreen
          onLogin={(userData) => {
            login(userData);
            setCurrentScreen('dashboard');
          }}
          isLoading={isLoading}
        />
      )}

      {currentScreen === 'register' && (
        <RegisterScreen
          onRegister={(userData) => {
            login(userData);
            setCurrentScreen('dashboard');
          }}
          onBackToLogin={() => setCurrentScreen('login')}
          isLoading={isLoading}
        />
      )}

      {currentScreen === 'dashboard' && (
        <Dashboard
          user={user}
          healthData={healthData}
          isLoadingData={isLoadingData}
          onStartBreathing={() => {
            if (soundEnabled) soundEffects.playStartSound();
            setShowBreathing(true);
          }}
          onLogout={() => {
            logout();
            setCurrentScreen('login');
          }}
          isDarkMode={isDarkMode}
          onToggleTheme={toggleTheme}
          onEmergency={() => setShowEmergency(true)}
          onSettings={() => setShowSettings(true)}
          widgetOrder={widgetOrder}
          healthHistory={healthHistory}
          goals={goals}
          progress={progress}
          getProgressPercentage={getProgressPercentage}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled(!soundEnabled)}
          // Voice Assistant Props
          isListening={isListening}
          onToggleVoice={toggleVoiceListening}
          voiceTranscript={voiceTranscript}
          voiceResponse={voiceResponse}
          showVoicePanel={showVoicePanel}
          onToggleVoicePanel={() => setShowVoicePanel(!showVoicePanel)}
          // Data Export Props
          onExportToPDF={handleExportToPDF}
          onExportToCSV={handleExportToCSV}
          onExportToExcel={handleExportToExcel}
          onPrintReport={handlePrintReport}
          onEmailReport={() => setShowExportModal(true)}
          exportStatus={exportStatus}
        />
      )}

      {showExportModal && (
        <ExportModal
          onClose={() => setShowExportModal(false)}
          onEmailReport={handleEmailReport}
          exportStatus={exportStatus}
          userEmail={user?.email}
        />
      )}

      {showBreathing && (
        <BreathingExercise
          onComplete={handleBreathingComplete}
          soundEnabled={soundEnabled}
        />
      )}

      {showEmergency && (
        <EmergencyModal
          onClose={() => setShowEmergency(false)}
          onEmergency={handleEmergency}
        />
      )}

      {showSettings && (
        <SettingsModal
          onClose={() => setShowSettings(false)}
          widgetOrder={widgetOrder}
          onWidgetReorder={handleWidgetReorder}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled(!soundEnabled)}
        />
      )}
    </div>
  );
}

// Enhanced Dashboard Component
function Dashboard({
  user,
  healthData,
  isLoadingData,
  onStartBreathing,
  onLogout,
  isDarkMode,
  onToggleTheme,
  onEmergency,
  onSettings,
  widgetOrder,
  healthHistory,
  goals,
  progress,
  getProgressPercentage,
  soundEnabled,
  onToggleSound,
  // Voice Assistant Props
  isListening,
  onToggleVoice,
  voiceTranscript,
  voiceResponse,
  showVoicePanel,
  onToggleVoicePanel,
  // Data Export Props
  onExportToPDF,
  onExportToCSV,
  onExportToExcel,
  onPrintReport,
  onEmailReport,
  exportStatus
}) {
  const widgetComponents = {
    heartRate: <HealthMetricCard
      key="heartRate"
      icon={<Heart className="metric-icon" />}
      label="Heart Rate"
      value={healthData.heartRate}
      unit="BPM"
      color="#ef4444"
      trend="+2"
      isLoading={isLoadingData}
    />,
    spO2: <HealthMetricCard
      key="spO2"
      icon={<Droplets className="metric-icon" />}
      label="SpO2"
      value={healthData.spO2}
      unit="%"
      color="#3b82f6"
      trend="-1"
      isLoading={isLoadingData}
    />,
    gsr: <HealthMetricCard
      key="gsr"
      icon={<Activity className="metric-icon" />}
      label="GSR"
      value={healthData.gsr}
      unit="μS"
      color="#10b981"
      trend="+5"
      isLoading={isLoadingData}
    />,
    stress: <StressLevelCard
      key="stress"
      level={healthData.stressLevel}
      isLoading={isLoadingData}
    />,
    goals: <HealthGoalsCard
      key="goals"
      goals={goals}
      progress={progress}
      getProgressPercentage={getProgressPercentage}
    />,
    chart: <HealthChart
      key="chart"
      healthHistory={healthHistory.slice(-10)}
    />
  };

  return (
    <div className="enhanced-dashboard">
      <DashboardHeader
        user={user}
        isDarkMode={isDarkMode}
        onToggleTheme={onToggleTheme}
        onLogout={onLogout}
        onSettings={onSettings}
        // Voice Assistant
        isListening={isListening}
        onToggleVoice={onToggleVoice}
        showVoicePanel={showVoicePanel}
        onToggleVoicePanel={onToggleVoicePanel}
        // Data Export
        onExportToPDF={onExportToPDF}
        onExportToCSV={onExportToCSV}
        onExportToExcel={onExportToExcel}
        onPrintReport={onPrintReport}
        onEmailReport={onEmailReport}
        exportStatus={exportStatus}
      />

      <div className="dashboard-content">
        <div className="main-grid">
          <div className="metrics-section">
            <div className="metrics-grid">
              {widgetOrder.map((widgetId, index) => widgetComponents[widgetId])}
            </div>
          </div>

          <div className="sidebar">
            <EmergencyActions onEmergency={onEmergency} />
            <BreathingExerciseSection onStartBreathing={onStartBreathing} />
            <QuickStats healthData={healthData} />
          </div>
        </div>

        {/* Voice Assistant Panel */}
        {showVoicePanel && (
          <VoiceAssistantPanel
            isListening={isListening}
            transcript={voiceTranscript}
            response={voiceResponse}
            onClose={onToggleVoicePanel}
          />
        )}

        {/* Export Status Toast */}
        {exportStatus.status && (
          <ExportStatusToast
            type={exportStatus.type}
            status={exportStatus.status}
            message={exportStatus.message}
          />
        )}
      </div>
    </div>
  );
}

// Dashboard Header Component
function DashboardHeader({
  user,
  isDarkMode,
  onToggleTheme,
  onLogout,
  onSettings,
  // Voice Assistant Props
  isListening,
  onToggleVoice,
  showVoicePanel,
  onToggleVoicePanel,
  // Data Export Props
  onExportToPDF,
  onExportToCSV,
  onExportToExcel,
  onPrintReport,
  onEmailReport,
  exportStatus
}) {
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="dashboard-header"
    >
      <div className="header-left">
        <h1 className="app-title">❤️ Anxiety Monitor</h1>
        <p className="user-info">Welcome, {user?.name || user?.personId || 'User'}</p>
      </div>

      <div className="header-actions">
        {/* Voice Assistant Button */}
        <button
          className={`icon-button voice-button ${isListening ? 'listening' : ''}`}
          onClick={onToggleVoice}
          title={isListening ? 'Stop Listening' : 'Start Voice Assistant'}
        >
          {isListening ? <MicOff size={20} /> : <Mic size={20} />}
        </button>

        {/* Export Dropdown */}
        <div className="export-dropdown">
          <button
            className="icon-button"
            onClick={() => {}}
            title="Export Data"
          >
            <Download size={20} />
          </button>
          <div className="export-menu">
            <button onClick={onExportToPDF} disabled={exportStatus.type === 'pdf' && exportStatus.status === 'loading'}>
              <FileText size={16} />
              <span>Export PDF</span>
            </button>
            <button onClick={onExportToCSV} disabled={exportStatus.type === 'csv' && exportStatus.status === 'loading'}>
              <FileText size={16} />
              <span>Export CSV</span>
            </button>
            <button onClick={onExportToExcel} disabled={exportStatus.type === 'excel' && exportStatus.status === 'loading'}>
              <FileText size={16} />
              <span>Export Excel</span>
            </button>
            <button onClick={onPrintReport} disabled={exportStatus.type === 'print' && exportStatus.status === 'loading'}>
              <Printer size={16} />
              <span>Print Report</span>
            </button>
            <button onClick={onEmailReport} disabled={exportStatus.type === 'email' && exportStatus.status === 'loading'}>
              <Mail size={16} />
              <span>Email Report</span>
            </button>
          </div>
        </div>

        <button
          className="icon-button"
          onClick={onToggleTheme}
          title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <button
          className="icon-button"
          onClick={onSettings}
          title="Settings"
        >
          <Settings size={20} />
        </button>

        <button
          className="icon-button"
          onClick={onLogout}
          title="Logout"
        >
          <LogOut size={20} />
        </button>
      </div>
    </motion.header>
  );
}

// Health Metric Card Component
function HealthMetricCard({ icon, label, value, unit, color, trend, isLoading }) {
  return (
    <motion.div
      className="metric-card enhanced"
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.02 }}
      style={{ '--metric-color': color }}
    >
      <div className="metric-header">
        {icon}
        <span className="metric-label">{label}</span>
        {trend && (
          <span className={`metric-trend ${trend.startsWith('+') ? 'positive' : 'negative'}`}>
            {trend}
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="metric-loading">
          <div className="loading-spinner"></div>
        </div>
      ) : (
        <div className="metric-value">
          {value}
          <span className="metric-unit">{unit}</span>
        </div>
      )}
    </motion.div>
  );
}

// Stress Level Card Component
function StressLevelCard({ level, isLoading }) {
  const getStressColor = () => {
    switch (level) {
      case 'Normal': return '#10b981';
      case 'Elevated': return '#f59e0b';
      case 'High': return '#ef4444';
      default: return '#667eea';
    }
  };

  const getStressIcon = () => {
    switch (level) {
      case 'Normal': return '😊';
      case 'Elevated': return '😐';
      case 'High': return '😰';
      default: return '❤️';
    }
  };

  return (
    <motion.div
      className="stress-card enhanced"
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      style={{ '--stress-color': getStressColor() }}
    >
      <div className="stress-header">
        <AlertTriangle className="stress-icon" />
        <span className="stress-label">Stress Level</span>
      </div>

      {isLoading ? (
        <div className="metric-loading">
          <div className="loading-spinner"></div>
        </div>
      ) : (
        <div className="stress-content">
          <div className="stress-emoji">{getStressIcon()}</div>
          <div className="stress-level">{level}</div>
          <div className="stress-bar">
            <motion.div
              className="stress-fill"
              initial={{ width: 0 }}
              animate={{
                width: level === 'Normal' ? '33%' : level === 'Elevated' ? '66%' : '100%'
              }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>
      )}
    </motion.div>
  );
}

// Health Goals Card Component
function HealthGoalsCard({ goals, progress, getProgressPercentage }) {
  return (
    <motion.div
      className="goals-card"
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
    >
      <div className="goals-header">
        <Target className="goals-icon" />
        <h3>Daily Goals</h3>
      </div>

      <div className="goals-list">
        <GoalItem
          label="Breathing Exercises"
          current={progress.breathingExercisesToday}
          target={goals.dailyBreathingExercises}
          percentage={getProgressPercentage('dailyBreathingExercises')}
          icon="🌬️"
        />

        <GoalItem
          label="Exercise Minutes"
          current={progress.exerciseMinutesThisWeek}
          target={goals.weeklyExerciseMinutes}
          percentage={getProgressPercentage('weeklyExerciseMinutes')}
          icon="🏃"
        />

        <GoalItem
          label="Health Score"
          current={progress.healthScore}
          target={100}
          percentage={progress.healthScore}
          icon="💪"
        />
      </div>
    </motion.div>
  );
}

// Goal Item Component
function GoalItem({ label, current, target, percentage, icon }) {
  return (
    <div className="goal-item">
      <div className="goal-info">
        <span className="goal-icon">{icon}</span>
        <div className="goal-details">
          <span className="goal-label">{label}</span>
          <span className="goal-progress">{current}/{target}</span>
        </div>
      </div>
      <div className="goal-bar">
        <motion.div
          className="goal-fill"
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8 }}
        />
        <span className="goal-percentage">{Math.round(percentage)}%</span>
      </div>
    </div>
  );
}

// Health Chart Component
function HealthChart({ healthHistory }) {
  const chartData = healthHistory.map((entry, index) => ({
    time: index + 1,
    heartRate: entry.heartRate,
    spO2: entry.spO2
  }));

  return (
    <motion.div
      className="chart-card"
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
    >
      <div className="chart-header">
        <TrendingUp className="chart-icon" />
        <h3>Health Trends</h3>
      </div>

      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
          <XAxis dataKey="time" stroke="#666" />
          <YAxis stroke="#666" />
          <Tooltip />
          <Area
            type="monotone"
            dataKey="heartRate"
            stroke="#ef4444"
            fill="#ef4444"
            fillOpacity={0.3}
            name="Heart Rate"
          />
          <Area
            type="monotone"
            dataKey="spO2"
            stroke="#3b82f6"
            fill="#3b82f6"
            fillOpacity={0.3}
            name="SpO2"
          />
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>
  );
}

// Emergency Actions Component
function EmergencyActions({ onEmergency }) {
  return (
    <motion.div
      className="emergency-section"
      initial={{ x: 20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
    >
      <h3>🚨 Emergency Actions</h3>
      <div className="emergency-buttons">
        <button
          className="emergency-button call"
          onClick={() => onEmergency('call')}
        >
          <Phone size={20} />
          <span>Emergency Call</span>
        </button>

        <button
          className="emergency-button message"
          onClick={() => onEmergency('message')}
        >
          <Mail size={20} />
          <span>Alert Contacts</span>
        </button>

        <button
          className="emergency-button location"
          onClick={() => onEmergency('location')}
        >
          <MapPin size={20} />
          <span>Share Location</span>
        </button>
      </div>
    </motion.div>
  );
}

// Breathing Exercise Section Component
function BreathingExerciseSection({ onStartBreathing }) {
  return (
    <motion.div
      className="breathing-section"
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.2 }}
    >
      <div className="breathing-header">
        <h3>🌬️ Breathing Exercise</h3>
        <p>Reduce stress with guided breathing</p>
      </div>

      <div className="breathing-steps">
        <div className="breathing-step">
          <span className="step-number">1</span>
          <span className="step-label">Inhale</span>
        </div>
        <div className="breathing-step">
          <span className="step-number">2</span>
          <span className="step-label">Exhale</span>
        </div>
        <div className="breathing-step">
          <span className="step-number">3</span>
          <span className="step-label">Hold</span>
        </div>
      </div>

      <button className="breathing-button" onClick={onStartBreathing}>
        <Play size={20} />
        <span>Start Exercise</span>
      </button>
    </motion.div>
  );
}

// Quick Stats Component
function QuickStats({ healthData }) {
  return (
    <motion.div
      className="quick-stats"
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.3 }}
    >
      <h3>📊 Quick Stats</h3>
      <div className="stats-grid">
        <div className="stat-item">
          <span className="stat-value">{healthData.heartRate}</span>
          <span className="stat-label">Avg HR</span>
        </div>
        <div className="stat-item">
          <span className="stat-value">{healthData.spO2}%</span>
          <span className="stat-label">Oxygen</span>
        </div>
        <div className="stat-item">
          <span className="stat-value">{healthData.stressLevel}</span>
          <span className="stat-label">Status</span>
        </div>
      </div>
    </motion.div>
  );
}

// Enhanced Breathing Exercise Component
function BreathingExercise({ onComplete, soundEnabled }) {
  const [phase, setPhase] = useState('inhale');
  const [countdown, setCountdown] = useState(4);

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(prev => {
        if (prev > 1) return prev - 1;

        setPhase(prevPhase => {
          if (prevPhase === 'inhale') return 'exhale';
          if (prevPhase === 'exhale') return 'hold';
          return 'inhale';
        });

        return 4;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (soundEnabled) {
      soundEffects.playPhaseChangeSound(phase);
    }
  }, [phase, soundEnabled]);

  const getPhaseInfo = () => {
    switch (phase) {
      case 'inhale':
        return {
          icon: '💚',
          text: 'Inhale',
          color: '#10b981',
          instruction: 'Breathe in slowly through your nose',
          scale: 1.3
        };
      case 'exhale':
        return {
          icon: '💗',
          text: 'Exhale',
          color: '#ef4444',
          instruction: 'Breathe out slowly through your mouth',
          scale: 1.0
        };
      case 'hold':
        return {
          icon: '💛',
          text: 'Hold',
          color: '#f59e0b',
          instruction: 'Hold your breath',
          scale: 1.0
        };
      default:
        return {
          icon: '❤️',
          text: 'Breathe',
          color: '#667eea',
          instruction: 'Start breathing',
          scale: 1.0
        };
    }
  };

  const phaseInfo = getPhaseInfo();

  return (
    <div className="breathing-overlay">
      <motion.div
        className="breathing-modal enhanced"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
      >
        <button className="close-button" onClick={onComplete}>
          <X size={24} />
        </button>

        <div className="breathing-content">
          <motion.div
            className="breathing-circle"
            animate={{
              scale: [1, phaseInfo.scale, 1],
              backgroundColor: [phaseInfo.color, phaseInfo.color]
            }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="breathing-text">
              <div className="breathing-icon">{phaseInfo.icon}</div>
              <div className="breathing-phase">{phaseInfo.text}</div>
              <div className="breathing-countdown">{countdown}</div>
            </div>
          </motion.div>

          <div className="breathing-instruction">{phaseInfo.instruction}</div>

          <div className="breathing-progress">
            <div className={`progress-step ${phase === 'inhale' ? 'active' : ''}`}>
              <div className="step-number">1</div>
              <div className="step-icon">💚</div>
              <span>Inhale</span>
            </div>
            <div className={`progress-step ${phase === 'exhale' ? 'active' : ''}`}>
              <div className="step-number">2</div>
              <div className="step-icon">💗</div>
              <span>Exhale</span>
            </div>
            <div className={`progress-step ${phase === 'hold' ? 'active' : ''}`}>
              <div className="step-number">3</div>
              <div className="step-icon">💛</div>
              <span>Hold</span>
            </div>
          </div>

          <button className="complete-button" onClick={onComplete}>
            <span>✅ Complete Exercise</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// Emergency Modal Component
function EmergencyModal({ onClose, onEmergency }) {
  return (
    <div className="modal-overlay">
      <motion.div
        className="emergency-modal"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
      >
        <div className="emergency-modal-header">
          <AlertTriangle size={32} className="emergency-icon" />
          <h2>Emergency Actions</h2>
          <button className="close-button" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <div className="emergency-modal-content">
          <p className="emergency-warning">⚠️ These actions will alert your emergency contacts</p>

          <div className="emergency-actions-grid">
            <button
              className="emergency-action-button"
              onClick={() => onEmergency('call')}
            >
              <Phone size={32} />
              <span>Call Emergency Services</span>
            </button>

            <button
              className="emergency-action-button"
              onClick={() => onEmergency('message')}
            >
              <Mail size={32} />
              <span>Send Alert Message</span>
            </button>

            <button
              className="emergency-action-button"
              onClick={() => onEmergency('location')}
            >
              <MapPin size={32} />
              <span>Share Location</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// Settings Modal Component
function SettingsModal({ onClose, widgetOrder, onWidgetReorder, soundEnabled, onToggleSound }) {
  return (
    <div className="modal-overlay">
      <motion.div
        className="settings-modal"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
      >
        <div className="settings-modal-header">
          <Settings size={24} />
          <h2>Settings</h2>
          <button className="close-button" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <div className="settings-modal-content">
          <div className="setting-item">
            <div className="setting-info">
              <Bell size={20} />
              <div>
                <h4>Sound Effects</h4>
                <p>Enable sounds for breathing exercises</p>
              </div>
            </div>
            <button
              className={`toggle-button ${soundEnabled ? 'active' : ''}`}
              onClick={onToggleSound}
            >
              {soundEnabled ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <Target size={20} />
              <div>
                <h4>Widget Order</h4>
                <p>Customize dashboard layout</p>
              </div>
            </div>
          </div>

          <div className="widget-order-list">
            {widgetOrder.map((widget, index) => (
              <div key={widget} className="widget-order-item">
                <span>{widget}</span>
                <div className="widget-order-controls">
                  <button
                    onClick={() => onWidgetReorder(index, index - 1)}
                    disabled={index === 0}
                  >
                    ↑
                  </button>
                  <button
                    onClick={() => onWidgetReorder(index, index + 1)}
                    disabled={index === widgetOrder.length - 1}
                  >
                    ↓
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// Enhanced Login Screen Component
function LoginScreen({ onLogin, isLoading }) {
  const [email, setEmail] = useState('');
  const [personId, setPersonId] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!personId.trim()) {
      alert('Please enter your Person ID');
      return;
    }
    onLogin({ personId, email, name: email?.split('@')[0] || personId });
  };

  return (
    <div className="login-screen">
      <motion.div
        className="login-container"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="login-header">
          <motion.div
            className="logo-section"
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <span className="logo-icon">❤️</span>
          </motion.div>
          <h1 className="app-title">Anxiety Monitor</h1>
          <p className="app-subtitle">Advanced Health Monitoring System</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {isLoading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Loading...</p>
            </div>
          ) : (
            <>
              <div className="form-group">
                <label>👤 Person ID</label>
                <input
                  type="text"
                  value={personId}
                  onChange={(e) => setPersonId(e.target.value)}
                  placeholder="Enter ID (e.g., P001)"
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label>📧 Email (Optional)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="form-input"
                />
              </div>

              <button type="submit" className="login-button">
                <span>🚀 Start Monitoring</span>
              </button>
            </>
          )}
        </form>

        <div className="tech-badges">
          <span className="tech-badge">ESP8266</span>
          <span className="tech-badge">MAX30100</span>
          <span className="tech-badge">GSR</span>
          <span className="tech-badge">ML</span>
        </div>
      </motion.div>
    </div>
  );
}

// Register Screen Component
function RegisterScreen({ onRegister, onBackToLogin, isLoading }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    personId: '',
    condition: 'Normal'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.personId.trim() || !formData.email.trim()) {
      alert('Please fill in all required fields');
      return;
    }
    onRegister(formData);
  };

  return (
    <div className="login-screen">
      <motion.div
        className="login-container"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="login-header">
          <span className="logo-icon">❤️</span>
          <h1 className="app-title">Create Account</h1>
          <p className="app-subtitle">Join Anxiety Monitor</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {isLoading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Creating account...</p>
            </div>
          ) : (
            <>
              <div className="form-group">
                <label>👤 Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="Your name"
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label>📧 Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  placeholder="your@email.com"
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label>🔒 Password</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  placeholder="Create password"
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label>🆔 Person ID</label>
                <input
                  type="text"
                  value={formData.personId}
                  onChange={(e) => setFormData({...formData, personId: e.target.value})}
                  placeholder="P001"
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label>🏥 Health Condition</label>
                <select
                  value={formData.condition}
                  onChange={(e) => setFormData({...formData, condition: e.target.value})}
                  className="form-select"
                >
                  <option value="Normal">Normal</option>
                  <option value="Anxiety">Anxiety Disorder</option>
                  <option value="Stress">Stress Management</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <button type="submit" className="login-button">
                <span>📝 Create Account</span>
              </button>

              <button
                type="button"
                className="secondary-button"
                onClick={onBackToLogin}
              >
                <span>← Back to Login</span>
              </button>
            </>
          )}
        </form>
      </motion.div>
    </div>
  );
}

// Voice Assistant Panel Component
function VoiceAssistantPanel({ isListening, transcript, response, onClose }) {
  return (
    <motion.div
      className="voice-assistant-panel"
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 20, opacity: 0 }}
    >
      <div className="voice-assistant-header">
        <h3>🎤 Voice Assistant</h3>
        <button className="close-button" onClick={onClose}>
          <X size={20} />
        </button>
      </div>

      <div className="voice-assistant-content">
        <div className="voice-status">
          <div className={`voice-indicator ${isListening ? 'listening' : ''}`}>
            {isListening ? <Mic size={24} /> : <MicOff size={24} />}
          </div>
          <div className="voice-status-text">
            {isListening ? 'Listening...' : 'Voice Assistant Ready'}
          </div>
        </div>

        {transcript && (
          <div className="voice-transcript">
            <label>You said:</label>
            <p>"{transcript}"</p>
          </div>
        )}

        {response && (
          <div className="voice-response">
            <label>Assistant:</label>
            <p>{response}</p>
          </div>
        )}

        <div className="voice-commands-list">
          <h4>Available Commands:</h4>
          <ul>
            <li>"Start breathing exercise"</li>
            <li>"How's my stress level?"</li>
            <li>"Check my heart rate"</li>
            <li>"Generate my health report"</li>
            <li>"Switch to dark mode"</li>
            <li>"Help" - See all commands</li>
          </ul>
        </div>
      </div>
    </motion.div>
  );
}

// Export Status Toast Component
function ExportStatusToast({ type, status, message }) {
  const getStatusIcon = () => {
    if (status === 'loading') return '⏳';
    if (status === 'success') return '✅';
    if (status === 'error') return '❌';
    return '';
  };

  const getTypeLabel = () => {
    const labels = {
      pdf: 'PDF',
      csv: 'CSV',
      excel: 'Excel',
      print: 'Print',
      email: 'Email'
    };
    return labels[type] || type;
  };

  return (
    <motion.div
      className={`export-toast ${status}`}
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -50, opacity: 0 }}
    >
      <span className="export-icon">{getStatusIcon()}</span>
      <span className="export-type">{getTypeLabel()}</span>
      <span className="export-message">{message}</span>
    </motion.div>
  );
}

// Export Modal Component
function ExportModal({ onClose, onEmailReport, exportStatus, userEmail }) {
  const [email, setEmail] = useState(userEmail || '');

  const handleEmailSubmit = (e) => {
    e.preventDefault();
    onEmailReport(email);
  };

  return (
    <div className="modal-overlay">
      <motion.div
        className="export-modal"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
      >
        <div className="export-modal-header">
          <h2>📧 Email Health Report</h2>
          <button className="close-button" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <div className="export-modal-content">
          <p className="export-info">
            Enter your email address to receive your detailed health report with PDF attachment.
          </p>

          <form onSubmit={handleEmailSubmit}>
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="form-input"
                required
              />
            </div>

            <button
              type="submit"
              className="login-button"
              disabled={exportStatus.type === 'email' && exportStatus.status === 'loading'}
            >
              {exportStatus.type === 'email' && exportStatus.status === 'loading' ? (
                <span>Sending...</span>
              ) : (
                <span>📧 Send Report</span>
              )}
            </button>
          </form>

          {exportStatus.type === 'email' && exportStatus.status && (
            <div className={`export-status ${exportStatus.status}`}>
              {exportStatus.message}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default App;