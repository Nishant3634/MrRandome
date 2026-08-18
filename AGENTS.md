# AGENTS.md

Project memory — read this first when working on this codebase.

## What this is

**MrRandom** ("draw-a-topic"): a React + Vite web app that randomly draws a curiosity topic from a genre, tracks the user's drawn topics (history), lets them favorite topics, keeps streaks, and shows stats. Auth & data are backed by Supabase, with graceful local fallback when Supabase isn't configured.

Git remote is `origin/main`, branch up to date, working tree clean. Recent commits iterate on the app ("This is first commit", "This is second change", "Should this be finnal ?", "this is commit", "Near to final version."). PWA work (manifest + icons + `index.html` links) was committed in the latest commit — nothing is uncommitted.

## Stack

- React 19 + Vite 8, plain JSX (no TypeScript)
- Tailwind CSS v4 via `@tailwindcss/vite` plugin (imported in `index.css`)
- `recharts` for charts, `@supabase/supabase-js` for backend
- Linted with `oxlint`

## Commands

- `npm run dev` — start dev server
- `npm run build` — production build
- `npm run lint` — run oxlint
- `npm run preview` — preview build

## Project structure

- `src/App.jsx` — auth gate, app shell (floating nav + page router via `PAGES` map), dark `bg-ink-950` backdrop
- `src/main.jsx` — entry; wraps app in `AuthProvider` + `TopicsProvider`
- `src/nav.jsx` — `NAV_ITEMS` for the floating top nav (currently only `home` and `settings`; `history`/`favorites` are reachable via buttons, not the nav)
- `src/topics.js` — local topic catalogue, one array per genre (12 genres). This is the canonical source; `supabase/schema.sql` seeds the same content
- `src/genresData.js` — `GENRES` (order matters), `GENRE_TINTS`, `genreLabel`, `genreTint`, `withAlpha`
- `src/lib/supabase.js` — client constructed from `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` in `.env.local`; `isSupabaseConfigured` guards usage
- `src/auth/` — `AuthProvider` (sign in/up/out, session restore), `useAuth`, context
- `src/topics/` — `TopicsProvider` loads from Supabase `topics` table, falls back to `src/topics.js`; `useTopics`
- `src/library/` — `LibraryProvider` holds `history` (from Supabase `topic_history`), `favorites` (derived: `topic_history` where `is_favorite`), `completedDays` (from Supabase `completed_days`), plus CRUD (`addEntry`, `removeEntry`, `clearHistory`, `setEntryNotes`, `toggleFavorite`, `markDayComplete`); `useLibrary`. No localStorage — Supabase is the only source of truth. Fetches confirm the session via `supabase.auth.getSession()` (bounded retry) and filter explicitly by `user_id` (RLS is the backstop)
- `src/hooks/useTilt.js` — cursor-following 3D tilt for bento cards (writes `--rx`/`--ry` CSS vars directly on the DOM node; no re-renders)
- `src/streak/streak.js` — pure date/streak helpers (`toDateKey`, `todayKey`, `addDays`, `currentStreak`, `longestStreak`, `streakMotivation`)
- `src/pages/` — `AuthPage`, `HomePage`, `HistoryPage`, `FavoritesPage`, `SettingsPage`, `StreakPage` (used compact inside the Home Streak cell, not a nav page; accepts `variant="amber"`), `StatsPage` (exported `StatsPage`, `GenreDonutCard`, `ActivityLineCard`; the two cards render as standalone bento cells with their own tilt)
- `src/components/` — `FloatingNav`, `GenreIcon`, `CompletionBar` (post-draw "did you complete it?" + optional note flow)
- PWA assets — `public/manifest.json` (name/short_name "MrRandom", `display: standalone`, `background_color` `#1a1512`, `theme_color` `#de5d14`, icons), `public/icon-192.png`, `public/icon-512.png`. `index.html` links the manifest and the PNG icon (replaced the old `favicon.svg` link; `public/favicon.svg` still exists)

## Key architecture notes

