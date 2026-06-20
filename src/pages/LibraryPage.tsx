import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import StageBackground from '../components/StageBackground';
import LiveMixStudio from '../components/LiveMixStudio';
import { ALBUMS, findSong } from '../data/songs';
import { loadSong, stopSong } from '../audio/songEngine';
import { STEM_ORDER } from '../types';

interface LibraryPageProps {
  completedSongIds: string[];
  onBack: () => void;
}

export default function LibraryPage({ completedSongIds, onBack }: LibraryPageProps) {
  const [playingId, setPlayingId] = useState<string | null>(null);

  const unlockedSongs = ALBUMS.flatMap((a) => a.songs.filter((s) => completedSongIds.includes(s.id)).map((s) => ({ ...s, album: a.title })));

  async function play(songId: string) {
    const found = findSong(songId);
    if (!found) return;
    await loadSong(found.song, STEM_ORDER);
    setPlayingId(songId);
  }

  function stop() {
    stopSong();
    setPlayingId(null);
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      <StageBackground />
      <div className="relative z-10 max-w-3xl mx-auto px-6 pt-12 pb-20">
        <button onClick={onBack} className="text-cream/50 hover:text-cream font-display text-sm mb-8 block">
          ← Home
        </button>

        <h1 className="font-display font-extrabold text-4xl text-cream mb-2">My Library</h1>
        <p className="text-cream/60 font-body mb-10">Every song you've fully unlocked. Play the whole thing, mix it your way.</p>

        {unlockedSongs.length === 0 && (
          <div className="rounded-3xl bg-midnight-800/60 ring-1 ring-white/10 p-10 text-center">
            <p className="text-cream/50 font-body">No songs unlocked yet \u2014 finish a lesson to add your first track.</p>
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-5">
          {unlockedSongs.map((song, i) => (
            <motion.button
              key={song.id}
              onClick={() => play(song.id)}
              className="text-left rounded-3xl bg-midnight-800/80 ring-1 ring-white/10 p-6 hover:ring-white/20"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <p className="text-cyan-300/60 font-display text-xs uppercase tracking-wide mb-2">{song.album}</p>
              <h3 className="font-display font-extrabold text-xl text-cream mb-1">{song.title}</h3>
              <p className="text-cream/40 font-body text-xs">{song.vibe} · {song.bpm} BPM</p>
              <p className="text-magenta-400 font-display font-bold text-sm mt-4">▶ Play full track</p>
            </motion.button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {playingId && <LiveMixStudio unlockedStems={STEM_ORDER} onClose={stop} closeLabel="Stop" />}
      </AnimatePresence>
    </div>
  );
}
