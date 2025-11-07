import { createError, SynkroErrorObject } from '@/utils/error';

/**
 * Face distance calibration (stub).
 * Returns approx cm value or error.
 * Would use face mesh/box height with known camera FoV, e.g. TF.js for web or MLKit for mobile.
 */
export async function calibrateDistance(targetCM: number = 40, tolerance: number = 0.25): Promise<number | SynkroErrorObject> {
  try {
    // --- TODO: Integrate real face detection (TensorFlow.js or similar) for live distance estimation.
    // For now, return dummy value for dev/test purposes.
    const measuredCM = 40 + Math.random() * 4 - 2; // Simulate +-2cm jitter
    if (Math.abs(measuredCM - targetCM) / targetCM > tolerance) {
      return createError(
        'DISTANCE_INVALID',
        `Incorrect distance (${measuredCM.toFixed(1)} cm; need ~${targetCM}cm)`,
        'Adjust your position to be about 40cm from the screen.'
      );
    }
    return measuredCM;
  } catch (error) {
    return createError('SENSOR_FAILURE', 'Distance check failed', 'Try again or check camera permissions.', error);
  }
}
