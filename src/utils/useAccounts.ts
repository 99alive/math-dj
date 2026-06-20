import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, supabaseIsConfigured, createScopedClient, oauthRedirectClient } from './supabaseClient';

// ---------------------------------------------------------------------------
// Multi-account session manager
// ---------------------------------------------------------------------------
// Math DJ supports being signed into several accounts at once in the same browser
// tab (like Gmail's account switcher): each account keeps its own Supabase session
// (access + refresh token) in memory + localStorage, and "switching" just changes
// which account is "active" -- nobody is ever signed out of the others.
//
// Without a configured Supabase project, this falls back to local mock accounts
// (no passwords, no server) so the whole flow is still demoable.

const ACCOUNTS_KEY = 'mathdj_accounts_v1';
const ACTIVE_KEY = 'mathdj_active_account_v1';

export interface StoredAccount {
  userId: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  accessToken: string;
  refreshToken: string;
  /** Local-mode-only accounts have no real Supabase session. */
  isLocalMock?: boolean;
}

function readAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as StoredAccount[]) : [];
  } catch {
    return [];
  }
}

function writeAccounts(accounts: StoredAccount[]) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function readActiveId(): string | null {
  return localStorage.getItem(ACTIVE_KEY);
}

function writeActiveId(id: string | null) {
  if (id) localStorage.setItem(ACTIVE_KEY, id);
  else localStorage.removeItem(ACTIVE_KEY);
}

export interface AuthFormResult {
  ok: boolean;
  error?: string;
}

