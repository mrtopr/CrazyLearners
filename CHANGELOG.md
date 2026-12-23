# Changelog — what changed for students

User-facing changes only, newest first. Internal refactors are noted when
they affect speed, reliability, or cost.

## v1.1.0 — Focus Room, subject planner, broadcast bell (23 Dec 2026)

- **Focus Room (`/focus`):** a full-screen, distraction-free Pomodoro space —
  animated aurora background, big timer ring, 25·5 / 50·10 / 90·15 presets,
  reset/skip, and today's session count.
- **Floating mini timer:** once you start focusing, a small circular timer
  follows you across every screen (tap it to return to the Focus Room,
  pause/resume without leaving the page). It survives navigation and reloads.
- **Optional study music/sound:** in the Focus Room, built-in Rain / Deep
  noise / Ocean ambience, plus a Music panel with PlayMehfil and Spotify
  lo-fi players. Completely optional and off by default.
- **Planner, organised your way:** chapters are now grouped subject-wise for
  your stream and class (from your profile), each subject with its own
  progress bar and done-count. Big tap targets make marking easy; switch to
  "All classes" anytime.
- **Announcement bell:** the bell in the top bar shows live exam notices
  with an unread badge. New broadcasts pop up as a toast while you study.
- **CBT accuracy made findable:** the accuracy & score trajectory graph
  moved from Home to the Analysis screen, right above your test history.
- **Cleaner screens:** long explanatory subtexts under headings removed
  across the app — headings and content only, on mobile and desktop.
- **Flashcards on mobile:** taller card and bigger grade buttons; less
  clutter, faster revision.
- **New app icon:** the Android app now uses the same brain + bolt logo as
  the website.

## Earlier — Neon database, faster loading (web)

- **Accounts & data now on Neon Postgres** (Supabase removed): email +
  password sign-in with secure hashed passwords and database sessions;
  profile sync and flashcard progress sync across devices. Guests still
  need no account.
- **Much faster first load:** the splash screen dismisses as soon as the app
  is ready (no forced waiting), heavy chart code loads only when needed,
  and pages show skeleton loaders instead of blank screens.
- **Hourglass loader:** a friendly animated hourglass on first open.
- **Layout fixes everywhere:** search icons no longer overlap text, pages
  fit phone screens correctly (no sideways scrolling), and note diagrams
  display properly.

## Android app v1.0.1

- First public APK release: installable Android app (Android 8.0+) that
  opens the live CrazyLearners site with a friendly offline page.
