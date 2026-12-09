# SRS sync design — flashcard progress across devices

**Status: design only.** No sync code is implemented by this document.
It describes how to sync the existing Leitner spaced-repetition state
(localStorage key `cl-srs-v1`) through the existing Supabase auth, so a
signed-in student keeps the same boxes/dues on phone, laptop, and tablet.

## 1. What exists today (verified in code)

- **State shape** — `app/(dashboard)/flashcards/FlashcardsClient.tsx`:
  ```ts
  interface SrsState { box: number; /* 1..4 learning, 5 = mastered */ due: string; /* yyyy-mm-dd */ }
  localStorage['cl-srs-v1'] : Record<string /* card key */, SrsState>
  ```
  There is **no timestamp** on a card today — that gap is the main thing
  sync has to add (see §4).
- **Card keys** — `app/(dashboard)/flashcards/page.tsx` builds them as
  `` `${note.id}::${i}` `` where `i` is the index from
  `lib/flashcards.ts` `deriveFlashcards(note)`, which concatenates, in
  order: formulas → rapid-revision lines → NCERT highlights → mnemonics →
  important questions. Keys are therefore **position-based**: reorder or
  insert a formula/line in a note and every later card's progress silently
  reattaches to the wrong flashcard. Sync must not make this worse (§3.3).
- **Rules** — `mark(known)`: known promotes `box+1` (max 5), due in
  `INTERVAL_DAYS = {1:0, 2:1, 3:3, 4:7, 5:30}` days; "still learning"
  resets to box 1 due tomorrow. Unknown/unstarted cards are due today.
- **Auth** — `lib/supabase/client.ts` (`createBrowserClient` with
  `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`),
  `lib/supabase/server.ts`, `lib/supabase/middleware.ts` (guest fast-path:
  no `sb-…auth-token` cookie ⇒ skip all network), and
  `lib/auth-context.tsx` (`AuthProvider`/`useAuth()` → `{ user, profile,
  loading, signOut }`, guest mode when no session exists). Sync hooks into
  exactly this: **signed-in ⇒ sync, guest ⇒ local-only, and the UI/gameplay
  never blocks on either.**
- **Storage failure today** — `loadStore`/`saveStore` already swallow
  parse/quota errors and run in-memory. Sync must preserve that contract.

## 2. Schema proposal (Supabase / Postgres)

One row per (user, card), so devices merge per-card instead of fighting
over one JSON blob:

```sql
create table if not exists public.srs_progress (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  card_key    text not null,               -- stable key, see §3.3
  box         smallint not null check (box between 1 and 5),
  due_on      date not null,               -- yyyy-mm-dd, as today
  updated_at  timestamptz not null,        -- CLIENT clock, set on every mark()
  client_id   text not null,               -- per-install id, LWW tie-break
  created_at  timestamptz not null default now(),
  constraint srs_progress_user_card_unique unique (user_id, card_key)
);
create index srs_progress_user_due_idx     on public.srs_progress (user_id, due_on);
create index srs_progress_user_updated_idx on public.srs_progress (user_id, updated_at);
```

Row-level security — a user can only ever touch their own rows; the anon
key is safe to ship because RLS is the boundary (guests get nothing):

```sql
alter table public.srs_progress enable row level security;

create policy "own rows: select" on public.srs_progress
  for select using (auth.uid() = user_id);
create policy "own rows: insert" on public.srs_progress
  for insert with check (auth.uid() = user_id);
create policy "own rows: update" on public.srs_progress
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows: delete" on public.srs_progress
  for delete using (auth.uid() = user_id);
```

Notes:

- `user_id` defaults are unnecessary server-side: the client always sends
  `user.id` from `useAuth()`, and RLS rejects any mismatch. (Setting
  `default auth.uid()` later is harmless defence-in-depth, not required.)
