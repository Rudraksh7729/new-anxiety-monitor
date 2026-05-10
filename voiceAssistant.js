// Voice Assistant Utility for Anxiety Monitor
class VoiceAssistant {
  constructor() {
    this.isListening = false;
    this.isSpeaking = false;
    this.recognition = null;
    this.synthesis = window.speechSynthesis;
    this.onCommand = null;
    this.onTranscript = null;
    this.supported = this.checkSupport();
  }

  // Check if browser supports speech APIs
  checkSupport() {
    const speechRecognitionSupported = 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
    const speechSynthesisSupported = 'speechSynthesis' in window;
    return {
      recognition: speechRecognitionSupported,
      synthesis: speechSynthesisSupported,
      fullySupported: speechRecognitionSupported && speechSynthesisSupported
    };
  }

  // Initialize speech recognition
  initRecognition() {
    if (!this.supported.recognition) {
      console.error('Speech recognition not supported in this browser');
      return false;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    this.recognition = new SpeechRecognition();
    this.recognition.continuous = false;
    this.recognition.interimResults = false;
    this.recognition.lang = 'en-US';

    this.recognition.onstart = () => {
      this.isListening = true;
      console.log('Voice recognition started');
    };

    this.recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      console.log('Voice command received:', transcript);

      if (this.onTranscript) {
        this.onTranscript(transcript);
      }

      this.processCommand(transcript);
    };

    this.recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      this.isListening = false;
    };

    this.recognition.onend = () => {
      this.isListening = false;
      console.log('Voice recognition ended');
    };

