import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Eye } from 'lucide-react';
import { toast } from 'sonner';

const DRAFT_KEY = 'synkro-vision-draft-v1';

interface VisionTestProps {
  onComplete: (score: number, category: string) => void;
}

// Sloan letters commonly used in vision tests
const SLOAN_LETTERS = ['C', 'D', 'H', 'K', 'N', 'O', 'R', 'S', 'V', 'Z'];

interface Trial {
  logMAR: number;
  letter: string;
  sizePx: number;
}

// logMAR to Snellen conversion
const logMARToSnellen = (logMAR: number): string => {
  if (logMAR <= 0.0) return '20/20';
  if (logMAR <= 0.1) return '20/25';
  if (logMAR <= 0.2) return '20/32';
  if (logMAR <= 0.3) return '20/40';
  if (logMAR <= 0.4) return '20/50';
  if (logMAR <= 0.5) return '20/63';
  if (logMAR <= 0.6) return '20/80';
  if (logMAR <= 0.7) return '20/100';
  return '20/200';
};

export function VisionTest({ onComplete }: VisionTestProps) {
  const [started, setStarted] = useState(false);
  const [currentTrial, setCurrentTrial] = useState(0);
  const [currentLogMAR, setCurrentLogMAR] = useState(0.3); // Start at 20/40
  const [reversals, setReversals] = useState<number[]>([]);
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null);
  const [consecutiveCorrect, setConsecutiveCorrect] = useState(0);
  const [consecutiveWrong, setConsecutiveWrong] = useState(0);
  const [showLetter, setShowLetter] = useState(false);
  const [currentLetter, setCurrentLetter] = useState('');
  const [currentSizePx, setCurrentSizePx] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [totalTrials] = useState(15);
  const [done, setDone] = useState(false);

  // Restore draft
  useEffect(() => {
    const draft = localStorage.getItem(DRAFT_KEY);
    if (draft) {
      const d = JSON.parse(draft);
      setStarted(d.started);
      setCurrentTrial(d.currentTrial);
      setCurrentLogMAR(d.currentLogMAR);
      setReversals(d.reversals);
      setLastCorrect(d.lastCorrect);
      setConsecutiveCorrect(d.consecutiveCorrect);
      setConsecutiveWrong(d.consecutiveWrong);
      setShowLetter(d.showLetter);
      setCurrentLetter(d.currentLetter);
      setCurrentSizePx(d.currentSizePx);
      setAnswers(d.answers);
      setDone(d.done);
    }
  }, []);

  // Auto-save draft
  useEffect(() => {
    if(!done) {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ started, currentTrial, currentLogMAR, reversals, lastCorrect, consecutiveCorrect, consecutiveWrong, showLetter, currentLetter, currentSizePx, answers, done }));
    }
  }, [started, currentTrial, currentLogMAR, reversals, lastCorrect, consecutiveCorrect, consecutiveWrong, showLetter, currentLetter, currentSizePx, answers, done]);

  const clearDraft = () => localStorage.removeItem(DRAFT_KEY);

  // Calculate optotype size in pixels
  const calculateSizePx = (logMAR: number): number => {
    const viewingDistanceCm = 40;
    const standardDistanceCm = 600; // 6 meters
    const standardHeightMm = 5;
    const dpi = 96;
    const mmToInch = 25.4;
    const heightMm = standardHeightMm * Math.pow(10, logMAR) * (viewingDistanceCm / standardDistanceCm);
    const heightPx = (heightMm / mmToInch) * dpi;
    return Math.max(12, Math.round(heightPx));
  };

  const generateTrial = (logMAR: number): void => {
    const letter = SLOAN_LETTERS[Math.floor(Math.random() * SLOAN_LETTERS.length)];
    const sizePx = calculateSizePx(logMAR);
    setCurrentLetter(letter);
    setCurrentSizePx(sizePx);
    setShowLetter(true);
  };

  const startTest = () => {
    setStarted(true);
    setCurrentTrial(0);
    setCurrentLogMAR(0.3);
    setReversals([]);
    setLastCorrect(null);
    setConsecutiveCorrect(0);
    setConsecutiveWrong(0);
    setAnswers([]);
    setDone(false);
    clearDraft();
    generateTrial(0.3);
  };

  const handleResponse = (selectedLetter: string) => {
    const isCorrect = selectedLetter === currentLetter;
    if (isCorrect) {
      toast.success('Correct!');
      setConsecutiveCorrect(prev => prev + 1);
      setConsecutiveWrong(0);
      if (consecutiveCorrect >= 1) {
        const newLogMAR = Math.max(-0.3, currentLogMAR - 0.1);
        if (lastCorrect === false) setReversals(prev => [...prev, currentLogMAR]);
        setCurrentLogMAR(newLogMAR);
        setConsecutiveCorrect(0);
      }
      setLastCorrect(true);
    } else {
      toast.error(`Incorrect - it was ${currentLetter}`);
      setConsecutiveWrong(prev => prev + 1);
      setConsecutiveCorrect(0);
      const newLogMAR = Math.min(1.0, currentLogMAR + 0.1);
      if (lastCorrect === true) setReversals(prev => [...prev, currentLogMAR]);
      setCurrentLogMAR(newLogMAR);
      setConsecutiveWrong(0);
      setLastCorrect(false);
    }
    setAnswers(prev => [...prev, selectedLetter]);
    const nextTrial = currentTrial + 1;
    if (nextTrial >= totalTrials || reversals.length >= 5) {
      const finalReversals = reversals.length >= 4 
        ? reversals.slice(-4) 
        : [...reversals, currentLogMAR];
      const avgLogMAR = finalReversals.reduce((a, b) => a + b, 0) / finalReversals.length;
      const snellen = logMARToSnellen(avgLogMAR);
      const category = avgLogMAR <= 0.2 ? 'Normal' : avgLogMAR <= 0.5 ? 'Borderline' : 'Impairment Likely';
      toast.success(`Test complete! Visual acuity: ${snellen}`);
      setTimeout(() => { clearDraft(); setDone(true); onComplete(avgLogMAR, category); }, 1000);
      return;
    }
    setCurrentTrial(nextTrial);
    setShowLetter(false);
    setTimeout(() => { generateTrial(currentLogMAR); }, 500);
  };

  const getLetterButtons = (): string[] => {
    const otherLetters = SLOAN_LETTERS.filter(l => l !== currentLetter);
    const shuffled = otherLetters.sort(() => Math.random() - 0.5).slice(0, 3);
    const allOptions = [...shuffled, currentLetter].sort(() => Math.random() - 0.5);
    return allOptions;
  };

  if (!started) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5 text-accent" />
            LogMAR Vision Test
          </CardTitle>
          <CardDescription>
            Standard adaptive vision screening using Sloan letters
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="p-6 rounded-lg bg-muted/50">
            <h3 className="font-semibold mb-2">Instructions:</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• Position yourself exactly 40cm (16 inches) from the screen</li>
              <li>• Ensure the room is well-lit</li>
              <li>• Letters will appear one at a time in different sizes</li>
              <li>• Click the button with the letter you see</li>
              <li>• The test adapts to your responses</li>
              <li>• Progress is saved automatically and restores if you leave</li>
              <li>• Takes about 2-3 minutes</li>
            </ul>
          </div>
          <Button onClick={startTest} className="w-full" size="lg">
            Start Vision Test
          </Button>
        </CardContent>
      </Card>
    );
  }
  if (done) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Test Complete!</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <Button onClick={startTest} variant="outline" size="lg" className="w-full">Retest</Button>
        </CardContent>
      </Card>
    );
  }
  return (
    <Card>
      <CardHeader>
        <CardTitle>Vision Test in Progress</CardTitle>
        <CardDescription>
          Trial {currentTrial + 1} of {totalTrials} • Current: {logMARToSnellen(currentLogMAR)} ({currentLogMAR.toFixed(1)} logMAR)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        {/* Progress indicator */}
        <div className="w-full bg-muted rounded-full h-2">
          <div 
            className="bg-accent h-2 rounded-full transition-all"
            style={{ width: `${(currentTrial / totalTrials) * 100}%` }}
          />
        </div>
        {/* Letter Display */}
        <div className="flex items-center justify-center min-h-[300px] bg-background rounded-lg border-2">
          {showLetter && (
            <div 
              className="font-bold transition-all duration-300 select-none"
              style={{ 
                fontSize: `${currentSizePx}px`,
                lineHeight: 1,
                fontFamily: 'Arial, sans-serif',
                letterSpacing: '0.1em'
              }}
            >
              {currentLetter}
            </div>
          )}
        </div>
        {/* Letter Selection Buttons */}
        {showLetter && (
          <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
            {getLetterButtons().map((letter) => (
              <Button
                key={letter}
                onClick={() => handleResponse(letter)}
                variant="outline"
                size="lg"
                className="h-20 text-3xl font-bold"
              >
                {letter}
              </Button>
            ))}
          </div>
        )}
        {/* Test info */}
        <div className="text-center text-sm text-muted-foreground">
          <p>Reversals: {reversals.length} • Consecutive correct: {consecutiveCorrect}</p>
        </div>
      </CardContent>
    </Card>
  );
}
