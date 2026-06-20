import { useCallback, useEffect, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { GradeBand, ProgressState, StemId } from '../types';
import { STEM_ORDER, emptySongProgress } from '../types';
import type { ConceptId } from '../data/khanAcademy';

// Each signed-in account gets its OWN progress, cached locally under a key derived
// from that account's user id so multiple concurrently-signed-in accounts on one
// device never see or overwrite each other's data. When a real Supabase client is
// available (account is cloud-backed, not a local mock), every mutation also syncs
// to Postgres, where Row Level Security enforces the same isolation server-side.

function progressKey(userId: string) {
  return `mathdj_progress_v3_${userId}`;
}

const defaultProgress: ProgressState = {
  grade: null,
  band: null,
  songs: {},
  bestScore: 0,
  levelsCompleted: 0,
  totalCorrect: 0,
  totalAnswered: 0,
  conceptStats: {},
};

function read(userId: string): ProgressState {
  try {
    const raw = localStorage.getItem(progressKey(userId));
    if (!raw) return { ...defaultProgress };
    const parsed = JSON.parse(raw) as ProgressState;
    return { ...defaultProgress, ...parsed };
  } catch {
    return { ...defaultProgress };
  }
}

function write(userId: string, value: ProgressState) {
  localStorage.setItem(progressKey(userId), JSON.stringify(value));
}

/** A concept is flagged for remediation once a player has missed it this many times. */
export const REMEDIATION_THRESHOLD = 3;

export function useProgress(userId: string | null, client: SupabaseClient | null) {
  const [progress, setProgress] = useState<ProgressState>(() => (userId ? read(userId) : { ...defaultProgress }));
  const [loadedAccount, setLoadedAccount] = useState<string | null>(userId);

  // Reload local cache whenever the active account changes. This is React's
  // documented "adjusting state when a prop changes" pattern: compare against
  // state (not a ref) during render, and call setState conditionally so it only
  // ever fires on an actual account switch, never as a render loop.
  if (loadedAccount !== userId) {
    setLoadedAccount(userId);
    setProgress(userId ? read(userId) : { ...defaultProgress });
  }

  // Persist to local cache on every change.
  useEffect(() => {
    if (userId) write(userId, progress);
  }, [userId, progress]);

  // Pull from Supabase whenever the account (or its client) changes, then merge
  // (cloud wins on conflicting totals since it's the source of truth across
  // devices). `cancelled` guards against a stale response landing after a
  // subsequent account switch.
  useEffect(() => {
    if (!userId || !client) return;
    let cancelled = false;

    (async () => {
      const [{ data: progressRow }, { data: songRows }, { data: conceptRows }] = await Promise.all([
        client.from('progress').select('*').eq('user_id', userId).maybeSingle(),
        client.from('song_progress').select('*').eq('user_id', userId),
        client.from('concept_stats').select('*').eq('user_id', userId),
      ]);
      if (cancelled) return;

      setProgress((prev) => {
        const songs = { ...prev.songs };
        (songRows ?? []).forEach((row: { song_id: string; unlocked_stems: StemId[] | null; completed: boolean }) => {
          songs[row.song_id] = { unlockedStems: row.unlocked_stems ?? [], completed: row.completed };
        });
        const conceptStats = { ...prev.conceptStats };
        (conceptRows ?? []).forEach((row: { concept_id: string; correct_count: number; incorrect_count: number }) => {
          conceptStats[row.concept_id] = { correct: row.correct_count, incorrect: row.incorrect_count };
        });
        return {
          grade: progressRow?.grade ?? prev.grade,
          band: (progressRow?.band as GradeBand) ?? prev.band,
          bestScore: Math.max(progressRow?.best_score ?? 0, prev.bestScore),
          levelsCompleted: Math.max(progressRow?.levels_completed ?? 0, prev.levelsCompleted),
          totalCorrect: Math.max(progressRow?.total_correct ?? 0, prev.totalCorrect),
          totalAnswered: Math.max(progressRow?.total_answered ?? 0, prev.totalAnswered),
          songs,
          conceptStats,
        };
      });
    })();

    return () => {
      cancelled = true;
    };
  }, [userId, client]);

  const syncProgressRow = useCallback(
    (next: ProgressState) => {
      if (!userId || !client) return;
      client
        .from('progress')
        .upsert({
          user_id: userId,
          grade: next.grade,
          band: next.band,
          best_score: next.bestScore,
          levels_completed: next.levelsCompleted,
          total_correct: next.totalCorrect,
          total_answered: next.totalAnswered,
          updated_at: new Date().toISOString(),
        })
        .then(() => {});
    },
    [userId, client]
  );

  const setGradeAndBand = useCallback(
    (grade: number, band: GradeBand) => {
      setProgress((prev) => {
        const next = { ...prev, grade, band };
        syncProgressRow(next);
        return next;
      });
    },
    [syncProgressRow]
  );

  const getSongProgress = useCallback(
    (songId: string): ReturnType<typeof emptySongProgress> => progress.songs[songId] ?? emptySongProgress(),
    [progress.songs]
  );

  const unlockNextStemForSong = useCallback(
    (songId: string): StemId | null => {
      let unlocked: StemId | null = null;
      setProgress((prev) => {
        const current = prev.songs[songId] ?? emptySongProgress();
        const next = STEM_ORDER.find((s) => !current.unlockedStems.includes(s));
        if (!next) return prev;
        unlocked = next;
        const nextUnlocked = [...current.unlockedStems, next];
        const completed = nextUnlocked.length >= STEM_ORDER.length;
        const songProgress = { unlockedStems: nextUnlocked, completed };

        if (userId && client) {
          client
            .from('song_progress')
            .upsert({
              user_id: userId,
              song_id: songId,
              unlocked_stems: nextUnlocked,
              completed,
              updated_at: new Date().toISOString(),
            })
            .then(() => {});
        }

        return { ...prev, songs: { ...prev.songs, [songId]: songProgress } };
      });
      return unlocked;
    },
    [userId, client]
  );

  /** Records an answer, optionally tagged with the Khan-Academy-mapped concept it
   * tested, so we can detect "keeps getting this concept wrong" and surface
   * remediation. Returns whether this concept just crossed the remediation threshold. */
  const recordAnswer = useCallback(
    (correct: boolean, concept?: ConceptId): boolean => {
      let justCrossedThreshold = false;
      setProgress((prev) => {
        const conceptStats = { ...prev.conceptStats };
        if (concept) {
          const stat = conceptStats[concept] ?? { correct: 0, incorrect: 0 };
          const nextStat = correct
            ? { ...stat, correct: stat.correct + 1 }
            : { ...stat, incorrect: stat.incorrect + 1 };
          conceptStats[concept] = nextStat;

          if (!correct && nextStat.incorrect === REMEDIATION_THRESHOLD) {
            justCrossedThreshold = true;
          }

          if (userId && client) {
            client
              .from('concept_stats')
              .upsert({
                user_id: userId,
                concept_id: concept,
                correct_count: nextStat.correct,
                incorrect_count: nextStat.incorrect,
                last_missed_at: correct ? undefined : new Date().toISOString(),
                updated_at: new Date().toISOString(),
              })
              .then(() => {});
          }
        }

        const next = {
          ...prev,
          totalAnswered: prev.totalAnswered + 1,
          totalCorrect: prev.totalCorrect + (correct ? 1 : 0),
          conceptStats,
        };
        syncProgressRow(next);
        return next;
      });
      return justCrossedThreshold;
    },
    [userId, client, syncProgressRow]
  );

  const completeLevel = useCallback(
    (score: number) => {
      setProgress((prev) => {
        const next = {
          ...prev,
          levelsCompleted: prev.levelsCompleted + 1,
          bestScore: Math.max(prev.bestScore, score),
        };
        syncProgressRow(next);
        return next;
      });
    },
    [syncProgressRow]
  );

  /** Concepts the player has missed at least REMEDIATION_THRESHOLD times --
   * candidates for "let's review this on Khan Academy" prompts. */
  const strugglingConcepts = (
    Object.entries(progress.conceptStats) as [ConceptId, { correct: number; incorrect: number }][]
  )
    .filter(([, stat]) => stat.incorrect >= REMEDIATION_THRESHOLD)
    .map(([concept]) => concept);

  const completedSongIds = Object.entries(progress.songs)
    .filter(([, s]) => s.completed)
    .map(([id]) => id);

  return {
    progress,
    setGradeAndBand,
    getSongProgress,
    unlockNextStemForSong,
    recordAnswer,
    completeLevel,
    completedSongIds,
    strugglingConcepts,
  };
}
