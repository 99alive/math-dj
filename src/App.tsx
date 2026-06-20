import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import LoginPage from './pages/LoginPage';
import OnboardingPage from './pages/OnboardingPage';
import HomePage from './pages/HomePage';
import AlbumPage from './pages/AlbumPage';
import LessonPage from './pages/LessonPage';
import ConcertPage from './pages/ConcertPage';
import LibraryPage from './pages/LibraryPage';
import LeaderboardPage from './pages/LeaderboardPage';
import { useAccounts } from './utils/useAccounts';
import { useProgress } from './store/useGameStore';
import type { GradeBand } from './types';

type Screen = 'login' | 'onboarding' | 'home' | 'album' | 'lesson' | 'concert' | 'library' | 'leaderboard';

const TOTAL_QUESTIONS = 10;

function App() {
  const { accounts, activeAccount, activeClient, signInWithEmail, signInWithGoogle, switchAccount, signOutAccount } = useAccounts();
  const {
    progress,
    setGradeAndBand,
    unlockNextStemForSong,
    recordAnswer,
    completeLevel,
    completedSongIds,
    strugglingConcepts,
  } = useProgress(activeAccount?.userId ?? null, activeClient);

  const [screen, setScreen] = useState<Screen>(activeAccount ? (progress.band ? 'home' : 'onboarding') : 'login');
  const [activeSongId, setActiveSongId] = useState<string | null>(null);
  const [lastScore, setLastScore] = useState(0);
  const [lastBeatAi, setLastBeatAi] = useState(false);

  async function handleSignInWithEmail(email: string, password: string, mode: 'signin' | 'signup', displayName?: string) {
    const result = await signInWithEmail(email, password, mode, displayName);
    if (result.ok) setScreen('onboarding');
    return result;
  }

  async function handleSignInWithGoogle() {
    return signInWithGoogle();
  }

  function handleSwitchAccount(userId: string) {
    switchAccount(userId);
    setActiveSongId(null);
    setScreen('home'); // band-check below will redirect to onboarding if needed
  }

  function handleAddAccount() {
    setScreen('login');
  }

  function handleSignOutAccount(userId: string) {
    const wasActive = activeAccount?.userId === userId;
    signOutAccount(userId);
    if (wasActive) {
      setActiveSongId(null);
      setScreen('login');
    }
  }

  function handleOnboardingComplete(grade: number, band: GradeBand) {
    setGradeAndBand(grade, band);
    setScreen('home');
  }

  function handlePickSong(songId: string) {
    setActiveSongId(songId);
    setScreen('lesson');
  }

  function handleLevelComplete(score: number, beatAi: boolean) {
    setLastScore(score);
    setLastBeatAi(beatAi);
    completeLevel(score);
    setScreen('concert');
  }

  const songProgress = activeSongId ? progress.songs[activeSongId] : undefined;

  // If we're on 'home' for an account that hasn't picked a grade band yet, send them
  // to onboarding instead (covers both fresh sign-ups and switching to an account
  // that was never fully set up).
  //
  // If we're still sitting on 'login' but an account has since become active, move
  // forward automatically. This covers the OAuth redirect case: `screen`'s initial
  // value is computed once on mount, before Supabase has finished parsing the
  // session out of the redirect URL, so it locks in as 'login' even though the
  // account shows up moments later. Without this check, the person would be stuck
  // looking at the login screen despite actually being signed in, until a manual
  // refresh re-ran everything with the account already in localStorage.
  const effectiveScreen: Screen =
    screen === 'home' && activeAccount && !progress.band
      ? 'onboarding'
      : screen === 'login' && activeAccount
        ? progress.band
          ? 'home'
          : 'onboarding'
        : screen;

  return (
    <AnimatePresence mode="wait">
      {effectiveScreen === 'login' && (
        <motion.div key="login" exit={{ opacity: 0 }}>
          <LoginPage
            accounts={accounts}
            onSwitchAccount={handleSwitchAccount}
            onSignInWithEmail={handleSignInWithEmail}
            onSignInWithGoogle={handleSignInWithGoogle}
            onRemoveAccount={signOutAccount}
          />
        </motion.div>
      )}

      {effectiveScreen === 'onboarding' && activeAccount && (
        <motion.div key="onboarding" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <OnboardingPage onComplete={handleOnboardingComplete} />
        </motion.div>
      )}

      {effectiveScreen === 'home' && activeAccount && (
        <motion.div key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <HomePage
            accounts={accounts}
            activeAccountId={activeAccount.userId}
            progress={progress}
            strugglingConcepts={strugglingConcepts}
            onOpenAlbum={() => setScreen('album')}
            onOpenLibrary={() => setScreen('library')}
            onOpenLeaderboard={() => setScreen('leaderboard')}
            onSwitchAccount={handleSwitchAccount}
            onAddAccount={handleAddAccount}
            onSignOutAccount={handleSignOutAccount}
          />
        </motion.div>
      )}

      {effectiveScreen === 'album' && progress.band && (
        <motion.div key="album" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <AlbumPage
            band={progress.band}
            progress={progress}
            onPickSong={handlePickSong}
            onBack={() => setScreen('home')}
            onOpenLibrary={() => setScreen('library')}
          />
        </motion.div>
      )}

      {effectiveScreen === 'lesson' && activeSongId && progress.band && (
        <motion.div key="lesson" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <LessonPage
            songId={activeSongId}
            band={progress.band}
            unlockedStems={songProgress?.unlockedStems ?? []}
            onRecordAnswer={recordAnswer}
            onUnlockStem={() => unlockNextStemForSong(activeSongId)}
            onComplete={handleLevelComplete}
            onExit={() => setScreen('album')}
          />
        </motion.div>
      )}

      {effectiveScreen === 'concert' && activeSongId && (
        <motion.div key="concert" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <ConcertPage
            songId={activeSongId}
            score={lastScore}
            totalQuestions={TOTAL_QUESTIONS}
            beatAi={lastBeatAi}
            progress={progress}
            onReplay={() => setScreen('lesson')}
            onHome={() => setScreen('home')}
          />
        </motion.div>
      )}

      {effectiveScreen === 'library' && (
        <motion.div key="library" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <LibraryPage completedSongIds={completedSongIds} onBack={() => setScreen('home')} />
        </motion.div>
      )}

      {effectiveScreen === 'leaderboard' && activeAccount && (
        <motion.div key="leaderboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <LeaderboardPage
            profile={{ name: activeAccount.displayName, photoUrl: activeAccount.avatarUrl, loggedIn: true }}
            progress={progress}
            playerId={activeAccount.userId}
            client={activeClient}
            onBack={() => setScreen('home')}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default App;