// Adaptive staircase for Digits-in-Noise (DIN)
// 2-down 1-up, variable step, SNR smoothing

export type DINStairStep = {
  snr: number;
  correct: boolean;
  reversal: boolean;
};

export class DINAdaptiveStaircase {
  private currentSNR: number;
  private stepSize: number;
  private direction: 'down' | 'up';
  private lastResponse: boolean | null = null;
  private reversals: {snr: number}[] = [];
  private correctStreak = 0;
  private trialCount = 0;
  private steps: DINStairStep[] = [];

  constructor(initialSNR = 8, initialStep = 2, private minStep = 1, private maxReversals = 6) {
    this.currentSNR = initialSNR;
    this.stepSize = initialStep;
    this.direction = 'down';
  }

  submitResponse(correct: boolean) {
    this.trialCount++;
    let reversal = false;
    // 2 down/1 up logic:
    if (correct) {
      this.correctStreak++;
      if (this.correctStreak >= 2) {
        // Down (make harder)
        if (this.lastResponse === false) {
          reversal = true;
          this.saveReversal();
        }
        this.currentSNR = this.smoothSNR(this.currentSNR - this.stepSize);
        this.direction = 'down';
        this.correctStreak = 0;
      }
    } else {
      // Up (make it easier)
      if (this.lastResponse === true) {
        reversal = true;
        this.saveReversal();
      }
      this.currentSNR = this.smoothSNR(this.currentSNR + this.stepSize);
      this.direction = 'up';
      this.correctStreak = 0;
    }
    // Reduce step size after reversals for precision
    if (reversal && this.stepSize > this.minStep) {
      this.stepSize = Math.max(this.minStep, this.stepSize / 2);
    }
    this.lastResponse = correct;
    this.steps.push({snr: this.currentSNR, correct, reversal});
  }

  private smoothSNR(next: number) {
    // SNR smoothing: limit delta step to avoid abrupt audio jumps
    const prev = this.currentSNR;
    return Math.abs(next - prev) > 3 ? prev + 3 * Math.sign(next - prev) : next;
  }

  private saveReversal() {
    this.reversals.push({ snr: this.currentSNR });
    // keep only last 6
    if (this.reversals.length > this.maxReversals) {
      this.reversals = this.reversals.slice(-this.maxReversals);
    }
  }

  getSNR() { return this.currentSNR; }
  getReversals() { return this.reversals.slice(); }
  getThreshold() {
    // average last 6 or all if <6
    if (this.reversals.length === 0) return this.currentSNR;
    const use = this.reversals.slice(-this.maxReversals);
    return use.reduce((a, b) => a + b.snr, 0) / use.length;
  }
  getSteps() { return this.steps.slice(); }
  reset() {
    this.currentSNR = 8;
    this.stepSize = 2;
    this.reversals = [];
    this.lastResponse = null;
    this.correctStreak = 0;
    this.trialCount = 0;
    this.steps = [];
  }
}

