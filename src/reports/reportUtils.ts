// Report and validation logic for screening results
import { DINStairStep } from '@/hearing/dinStaircase';

export function validateDuplicateRuns(run1: number, run2: number, threshold: number): boolean {
  return Math.abs(run1 - run2) <= threshold;
}

export function attachMetadata(result: any, environment: any) {
  return {
    ...result,
    environment,
    timestamp: new Date().toISOString(),
  };
}

// Simple compress for non-PII logs (gzip/base64 would be used in prod)
export function compressResult(data: any): string {
  return btoa(unescape(encodeURIComponent(JSON.stringify(data))));
}

export function decompressResult(str: string): any {
  try {
    return JSON.parse(decodeURIComponent(escape(atob(str))));
  } catch {
    return null;
  }
}

// Placeholder for PDF export
export function exportPDF(report: object): void {
  alert('PDF export will be implemented soon.');
}