- Account deletion cascades via the FK; "reset my progress" (future UI)
  is a `delete where user_id = auth.uid()` — or, if reset-sync conflicts
  ever matter, a `deleted_at` tombstone column added then. Not needed for v1.
- **Rejected alternative — one JSONB document per user**
  (`srs_state jsonb`): simpler SQL, but every device overwrites the whole
  blob, so two devices active the same day clobber each other wholesale.
  Per-card rows make the natural conflict unit = one card, which matches
  how students actually review (a few cards here, a few there).

Volume is trivial: one row per *started* card, a few hundred bytes each;
even 10k cards/user is ~single-digit MB in Postgres.

## 3. Merge strategy — last-write-wins, per card

### 3.1 The one rule

For each `card_key`, the winner is the record with the greatest
`updated_at`; the losing record is discarded whole. **Box and due are
never merged field-by-field** — `{box:3, due: X}` from Monday and
`{box:1, due: Y}` from Tuesday shouldn't be recombined into a state no
device ever produced; the Tuesday card wins intact.

Deterministic tie-break for equal timestamps (same-ms marks on two
devices): greater `client_id` wins; if still equal, greater `box` wins.
`client_id` is a random UUID generated once per browser profile and kept
in its own localStorage key (e.g. `cl-srs-client-id`), never synced.

### 3.2 Sync loop (signed-in sessions only)

