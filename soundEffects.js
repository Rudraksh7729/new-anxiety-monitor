// Sound effects utility for breathing exercises
class SoundEffects {
  constructor() {
    this.audioContext = null;
    this.isInitialized = false;
  }

  init() {
    if (!this.isInitialized) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.isInitialized = true;
    }
  }

  playTone(frequency, duration, type = 'sine') {
    if (!this.audioContext) this.init();

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = type;

    gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + duration);
  }

  playInhaleSound() {
    // Rising tone for inhale
    this.playTone(440, 0.5, 'sine');
    setTimeout(() => this.playTone(523, 0.5, 'sine'), 200);
  }

  playExhaleSound() {
    // Falling tone for exhale
    this.playTone(523, 0.5, 'sine');
    setTimeout(() => this.playTone(440, 0.5, 'sine'), 200);
  }

  playHoldSound() {
    // Steady tone for hold
    this.playTone(493, 0.3, 'triangle');
  }

  playPhaseChangeSound(phase) {
    switch (phase) {
      case 'inhale':
        this.playInhaleSound();
        break;
      case 'exhale':
        this.playExhaleSound();
        break;
      case 'hold':
        this.playHoldSound();
        break;
      default:
        break;
    }
  }

  playStartSound() {
    this.playTone(523, 0.3, 'sine');
    setTimeout(() => this.playTone(659, 0.3, 'sine'), 150);
  }

  playCompleteSound() {
    this.playTone(523, 0.2, 'sine');
    setTimeout(() => this.playTone(659, 0.2, 'sine'), 200);
    setTimeout(() => this.playTone(784, 0.4, 'sine'), 400);
  }

  playEmergencyAlert() {
    // Alert sound for emergency
    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        this.playTone(880, 0.2, 'square');
      }, i * 300);
    }
  }

  playNotificationSound() {
    this.playTone(587, 0.15, 'sine');
  }
}

export const soundEffects = new SoundEffects();