// Modular logMAR (visual acuity) core logic
export type LogmarTrialResult = {
  logmar: number;
  correct: boolean;
};

export class LogmarTestCore {
  private allTrials: LogmarTrialResult[] = [];
  private reversals: number[] = [];
  private lastDirection: 'up' | 'down' | null = null;

  constructor(public pixelPerMM: number, public viewingDistanceMM = 400) {}

  /**
   * Calculate pixels per 5 arcmin given calibration (for optotype height)
   * 1 degree = 60 arcmin
   * height [mm] = 2 * D * tan(arcmin/2 in radians), D=distance (mm), arcmin=5
   */
  optotypePx(logmar: number): number {
    const angleMin = 5 * Math.pow(10, logmar); // logMAR scale
    const radians = (angleMin / 60) * (Math.PI / 180);
    const heightMM = 2 * this.viewingDistanceMM * Math.tan(radians / 2);
    return heightMM * this.pixelPerMM;
  }

  submitResult(correct: boolean, logmar: number) {
    if (this.allTrials.length > 0) {
      const prev = this.allTrials[this.allTrials.length - 1];
      if (correct !== prev.correct) this.reversals.push(logmar);
      // Only keep last N reversals
      if (this.reversals.length > 6) this.reversals = this.reversals.slice(-6);
    }
    this.allTrials.push({ logmar, correct });
  }

  averageOfLastNReversals(n = 3): number {
    const use = this.reversals.slice(-n);
    if (!use.length) return this.allTrials.length ? this.allTrials[this.allTrials.length - 1].logmar : 1.0;
    return use.reduce((a, b) => a + b, 0) / use.length;
  }

  getTrials() { return this.allTrials.slice(); }
  getReversals() { return this.reversals.slice(); }
  reset() { this.allTrials = []; this.reversals = []; this.lastDirection = null; }
}