- **HomePage bento grid**: dark `bg-ink-950` page behind a 12-column grid of cream "Ink & Amber" cards. Hero "Draw" cell spans 7×2 (16px radius, heaviest `shadow-hero`), solid-orange Streak cell (30px radius, `variant="amber"`) is the loud anchor, Favorites + History are medium 22px cells, Genre donut (6 cols) and Activity line (full width) are wide cells. Each cell staggers in via `.bento-in` (60ms apart) and lifts/tilts on hover via `.card-tilt` + `useTilt` (`BentoCell` local helper in HomePage). `DashboardStats` is now unused (stale).
- **HomePage flow**: pick genre pill (or search) → press "Get Inspired" → slot-machine reel (`REEL_DELAYS`) settles on a random topic → `addEntry` writes to history → `CompletionBar` asks if completed, then `markDayComplete(todayKey)` (upserts `completed_days`, unique on `user_id,date`) and optional note (`setEntryNotes`).
- **Floating nav**: `FloatingNav` (replaces the old `Sidebar`/header) is a fixed top-center pill bar with the ✎ wordmark, `NAV_ITEMS` pills, and a sign-out button. App `Shell` root sets `bg-ink-950`; pages need top padding (`pt-24`) to clear it.
- **Pending topic navigation**: `App.jsx` holds `pendingTopic`; `onOpenTopic(title)` sets it and jumps to home; HomePage consumes it via `onConsumedTopic`.
- **Optimistic updates**: LibraryProvider writes local state immediately, then syncs to Supabase; client-generated ids via `crypto.randomUUID()`.
- **Topics source of truth**: Supabase `topics` table wins when configured; `src/topics.js` is the fallback. Adding topics means editing both (`src/topics.js` and the `supabase/schema.sql` seed, which uses `on conflict (genre, title) do nothing`).

## Supabase schema (`supabase/schema.sql`)

Idempotent. Tables: `topics` (public read, authenticated insert), `topic_history` (per-user RLS; has `is_favorite` and `notes` columns, `date` is a real `date` type, `time` text), `completed_days` (per-user RLS, unique on `user_id,date`). Run the whole file in the Supabase SQL editor. `.env.local` holds `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Legacy `history`/`favorites` tables were intentionally dropped (no data migration — start fresh).

## Conventions

- Design language: "Ink & Amber" — deep espresso page (`--color-ink-950: #1a1512`), warm cream cards (`charcoal-50`/`charcoal-100`), `--accent` burnt orange (`#de5d14`, the `jade` tokens), bold 2px `border-charcoal-950`, hard offset shadows (`shadow-[4px_4px_0_0_rgba(23,19,16,1)]`), `font-display` (uppercase) headings, rounded-full pills/buttons. One "loud" cell (Streak) fills solid orange.
- Deadline-esque aesthetic: SVG geometric decorations, floating dots/motes, orb gradients, slow-spin animations defined in `index.css`.
- No comments in code unless asked. `if`/`return` early-exit style. Named exports for components used in multiple places (`GenreDonutCard`, `ActivityLineCard`).
- Sidebar nav is driven by `NAV_ITEMS`; if pages are added to the `PAGES` map in `App.jsx`, consider whether they should be added to `NAV_ITEMS` too.

## Gotchas / notes

- The two exported cards (`GenreDonutCard`, `ActivityLineCard`) are standalone cream bento cells (own tilt via `useTilt`) — the standalone `StatsPage` page is not wired into `PAGES`.
- `StreakPage` takes `variant="amber"` for the orange Home cell (cream numbers/calendar on orange); default `cream` variant keeps the light look.
- `SettingsPage` "Delete account" currently only signs out — real deletion needs a backend function with the service-role key (comment in the file).
- `index.css` holds the theme tokens (`ink`, `charcoal`, `jade`, `ember`), shadow tokens (`shadow-hero`, `shadow-card`, `shadow-amber`, plus `-glow` variants), fonts, keyframes, `.bento-in` entrance and `.card-tilt` hover tilt — check there before inventing new utility names.