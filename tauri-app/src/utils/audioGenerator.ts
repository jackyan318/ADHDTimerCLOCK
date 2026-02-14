// Web Audio API sound generator for ambient sounds and effects

export class AudioGenerator {
  private audioContext: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private oscillatorNodes: OscillatorNode[] = [];

  constructor() {
    if (typeof window !== 'undefined') {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.gainNode = this.audioContext.createGain();
      this.gainNode.connect(this.audioContext.destination);
      this.gainNode.gain.value = 0;
    }
  }

  private ensureContext() {
    if (!this.audioContext || !this.gainNode) return;

    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
  }

  // Ambient drone sound for focus
  playAmbientDrone(frequency: number = 110, volume: number = 0.1) {
    if (!this.audioContext || !this.gainNode) return;
    this.ensureContext();

    const osc1 = this.audioContext.createOscillator();
    const osc2 = this.audioContext.createOscillator();
    const gain1 = this.audioContext.createGain();
    const gain2 = this.audioContext.createGain();

    osc1.type = 'sine';
    osc1.frequency.value = frequency;
    osc2.type = 'triangle';
    osc2.frequency.value = frequency * 1.5; // Perfect fifth

    gain1.gain.value = volume * 0.5;
    gain2.gain.value = volume * 0.3;

    osc1.connect(gain1);
    osc2.connect(gain2);
    gain1.connect(this.gainNode);
    gain2.connect(this.gainNode);

    osc1.start();
    osc2.start();

    this.oscillatorNodes.push(osc1, osc2);
  }

  // Bird chirp sound
  playBirdChirp() {
    if (!this.audioContext || !this.gainNode) return;
    this.ensureContext();

    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(2000, this.audioContext.currentTime);
    osc.frequency.exponentialRampToValueAtTime(3000, this.audioContext.currentTime + 0.1);
    osc.frequency.exponentialRampToValueAtTime(1500, this.audioContext.currentTime + 0.2);

    gain.gain.setValueAtTime(0.1, this.audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);

    osc.connect(gain);
    gain.connect(this.audioContext.destination);

    osc.start();
    osc.stop(this.audioContext.currentTime + 0.3);
  }

  // Cricket sound for night
  playCricket() {
    if (!this.audioContext || !this.gainNode) return;
    this.ensureContext();

    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(4000, this.audioContext.currentTime);

    // Cricket rhythm: chirp-chirp-chirp
    const now = this.audioContext.currentTime;
    for (let i = 0; i < 3; i++) {
      gain.gain.setValueAtTime(0.02, now + i * 0.15);
      gain.gain.setValueAtTime(0, now + i * 0.15 + 0.05);
    }

    osc.connect(gain);
    gain.connect(this.audioContext.destination);

    osc.start();
    osc.stop(now + 0.5);
  }

  // Completion celebration sound
  playCompletionSound() {
    if (!this.audioContext || !this.gainNode) return;
    this.ensureContext();

    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6

    notes.forEach((freq, i) => {
      const osc = this.audioContext!.createOscillator();
      const gain = this.audioContext!.createGain();

      osc.type = 'sine';
      osc.frequency.value = freq;

      const startTime = this.audioContext!.currentTime + i * 0.15;
      const duration = 0.3;

      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.15, startTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

      osc.connect(gain);
      gain.connect(this.audioContext!.destination);

      osc.start(startTime);
      osc.stop(startTime + duration);
    });
  }

  // Abandon wither sound (descending tone)
  playWitherSound() {
    if (!this.audioContext || !this.gainNode) return;
    this.ensureContext();

    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(440, this.audioContext.currentTime);
    osc.frequency.exponentialRampToValueAtTime(110, this.audioContext.currentTime + 0.5);

    gain.gain.setValueAtTime(0.1, this.audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);

    osc.connect(gain);
    gain.connect(this.audioContext.destination);

    osc.start();
    osc.stop(this.audioContext.currentTime + 0.5);
  }

  // 15-minute interval gentle reminder
  playIntervalReminder() {
    if (!this.audioContext || !this.gainNode) return;
    this.ensureContext();

    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.type = 'sine';
    osc.frequency.value = 880;

    gain.gain.setValueAtTime(0, this.audioContext.currentTime);
    gain.gain.linearRampToValueAtTime(0.05, this.audioContext.currentTime + 0.1);
    gain.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + 0.3);

    osc.connect(gain);
    gain.connect(this.audioContext.destination);

    osc.start();
    osc.stop(this.audioContext.currentTime + 0.3);
  }

  // Fade out ambient sound
  fadeOutAmbient(duration: number = 1) {
    if (!this.gainNode) return;
    this.gainNode.gain.exponentialRampToValueAtTime(
      0.001,
      this.audioContext!.currentTime + duration
    );
  }

  // Stop all sounds
  stopAll() {
    this.oscillatorNodes.forEach((osc) => {
      try {
        osc.stop();
      } catch (e) {
        // Ignore errors from already stopped oscillators
      }
    });
    this.oscillatorNodes = [];
    if (this.gainNode) {
      this.gainNode.gain.value = 0;
    }
  }

  // Set master volume
  setVolume(volume: number) {
    if (!this.gainNode) return;
    this.gainNode.gain.value = Math.max(0, Math.min(1, volume));
  }
}

// Singleton instance
let audioGeneratorInstance: AudioGenerator | null = null;

export function getAudioGenerator(): AudioGenerator {
  if (!audioGeneratorInstance) {
    audioGeneratorInstance = new AudioGenerator();
  }
  return audioGeneratorInstance;
}