export function useAccounts() {
  const [accounts, setAccounts] = useState<StoredAccount[]>(() => readAccounts());
  const [activeId, setActiveId] = useState<string | null>(() => readActiveId());

  useEffect(() => writeAccounts(accounts), [accounts]);
  useEffect(() => writeActiveId(activeId), [activeId]);

  const activeAccount = accounts.find((a) => a.userId === activeId) ?? null;

  const upsertAccount = useCallback((account: StoredAccount) => {
    setAccounts((prev) => {
      const idx = prev.findIndex((a) => a.userId === account.userId);
      if (idx === -1) return [...prev, account];
      const copy = [...prev];
      copy[idx] = account;
      return copy;
    });
  }, []);

  /** Add an already-established Supabase session (e.g. from OAuth) as one of the
   * concurrently signed-in accounts. */
  const addSessionAsAccount = useCallback(
    async (session: Session) => {
      const userId = session.user.id;
      const meta = session.user.user_metadata ?? {};
      const account: StoredAccount = {
        userId,
        email: session.user.email ?? '',
        displayName: meta.full_name || meta.name || session.user.email?.split('@')[0] || 'DJ Player',
        avatarUrl: meta.avatar_url,
        accessToken: session.access_token,
        refreshToken: session.refresh_token,
      };
      upsertAccount(account);
      setActiveId(userId);
    },
    [upsertAccount]
  );

  /** Sign in (or sign up, if no account exists) with email + password. Adds this
   * account to the set of concurrently signed-in accounts without touching any
   * others -- this is what powers "stay signed into multiple accounts at once". */
  const signInWithEmail = useCallback(
    async (email: string, password: string, mode: 'signin' | 'signup', displayName?: string): Promise<AuthFormResult> => {
      if (!supabaseIsConfigured) {
        // Local mock mode: fabricate a stable per-email account, no real backend.
        await new Promise((res) => setTimeout(res, 500));
        const userId = `local-${btoa(email).replace(/[^a-zA-Z0-9]/g, '')}`;
        const account: StoredAccount = {
          userId,
          email,
          displayName: displayName || email.split('@')[0],
          accessToken: 'local-mock-token',
          refreshToken: 'local-mock-refresh',
          isLocalMock: true,
        };
        upsertAccount(account);
        setActiveId(userId);
        return { ok: true };
      }

      const result =
        mode === 'signup'
          ? await supabase.auth.signUp({
              email,
              password,
              options: { data: displayName ? { full_name: displayName } : undefined },
            })
          : await supabase.auth.signInWithPassword({ email, password });

      if (result.error) return { ok: false, error: result.error.message };
      const session = result.data.session;
      if (!session) {
        // Email confirmation required before a session exists yet.
        return { ok: false, error: 'Check your email to confirm your account, then sign in.' };
      }
      await addSessionAsAccount(session);
      return { ok: true };
    },
    [upsertAccount, addSessionAsAccount]
  );

  /** Starts a Google OAuth sign-in. Supabase redirects the whole tab to Google and
   * back, so this navigates away -- the returning session is picked up by
   * `consumeOAuthRedirect` below, called once on app load. */
  const signInWithGoogle = useCallback(async (): Promise<AuthFormResult> => {
    if (!supabaseIsConfigured) {
      return { ok: false, error: 'Google sign-in needs a configured Supabase project (see src/utils/supabaseClient.ts).' };
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.href },
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true }; // browser is navigating away now
  }, []);

  const switchAccount = useCallback((userId: string) => {
    setActiveId(userId);
  }, []);

  /** Removes one account from the signed-in set (the other concurrent accounts,
   * if any, remain signed in). */
  const signOutAccount = useCallback(
    (userId: string) => {
      const account = accounts.find((a) => a.userId === userId);
      if (account && !account.isLocalMock) {
        const scoped = createScopedClient(account.accessToken);
        scoped.auth.signOut().catch(() => {});
      }
      setAccounts((prev) => prev.filter((a) => a.userId !== userId));
      setActiveId((prev) => {
        if (prev !== userId) return prev;
        const remaining = accounts.filter((a) => a.userId !== userId);
        return remaining[0]?.userId ?? null;
      });
    },
    [accounts]
  );

  /** Refreshes an expired access token using the stored refresh token, keeping the
   * account signed in across browser sessions without needing the password again. */
  const refreshAccountToken = useCallback(
    async (userId: string) => {
      const account = accounts.find((a) => a.userId === userId);
      if (!account || account.isLocalMock || !supabaseIsConfigured) return;
      const { data, error } = await supabase.auth.refreshSession({ refresh_token: account.refreshToken });
      if (error || !data.session) return;
      upsertAccount({
        ...account,
        accessToken: data.session.access_token,
        refreshToken: data.session.refresh_token,
      });
    },
    [accounts, upsertAccount]
  );

  /** A Supabase client scoped to the currently active account's session -- use this
   * for all reads/writes so data always lands on (and only on) the right user.
   *
   * Memoized on (userId, accessToken): creating a fresh Supabase client spins up a
   * fresh internal GoTrueClient/auth manager, which is expensive and -- if done on
   * every render instead of only when the account actually changes -- causes
   * runaway re-renders (any effect depending on this value never sees a stable
   * reference, so it never settles). Only rebuild when the account or its token
   * actually changes.
   */
  const activeClient = useMemo(
    () => (activeAccount && !activeAccount.isLocalMock ? createScopedClient(activeAccount.accessToken) : null),
    [activeAccount?.userId, activeAccount?.accessToken, activeAccount?.isLocalMock]
  );

  // After a Google OAuth redirect back to the app, Supabase's dedicated redirect
  // client (detectSessionInUrl: true) parses the new session out of the URL
  // automatically; we just listen for it once and fold it into our multi-account
  // set, then clean the URL and stop listening.
  useEffect(() => {
    if (!supabaseIsConfigured) return;
    const { data: subscription } = oauthRedirectClient.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) {
        addSessionAsAccount(session);
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    });
    return () => subscription.subscription.unsubscribe();
  }, [addSessionAsAccount]);

  return {
    accounts,
    activeAccount,
    activeClient,
    signInWithEmail,
    signInWithGoogle,
    addSessionAsAccount,
    switchAccount,
    signOutAccount,
    refreshAccountToken,
    hasAnyAccount: accounts.length > 0,
  };
}