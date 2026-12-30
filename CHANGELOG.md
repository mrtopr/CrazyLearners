# Changelog — what changed for students

User-facing changes only, newest first. Internal refactors are noted when
they affect speed, reliability, or cost.

## v1.6.4 — Style bug fix, loading progress, smoother UI (30 Dec 2026)

- **For students: task cards stay perfectly styled.** Fixed a React
  warning caused by mixing a border shorthand with a longhand colour on
  the same element — the kind rail and active highlight now use separate
  properties, so the design renders exactly as intended with a clean
  console.
- **For students: you always see loading progress.** The dashboard and
  discussion rooms now have real skeleton screens while they load
  (joining the existing page loader and top progress bar), chat shows a
  "Syncing messages…" state while it refreshes in the background, a
  spinner replaces the send icon while sending, and the practice runner
  shows a skeleton while it loads.
- **For students: lighter, smoother, responsive everywhere.** The heavy
  practice window and charts now load only when needed (smaller initial
  downloads), buttons lift gently on hover and press with a springy
  scale, cards waft up on hover, and chat input sizing prevents the
  iPhone zoom jump — all respecting reduced-motion settings.

## v1.6.3 — Cleaner, calmer Home UI (30 Dec 2026)

- **For students: today's plan is easier to scan.** Each task is now a
  distinct card with a colour rail for Learn (green), Practise (amber) and
  Revise (sage), a pill type label, bigger readable titles, and focused
  minutes shown with a timer icon. The task being timed gets a live
  "Focusing · Nm" pill with a pulsing dot instead of text buried in a line.
- **For students: easier to tap.** Start, Add, timer and icon actions are
  now proper 44px touch targets with tooltips; the editing form sits in
  its own inset panel so it never feels like part of the task list.
- **For students: a calmer first screen.** The queue, timer, continue and
  weak-chapter cards ease in with a gentle staggered entrance (respecting
  reduced-motion settings), and the timer ring shows a live pulsing dot
  while running — Home keeps its emerald identity, just more breathing
  room and clearer boundaries between sections.

## v1.6.2 — Discussion chatroom now in navigation (29 Dec 2026)

- **For students: find the chatrooms from the menu.** Discussion now appears
  in the sidebar (desktop) and the mobile bottom bar, right after
  Notebooks. Previously the rooms were reachable only by typing the
  /discussion address directly. Sign-in is still required inside, and
  students return to the room they came from after signing in.

## v1.6.1 — Duplicate task ID fix (29 Dec 2026)

- **For students: dashboard tasks no longer collide.** Creating a plan
  (learn + practise + revise in one tap) could stamp all tasks with the
  same ID, causing a React duplicate-key console error and making
  toggle/delete act on the wrong task. Task, attempt and mistake IDs are
  now always unique, and any already-saved duplicates are repaired
  automatically on load.

## v1.6.0 — Weak chapters, mistake notebook and exam countdown (29 Dec 2026)

- **For students: see exactly where marks leak.** After every mock, the
  report now shows marks lost to negative marking alongside score,
  accuracy and pace — and the Analysis page adds a negative-marks total
  plus pace per question on every past test.
- **For students: your Mistake Vault is real.** Wrong and skipped
  questions from mocks and practice are collected automatically. Tag each
  one — concept gap, calculation slip, or time pressure — practise the
  chapter again from the vault, and mark it understood when it sticks.
  The Notebooks mistakes tab now shows the same live list.
- **For students: weak chapters, named.** Once a chapter has 10+ attempts,
  Home shows your three lowest-accuracy chapters for your exam with a
  Practise button that opens practice preselected to that chapter.
- **For students: subject progress, countdown and pace.** Syllabus
  progress is split per subject (Physics/Chemistry/Maths or Biology by
  exam) on Home and Analysis, with an exam countdown (expected window for
  your target year), the chapters-per-week needed to finish in time, and
  your focus sessions this week.

## v1.5.0 — Daily study plan on Home (29 Dec 2026)

- **For students: Home now opens with today's plan.** The study queue sits
  right below the welcome heading with the focus timer beside it, so the
  first thing on the page is what to do today — not statistics.
- **For students: three suggested tasks every day.** Home suggests one
  Learn, one Practise and one Revise task matched to your exam, class and
  progress. Add any of them in one tap, dismiss the ones you don't want
  (remembered for the day), and edit title, subject, type or minutes on
  any task — or skip it for today and undo the skip anytime.
