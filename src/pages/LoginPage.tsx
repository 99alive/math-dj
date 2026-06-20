import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DjLeo, { type LeoState } from '../components/DjLeo';
import StageBackground from '../components/StageBackground';
import Confetti from '../components/Confetti';
import { playUnlockFanfare, ensureAudioStarted } from '../audio/songEngine';
import { supabaseIsConfigured } from '../utils/supabaseClient';
import type { StoredAccount, AuthFormResult } from '../utils/useAccounts';

interface LoginPageProps {
  accounts: StoredAccount[];
  onSwitchAccount: (userId: string) => void;
  onSignInWithEmail: (email: string, password: string, mode: 'signin' | 'signup', displayName?: string) => Promise<AuthFormResult>;
  onSignInWithGoogle: () => Promise<AuthFormResult>;
  onRemoveAccount: (userId: string) => void;
}

type Mode = 'switcher' | 'signin' | 'signup';

export default function LoginPage({ accounts, onSwitchAccount, onSignInWithEmail, onSignInWithGoogle, onRemoveAccount }: LoginPageProps) {
  const [leoState, setLeoState] = useState<LeoState>('sleeping');
  const [hasMouseMoved, setHasMouseMoved] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [signing, setSigning] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [mode, setMode] = useState<Mode>(accounts.length > 0 ? 'switcher' : 'signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function handleMove() {
      if (!hasMouseMoved) {
        setHasMouseMoved(true);
        setLeoState('waking');
        setTimeout(() => setLeoState('idle'), 900);
      }
      if (idleTimer.current) clearTimeout(idleTimer.current);
    }
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('touchstart', handleMove);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('touchstart', handleMove);
    };
  }, [hasMouseMoved]);

  useEffect(() => {
    if (hovering) setLeoState('headphones');
    else if (hasMouseMoved && !signing && !celebrating) setLeoState('idle');
  }, [hovering, hasMouseMoved, signing, celebrating]);

  async function celebrateThenGo() {
    setLeoState('happy');
    setCelebrating(true);
    await playUnlockFanfare();
    return new Promise((res) => setTimeout(res, 1500));
  }

  async function handlePickAccount(userId: string) {
    await ensureAudioStarted();
    await celebrateThenGo();
    onSwitchAccount(userId);
  }

  async function handleGoogleSignIn() {
    setFormError(null);
    setSigning(true);
    await ensureAudioStarted();
    const result = await onSignInWithGoogle();
    if (!result.ok) {
      setFormError(result.error ?? 'Could not start Google sign-in.');
      setLeoState('sad');
      setSigning(false);
    }
    // On success the browser navigates away to Google, so nothing further to do here.
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSigning(true);
    await ensureAudioStarted();
    const result = await onSignInWithEmail(email, password, mode === 'signup' ? 'signup' : 'signin', displayName);
    if (!result.ok) {
      setFormError(result.error ?? 'Something went wrong. Try again.');
      setLeoState('sad');
      setSigning(false);
      return;
    }
    await celebrateThenGo();
    // Parent already switched to the new account via onSignInWithEmail's side effect.
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <StageBackground />
      <AnimatePresence>{celebrating && <Confetti />}</AnimatePresence>

      <motion.div
        className="relative z-10 w-full max-w-md px-6 text-center"
        animate={celebrating ? { scale: [1, 1.06, 1] } : {}}
        transition={{ duration: 0.6 }}
      >
        <motion.div
          className="flex justify-center mb-2"
          animate={celebrating ? { y: [0, -16, 0] } : { y: [0, -6, 0] }}
          transition={{ duration: celebrating ? 0.6 : 3, repeat: celebrating ? 2 : Infinity, ease: 'easeInOut' }}
        >
          <div className="relative">
            <motion.div
              className="absolute inset-0 rounded-full blur-2xl"
              style={{ background: 'radial-gradient(circle, rgba(255,178,61,0.45), transparent 70%)' }}
              animate={{ opacity: [0.5, 0.9, 0.5] }}
              transition={{ duration: 2.5, repeat: Infinity }}
            />
            <DjLeo state={leoState} size={170} />
          </div>
        </motion.div>

        <motion.h1
          className="font-display font-extrabold text-4xl text-cream tracking-tight"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          Math <span className="text-magenta-500">DJ</span>
        </motion.h1>
        <motion.p
          className="font-body text-cyan-300/90 mt-2 mb-8 text-base"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          {!hasMouseMoved ? 'Leo is napping backstage...' : celebrating ? 'Let\u2019s make some noise!' : 'Answer questions. Unlock sounds. Drop the beat.'}
        </motion.p>

        <AnimatePresence mode="wait">
          {mode === 'switcher' && (
            <motion.div key="switcher" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-2.5">
              <p className="text-cream/40 text-xs font-display uppercase tracking-wide mb-1">Choose an account</p>
              {accounts.map((acc) => (
                <div key={acc.userId} className="flex items-center gap-2 rounded-2xl bg-midnight-800/80 ring-1 ring-white/10 px-4 py-3">
                  <button onClick={() => handlePickAccount(acc.userId)} className="flex items-center gap-3 flex-1 text-left" disabled={signing}>
                    <div className="w-10 h-10 rounded-full bg-leo-gold/20 ring-2 ring-leo-gold flex items-center justify-center overflow-hidden shrink-0">
                      {acc.avatarUrl ? (
                        <img src={acc.avatarUrl} alt={acc.displayName} className="w-full h-full object-cover" />
                      ) : (
                        <span className="font-display font-bold text-leo-gold">{acc.displayName.charAt(0).toUpperCase()}</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-display font-bold text-cream text-sm truncate">{acc.displayName}</p>
                      <p className="text-cream/40 text-xs truncate">{acc.email || (acc.isLocalMock ? 'Local profile' : '')}</p>
                    </div>
                  </button>
                  <button
                    onClick={() => onRemoveAccount(acc.userId)}
                    className="text-cream/30 hover:text-cream/60 text-xs font-display px-2 py-1 shrink-0"
                    title="Remove this account from device"
                  >
                    ✕
                  </button>
                </div>
              ))}
              <button
                onClick={() => {
                  setMode('signin');
                  setFormError(null);
                }}
                className="w-full mt-3 rounded-2xl bg-midnight-700/70 hover:bg-midnight-700 ring-1 ring-white/10 px-4 py-3 font-display font-bold text-cyan-300 text-sm"
              >
                + Add another account
              </button>
            </motion.div>
          )}

          {(mode === 'signin' || mode === 'signup') && (
            <motion.div key="form-wrap" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
              <motion.button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={signing}
                className="w-full flex items-center justify-center gap-3 rounded-2xl bg-cream px-8 py-3.5 font-display font-bold text-midnight-900 text-base shadow-glow disabled:opacity-70"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <svg width="20" height="20" viewBox="0 0 48 48">
                  <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.9 32.5 29.4 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6.1 29.6 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.5z"/>
                  <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 16 18.9 13 24 13c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6.1 29.6 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
                  <path fill="#4CAF50" d="M24 44c5.4 0 10.3-2.1 14-5.5l-6.5-5.3C29.6 35 26.9 36 24 36c-5.3 0-9.9-3.4-11.4-8.1l-6.6 5.1C9.6 39.6 16.2 44 24 44z"/>
                  <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-1.1 3.1-3.6 5.6-6.8 6.9l6.5 5.3C39.5 36.6 44 30.9 44 24c0-1.3-.1-2.7-.4-3.5z"/>
                </svg>
                Continue with Google
              </motion.button>

              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-white/10" />
                <span className="text-cream/30 text-xs font-body">or</span>
                <div className="h-px flex-1 bg-white/10" />
              </div>

              <form onSubmit={handleSubmit} className="space-y-3 text-left">
              {mode === 'signup' && (
                <input
                  type="text"
                  placeholder="What should we call you?"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full rounded-xl bg-midnight-800 ring-1 ring-white/10 px-4 py-3 text-cream placeholder:text-cream/30 font-body text-sm outline-none focus:ring-cyan-400"
                />
              )}
              <input
                type="email"
                required
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl bg-midnight-800 ring-1 ring-white/10 px-4 py-3 text-cream placeholder:text-cream/30 font-body text-sm outline-none focus:ring-cyan-400"
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl bg-midnight-800 ring-1 ring-white/10 px-4 py-3 text-cream placeholder:text-cream/30 font-body text-sm outline-none focus:ring-cyan-400"
              />

              {formError && <p className="text-magenta-400 text-xs font-body px-1">{formError}</p>}

              <motion.button
                type="submit"
                onMouseEnter={() => setHovering(true)}
                onMouseLeave={() => setHovering(false)}
                disabled={signing}
                className="w-full rounded-2xl bg-midnight-700 ring-1 ring-white/10 px-8 py-3.5 font-display font-bold text-cream text-base disabled:opacity-70"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {signing ? (mode === 'signup' ? 'Creating account…' : 'Signing in…') : mode === 'signup' ? 'Create account' : 'Sign in'}
              </motion.button>

              <div className="flex items-center justify-between text-xs font-body pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode(mode === 'signup' ? 'signin' : 'signup');
                    setFormError(null);
                  }}
                  className="text-cyan-300/80 hover:text-cyan-300"
                >
                  {mode === 'signup' ? 'Already have an account? Sign in' : "New here? Create an account"}
                </button>
                {accounts.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('switcher');
                      setFormError(null);
                    }}
                    className="text-cream/40 hover:text-cream/70"
                  >
                    ← Back
                  </button>
                )}
              </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="mt-6 text-xs text-cream/40 font-body">
          {supabaseIsConfigured ? 'Multiple accounts can stay signed in on this device at once.' : 'Demo mode \u2014 no real accounts needed.'}
        </p>
      </motion.div>
    </div>
  );
}
