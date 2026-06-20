import { useEffect, useMemo, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { mulberry32 } from '../data/musicTheory';
import type { ProgressState } from '../types';

export interface LeaderboardEntry {
  id: string;
  name: string;
  emoji: string;
  score: number;
  isPlayer: boolean;
  isBot: boolean;
}

// A mixed roster: a couple of strong bots, a few middling ones, and a couple of
// genuinely beatable ones -- so the board never feels unbeatable for a player who
// just started, and never feels pointless for a player who's been at it a while.
const BOTS = [
  { id: 'bot-nova', name: 'DJ Nova', emoji: '🌟', tier: 'strong' as const },
  { id: 'bot-comet', name: 'Beat Comet', emoji: '☄️', tier: 'strong' as const },
  { id: 'bot-ninja', name: 'Beat Ninja', emoji: '🥷', tier: 'mid' as const },
  { id: 'bot-pixel', name: 'Pixel Pulse', emoji: '🕹️', tier: 'mid' as const },
  { id: 'bot-glow', name: 'DJ Glow', emoji: '💡', tier: 'mid' as const },
  { id: 'bot-rex', name: 'Rhythm Rex', emoji: '🦖', tier: 'weak' as const },
  { id: 'bot-spark', name: 'Spark Plug', emoji: '⚡', tier: 'weak' as const },
  { id: 'bot-coral', name: 'DJ Coral', emoji: '🐚', tier: 'weak' as const },
];

const TIER_RANGE: Record<'strong' | 'mid' | 'weak', [number, number]> = {
  strong: [90, 150],
  mid: [40, 90],
  weak: [10, 45],
};

// Bots "play" in the background: their score is a deterministic function of
// the current day plus a per-bot seed, so it slowly climbs day over day
// without needing a server. Each tier has its own range so "weak" bots stay
// genuinely catchable instead of slowly drifting up into "strong" territory.
function botScore(seedBase: number, dayIndex: number, tier: 'strong' | 'mid' | 'weak'): number {
  const rng = mulberry32(seedBase);
  const [min, max] = TIER_RANGE[tier];
  let score = min + Math.floor(rng() * (max - min));
  for (let d = 0; d < dayIndex; d++) {
    // Small daily drift, capped so weak bots never escape their lane.
    score = Math.min(max, score + Math.floor(rng() * 6));
  }
  return score;
}

export function playerScore(progress: ProgressState): number {
  const completedSongs = Object.values(progress.songs).filter((s) => s.completed).length;
  const totalStems = Object.values(progress.songs).reduce((sum, s) => sum + s.unlockedStems.length, 0);
  return progress.totalCorrect * 4 + totalStems * 8 + completedSongs * 40;
}

function botEntries(): LeaderboardEntry[] {
  const dayIndex = Math.floor(Date.now() / 86400000) % 40; // cycles so bots don't run away forever
  return BOTS.map((bot, i) => ({
    id: bot.id,
    name: bot.name,
    emoji: bot.emoji,
    score: botScore(i * 7919 + 13, dayIndex, bot.tier),
    isPlayer: false,
    isBot: true,
  }));
}

interface RealRow {
  user_id: string;
  display_name: string | null;
  avatar_url: string | null;
  total_correct: number | null;
  completed_songs: number | null;
  unlocked_stems: number | null;
}

function scoreFromRow(row: RealRow): number {
  return (row.total_correct ?? 0) * 4 + (row.unlocked_stems ?? 0) * 8 + (row.completed_songs ?? 0) * 40;
}

/**
 * Real, cross-device leaderboard: pulls every signed-up player's score from the
 * `leaderboard_entries` view (see supabase/schema.sql) and ranks them alongside a
 * mixed roster of bots, so the board is never empty or impossible to climb even
 * before many real players have joined.
 *
 * Falls back to bots + the local player only when no Supabase client is available
 * (local demo mode, or not yet configured) -- same behavior as before.
 */
export function useLeaderboard(
  progress: ProgressState,
  playerName: string,
  playerId: string | null,
  client: SupabaseClient | null
): { entries: LeaderboardEntry[]; loading: boolean } {
  const [realEntries, setRealEntries] = useState<LeaderboardEntry[] | null>(null);
  const [loadedFor, setLoadedFor] = useState<SupabaseClient | null>(client);

  // Reset cleanly whenever the client identity changes (e.g. account switch, or
  // Supabase going from configured to unconfigured). Compared against state, not
  // a ref, and only fires conditionally -- React's documented pattern for
  // "adjusting state when a prop changes" without a render loop.
  if (loadedFor !== client) {
    setLoadedFor(client);
    setRealEntries(null);
  }

  // Loading is true whenever we have a client but haven't resolved a result for it
  // yet -- derived from existing state rather than tracked separately, since the
  // moment `loadedFor === client` and `realEntries` is still null IS the loading
  // state by definition.
  const loading = client !== null && realEntries === null;

  useEffect(() => {
    if (!client) return;
    let cancelled = false;

    client
      .from('leaderboard_entries')
      .select('user_id, display_name, avatar_url, total_correct, completed_songs, unlocked_stems')
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error || !data) {
          setRealEntries([]);
          return;
        }
        const rows = data as RealRow[];
        setRealEntries(
          rows
            .filter((row) => row.user_id !== playerId) // the live player entry is added separately, with live local state
            .map((row) => ({
              id: `real-${row.user_id}`,
              name: row.display_name || 'DJ Player',
              emoji: '🎧',
              score: scoreFromRow(row),
              isPlayer: false,
              isBot: false,
            }))
        );
      });

    return () => {
      cancelled = true;
    };
  }, [client, playerId]);

  const entries = useMemo(() => {
    const all: LeaderboardEntry[] = [...botEntries(), ...(realEntries ?? [])];

    all.push({
      id: 'player',
      name: playerName || 'You',
      emoji: '🎧',
      score: playerScore(progress),
      isPlayer: true,
      isBot: false,
    });

    return all.sort((a, b) => b.score - a.score);
  }, [progress, playerName, realEntries]);

  return { entries, loading };
}