1. **Pull** on mount of the flashcards deck (and on sign-in): fetch all
   `srs_progress` rows for `auth.uid()` (paginated at 1,000/ page — a
   student won't approach this, but the loop is safer than a silent cap).
2. **Merge** each remote row into the local record per §3.1; cards only
   present locally stay; cards only present remotely are added.
3. **Write merged state back to localStorage** (so the deck renders
   identically online/offline) and **push** any local rows that are
   newer-than or absent-remotely via
   `upsert(..., { onConflict: 'user_id,card_key' })`, setting
   `user_id = user.id` explicitly.
4. **On every `mark()`** while signed in: stamp `updated_at = now()`
   (client ISO string), write localStorage immediately (unchanged
   behaviour), then debounce-push that one card (~1s, or on
   `visibilitychange` hidden / pagehide — best-effort, never blocking).
   Failures just leave the card "dirty" for the next pull-merge-push,
   which is self-healing because LWW re-derives the same winner.

Guests never call Supabase for SRS. Sign-out stops pushing immediately;
the rows already synced stay on the account for the next sign-in.
Realtime subscriptions are deliberately **not** in v1 — pull-on-mount
covers the real use case (study on device A, later on device B), and
per-card LWW makes a missed realtime event a non-event.

### 3.3 Card keys: fix stability before it matters

Today's `` `${note.id}::${i}` `` keys are position-based (§1). Syncing
them verbatim would cement that fragility across devices. Recommended
v2 key, derived deterministically from content:

```
<note.id>::<tag>::<first-8-hex-of-hash(tag + '\n' + front + '\n' + back)>
```

Tag is included because `deriveFlashcards` can legitimately produce
identical `front` text under different sections (e.g. many cards literally
say "Rapid recall — complete this point"; the *back* differs, hence
back is hashed too). A tiny FNV-1a/djb2 hash in the client is enough —
this is a change-detection key, not a security token.

Migration path for existing localStorage (see also §4): at sync time,
compute the deck's v2 keys via the same index order the v1 keys used,
then alias each v1 entry to its v2 key **once per note** (store the
alias map, or simply rewrite the local record to v2 keys after the first
successful merge and keep accepting v1 keys as read-only legacy input
for one release). Cards whose v1 index no longer exists (note shrank)
are left orphaned locally and never pushed — harmless, and preferable to
guessing.

> Decide once, before building: changing card-key derivation touches
> `page.tsx`/`FlashcardsClient.tsx` (app code, out of scope for the
> design doc). The schema above works with either key format.

## 4. Migration from localStorage (`cl-srs-v1`)

Local state today has no `updated_at`, so legacy rows need a careful
first-sync rule — stamping them all "now" would let a stale laptop
overwrite fresher phone progress at first sign-in:

1. **Legacy rows** (no `updated_at`): treated as *older than any remote
   row for the same card*. They fill gaps (cards never synced) and lose
   to any existing remote row. Only after surviving that merge are they
   re-stamped with `updated_at = now()` and pushed.
2. **Stamp-on-mark going forward**: every new `mark()` writes
   `{ box, due, updatedAt: new Date().toISOString() }` locally. Old code
   reading the same record ignores the extra field, so this is backwards
   compatible during rollout.
3. **Per-user guard on a shared browser**: remember which user the local
   store was last synced for (`cl-srs-v1:synced-for = <userId>`). If a
   *different* user signs in on the same browser, their pull-merge must
   **not** push the previous user's leftovers into their account: treat
   local rows not owned by the incoming identity as legacy-fill-only
   (§4.1), or clear-to-remote (remote replaces local wholesale) — pick
   wholesale-replace for a different user, fill-only for first-ever
   sign-in. This is the one place privacy leaks are possible; test it.
4. **Sign-out**: local store remains as the guest cache (next guest
   session would see the previous user's boxes on that device — same as
   today, and acceptable for a study-progress cache; note it in the
   future privacy copy). Re-signing-in as the same user resumes via §3.2.

## 5. Fallback behaviour

| Situation | Behaviour |
| --- | --- |
| Guest (no Supabase session) | Exactly today's behaviour: localStorage only. Zero network. |
| Supabase env vars missing | Client creation already needs them; SRS sync treats "no client" as guest mode — deck still works. |
| Offline / request fails | Mark locally, mark card dirty, retry on next mount/online. Never block or roll back a review. |
| RLS/permission error | Log once (dev), degrade to local-only for the session, surface "progress saved on this device" in the UI note. |
| Malformed remote row | Skip that row (validate `box ∈ 1..5`, parseable `due_on`/`updated_at`); never let one bad row blank the deck. |
| Clock skew between devices | LWW uses client clocks, so a device hours ahead can win wrongly. Accept for v1 (student's own devices, rare, self-correcting on next mark); log `server now()` delta if ever diagnosed. |
| localStorage full/unavailable | Existing swallow-and-continue: in-memory store for the session, sync push still attempts from memory. |

UI copy hook (future): the deck footer line "Progress is saved on this
device" becomes state-driven — *Saved on this device* (guest/offline) →
*Syncing…* → *Synced across your devices*. No behaviour depends on it.

## 6. Implementation sketch (future work, not done here)

1. SQL migration for `srs_progress` + RLS (§2) — apply via Supabase.
2. `lib/srs-sync.ts` (new, client): `loadStore` extended with optional
   `updatedAt`; `pullMergePush(userId)`, per-card debounced push,
   `client_id` management, synced-for guard. Keep it framework-free so
   `FlashcardsClient` just calls it from `mark()`/mount.
3. `FlashcardsClient.tsx`: read `useAuth()`; on mount + auth change run
   the sync loop; stamp `updatedAt` in `mark()`; stable v2 keys (§3.3)
   if that decision is taken.
4. Tests/manual QA: two browser profiles same account → review on A,
   open B, expect merged boxes; offline edits on both → newest wins per
   card; guest → sign-in migration (§4.1); user-switch on one browser
   (§4.3) — the privacy-critical case; sign-out mid-session stops pushes.

## 7. Open questions

- v2 stable card keys now, or sync v1 index keys first and migrate later?
  (Later is cheaper; now is less painful. Decide before first migration runs.)
- Should `due_on` be stored as `date` (current semantics, preserves the
  existing local-day behaviour incl. its UTC-slice quirk near midnight) —
  recommended yes for v1; revisit with a timezone-aware due if students
  report near-midnight oddities.
- Reset-progress UX + tombstones: defer until someone asks; `delete` of
  own rows is already permitted by the RLS above.
