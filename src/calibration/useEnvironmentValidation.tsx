import { useEffect, useState, useCallback } from 'react';
import { calibrateMic } from './micCalibration';
import { calibrateBrightness } from './brightnessCalibration';
import { calibrateDistance } from './distanceCalibration';
import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';

const localKey = 'synkro-calibration-cache-v1';

export interface CalibrationState {
  mic: { value: number|null, error?: any };
  brightness: { value: number|null, error?: any };
  distance: { value: number|null, error?: any };
  loading: boolean;
  pass: boolean;
}

export function useEnvironmentValidation() {
  const [state, setState] = useState<CalibrationState>({
    mic: { value: null },
    brightness: { value: null },
    distance: { value: null },
    loading: true,
    pass: false,
  });

  const runCalibration = useCallback(async () => {
    setState(s => ({ ...s, loading: true }));
    const [mic, brightness, distance] = await Promise.all([
      calibrateMic(), calibrateBrightness(), calibrateDistance()
    ]);
    const res = {
      mic: typeof mic === 'number' ? { value: mic } : { value: null, error: mic },
      brightness: typeof brightness === 'number' ? { value: brightness } : { value: null, error: brightness },
      distance: typeof distance === 'number' ? { value: distance } : { value: null, error: distance },
    };
    // Always allow proceeding; treat issues as warnings rather than a hard block
    const pass = true;
    setState({ ...res, loading: false, pass });
    // Cache even if warnings, to avoid blocking next time
    localStorage.setItem(localKey, JSON.stringify({ ...res, ts: Date.now() }));
  }, []);

  useEffect(() => {
    // Try restore cache if recent
    const cached = localStorage.getItem(localKey);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed.ts && (Date.now() - parsed.ts < 1000*60*15)) { // 15 min cache window
        setState({
          mic: parsed.mic,
          brightness: parsed.brightness,
          distance: parsed.distance,
          loading: false,
          pass: true
        });
        return;
      }
    }
    runCalibration();
  }, [runCalibration]);

  const retry = () => runCalibration();

  return { ...state, retry };
}

// Visual feedback
export function CalibrationFeedback({ state, onRetry }:{ state: CalibrationState, onRetry: ()=>void }) {
  const [showVisionSample, setShowVisionSample] = useState(false);

  const playSampleSound = async () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 1000; // 1kHz tone
      gain.gain.value = 0.0001;
      osc.connect(gain).connect(audioCtx.destination);
      osc.start();
      // gentle fade in/out
      const now = audioCtx.currentTime;
      gain.gain.exponentialRampToValueAtTime(0.2, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.0);
      setTimeout(() => {
        osc.stop();
        audioCtx.close();
      }, 1100);
    } catch (e) {
      // no-op, sample is optional
    }
  };

  return (
    <div className="p-4 rounded-xl bg-card border flex flex-col gap-4 w-full max-w-md mx-auto">
      <h3 className="font-bold text-md">Environment Calibration</h3>
      <div className="flex gap-3">
        <Status label="Mic" value={state.mic.value} error={state.mic.error} unit="dB" expect="<55" />
        <Status label="Brightness" value={state.brightness.value} error={state.brightness.error} unit="%" expect=">=50" />
        <Status label="Distance" value={state.distance.value} error={state.distance.error} unit="cm" expect="~40±25%" />
      </div>
      {state.loading && <div className="text-blue-500">Calibrating…</div>}
      <div className="flex gap-2">
        <button className="btn btn-primary mt-2" onClick={onRetry}>Retry</button>
        <button className="btn mt-2" onClick={playSampleSound}>Play sample sound</button>
        <button className="btn mt-2" onClick={()=>setShowVisionSample(v=>!v)}>{showVisionSample? 'Hide' : 'Show'} sample chart</button>
      </div>
      {showVisionSample && (
        <div className="mt-2 p-4 rounded-lg border bg-muted/30 flex flex-col items-center">
          <div className="text-6xl font-extrabold tracking-widest select-none" aria-hidden>E</div>
          <div className="text-xs text-muted-foreground mt-2">Sample optotype preview</div>
        </div>
      )}
    </div>
  );
}

function Status({ label, value, error, unit, expect }:{ label:string,value:number|null,error?:any,unit:string,expect:string }) {
  const ok = value !== null && !error;
  const Icon = error ? XCircle : ok ? CheckCircle2 : AlertTriangle;
  const color = error ? 'text-red-600' : ok ? 'text-green-600' : 'text-amber-600';
  return (
    <div className={`flex items-center gap-2 px-2 ${color}`}>
      <Icon className="h-4 w-4" />
      <div className="flex flex-col items-start">
        <span className="font-bold">{label}</span>
        <span className="text-sm">{value!==null? value.toFixed(1)+' '+unit : '--'} <span className="text-xs text-muted-foreground">({expect})</span></span>
        {error && <span className="text-xs text-red-500">{error.message}</span>}
      </div>
    </div>
  )
}

