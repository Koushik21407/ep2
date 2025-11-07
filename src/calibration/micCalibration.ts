import { createError, SynkroErrorObject } from '@/utils/error';

/**
 * Calibrates ambient noise using the microphone. Returns RMS (proxy for SPL) in dB, or error if too noisy/unavailable.
 * @param thresholdDb default=55
 */
export async function calibrateMic(thresholdDb: number = 55): Promise<number | SynkroErrorObject> {
	try {
		if (!navigator.mediaDevices?.getUserMedia) {
			return createError('CALIBRATION', 'Microphone not supported', 'Try a different browser');
		}
		const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
		const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
		const mic = audioCtx.createMediaStreamSource(stream);
		const analyser = audioCtx.createAnalyser();
		analyser.fftSize = 2048;
		mic.connect(analyser);
		await new Promise(resolve => setTimeout(resolve, 250)); // let stream stabilize
		const data = new Float32Array(analyser.fftSize);
		analyser.getFloatTimeDomainData(data);
		// Calculate RMS
		let sum = 0;
		for (let i = 0; i < data.length; i++) sum += data[i] * data[i];
		const rms = Math.sqrt(sum / data.length);
		// Estimate dB SPL (relative, not absolute)
		const dB = 20 * Math.log10(rms || 1e-7) + 90; // 90dB is fake bias for browser RMS
		// Release
		stream.getTracks().forEach(t => t.stop());
		audioCtx.close();
		if (dB > thresholdDb) {
			return createError('MIC_NOISY', `Ambient noise too high (${dB.toFixed(1)} dB)`, 'Move to a quieter room.');
		}
		return dB;
	} catch (error) {
		return createError('SENSOR_FAILURE', 'Microphone check failed', 'Try again or check device permissions.', error);
	}
}
