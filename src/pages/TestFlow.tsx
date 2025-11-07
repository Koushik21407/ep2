import { useState } from 'react';
import { useEnvironmentValidation, CalibrationFeedback } from '@/calibration/useEnvironmentValidation';
import { HearingTest } from '@/components/HearingTest';
import { VisionTest } from '@/components/VisionTest';

export default function TestFlow() {
  const [step, setStep] = useState<'hearing'|'confirm'|'vision'|'done'>('hearing');
  const calibration = useEnvironmentValidation();
  const [hearingResult, setHearingResult] = useState<{score:number, category:string}|null>(null);
  const [visionResult, setVisionResult] = useState<{score:number, category:string}|null>(null);

  const stepsOrder: Array<{ key: 'hearing'|'confirm'|'vision'|'done'; label: string }> = [
    { key: 'hearing', label: 'Step 1 of 3 – Hearing Test' },
    { key: 'confirm', label: 'Step 2 of 3 – Continue' },
    { key: 'vision', label: 'Step 3 of 3 – Vision Test' },
  ];

  if (calibration.loading || !calibration.pass) {
    return <CalibrationFeedback state={calibration} onRetry={calibration.retry}/>;
  }

  if (step === 'hearing') {
    return (
      <div className="container max-w-2xl mx-auto py-6">
        <div className="text-sm text-muted-foreground mb-2">{stepsOrder[0].label}</div>
        <HearingTest onComplete={(score, category) => { setHearingResult({ score, category }); setStep('confirm'); }} />
      </div>
    );
  }
  if (step === 'confirm') {
    return (
      <div className="max-w-md mx-auto p-8 rounded-xl bg-card shadow-lg mt-16 text-center space-y-4">
        <h2 className="font-bold text-2xl">Hearing Complete</h2>
        <p className="text-muted-foreground">Continue to the Vision Test when ready.</p>
        <div className="grid grid-cols-2 gap-3">
          <button className="btn btn-outline" onClick={()=> setStep('hearing')}>Retake Hearing</button>
          <button className="btn btn-primary" onClick={()=> setStep('vision')}>Start Vision</button>
        </div>
      </div>
    );
  }
  if (step === 'vision') {
    return (
      <div className="container max-w-2xl mx-auto py-6">
        <div className="text-sm text-muted-foreground mb-2">{stepsOrder[2].label}</div>
        <VisionTest onComplete={(score, category) => { setVisionResult({ score, category }); setStep('done'); }} />
      </div>
    );
  }
  return (
    <div className="max-w-md mx-auto p-8 rounded-xl bg-card shadow-lg mt-16">
      <h2 className="font-bold text-2xl mb-4">Test Complete!</h2>
      <div className="mb-4">Hearing: <b>{hearingResult?.category}</b> (score: {hearingResult?.score})</div>
      <div className="mb-4">Vision: <b>{visionResult?.category}</b> (score: {visionResult?.score})</div>
      <button className="btn btn-primary w-full" onClick={()=>window.location.reload()}>Retest</button>
    </div>
  );
}
