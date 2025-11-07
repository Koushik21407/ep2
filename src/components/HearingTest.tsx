import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Headphones, Volume2, Loader2 } from 'lucide-react';
import { AudioTestEngine, generateDigitTriplet, calculateHearingCategory } from '@/lib/audioTest';
import { toast } from 'sonner';

const DRAFT_KEY = 'synkro-hearing-draft-v1';

interface HearingTestProps {
  onComplete: (score: number, category: string) => void;
}

export function HearingTest({ onComplete }: HearingTestProps) {
  const [testState, setTestState] = useState<'ready' | 'playing' | 'waiting' | 'complete'>('ready');
  const [currentTrial, setCurrentTrial] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [currentDigits, setCurrentDigits] = useState<number[]>([]);
  const [snr, setSnr] = useState(10); // Start at +10 dB SNR
  const [correctCount, setCorrectCount] = useState(0);
  const [totalTrials] = useState(10);
  const audioEngineRef = useRef<AudioTestEngine | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    // Restore draft if present
    const draft = localStorage.getItem(DRAFT_KEY);
    if (draft) {
      const d = JSON.parse(draft);
      setCurrentTrial(d.currentTrial);
      setSnr(d.snr);
      setCorrectCount(d.correctCount);
      setCurrentDigits(d.currentDigits || []);
      setTestState(d.testState || 'ready');
    }
    const engine = new AudioTestEngine();
    engine.initialize().then(() => {
      audioEngineRef.current = engine;
      toast.success('Audio system ready');
    }).catch(err => {
      const errObj = err?.code? err : { message: err.message||String(err) };
      toast.error('Failed to initialize audio: ' + errObj.message + (errObj.suggestion? ' ('+errObj.suggestion+')':''));
    });
    return () => {
      if (audioEngineRef.current) {
        audioEngineRef.current.cleanup();
      }
    };
  }, []);

  // Save draft progress (except after complete)
  useEffect(() => {
    if(testState!== 'complete') {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ currentTrial, snr, correctCount, currentDigits, testState }));
    }
  }, [currentTrial, snr, correctCount, currentDigits, testState]);

  const clearDraft = () => localStorage.removeItem(DRAFT_KEY);

  const togglePause = () => {
    const eng = audioEngineRef.current;
    if (!eng) return;
    if (isPaused) {
      eng.resume();
      setIsPaused(false);
    } else {
      eng.pause();
      setIsPaused(true);
    }
  };

  const startTrial = async () => {
    if (!audioEngineRef.current) {
      toast.error('Audio system not ready');
      return;
    }
    setIsPaused(false);
    setTestState('playing');
    const digits = generateDigitTriplet();
    setCurrentDigits(digits);
    setUserInput('');
    try {
      await audioEngineRef.current.playDigitSequence(digits, snr);
      setTestState('waiting');
    } catch (err) {
      const errObj = err?.code? err : { message: err.message||String(err) };
      toast.error('Failed to play audio: ' + errObj.message + (errObj.suggestion? ' ('+errObj.suggestion+')':''));
      setTestState('ready');
    }
  };

  const playSampleTone = async () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 1000; // 1kHz tone
      gain.gain.value = 0.0001;
      osc.connect(gain).connect(audioCtx.destination);
      osc.start();
      const now = audioCtx.currentTime;
      gain.gain.exponentialRampToValueAtTime(0.2, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.0);
      setTimeout(() => { osc.stop(); audioCtx.close(); }, 1100);
    } catch (e) {
      // optional preview; ignore errors
    }
  };

  const submitResponse = () => {
    const userDigits = userInput.split('').map(d => parseInt(d)).filter(d => !isNaN(d));
    const correct = JSON.stringify(userDigits) === JSON.stringify(currentDigits);
    if (correct) {
      setCorrectCount(prev => prev + 1);
      setSnr(prev => Math.max(-10, prev - 2));
      toast.success('Correct!');
    } else {
      setSnr(prev => Math.min(15, prev + 2));
      toast.error('Incorrect. Try again with clearer audio.');
    }
    const nextTrial = currentTrial + 1;
    setCurrentTrial(nextTrial);
    if (nextTrial >= totalTrials) {
      const finalSnr = snr;
      const category = calculateHearingCategory(finalSnr);
      setTestState('complete');
      setTimeout(() => {
        clearDraft();
        onComplete(finalSnr, category);
      }, 1000);
    } else {
      setTestState('ready');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && testState === 'waiting' && userInput.length === 3) {
      submitResponse();
    }
  };

  const appendDigit = (d: string) => {
    if (userInput.length >= 3) return;
    setUserInput(prev => (prev + d).slice(0, 3));
  };
  const backspace = () => setUserInput(prev => prev.slice(0, -1));
  const clearAll = () => setUserInput('');

  if (testState === 'complete') {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Headphones className="h-5 w-5 text-primary" />
            Hearing Test Complete
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary mb-4" />
            <p className="text-muted-foreground">Processing results...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Headphones className="h-5 w-5 text-primary" />
          Digits-in-Noise Hearing Test
        </CardTitle>
        <CardDescription>
          Listen carefully and enter the 3 digits you hear
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{currentTrial} / {totalTrials}</span>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div 
              className="bg-primary h-2 rounded-full transition-all"
              style={{ width: `${(currentTrial / totalTrials) * 100}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Correct: {correctCount}</span>
            <span>Current SNR: {snr.toFixed(1)} dB</span>
          </div>
        </div>

        {/* Test Interface */}
        {testState === 'ready' && (
          <div className="text-center py-8 space-y-4">
            <Volume2 className="h-16 w-16 mx-auto text-primary mb-2" />
            <p className="text-lg">Click below to hear the next digit sequence</p>
            <div className="grid sm:grid-cols-2 gap-3">
              <Button onClick={startTrial} size="lg" className="w-full">
                Play Audio
              </Button>
              <Button onClick={playSampleTone} size="lg" variant="outline" className="w-full">
                Play Sample
              </Button>
            </div>
          </div>
        )}
        {testState === 'playing' && (
          <div className="text-center py-8">
            <Volume2 className="h-16 w-16 mx-auto text-primary animate-pulse mb-4" />
            <p className="text-lg font-medium">Listen carefully...</p>
            <p className="text-sm text-muted-foreground mt-2">
              You'll hear 3 digits with background noise
            </p>
            <div className="mt-4 flex justify-center">
              <Button variant="secondary" onClick={togglePause}>{isPaused ? 'Resume' : 'Pause'}</Button>
            </div>
          </div>
        )}
        {testState === 'waiting' && (
          <div className="space-y-4">
            <div className="text-center py-4">
              <p className="text-lg mb-4">What 3 digits did you hear?</p>
              <Input
                type="text"
                maxLength={3}
                value={userInput}
                onChange={(e) => setUserInput(e.target.value.replace(/[^0-9]/g, ''))}
                onKeyPress={handleKeyPress}
                placeholder="Enter 3 digits (e.g., 582)"
                className="text-center text-2xl font-mono h-16"
                autoFocus
              />
              <p className="text-sm text-muted-foreground mt-2">
                {userInput.length < 3 ? 'Enter exactly 3 digits' : 'Press Enter or click Submit'}
              </p>
            </div>
            {/* On-screen keypad */}
            <div className="grid grid-cols-3 gap-3">
              {[1,2,3,4,5,6,7,8,9].map(n => (
                <Button key={n} variant="secondary" onClick={() => appendDigit(String(n))}>{n}</Button>
              ))}
              <Button variant="outline" onClick={clearAll}>Clear</Button>
              <Button variant="secondary" onClick={() => appendDigit('0')}>0</Button>
              <Button variant="outline" onClick={backspace}>Back</Button>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={startTrial}
                variant="outline"
                className="flex-1"
                disabled={testState === 'playing'}
              >
                Replay Audio
              </Button>
              <Button
                onClick={togglePause}
                variant="secondary"
                disabled={testState !== 'playing'}
              >
                {isPaused ? 'Resume' : 'Pause'}
              </Button>
              <Button
                onClick={submitResponse}
                disabled={userInput.length !== 3}
                className="flex-1"
              >
                Submit Answer
              </Button>
            </div>
          </div>
        )}
        {/* Instructions */}
        <div className="p-4 rounded-lg bg-muted/50 text-sm space-y-2">
          <p className="font-medium">Instructions:</p>
          <ul className="list-disc list-inside space-y-1 text-muted-foreground">
            <li>Ensure you're in a quiet environment</li>
            <li>Use headphones for best results</li>
            <li>You'll hear 3 spoken digits with background noise</li>
            <li>Enter the digits you heard in order (0-9)</li>
            <li>The test adapts - it gets harder if you answer correctly</li>
            <li>Use the on-screen keypad if typing is inconvenient</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
