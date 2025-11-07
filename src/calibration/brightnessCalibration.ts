import { createError, SynkroErrorObject } from '@/utils/error';

export async function calibrateBrightness(thresholdPercent: number = 50): Promise<number | SynkroErrorObject> {
  // Try to access user camera and analyze frame brightness
  try {
    if (!navigator.mediaDevices?.getUserMedia) {
      return createError('CALIBRATION', 'Camera not supported', 'Try another browser?');
    }
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });

    // Create a video and canvas for frame analysis
    const video = document.createElement('video');
    video.srcObject = stream;
    video.play();
    await new Promise(res => (video.onplaying = () => res(undefined)));
    await new Promise(res => setTimeout(res, 400)); // Let exposure stabilize

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
    const frame = ctx?.getImageData(0, 0, canvas.width, canvas.height);

    let sum = 0;
    if (frame) {
      for (let i = 0; i < frame.data.length; i += 4) {
        // Simple luminance calc (could use perceptual weight)
        const r = frame.data[i];
        const g = frame.data[i + 1];
        const b = frame.data[i + 2];
        sum += (r + g + b) / 3;
      }
      const totalPx = frame.data.length / 4;
      const meanBright = sum / totalPx;
      const percent = (meanBright / 255) * 100;
      stream.getTracks().forEach(t => t.stop());
      if (percent < thresholdPercent) {
        return createError('BRIGHTNESS_LOW', `Brightness too low (${percent.toFixed(0)}%)`, 'Increase room lighting or face the camera toward brighter area.');
      }
      return percent;
    }
    stream.getTracks().forEach(t => t.stop());
    return createError('SENSOR_FAILURE', 'Could not get video frame', 'Try again or check camera permissions.');
  } catch (error) {
    return createError('SENSOR_FAILURE', 'Brightness check failed', 'Try again or check camera permissions.', error);
  }
}
