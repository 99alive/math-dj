import { motion } from 'framer-motion';
import type { SupabaseClient } from '@supabase/supabase-js';
import StageBackground from '../components/StageBackground';
import { useLeaderboard } from '../store/useLeaderboard';
import type { PlayerProfile, ProgressState } from '../types';

interface LeaderboardPageProps {
  profile: PlayerProfile;
  progress: ProgressState;
  playerId: string | null;
  client: SupabaseClient | null;
  onBack: () => void;
}

export default function LeaderboardPage({ profile, progress, playerId, client, onBack }: LeaderboardPageProps) {
  const { entries, loading } = useLeaderboard(progress, profile.name, playerId, client);
  const playerRank = entries.findIndex((e) => e.isPlayer) + 1;
  const hasRealPlayers = entries.some((e) => !e.isBot && !e.isPlayer);

  return (
    <div className="relative min-h-screen overflow-hidden">
      <StageBackground />
      <div className="relative z-10 max-w-2xl mx-auto px-6 pt-12 pb-20">
        <button onClick={onBack} className="text-cream/50 hover:text-cream font-display text-sm mb-8 block">
          ← Home
        </button>

        <h1 className="font-display font-extrabold text-4xl text-cream mb-2">Leaderboard</h1>
        <p className="text-cream/60 font-body mb-2">
          {client
            ? "You're racing real players and a crew of AI DJs \u2014 keep unlocking to climb the charts."
            : "You're racing a crew of AI DJs \u2014 keep unlocking to climb the charts."}
        </p>
        <p className="text-cream/30 font-body text-xs mb-10">
          {client
            ? hasRealPlayers
              ? 'Live scores from every signed-up player, plus some AI DJs to keep things lively.'
              : "No other players have signed up yet \u2014 you're racing the AI DJs for now."
            : 'Local leaderboard on this device only.'}
        </p>

        <motion.div
          className="rounded-3xl bg-midnight-800/80 ring-1 ring-white/10 overflow-hidden"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {loading && (
            <div className="px-6 py-5 text-cream/40 font-body text-sm">Loading other players…</div>
          )}
          {entries.map((entry, i) => (
            <motion.div
              key={entry.id}
              className={`flex items-center gap-4 px-6 py-4 ${
                entry.isPlayer ? 'bg-magenta-500/15 ring-1 ring-magenta-500/40' : i % 2 === 0 ? 'bg-white/[0.02]' : ''
              }`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <span className="font-mono font-bold text-cream/40 w-6 text-center">
                {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
              </span>
              <span className="text-2xl">{entry.emoji}</span>
              <span className={`font-display font-bold flex-1 ${entry.isPlayer ? 'text-magenta-400' : 'text-cream/80'}`}>
                {entry.name}
                {entry.isPlayer && <span className="text-xs text-cream/40 font-body ml-2">(you)</span>}
                {!entry.isPlayer && !entry.isBot && <span className="text-xs text-cyan-300/60 font-body ml-2">player</span>}
              </span>
              <span className="font-mono font-bold text-cyan-300">{entry.score}</span>
            </motion.div>
          ))}
        </motion.div>

        <p className="text-center text-cream/40 font-body text-sm mt-6">
          You're ranked <span className="text-amber-400 font-bold">#{playerRank}</span> of {entries.length}
        </p>
      </div>
    </div>
  );
}