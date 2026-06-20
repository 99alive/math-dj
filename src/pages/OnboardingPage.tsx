import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import StageBackground from '../components/StageBackground';
import DjLeo from '../components/DjLeo';
import { bandForGrade, type GradeBand } from '../types';
import { generatePlacementQuestions } from '../utils/curriculum';

interface OnboardingPageProps {
  onComplete: (grade: number, band: GradeBand) => void;
}

const GRADES = [1, 2, 3, 4, 5, 6, 7, 8];

type Step = 'grade' | 'placement' | 'result';

export default function OnboardingPage({ onComplete }: OnboardingPageProps) {
  const [step, setStep] = useState<Step>('grade');
  const [grade, setGrade] = useState<number | null>(null);
  const [placement] = useState(() => generatePlacementQuestions());
  const [placementIndex, setPlacementIndex] = useState(0);
  const [correctBands, setCorrectBands] = useState<GradeBand[]>([]);
  const [finalBand, setFinalBand] = useState<GradeBand | null>(null);

  function pickGrade(g: number) {
    setGrade(g);
    setStep('placement');
  }

  function answerPlacement(opt: number) {
    const q = placement[placementIndex];
    const correct = opt === q.question.answer;
    const nextCorrect = correct ? [...correctBands, q.band] : correctBands;
    setCorrectBands(nextCorrect);

    if (placementIndex < placement.length - 1) {
      setTimeout(() => setPlacementIndex((i) => i + 1), 350);
    } else {
      // If they nail all 3 placement checks, bump them up half a band from their
      // stated grade; otherwise trust the grade they picked.
      const stated = bandForGrade(grade ?? 3);
      const nailedAll = nextCorrect.length === placement.length;
      const resolved = nailedAll ? bumpBand(stated) : stated;
      setFinalBand(resolved);
      setTimeout(() => setStep('result'), 350);
    }
  }

  function bumpBand(band: GradeBand): GradeBand {
    const order: GradeBand[] = ['g1_2', 'g3', 'g4_5', 'g6_7', 'g8'];
    const idx = order.indexOf(band);
    return order[Math.min(idx + 1, order.length - 1)];
  }

  return (
    <div className="relative min-h-screen overflow-hidden flex items-center justify-center px-6">
      <StageBackground />

      <AnimatePresence mode="wait">
        {step === 'grade' && (
          <motion.div
            key="grade"
            className="relative z-10 w-full max-w-lg text-center"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
          >
            <DjLeo state="idle" size={120} className="mx-auto mb-4" />
            <h1 className="font-display font-extrabold text-3xl text-cream mb-2">What grade are you in?</h1>
            <p className="text-cream/60 font-body mb-8">This sets the kind of questions you'll get.</p>
            <div className="grid grid-cols-4 gap-3">
              {GRADES.map((g) => (
                <motion.button
                  key={g}
                  onClick={() => pickGrade(g)}
                  className="rounded-2xl bg-midnight-800 ring-1 ring-white/10 py-5 font-display font-bold text-2xl text-cream hover:bg-midnight-700"
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {g}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {step === 'placement' && (
          <motion.div
            key={`placement-${placementIndex}`}
            className="relative z-10 w-full max-w-md text-center"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
          >
            <p className="text-cyan-300/70 font-display text-xs uppercase tracking-wide mb-2">
              Quick check {placementIndex + 1} / {placement.length}
            </p>
            <div className="rounded-3xl bg-midnight-800 ring-1 ring-white/10 p-8 shadow-glow">
              <h2 className="font-display font-extrabold text-4xl text-cream mb-7">
                {placement[placementIndex].question.prompt}
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {placement[placementIndex].question.options.map((opt) => (
                  <motion.button
                    key={opt}
                    onClick={() => answerPlacement(opt)}
                    className="rounded-2xl bg-midnight-700 hover:bg-midnight-700/70 py-4 font-display font-bold text-xl text-cream"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {opt}
                  </motion.button>
                ))}
              </div>
            </div>
            <p className="text-cream/30 text-xs font-body mt-4">No pressure \u2014 this just helps us calibrate.</p>
          </motion.div>
        )}

        {step === 'result' && finalBand && grade && (
          <motion.div
            key="result"
            className="relative z-10 w-full max-w-md text-center"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <DjLeo state="happy" size={150} className="mx-auto mb-4" />
            <h1 className="font-display font-extrabold text-3xl text-cream mb-2">You're all set!</h1>
            <p className="text-cream/60 font-body mb-8">
              We'll start you off with questions tuned to your level \u2014 it'll adjust as you go.
            </p>
            <motion.button
              onClick={() => onComplete(grade, finalBand)}
              className="rounded-xl bg-magenta-500 px-8 py-3.5 font-display font-bold text-cream shadow-glow"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
            >
              Let's go
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
