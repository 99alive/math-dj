import { useState } from 'react';
import { motion } from 'framer-motion';
import { STEM_META, STEM_ORDER, type StemId } from '../types';
import { setStemVolume, playScratch, playAirhorn } from '../audio/songEngine';
import MusicVisualizer from './MusicVisualizer';

interface LiveMixStudioProps {
  unlockedStems: StemId[];
  onClose: () => void;
  closeLabel?: string;
}

export default function LiveMixStudio({ unlockedStems, onClose, closeLabel = 'Close' }: LiveMixStudioProps) {
  const [volumes, setVolumes] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    STEM_ORDER.forEach((s) => (init[s] = unlockedStems.includes(s) ? 85 : 0));
    return init;
  });

  function handleVolume(stem: StemId, value: number) {
    setVolumes((v) => ({ ...v, [stem]: value }));
    setStemVolume(stem, value / 100);
  }

  return (
    <motion.div
      className="fixed inset-0 z-30 flex items-end sm:items-center justify-center bg-midnight-950/85 backdrop-blur-sm p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="w-full max-w-lg rounded-3xl bg-midnight-800 ring-1 ring-white/10 p-6 shadow-glowCyan"
        initial={{ y: 60, opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 220, damping: 20 }}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-bold text-cream text-lg">Live Mix</h3>
          <button onClick={onClose} className="text-cream/50 hover:text-cream font-display text-sm">
            {closeLabel} ✕
          </button>
        </div>

        <div className="rounded-2xl bg-midnight-900 ring-1 ring-white/5 mb-5 px-3 pt-3">
          <MusicVisualizer height={80} />
        </div>

        <div className="space-y-3 mb-5">
          {STEM_ORDER.map((stem) => {
            const meta = STEM_META[stem];
            const unlocked = unlockedStems.includes(stem);
            return (
              <div
                key={stem}
                className={`flex items-center gap-3 rounded-2xl px-4 py-3 ring-1 ring-white/5 ${unlocked ? '' : 'opacity-30'}`}
                style={{ background: unlocked ? `${meta.color}14` : 'rgba(255,255,255,0.02)' }}
              >
                <span className="text-2xl w-8">{unlocked ? meta.emoji : '🔒'}</span>
                <span className="font-body text-sm text-cream/80 w-20 shrink-0">{meta.label}</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={volumes[stem] ?? 0}
                  disabled={!unlocked}
                  onChange={(e) => handleVolume(stem, Number(e.target.value))}
                  className="flex-1 accent-current"
                  style={{ accentColor: meta.color }}
                />
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <motion.button
            onClick={() => playScratch()}
            className="rounded-2xl bg-midnight-700 ring-1 ring-white/10 py-3 font-display font-bold text-cream"
            whileTap={{ scale: 0.94 }}
          >
            🌀 Scratch
          </motion.button>
          <motion.button
            onClick={() => playAirhorn()}
            className="rounded-2xl bg-midnight-700 ring-1 ring-white/10 py-3 font-display font-bold text-cream"
            whileTap={{ scale: 0.94 }}
          >
            📯 Air Horn
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
