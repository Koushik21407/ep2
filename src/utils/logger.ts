// Flexible logger. Extend or link to local encrypted DB for diagnostics.
let diagnosticMode = false;

export function setDiagnosticMode(enabled: boolean) {
  diagnosticMode = enabled;
}

export const logger = {
  info: (...args: any[]) => {
    if (diagnosticMode) console.info('[INFO]', ...args);
  },
  warn: (...args: any[]) => {
    if (diagnosticMode) console.warn('[WARN]', ...args);
  },
  error: (...args: any[]) => {
    if (diagnosticMode || true) console.error('[ERROR]', ...args);
  },
  diagnostic: (...args: any[]) => {
    if (diagnosticMode) console.debug('[DIAG]', ...args);
  },
};
