import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import StageBackground from '../components/StageBackground';
import DjLeo from '../components/DjLeo';
import Confetti from '../components/Confetti';
import MusicVisualizer from '../components/MusicVisualizer';
import { loadSong, stopSong, setMasterVolume } from '../audio/songEngine';
import { ALBUMS } from '../data/songs';
import { STEM_ORDER } from '../types';
import type { ProgressState } from '../types';

interface ConcertPageProps {
  songId: string;
  score: number;
  totalQuestions: number;
  beatAi: boolean;
  progress: ProgressState;
  onReplay: () => void;
  onHome: () => void;
}

function Firework({ delay, left, top, color }: { delay: number; left: string; top: string; color: string }) {
  return (
    <motion.div
      className="absolute"
      style={{ left, top }}
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 1, 0] }}
      transition={{ duration: 1.4, repeat: Infinity, delay, repeatDelay: 2 }}
    >
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i / 12) * Math.PI * 2;
        return (
          <motion.span
            key={i}
            className="absolute w-1.5 h-1.5 rounded-full"
            style={{ background: color }}
            initial={{ x: 0, y: 0 }}
            animate={{ x: Math.cos(angle) * 60, y: Math.sin(angle) * 60, opacity: [1, 0] }}
            transition={{ duration: 1.2, delay, repeat: Infinity, repeatDelay: 2 }}
          />
        );
      })}
    </motion.div>
  );
}

export default function ConcertPage({ songId, score, totalQuestions, beatAi, progress, onReplay, onHome }: ConcertPageProps) {
  const accuracy = Math.round((score / totalQuestions) * 100);
  const [setlist, setSetlist] = useState<{ id: string; title: string }[]>([]);
  const [nowPlaying, setNowPlaying] = useState(0);

  useEffect(() => {
    // Build a 2-3 song "set" from everything fully unlocked so far, with the
    // just-finished song always opening the set.
    const allSongs = ALBUMS.flatMap((a) => a.songs);
    const completedIds = Object.entries(progress.songs)
      .filter(([, s]) => s.completed)
      .map(([id]) => id);
    const pool = allSongs.filter((s) => s.id === songId || completedIds.includes(s.id));
    const ordered = [allSongs.find((s) => s.id === songId)!, ...pool.filter((s) => s.id !== songId)].slice(0, 3);
    setSetlist(ordered.map((s) => ({ id: s.id, title: s.title })));

    let cancelled = false;
    let idx = 0;

    async function playNext() {
      if (cancelled) return;
      const songDef = allSongs.find((s) => s.id === ordered[idx].id);
      if (!songDef) return;
      setNowPlaying(idx);
      setMasterVolume(0);
      await loadSong(songDef, STEM_ORDER);
      setMasterVolume(0.95);
      idx = (idx + 1) % ordered.length;
      if (ordered.length > 1) {
        setTimeout(playNext, 9000);
      }
    }
    playNext();

    return () => {
      cancelled = true;
      stopSong();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden flex flex-col items-center justify-center px-6 py-12">
      <StageBackground variant="concert" />
      <Confetti pieces={110} />

      <Firework delay={0} left="15%" top="20%" color="#FF3D8A" />
      <Firework delay={0.6} left="80%" top="25%" color="#3DEFFF" />
      <Firework delay={1.1} left="50%" top="15%" color="#FFB23D" />

      <motion.div
        className="relative z-10 flex flex-col items-center text-center max-w-lg"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 160, damping: 16 }}
      >
        <motion.div animate={{ rotate: [-6, 6, -6], y: [0, -12, 0] }} transition={{ duration: 0.7, repeat: Infinity, ease: 'easeInOut' }}>
          <DjLeo state="dancing" size={180} />
        </motion.div>

        <motion.h1 className="font-display font-extrabold text-4xl text-cream mt-4" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          Congratulations!
        </motion.h1>
        <motion.p className="font-display text-magenta-400 font-bold text-lg mt-1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}>
          You unlocked the full track!
        </motion.p>
        <motion.p
          className={`font-display font-bold text-sm mt-1 ${beatAi ? 'text-emerald-400' : 'text-amber-400'}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.42 }}
        >
          {beatAi ? '🏆 You beat DJ Nova in the race!' : '🌟 DJ Nova finished first this time \u2014 rematch?'}
        </motion.p>

        <div className="w-full max-w-xs mt-6 rounded-2xl bg-midnight-900 ring-1 ring-white/5 px-2 pt-2">
          <MusicVisualizer height={70} />
        </div>

        {setlist.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2 justify-center">
            {setlist.map((s, i) => (
              <span
                key={s.id}
                className={`text-xs font-display font-bold rounded-full px-3 py-1.5 ${
                  i === nowPlaying ? 'bg-magenta-500 text-cream' : 'bg-midnight-700 text-cream/50'
                }`}
              >
                {i === nowPlaying ? '▶ ' : ''}{s.title}
              </span>
            ))}
          </div>
        )}

        <motion.div className="grid grid-cols-2 gap-4 mt-8 w-full" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          <Stat label="Accuracy" value={`${accuracy}%`} color="#3DEFFF" />
          <Stat label="Score" value={`${score}/${totalQuestions}`} color="#FFB23D" />
        </motion.div>

        <motion.div className="flex gap-4 mt-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
          <motion.button onClick={onReplay} className="rounded-xl bg-midnight-700 ring-1 ring-white/10 px-6 py-3 font-display font-bold text-cream" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }}>
            Play Again
          </motion.button>
          <motion.button onClick={onHome} className="rounded-xl bg-magenta-500 px-6 py-3 font-display font-bold text-cream shadow-glow" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }}>
            Back Home
          </motion.button>
        </motion.div>

        <p className="text-cream/30 text-xs font-body mt-6">Best score: {progress.bestScore}/{totalQuestions}</p>
      </motion.div>
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="rounded-2xl bg-midnight-800/80 ring-1 ring-white/10 py-4 px-2">
      <p className="font-mono text-xl font-bold" style={{ color }}>{value}</p>
      <p className="text-cream/50 text-[11px] font-body mt-1">{label}</p>
    </div>
  );
}
