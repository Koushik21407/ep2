// Audio testing utilities for hearing tests

export class AudioTestEngine {
  private audioContext: AudioContext | null = null;
  private speechSynthesis: SpeechSynthesis;
  private noiseNode: AudioBufferSourceNode | null = null;
  private noiseGain: GainNode | null = null;
  private sequencePlaying: boolean = false;
  private paused: boolean = false;

  constructor() {
    this.speechSynthesis = window.speechSynthesis;
  }

  async initialize() {
    try {
      this.audioContext = new AudioContext({ sampleRate: 44100 });
      await this.audioContext.resume();
      
      // Load voices with timeout
      if (this.speechSynthesis.getVoices().length === 0) {
        await Promise.race([
          new Promise(resolve => {
            this.speechSynthesis.addEventListener('voiceschanged', resolve, { once: true });
          }),
          new Promise(resolve => setTimeout(resolve, 1000)) // 1s timeout
        ]);
      }
    } catch (error) {
      console.error('Failed to initialize audio:', error);
      throw new Error('Audio initialization failed. Please check your browser settings.');
    }
  }

  private async speakDigit(digit: number, volume: number = 1.0): Promise<void> {
    return new Promise((resolve, reject) => {
      // Cancel any ongoing speech first if not paused
      if (!this.paused) this.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(digit.toString());
      
      // Configure speech for maximum clarity
      utterance.rate = 0.9; // Slightly slower for clarity
      utterance.pitch = 1.0;
      utterance.volume = volume;
      utterance.lang = 'en-US';
      
      // Try to use the clearest available voice
      const voices = this.speechSynthesis.getVoices();
      // Prefer Google/Microsoft voices which tend to be clearer
      const clearVoice = voices.find(v => 
        (v.lang.startsWith('en-US') || v.lang.startsWith('en-GB')) && 
        (v.name.includes('Google') || v.name.includes('Microsoft') || v.name.includes('Samantha') || v.name.includes('Natural'))
      ) || voices.find(v => v.lang.startsWith('en')) || voices[0];
      
      if (clearVoice) {
        utterance.voice = clearVoice;
        console.log('Using voice:', clearVoice.name);
      }

      utterance.onend = () => resolve();
      utterance.onerror = (event) => {
        console.error('Speech synthesis error:', event);
        reject(event);
      };

      this.speechSynthesis.speak(utterance);
    });
  }

  async playTone(frequency: number, duration: number, volume: number = 0.5): Promise<void> {
    if (!this.audioContext) {
      throw new Error('AudioContext not initialized');
    }

    return new Promise((resolve) => {
      const oscillator = this.audioContext!.createOscillator();
      const gainNode = this.audioContext!.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext!.destination);

      oscillator.frequency.value = frequency;
      oscillator.type = 'sine';

      // Envelope to avoid clicks with higher volume
      gainNode.gain.setValueAtTime(0, this.audioContext!.currentTime);
      gainNode.gain.linearRampToValueAtTime(volume, this.audioContext!.currentTime + 0.02);
      gainNode.gain.setValueAtTime(volume, this.audioContext!.currentTime + duration - 0.02);
      gainNode.gain.linearRampToValueAtTime(0, this.audioContext!.currentTime + duration);

      oscillator.start(this.audioContext!.currentTime);
      oscillator.stop(this.audioContext!.currentTime + duration);

      oscillator.onended = () => resolve();
    });
  }

  async playDigitSequence(digits: number[], snrDB: number = 0): Promise<void> {
    if (!this.audioContext) {
      throw new Error('AudioContext not initialized');
    }

    // Calculate noise level based on SNR for DIN test
    const baseNoiseLevel = 0.15;
    const speechVolume = 1.0;
    const noiseGainValue = baseNoiseLevel * Math.pow(10, -snrDB / 20);
    const clampedNoiseGain = Math.max(0.02, Math.min(0.5, noiseGainValue));

    // Create and start background noise
    this.noiseNode = this.audioContext.createBufferSource();
    this.noiseGain = this.audioContext.createGain();
    const noiseBuffer = this.audioContext.createBuffer(
      1, 
      this.audioContext.sampleRate * 5, 
      this.audioContext.sampleRate
    );
    const noiseData = noiseBuffer.getChannelData(0);
    
    for (let i = 0; i < noiseData.length; i++) {
      noiseData[i] = (Math.random() * 2 - 1) * clampedNoiseGain;
    }
    
    this.noiseNode.buffer = noiseBuffer;
    this.noiseNode.connect(this.noiseGain);
    this.noiseGain.connect(this.audioContext.destination);
    this.noiseGain.gain.value = 1.0;
    this.noiseNode.start();

    this.sequencePlaying = true;
    this.paused = false;

    try {
      // Let noise establish before speech starts
      await new Promise(resolve => setTimeout(resolve, 400));

      // Speak each digit with controlled timing
      for (let i = 0; i < digits.length; i++) {
        // If paused, wait until resumed
        while (this.paused) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
        try {
          await this.speakDigit(digits[i], speechVolume);
          if (i < digits.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 400));
          }
        } catch (error) {
          console.error('Error speaking digit:', error);
        }
      }

      await new Promise(resolve => setTimeout(resolve, 600));
    } finally {
      try { this.noiseNode?.stop(); } catch {}
      this.noiseNode = null;
      this.noiseGain = null;
      this.sequencePlaying = false;
      this.paused = false;
      await new Promise(resolve => setTimeout(resolve, 300));
    }
  }

  pause() {
    if (!this.sequencePlaying || this.paused) return;
    try {
      this.speechSynthesis.pause();
      if (this.noiseGain) {
        this.noiseGain.gain.setTargetAtTime(0.05, this.audioContext!.currentTime, 0.05);
      }
      this.paused = true;
    } catch {}
  }

  resume() {
    if (!this.sequencePlaying || !this.paused) return;
    try {
      this.speechSynthesis.resume();
      if (this.noiseGain) {
        this.noiseGain.gain.setTargetAtTime(1.0, this.audioContext!.currentTime, 0.05);
      }
      this.paused = false;
    } catch {}
  }

  isPlaying(): boolean {
    return this.sequencePlaying;
  }

  cleanup() {
    // Cancel any ongoing speech
    this.speechSynthesis.cancel();
    try { this.noiseNode?.stop(); } catch {}
    this.noiseNode = null;
    this.noiseGain = null;
    this.sequencePlaying = false;
    this.paused = false;
    
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}

export interface HearingTestResult {
  testType: 'DIN' | 'PTA';
  score: number;
  category: string;
  details: any;
}

export function calculateHearingCategory(snr: number): string {
  if (snr > 5) return 'Normal';
  if (snr > 0) return 'Borderline';
  return 'Impairment Likely';
}

export function generateDigitTriplet(): number[] {
  return [
    Math.floor(Math.random() * 10),
    Math.floor(Math.random() * 10),
    Math.floor(Math.random() * 10)
  ];
}