- **For students: Start means start.** Tapping Start on a task launches
  the focus timer and records the focused minutes against that task's
  chapter; finishing the task saves the time spent. New students can pick
  a chapter and get a ready-made learn + practise + revise plan for it.
- **For students: pick up where you left off.** A continue card resurfaces
  your latest mock (or last finished chapter), the shortcut tiles are
  trimmed to ones not already in the sidebar, and the first-mock card is
  now a slim banner at the top.

## v1.4.1 — Dashboard trust fixes (29 Dec 2026)

- **For students: the dashboard now matches your exam.** Syllabus progress,
  latest mock accuracy, bookmarks and doubts are filtered to your selected
  exam and class — JEE students no longer see Biology items (and vice
  versa), and task subjects follow your exam too.
- **For students: believable class and target year.** A Class 12 student's
  target can no longer show as 2030 — it is corrected to the next exam
  cycle automatically, everywhere it appears.
- **For students: one clear first step.** New students see a single
  "Take your first mock" action instead of a row of zeros, and the focus
  timer now reads Ready (Paused while paused) instead of pretending to be
  running. Duplicate exam selectors, greetings and Sign out buttons are
  removed, small grey text is easier to read, and book titles wrap instead
  of being cut off.

## v1.4.0 — Subject discussion chatrooms with CrazyGuard bot (29 Dec 2026)

- **For students: real subject chatrooms are live.** One simple text-only
  room per subject (Physics, Chemistry, Mathematics, Biology, General) for
  signed-in students — ask doubts, share revision tips, and learn from
  peers and mentors without leaving CrazyLearners. Messages are saved on
  the server and appear for everyone within seconds.
- **For students: rooms stay clean and distraction-free.** The CrazyGuard
  bot auto-deletes vulgar language, external links, phone numbers, spam
  floods and ALL-CAPS shouting; repeat offenders collect strikes and are
  auto-muted. Students can report messages, post anonymously, and insert
  science/maths symbols from a one-tap row.
- **For students: trusted members can moderate.** The owner can promote
  any member to Moderator or Admin from Manage; staff can mute, warn,
  kick and ban troublemakers, clear spam, and adjust protection settings
  (filters and slow mode) — all enforced on the server.
- **For students: announcement popups no longer repeat.** A notice toast
  now shows only once ever on a device; clearing it (✕) or marking notices
  read in the bell panel (new Mark all as read / Clear read controls)
  marks them read everywhere and they never pop up again. If a toast
  auto-hides unread, the bell badge stays so the notice is not lost.

## v1.3.0 — Complete study guides for six chapters (24 Dec 2026)

- **Six chapters are now complete study guides:** Moving Charges and
  Magnetism, Haloalkanes and Haloarenes, Integrals, Principles of Inheritance
  and Variation, A Letter to God, and Financial Statements of Sole
  Proprietorship. Each has detailed concept notes, subject-specific tools,
  formula sheets, worked examples, important questions, MCQs, rapid revision,
  flashcards, FAQs and a chapter checklist.
- **Clearer explanations and corrected errors:** haloarene resonance, net
  debtors and the old provision, recombination-frequency limits, the
  postmaster’s role in “A Letter to God”, and a blood-group typo.
- **Better mobile and print reading:** long formulas scroll inside their own
  box instead of widening the page; Print / Save PDF keeps the chapter header
  and callouts, prints in a light theme, and opens closed answers while
  printing.
- **Accountancy now covers the full chapter flow:** capital vs revenue items,
  deferred revenue expenditure, operating profit, stakeholders, closing
  entries, opening entry, and marshalling/grouping.
- The other 571 chapters still render as before.

## v1.2.5 — Exam switch updates Practice & Tests everywhere (23 Dec 2026)

- **Switching JEE ↔ NEET now changes the question bank too:** Practice and
  Tests show only that exam's questions, chapters, years and papers.
- **JEE sees Mathematics; NEET sees Biology instead:** the subject cards and
  test presets switch live from the sidebar — JEE: Physics, Chemistry,
  Mathematics; NEET: Physics, Chemistry, Biology.
- **Practice filters reset cleanly on exam switch:** choosing a subject shows
  only your exam's chapters and topics (no more empty NEET lists built from JEE
  chapters, or mixed JEE + NEET Physics/Chemistry questions).
- **Tests (CBT) follow your stream:** Quick Sprint presets and counts match the
  selected exam, and the Full Official Paper list shows JEE papers for JEE or
  NEET papers for NEET.
