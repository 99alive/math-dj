# Math DJ 🎧🦁

Math DJ is a music-based learning game built to make elementary math practice feel less like drills and more like creative play. Students answer curriculum-aligned questions to unlock instruments, build out original songs, and perform alongside a virtual DJ.

The project explores how music, game mechanics, and immediate feedback can be combined to make math practice genuinely engaging for young learners, rather than relying on the points-and-badges model most educational software defaults to.

## Features

- **Grade-based curriculum** spanning multiple skill levels, from early addition/subtraction through linear equations and exponents
- **Procedural music engine** built on Tone.js — 120 original, royalty-free tracks generated across 10 genres, with five unlockable instrument stems per song
- **Khan Academy-linked remediation** — questions are tagged by skill, and a student who repeatedly misses a concept is routed to the matching real Khan Academy lesson rather than just more random practice
- **AI racing mode** against a virtual DJ opponent that progresses on its own timer
- **Real multi-user accounts**, backed by Supabase with Postgres Row Level Security, so each student's progress is isolated at the database level, not just hidden in the UI
- **Concurrent multi-account switching** on a single device — useful for shared devices or households with multiple learners, modeled after how Gmail handles multiple signed-in accounts
- **Google Sign-In**, in addition to email/password
- **Cross-device leaderboard** combining real signed-up players with a tiered roster of AI opponents, so the board stays motivating whether one student or many are using it
- Animated, responsive interface built with Framer Motion and Tailwind CSS

## Tech Stack

- React + TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- Tone.js
- Supabase (Auth, Postgres, Row Level Security)

## Running Locally

```bash
npm install
npm run dev
```

By default, the app runs in local demo mode — no backend configuration required. Accounts and progress are stored in the browser only.

### Enabling Supabase (real accounts + cloud persistence)

1. Create a free project at [supabase.com](https://supabase.com).
2. In the Supabase SQL Editor, run `supabase/schema.sql`. This creates the `profiles`, `progress`, `song_progress`, and `concept_stats` tables — each with Row Level Security policies restricting access to its owning user — plus the `leaderboard_entries` view used by the cross-device leaderboard.
3. Copy `.env.example` to `.env` and fill in your project's URL and anon/publishable key, found under **Project Settings → API** in the Supabase dashboard.
4. Restart `npm run dev`. The app detects the configuration automatically and switches from local demo mode to real Supabase-backed accounts.
5. *(Optional)* To enable Google Sign-In, create an OAuth client in Google Cloud Console and add the credentials under **Supabase → Authentication → Providers → Google**.

## Design Decisions

**Music over points.** Most educational apps reward correct answers with points, streaks, or badges. Math DJ instead rewards correct answers with creative material — an unlocked drum pattern, a new bassline, a vocal hook — so progress is something the student can hear and ultimately perform, not just a number going up.

**Procedural audio, not licensed tracks.** Rather than sourcing and licensing audio, songs are composed live by a seeded music-theory engine (chord progressions, scales, and stem arrangement), which removes licensing risk entirely and means every unlock combination stays musically coherent.

**Remediation over repetition.** Getting a question wrong repeatedly usually means a gap in understanding, not bad luck. Rather than just cycling more questions of the same type, Math DJ tracks per-concept mistakes and surfaces a link to the matching Khan Academy unit once a pattern is clear.

**Real data isolation, not just UI separation.** Multi-user support is enforced with Postgres Row Level Security rather than client-side filtering, so one user's data is genuinely inaccessible to another, even via direct API calls.

## Architecture

```text
src/
├── components/    Shared UI: DjLeo, StageBackground, LiveMixStudio, AccountSwitcher, etc.
├── pages/         Screen-level views: Login, Onboarding, Home, Album, Lesson, Concert, Library, Leaderboard
├── audio/         Tone.js stem sequencer, mixer, and sound effects
├── data/          Music theory engine, song catalog, Khan Academy concept map
├── store/         Account-scoped progress state, leaderboard logic
├── utils/         Curriculum/question generator, multi-account session manager, Supabase client
└── types/         Shared types and metadata
supabase/
└── schema.sql     Database schema, Row Level Security policies, leaderboard view
```

## Future Improvements

- Teacher and parent dashboards
- Adaptive difficulty based on per-skill mastery
- Achievement and streak systems
- Multiplayer/co-op performances
- Additional music genres and lesson packs

---

Built by Michael Owusu ([@99alive](https://github.com/99alive))