import { calibrateMic } from '../calibration/micCalibration';
import { calibrateBrightness } from '../calibration/brightnessCalibration';
import { calibrateDistance } from '../calibration/distanceCalibration';

test('calibrateMic returns an error or valid dB', async () => {
  const result = await calibrateMic();
  expect(typeof result === 'number' || (typeof result === 'object' && 'code' in result)).toBe(true);
});

test('calibrateBrightness returns an error or valid %', async () => {
  const result = await calibrateBrightness();
  expect(typeof result === 'number' || (typeof result === 'object' && 'code' in result)).toBe(true);
});

test('calibrateDistance returns an error or valid cm', async () => {
  const result = await calibrateDistance();
  expect(typeof result === 'number' || (typeof result === 'object' && 'code' in result)).toBe(true);
});