- **Accurate question counts** in Practice for every subject and exam.

## v1.2.4 — Smarter practice setup + check-answer flow (23 Dec 2026)

- **Choose your answer, then press Check answer:** practice no longer reveals the
  result the moment you tap an option. Select your choice, hit Check answer, and
  then see right/wrong feedback plus the full solution. Numerical questions use
  the same Check answer button.
- **No question table / jump palette in practice:** practice stays focused on
  one question at a time with just Previous and Next — the exam-style question
  grid remains only in Tests (CBT).
- **Subject choices follow your stream:** JEE students get All, Physics,
  Chemistry and Mathematics; NEET students get All, Physics, Chemistry and
  Biology. Switching exam in the sidebar updates practice immediately.
- **Full practice filters:** pick Subject → Chapter → Topic (when available),
  Year, Difficulty, Question type, number of questions, optional timing
  (relaxed / 1 min per question / full 3-hour paper) and shuffle.
- **Better papers:** questions are balanced fairly across chosen subjects, and
  timed sessions let you review answers after auto-submit.

## v1.2.3 — Practice gets a real practice mode (23 Dec 2026)

- **PYQ Practice is now a normal practice screen**, separate from Tests: pick an
  answer and get instant right/wrong feedback with the solution right away, no
  exam timer, no negative-marking pressure.
- **Easy navigation:** numbered question chips show correct (green), wrong
  (red), pending self-check (amber), and the current question; finish anytime
  to see your score and accuracy, then review every explanation.
- **Tests (CBT) stay the NTA-style exam window** — timed, with palette,
  guidelines and final analysis — when you want a full mock simulation.

## v1.2.2 — Clean console on first load (23 Dec 2026)

- **No more false "hydration mismatch" console errors** on load for users with
  browser extensions that inject extra attributes into the page; the app now
  cleans those extension markers before React starts, so the console stays clean.

## v1.2.1 — Sign out button + cleaner sign-in (23 Dec 2026)

- **Sign out is now easy to find:** a clear "Sign out" button lives in the
  desktop header and sidebar (with a quick icon on mobile) — one click ends
  your session and returns you home.
- **Email + password sign-in only:** the Google button is gone from the sign-in
  page, so accounts stay simple and private.
- **Admin announcements reach the Notice Bell:** maintainers can post a notice
  from Admin → Announcements; it appears alongside NTA updates for students.
- **Notice feed reliability fix:** the live NTA notice feed no longer logs
  database-module errors when loading admin notices.

## v1.2.0 — Pomodoro + task planner to-do app (23 Dec 2026)

- **Focus Room becomes a full Pomodoro to-do app:** add tasks with estimated
  pomodoros, tap a task to make it active, and every finished focus session
  fills one tomato on that task (auto-completes at the estimate).
- **Tasks sync across devices** when signed in (Neon); guests keep them
  locally. Your active task also shows on the dashboard Focus Timer card.
- **Proper Pomodoro cycles:** 4 focus dots track the cycle, every 4th
  session earns a 15-minute long break; skipping a phase no longer counts
  as a finished session.

## v1.1.0 — Versioned releases for every update (23 Dec 2026)

- **Every update now ships as a versioned GitHub Release** (like v1.1.0,
  v1.0.2, v1.0.1): features bump the minor version, fixes bump the patch.
  Release notes always list what changed for students, in plain language.

## v1.0.2 — Neon accounts + Focus Room (23 Dec 2026)

- **Accounts & data now on Neon Postgres** (Supabase removed): email +
  password sign-in with secure hashed passwords and database sessions;
  profile sync and flashcard progress sync across devices. Guests still
  need no account.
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

## v1.0.1 — Faster loading, hourglass splash (22 Dec 2026)

- **Hourglass splash loader:** a friendly animated hourglass on first open
  that dismisses as soon as the app is ready — no more forced waiting.
- **Much faster first load:** loading stalls fixed (question data no longer
  blocked by the app's own server), heavy chart code loads only when
  needed, and pages show skeleton loaders instead of blank screens.
- **Layout fixes everywhere:** search icons no longer overlap text, pages
  fit phone screens correctly (no sideways scrolling), and note diagrams
  display properly.

## v1.0.0 — First Android APK (22 Dec 2026)

- **First public Android release:** installable Android app (Android 8.0+)
  that opens the live CrazyLearners site full-screen, with a friendly
  offline page when there is no internet connection.
