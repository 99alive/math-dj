import { motion } from 'framer-motion';
import StageBackground from '../components/StageBackground';
import DjLeo from '../components/DjLeo';
import PremiumProgress from '../components/PremiumProgress';
import AccountSwitcher from '../components/AccountSwitcher';
import { albumForBand } from '../data/songs';
import { GRADE_BAND_META, STEM_ORDER } from '../types';
import type { ProgressState } from '../types';
import type { ConceptId } from '../data/khanAcademy';
import { KHAN_CONCEPTS } from '../data/khanAcademy';
import type { StoredAccount } from '../utils/useAccounts';

interface HomePageProps {
  accounts: StoredAccount[];
  activeAccountId: string | null;
  progress: ProgressState;
  strugglingConcepts: ConceptId[];
  onOpenAlbum: () => void;
  onOpenLibrary: () => void;
  onOpenLeaderboard: () => void;
  onSwitchAccount: (userId: string) => void;
  onAddAccount: () => void;
  onSignOutAccount: (userId: string) => void;
}

export default function HomePage({
  accounts,
  activeAccountId,
  progress,
  strugglingConcepts,
  onOpenAlbum,
  onOpenLibrary,
  onOpenLeaderboard,
  onSwitchAccount,
  onAddAccount,
  onSignOutAccount,
}: HomePageProps) {
  const profile = accounts.find((a) => a.userId === activeAccountId);
  const accuracy = progress.totalAnswered > 0 ? (progress.totalCorrect / progress.totalAnswered) * 100 : 0;
  const band = progress.band ?? 'g1_2';
  const album = albumForBand(band);
  const completedCount = Object.values(progress.songs).filter((s) => s.completed).length;
  const totalStemsUnlocked = Object.values(progress.songs).reduce((sum, s) => sum + s.unlockedStems.length, 0);

  if (!profile) return null;

  return (
    <div className="relative min-h-screen overflow-hidden">
      <StageBackground />

      <div className="relative z-10 max-w-4xl mx-auto px-6 pt-14 pb-20">
        <motion.div
          className="flex items-center justify-between mb-10 flex-wrap gap-4"
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-5">
            <AccountSwitcher
              accounts={accounts}
              activeId={activeAccountId}
              onSwitch={onSwitchAccount}
              onAddAccount={onAddAccount}
              onSignOutAccount={onSignOutAccount}
            />
            <div>
              <p className="text-cyan-300/80 font-body text-sm">Welcome back,</p>
              <h1 className="font-display font-extrabold text-3xl text-cream">{profile.displayName}</h1>
              {progress.band && (
                <p className="text-cream/40 font-body text-xs mt-0.5">{GRADE_BAND_META[progress.band].title}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={onOpenLeaderboard} className="text-amber-400 hover:text-amber-300 font-display text-sm whitespace-nowrap">
              🏆 Leaderboard
            </button>
            <button onClick={onOpenLibrary} className="text-cyan-300/80 hover:text-cyan-300 font-display text-sm whitespace-nowrap">
              My Library →
            </button>
            <button onClick={() => onSignOutAccount(profile.userId)} className="text-cream/40 hover:text-cream/70 font-display text-sm whitespace-nowrap">
              Sign out
            </button>
          </div>
        </motion.div>

        <motion.div
          className="grid md:grid-cols-[1fr_280px] gap-6 items-stretch"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <div className="relative rounded-3xl bg-midnight-800/80 ring-1 ring-white/10 p-8 overflow-hidden">
            <div className="absolute -right-10 -top-10 opacity-90">
              <DjLeo state="idle" size={170} />
            </div>
            <p className="text-amber-400 font-display font-bold uppercase tracking-wide text-xs mb-2">Your album</p>
            <h2 className="font-display font-extrabold text-3xl text-cream mb-2 max-w-xs">{album.title}</h2>
            <p className="text-cream/60 font-body mb-8 max-w-xs">{album.description}</p>

            <motion.button
              onClick={onOpenAlbum}
              className="rounded-xl bg-magenta-500 px-7 py-3.5 font-display font-bold text-cream shadow-glow"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
            >
              {completedCount > 0 ? 'Keep Unlocking' : 'Start Unlocking'}
            </motion.button>
          </div>

          <div className="rounded-3xl bg-midnight-800/80 ring-1 ring-white/10 p-6 flex flex-col gap-5">
            <div>
              <p className="text-cream/50 text-xs font-body mb-1">Songs completed</p>
              <p className="font-mono text-3xl text-cyan-300 font-bold">{completedCount}</p>
            </div>
            <div>
              <PremiumProgress value={accuracy} label="Accuracy" color="#3DEFFF" />
            </div>
            <div>
              <p className="text-cream/50 text-xs font-body mb-1">Stems unlocked</p>
              <p className="font-mono text-2xl text-amber-400 font-bold">{totalStemsUnlocked}/{STEM_ORDER.length * album.songs.length}</p>
            </div>
          </div>
        </motion.div>

        {strugglingConcepts.length > 0 && (
          <motion.div
            className="mt-6 rounded-3xl bg-midnight-800/80 ring-1 ring-amber-400/30 p-6"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <p className="text-amber-400 font-display font-bold uppercase tracking-wide text-xs mb-3">
              📚 A few concepts to brush up on
            </p>
            <div className="space-y-2">
              {strugglingConcepts.map((c) => {
                const concept = KHAN_CONCEPTS[c];
                return (
                  <a
                    key={c}
                    href={concept.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-xl bg-midnight-700/60 hover:bg-midnight-700 px-4 py-3 transition-colors"
                  >
                    <div>
                      <p className="font-display font-bold text-cream text-sm">{concept.label}</p>
                      <p className="text-cream/50 text-xs font-body">{concept.blurb}</p>
                    </div>
                    <span className="text-cyan-300 text-xs font-display font-bold whitespace-nowrap ml-3">Review on Khan Academy →</span>
                  </a>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
