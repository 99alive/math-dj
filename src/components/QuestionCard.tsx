import { motion } from 'framer-motion';
import { useState } from 'react';
import type { Question } from '../utils/curriculum';
import ParticleBurst from './ParticleBurst';

interface QuestionCardProps {
  question: Question;
  onAnswer: (correct: boolean) => void;
}

export default function QuestionCard({ question, onAnswer }: QuestionCardProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const [shake, setShake] = useState(false);
  const [burst, setBurst] = useState(false);

  function handlePick(opt: number) {
    if (selected !== null) return;
    setSelected(opt);
    const correct = opt === question.answer;
    if (correct) {
      setBurst(true);
    } else {
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
    setTimeout(() => onAnswer(correct), correct ? 700 : 900);
  }

  return (
    <motion.div
      key={question.prompt}
      className="relative rounded-3xl bg-midnight-800 ring-1 ring-white/10 p-8 max-w-md w-full shadow-glow"
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={shake ? { x: [0, -10, 10, -8, 8, 0] } : { opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 200, damping: 18 }}
    >
      <ParticleBurst active={burst} />
      <h2 className="font-display font-extrabold text-5xl text-cream text-center mb-8">
        {question.prompt}
      </h2>

      <div className="grid grid-cols-2 gap-3">
        {question.options.map((opt) => {
          const isSelected = selected === opt;
          const isCorrect = opt === question.answer;
          let bg = 'bg-midnight-700 hover:bg-midnight-700/70';
          if (selected !== null && isSelected) {
            bg = isCorrect ? 'bg-emerald-500' : 'bg-rose-600';
          } else if (selected !== null && isCorrect) {
            bg = 'bg-emerald-500/60';
          }
          return (
            <motion.button
              key={opt}
              onClick={() => handlePick(opt)}
              disabled={selected !== null}
              className={`rounded-2xl py-4 font-display font-bold text-2xl text-cream transition-colors ${bg}`}
              whileHover={selected === null ? { scale: 1.04 } : {}}
              whileTap={selected === null ? { scale: 0.95 } : {}}
            >
              {opt}
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}
