import { useState, useCallback, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import StageBackground from '../components/StageBackground';
import DjLeo, { type LeoState } from '../components/DjLeo';
import QuestionCard from '../components/QuestionCard';
import PremiumProgress from '../components/PremiumProgress';
import LiveMixStudio from '../components/LiveMixStudio';
import UnlockReveal from '../components/UnlockReveal';
import { generateCurriculumQuestion, type Question } from '../utils/curriculum';
import { loadSong, unlockStemLive, playCorrect, playWrong, playUnlockFanfare, stopSong } from '../audio/songEngine';
import { findSong } from '../data/songs';
import type { GradeBand, StemId } from '../types';
import { STEM_ORDER } from '../types';
import type { ConceptId } from '../data/khanAcademy';
import { KHAN_CONCEPTS } from '../data/khanAcademy';

const TOTAL_QUESTIONS = STEM_ORDER.length * 2;
const AI_NAME = 'DJ Nova';
const AI_EMOJI = '🌟';

interface LessonPageProps {
  songId: string;
  band: GradeBand;
  unlockedStems: StemId[];
  onRecordAnswer: (correct: boolean, concept?: ConceptId) => boolean;
  onUnlockStem: () => StemId | null;
  onComplete: (score: number, beatAi: boolean) => void;
  onExit: () => void;
}

const leoLines = {
  correct: ['Awesome mix!', 'Nice drop!', 'You\u2019re on fire!', 'That\u2019s the beat!'],
  incorrect: ['Let\u2019s try that again!', 'Almost! Keep grooving.', 'No worries, next one!'],
};

export default function LessonPage({
  songId,
  band,
  unlockedStems,
  onRecordAnswer,
  onUnlockStem,
  onComplete,
  onExit,
}: LessonPageProps) {
  const found = findSong(songId);
  const [question, setQuestion] = useState<Question>(() => generateCurriculumQuestion(band, 0));
  const [answeredCount, setAnsweredCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [leoState, setLeoState] = useState<LeoState>('idle');
  const [leoLine, setLeoLine] = useState('Let\u2019s warm up the crowd!');
  const [showStudio, setShowStudio] = useState(false);
  const [revealStem, setRevealStem] = useState<StemId | null>(null);
  const [remediationConcept, setRemediationConcept] = useState<ConceptId | null>(null);
  const liveUnlocked = useRef<StemId[]>(unlockedStems);
  const finishedRef = useRef(false);

  // --- AI racer: ticks on its own timer, independent of the player's pace ---
  const [aiProgress, setAiProgress] = useState(0);
  const [aiFinished, setAiFinished] = useState(false);
  const [playerFinishedFirst, setPlayerFinishedFirst] = useState<boolean | null>(null);

  useEffect(() => {
    if (found) {
      loadSong(found.song, unlockedStems);
      liveUnlocked.current = unlockedStems;
    }
    return () => {
      stopSong();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // AI answers roughly every 2.2-3.4s, slightly randomized so the race feels alive
    const interval = setInterval(() => {
      setAiProgress((p) => {
        if (p >= TOTAL_QUESTIONS || finishedRef.current) return p;
        const next = p + 1;
        if (next >= TOTAL_QUESTIONS) setAiFinished(true);
        return next;
      });
    }, 2200 + Math.random() * 1200);
    return () => clearInterval(interval);
  }, []);

  const handleAnswer = useCallback(
    async (correct: boolean) => {
      const justCrossedThreshold = onRecordAnswer(correct, question.concept);
      const nextAnswered = answeredCount + 1;
      setAnsweredCount(nextAnswered);

      if (justCrossedThreshold) {
        setRemediationConcept(question.concept);
      }

      if (correct) {
        const nextCorrect = correctCount + 1;
        setCorrectCount(nextCorrect);
        setLeoState('happy');
        setLeoLine(leoLines.correct[Math.floor(Math.random() * leoLines.correct.length)]);
        await playCorrect();

        const shouldUnlock = liveUnlocked.current.length < STEM_ORDER.length && nextCorrect % 2 === 0;
        if (shouldUnlock) {
          const newStem = onUnlockStem();
          if (newStem) {
            liveUnlocked.current = [...liveUnlocked.current, newStem];
            setTimeout(async () => {
              setRevealStem(newStem);
              unlockStemLive(newStem);
              await playUnlockFanfare();
              setTimeout(() => setRevealStem(null), 1600);
            }, 500);
          }
        }
        advanceOrFinish(nextAnswered, nextCorrect);
      } else {
        setLeoState('sad');
        setLeoLine(leoLines.incorrect[Math.floor(Math.random() * leoLines.incorrect.length)]);
        await playWrong();
        advanceOrFinish(nextAnswered, correctCount);
      }
    },
    [answeredCount, correctCount, onRecordAnswer, onUnlockStem, question.concept]
  );

  function advanceOrFinish(nextAnswered: number, nextCorrect: number) {
    if (nextAnswered >= TOTAL_QUESTIONS) {
      finishedRef.current = true;
      const beatAi = !aiFinished;
      setPlayerFinishedFirst(beatAi);
      setTimeout(() => onComplete(nextCorrect, beatAi), 1200);
      return;
    }
    setTimeout(() => {
      setLeoState('idle');
      const difficulty = Math.floor(nextAnswered / 4);
      setQuestion(generateCurriculumQuestion(band, difficulty));
    }, 700);
  }

  const progressPct = (answeredCount / TOTAL_QUESTIONS) * 100;
  const aiProgressPct = (aiProgress / TOTAL_QUESTIONS) * 100;

  if (!found) {
    return (
      <div className="min-h-screen flex items-center justify-center text-cream">
        Song not found.{' '}
        <button onClick={onExit} className="underline ml-2">
          Go back
        </button>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden flex flex-col items-center px-6 pt-10 pb-16">
      <StageBackground />

      <div className="relative z-10 w-full max-w-md mb-6">
        <div className="flex items-center justify-between mb-2">
          <button onClick={onExit} className="text-cream/50 hover:text-cream font-display text-sm">
            ← Exit
          </button>
          <span className="text-cream/50 font-body text-sm">
            {found.song.title} · {Math.min(answeredCount + 1, TOTAL_QUESTIONS)} / {TOTAL_QUESTIONS}
          </span>
        </div>
        <PremiumProgress value={progressPct} label="You" color="#FF3D8A" />
      </div>

      <div className="relative z-10 w-full max-w-md mb-8">
        <PremiumProgress value={aiProgressPct} label={`${AI_EMOJI} ${AI_NAME}`} color="#3DEFFF" />
        {playerFinishedFirst !== null && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`text-center text-xs font-display font-bold mt-2 ${playerFinishedFirst ? 'text-emerald-400' : 'text-amber-400'}`}
          >
            {playerFinishedFirst ? `You beat ${AI_NAME}! 🏆` : `${AI_NAME} edged you out \u2014 rematch?`}
          </motion.p>
        )}
      </div>

      <div className="relative z-10 flex flex-col items-center mb-6">
        <DjLeo state={leoState} size={120} />
        <AnimatePresence mode="wait">
          <motion.p
            key={leoLine}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="mt-2 font-display font-bold text-cyan-300"
          >
            {leoLine}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className="relative z-10 flex-1 flex items-center justify-center w-full">
        <AnimatePresence mode="wait">
          {!revealStem && (
            <QuestionCard key={`${question.prompt}-${answeredCount}`} question={question} onAnswer={handleAnswer} />
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {remediationConcept && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="relative z-10 w-full max-w-md mt-4 rounded-2xl bg-midnight-800 ring-1 ring-amber-400/40 p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-amber-400 font-display font-bold text-sm mb-1">
                  📚 Looks like {KHAN_CONCEPTS[remediationConcept].label.toLowerCase()} is tricky right now
                </p>
                <p className="text-cream/60 font-body text-xs">{KHAN_CONCEPTS[remediationConcept].blurb}</p>
              </div>
              <button onClick={() => setRemediationConcept(null)} className="text-cream/30 hover:text-cream/60 text-xs shrink-0">
                ✕
              </button>
            </div>
            <a
              href={KHAN_CONCEPTS[remediationConcept].url}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-block rounded-xl bg-amber-400/15 hover:bg-amber-400/25 px-4 py-2 text-amber-300 font-display font-bold text-xs"
            >
              Review on Khan Academy →
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setShowStudio(true)}
        className="relative z-10 mt-2 text-cyan-300/70 hover:text-cyan-300 font-display text-sm underline"
      >
        Peek at the mix
      </button>

      <UnlockReveal stem={revealStem} />

      <AnimatePresence>
        {showStudio && (
          <LiveMixStudio unlockedStems={liveUnlocked.current} onClose={() => setShowStudio(false)} closeLabel="Back to questions" />
        )}
      </AnimatePresence>
    </div>
  );
}
