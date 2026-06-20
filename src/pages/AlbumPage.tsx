import { motion } from 'framer-motion';
import StageBackground from '../components/StageBackground';
import { albumForBand } from '../data/songs';
import { STEM_ORDER } from '../types';
import type { GradeBand, ProgressState } from '../types';

interface AlbumPageProps {
  band: GradeBand;
  progress: ProgressState;
  onPickSong: (songId: string) => void;
  onBack: () => void;
  onOpenLibrary: () => void;
}

export default function AlbumPage({ band, progress, onPickSong, onBack, onOpenLibrary }: AlbumPageProps) {
  const album = albumForBand(band);

  return (
    <div className="relative min-h-screen overflow-hidden">
      <StageBackground />
      <div className="relative z-10 max-w-3xl mx-auto px-6 pt-12 pb-20">
        <div className="flex items-center justify-between mb-8">
          <button onClick={onBack} className="text-cream/50 hover:text-cream font-display text-sm">
            ← Home
          </button>
          <button onClick={onOpenLibrary} className="text-cyan-300/80 hover:text-cyan-300 font-display text-sm">
            My Library →
          </button>
        </div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-amber-400 font-display font-bold uppercase tracking-wide text-xs mb-2">Album</p>
          <h1 className="font-display font-extrabold text-4xl text-cream mb-2">{album.title}</h1>
          <p className="text-cream/60 font-body mb-10 max-w-md">{album.description}</p>
        </motion.div>

        <div className="grid sm:grid-cols-2 gap-5">
          {album.songs.map((song, i) => {
            const songProg = progress.songs[song.id];
            const unlockedCount = songProg?.unlockedStems.length ?? 0;
            const completed = songProg?.completed ?? false;
            return (
              <motion.button
                key={song.id}
                onClick={() => onPickSong(song.id)}
                className="text-left rounded-3xl bg-midnight-800/80 ring-1 ring-white/10 p-6 hover:ring-white/20 transition-all"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.08 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-3xl">{completed ? '🎉' : '🎵'}</span>
                  {completed && (
                    <span className="text-[10px] font-display font-bold text-emerald-400 bg-emerald-400/10 rounded-full px-2 py-1">
                      COMPLETE
                    </span>
                  )}
                </div>
                <h3 className="font-display font-extrabold text-xl text-cream mb-1">{song.title}</h3>
                <p className="text-cream/40 font-body text-xs mb-4">{song.vibe} · {song.bpm} BPM</p>

                <div className="flex gap-1.5">
                  {STEM_ORDER.map((stem, si) => (
                    <div
                      key={stem}
                      className={`h-1.5 flex-1 rounded-full ${si < unlockedCount ? 'bg-magenta-500' : 'bg-white/10'}`}
                    />
                  ))}
                </div>
                <p className="text-cream/40 font-body text-[11px] mt-2">{unlockedCount}/5 stems unlocked</p>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
