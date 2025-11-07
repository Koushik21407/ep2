// PTA (Pure-Tone Audiometry) modular logic

export type PTATrial = {
  frequency: number;
  channel: 'L' | 'R';
  amplitudeDB: number;
  heard: boolean;
};

export interface PTASessionResult {
  thresholds: { [freq: number]: number };
  channelLeakWarning: boolean;
  safePlayback: boolean;
}

const SAFE_DB_SPL = 85;
const STANDARD_FREQS = [500, 1000, 2000, 4000];

export class PTAEngine {
  private trials: PTATrial[] = [];
  private leakageDetected = false;
  private unsafeLevel = false;

  constructor(private channelCB?: (channel: 'L' | 'R') => void) {}

  startSession(frequencies: number[] = STANDARD_FREQS) {
    this.trials = [];
    this.leakageDetected = false;
    this.unsafeLevel = false;
    // Could randomize order for test reliability
    return frequencies.map((freq) => ({ freq, channel: Math.random() < 0.5 ? 'L' : 'R' }));
  }

  submitResponse(freq: number, channel: 'L' | 'R', amplitudeDB: number, heard: boolean) {
    // Channel leakage check stub: If user hears tone in wrong channel often, set flag
    if (this.channelCB) this.channelCB(channel);
    // Real test would query user if heard in both ears (advanced)
    if (amplitudeDB >= SAFE_DB_SPL) this.unsafeLevel = true;
    this.trials.push({ frequency: freq, channel, amplitudeDB, heard });
    // Fake: if heard on both channels or always heard below 5dB, flag leakage (for real use, require headphone swap and segregation)
    if (heard && amplitudeDB < 5) this.leakageDetected = true;
  }

  getResults(): PTASessionResult {
    const thresholds: { [freq: number]: number } = {};
    for (const trial of this.trials) {
      if (trial.heard) {
        if (!thresholds[trial.frequency] || trial.amplitudeDB < thresholds[trial.frequency]) {
          thresholds[trial.frequency] = trial.amplitudeDB;
        }
      }
    }
    return {
      thresholds,
      channelLeakWarning: this.leakageDetected,
      safePlayback: !this.unsafeLevel,
    };
  }
}