    return true;
  }

  // Start listening for voice commands
  startListening() {
    if (!this.supported.recognition) {
      this.speak('Sorry, voice recognition is not supported in your browser.');
      return false;
    }

    if (!this.recognition) {
      if (!this.initRecognition()) {
        return false;
      }
    }

    try {
      this.recognition.start();
      return true;
    } catch (error) {
      console.error('Error starting recognition:', error);
      return false;
    }
  }

  // Stop listening
  stopListening() {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
    }
  }

  // Text-to-speech function
  speak(text, options = {}) {
    if (!this.supported.synthesis) {
      console.error('Speech synthesis not supported');
      return false;
    }

    // Stop any ongoing speech
    this.stopSpeaking();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = options.lang || 'en-US';
    utterance.rate = options.rate || 1;
    utterance.pitch = options.pitch || 1;
    utterance.volume = options.volume || 1;

    utterance.onstart = () => {
      this.isSpeaking = true;
    };

    utterance.onend = () => {
      this.isSpeaking = false;
    };

    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event.error);
      this.isSpeaking = false;
    };

    this.synthesis.speak(utterance);
    return true;
  }

  // Stop speaking
  stopSpeaking() {
    if (this.synthesis && this.isSpeaking) {
      this.synthesis.cancel();
      this.isSpeaking = false;
    }
  }

  // Process voice commands
  processCommand(transcript) {
    const command = transcript.toLowerCase().trim();
    console.log('Processing command:', command);

    // Start breathing exercise commands
    if (this.matchesCommand(command, ['start breathing', 'begin breathing', 'start exercise', 'begin exercise'])) {
      this.executeCommand('START_BREATHING');
      return;
    }

    if (this.matchesCommand(command, ['stop breathing', 'end breathing', 'stop exercise', 'cancel exercise'])) {
      this.executeCommand('STOP_BREATHING');
      return;
    }

    // Health check commands
    if (this.matchesCommand(command, ['how is my health', 'health check', 'check my health', 'health status'])) {
      this.executeCommand('HEALTH_CHECK');
      return;
    }

    if (this.matchesCommand(command, ['stress level', 'how stressed am i', 'my stress', 'check stress'])) {
      this.executeCommand('STRESS_CHECK');
      return;
    }

    // Heart rate commands
    if (this.matchesCommand(command, ['heart rate', 'my heart rate', 'check heart', 'pulse'])) {
      this.executeCommand('HEART_RATE');
      return;
    }

    // SpO2 commands
    if (this.matchesCommand(command, ['oxygen level', 'spo2', 'oxygen saturation', 'my oxygen'])) {
      this.executeCommand('SPO2');
      return;
    }

    // GSR commands
    if (this.matchesCommand(command, ['gsr', 'skin response', 'conductance'])) {
      this.executeCommand('GSR');
      return;
    }

    // Goals and progress
    if (this.matchesCommand(command, ['my goals', 'daily goals', 'check goals', 'goal progress'])) {
      this.executeCommand('GOALS');
      return;
    }

    if (this.matchesCommand(command, ['my progress', 'how am i doing', 'progress check'])) {
      this.executeCommand('PROGRESS');
      return;
    }

    // Breathing exercise status
    if (this.matchesCommand(command, ['breathing progress', 'exercises today', 'how many exercises'])) {
      this.executeCommand('BREATHING_PROGRESS');
      return;
    }

    // General inquiries
    if (this.matchesCommand(command, ['how are you', 'hello', 'hi'])) {
      this.executeCommand('GREETING');
      return;
    }

    if (this.matchesCommand(command, ['help', 'what can you do', 'commands', 'what can i say'])) {
      this.executeCommand('HELP');
      return;
    }

    if (this.matchesCommand(command, ['thank you', 'thanks'])) {
      this.executeCommand('THANKS');
      return;
    }

    if (this.matchesCommand(command, ['goodbye', 'bye', 'see you'])) {
      this.executeCommand('GOODBYE');
      return;
    }

    // Emergency commands
    if (this.matchesCommand(command, ['emergency', 'help', 'panic', 'i need help'])) {
      this.executeCommand('EMERGENCY');
      return;
    }

    // Report commands
    if (this.matchesCommand(command, ['generate report', 'create report', 'my report', 'health report'])) {
      this.executeCommand('GENERATE_REPORT');
      return;
    }

    if (this.matchesCommand(command, ['email report', 'send report', 'email my health'])) {
      this.executeCommand('EMAIL_REPORT');
      return;
    }

    // Settings commands
    if (this.matchesCommand(command, ['dark mode', 'switch to dark', 'turn on dark'])) {
      this.executeCommand('DARK_MODE');
      return;
    }

    if (this.matchesCommand(command, ['light mode', 'switch to light', 'turn on light'])) {
      this.executeCommand('LIGHT_MODE');
      return;
    }

    if (this.matchesCommand(command, ['toggle theme', 'switch theme', 'change theme'])) {
      this.executeCommand('TOGGLE_THEME');
      return;
    }

    // If no command matched
    this.executeCommand('UNKNOWN', { transcript });
  }

  // Check if command matches any of the patterns
  matchesCommand(command, patterns) {
    return patterns.some(pattern => command.includes(pattern));
  }

  // Execute command and notify callback
  executeCommand(commandType, data = {}) {
    console.log('Executing command:', commandType, data);

    if (this.onCommand) {
      this.onCommand(commandType, data);
    }
  }

  // Set command callback
  onCommandCallback(callback) {
    this.onCommand = callback;
  }

  // Set transcript callback
  onTranscriptCallback(callback) {
    this.onTranscript = callback;
  }

  // Get available voices
  getVoices() {
    if (!this.supported.synthesis) {
      return [];
    }

    return this.synthesis.getVoices() || [];
  }

  // Set voice for speech
  setVoice(voiceName) {
    const voices = this.getVoices();
    const selectedVoice = voices.find(voice => voice.name === voiceName);
    if (selectedVoice) {
      this.voice = selectedVoice;
      return true;
    }
    return false;
  }

  // Generate response for commands
  generateResponse(commandType, data = {}) {
    const responses = {
      'START_BREATHING': 'Starting your breathing exercise now. Get ready to inhale.',
      'STOP_BREATHING': 'Stopping the breathing exercise. Great job completing your session.',
      'HEALTH_CHECK': 'Your overall health looks good. All your vital signs are within normal ranges.',
      'STRESS_CHECK': (stressLevel) => `Your current stress level is ${stressLevel}. ${this.getStressAdvice(stressLevel)}`,
      'HEART_RATE': (heartRate) => `Your heart rate is ${heartRate} beats per minute. This is ${heartRate > 85 ? 'elevated' : 'normal'}.`,
      'SPO2': (spO2) => `Your blood oxygen level is ${spO2} percent. This is ${spO2 >= 95 ? 'excellent' : 'below optimal'}.`,
      'GSR': (gsr) => `Your galvanic skin response is ${gsr} microsiemens, indicating ${gsr > 550 ? 'elevated' : 'normal'} stress levels.`,
      'GOALS': 'You have 3 daily goals: complete breathing exercises, exercise for 150 minutes weekly, and maintain a good health score.',
      'PROGRESS': (progress) => `Your health score is ${progress.healthScore} out of 100. You've completed ${progress.breathingExercisesToday} breathing exercises today.`,
      'BREATHING_PROGRESS': (completed, target) => `You've completed ${completed} out of ${target} breathing exercises today. ${completed >= target ? 'Great job!' : 'Keep going!'}`,
      'GREETING': 'Hello! I\'m your health assistant. How can I help you today?',
      'HELP': 'You can ask me about your health, start breathing exercises, check your stress levels, generate reports, or change settings. Just say what you need!',
      'THANKS': 'You\'re welcome! I\'m here to help with your health monitoring.',
      'GOODBYE': 'Goodbye! Take care of your health, and I\'ll be here when you need me.',
      'EMERGENCY': 'I understand you need help. The emergency actions panel is now open. You can call emergency services or alert your contacts.',
      'GENERATE_REPORT': 'Generating your health report now. This will create a detailed PDF of your health data.',
      'EMAIL_REPORT': 'I\'ll prepare your health report for email delivery. You can enter your email address in the settings panel.',
      'DARK_MODE': 'Switching to dark mode for better viewing in low light conditions.',
      'LIGHT_MODE': 'Switching to light mode for better visibility.',
      'TOGGLE_THEME': 'Toggling between light and dark mode.',
      'UNKNOWN': (transcript) => `I didn't quite understand "${transcript}". You can ask me about your health, start exercises, or check your progress. Say "help" for available commands.`
    };

    const response = responses[commandType];
    if (typeof response === 'function') {
      return response(data);
    }
    return response;
  }

  // Get stress advice based on level
  getStressAdvice(stressLevel) {
    switch (stressLevel) {
      case 'Normal':
        return 'Keep up the good work with your stress management!';
      case 'Elevated':
        return 'Consider taking a short break or doing some breathing exercises.';
      case 'High':
        return 'I recommend starting a breathing exercise right now to help reduce your stress.';
      default:
        return 'Practice regular stress management techniques.';
    }
  }

  // Speak command response
  speakResponse(commandType, data = {}) {
    const response = this.generateResponse(commandType, data);
    this.speak(response);
    return response;
  }

  // Cleanup
  destroy() {
    this.stopListening();
    this.stopSpeaking();
    if (this.recognition) {
      this.recognition.onstart = null;
      this.recognition.onresult = null;
      this.recognition.onerror = null;
      this.recognition.onend = null;
    }
    this.onCommand = null;
    this.onTranscript = null;
  }
}

export const voiceAssistant = new VoiceAssistant();