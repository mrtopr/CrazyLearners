-- Cross-device SRS sync for flashcards (see docs/SRS_SYNC_DESIGN.md section 2).
-- One row per (user, card) so devices merge per-card (last-write-wins on
-- updated_at, client_id as tie-break) instead of overwriting one JSON blob.
-- `due_on` is the yyyy-mm-dd due date used by the local Leitner store today.
-- `updated_at` is the CLIENT clock, set on every mark().

create table if not exists public.srs_progress (
  user_id     uuid not null references auth.users(id) on delete cascade,
  card_key    text not null,
  box         int not null check (box between 1 and 5),
  due_on      date not null,
  updated_at  timestamptz not null,
  client_id   text not null,
  created_at  timestamptz not null default now(),
  primary key (user_id, card_key)
);

create index if not exists srs_progress_user_due_idx
  on public.srs_progress (user_id, due_on);
create index if not exists srs_progress_user_updated_idx
  on public.srs_progress (user_id, updated_at);

alter table public.srs_progress enable row level security;

drop policy if exists "own rows: select" on public.srs_progress;
create policy "own rows: select" on public.srs_progress
  for select using (auth.uid() = user_id);

drop policy if exists "own rows: insert" on public.srs_progress;
create policy "own rows: insert" on public.srs_progress
  for insert with check (auth.uid() = user_id);

drop policy if exists "own rows: update" on public.srs_progress;
create policy "own rows: update" on public.srs_progress
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own rows: delete" on public.srs_progress;
create policy "own rows: delete" on public.srs_progress
  for delete using (auth.uid() = user_id);
