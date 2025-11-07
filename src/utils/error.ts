// Utility for structured error handling
export type SynkroErrorCode =
  | 'AUDIO_INIT'
  | 'MIC_NOISY'
  | 'BRIGHTNESS_LOW'
  | 'DISTANCE_INVALID'
  | 'SENSOR_FAILURE'
  | 'CALIBRATION'
  | 'USER_ABORT'
  | 'RESULT_VARIANCE'
  | 'NETWORK_ERROR'
  | 'UNKNOWN';

export interface SynkroErrorObject {
  code: SynkroErrorCode;
  message: string;
  suggestion?: string;
  cause?: unknown;
}

export function createError(
  code: SynkroErrorCode,
  message: string,
  suggestion?: string,
  cause?: unknown
): SynkroErrorObject {
  return { code, message, suggestion, cause };
}

export function isSynkroError(err: any): err is SynkroErrorObject {
  return err && typeof err === 'object' && 'code' in err && 'message' in err;
}
