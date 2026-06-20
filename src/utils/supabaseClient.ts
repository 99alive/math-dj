import { createClient } from '@supabase/supabase-js';

// Math DJ uses Supabase for real multi-user auth + Postgres storage with Row Level
// Security, so every player's progress is genuinely isolated server-side (not just
// hidden in the UI). Create a free project at https://supabase.com, then drop your
// project URL + anon key in here (or in a .env file as VITE_SUPABASE_URL /
// VITE_SUPABASE_ANON_KEY -- either works, env vars take priority).
//
// Until configured, the app falls back to a local-only mode (see useAccounts.ts)
// so the experience is still fully demoable with zero setup.

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'YOUR_SUPABASE_PROJECT_URL';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY';

export const supabaseIsConfigured =
  SUPABASE_URL !== 'YOUR_SUPABASE_PROJECT_URL' && SUPABASE_ANON_KEY !== 'YOUR_SUPABASE_ANON_KEY';

// We intentionally do NOT persist Supabase's own session to localStorage under its
// default key, because Math DJ supports multiple simultaneous signed-in accounts
// (see useAccounts.ts), which the default single-session client can't model. Each
// account keeps its own access/refresh token in our own multi-account store instead.
export const supabase = createClient(
  supabaseIsConfigured ? SUPABASE_URL : 'https://placeholder.supabase.co',
  supabaseIsConfigured ? SUPABASE_ANON_KEY : 'placeholder-anon-key',
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  }
);

/**
 * A separate client instance, used ONLY to catch the one-time OAuth redirect from
 * Google. Our main `supabase` export deliberately disables `detectSessionInUrl`
 * (multi-account mode manages sessions itself), so this dedicated instance is the
 * one place that's allowed to auto-parse the redirect tokens out of the URL.
 */
export const oauthRedirectClient = createClient(
  supabaseIsConfigured ? SUPABASE_URL : 'https://placeholder.supabase.co',
  supabaseIsConfigured ? SUPABASE_ANON_KEY : 'placeholder-anon-key',
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: true,
    },
  }
);

/**
 * Creates a Supabase client bound to one specific account's session. Because multiple
 * accounts can be "live" at once (concurrent multi-account switching), each needs its
 * own client instance carrying its own access token -- a single shared client can only
 * ever represent one logged-in user at a time.
 */
export function createScopedClient(accessToken: string | null) {
  return createClient(
    supabaseIsConfigured ? SUPABASE_URL : 'https://placeholder.supabase.co',
    supabaseIsConfigured ? SUPABASE_ANON_KEY : 'placeholder-anon-key',
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      global: accessToken
        ? { headers: { Authorization: `Bearer ${accessToken}` } }
        : undefined,
    }
  );
}
