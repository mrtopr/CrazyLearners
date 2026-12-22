-- Auth profile bootstrap for CrazyLearners.
-- Run once in Supabase Dashboard -> SQL Editor AFTER db/schema.sql.
-- Safe to re-run (idempotent).

-- 1. Auto-create a public.users row for every new signup, copying any profile
--    fields the user already saved in auth metadata (onboarding updates these).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, full_name, stream, class_grade, target_year)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data->>'full_name', ''),
      nullif(new.raw_user_meta_data->>'name', ''),
      split_part(coalesce(new.email, ''), '@', 1)
    ),
    case
      when new.raw_user_meta_data->>'stream' in ('JEE', 'NEET', 'Both', 'Foundation')
        then new.raw_user_meta_data->>'stream'
      else null
    end,
    case
      when new.raw_user_meta_data->>'class_grade' ~ '^(9|10|11|12)$'
        then (new.raw_user_meta_data->>'class_grade')::int
      else null
    end,
    case
      when new.raw_user_meta_data->>'target_year' ~ '^[0-9]{4}$'
        then (new.raw_user_meta_data->>'target_year')::int
      else null
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Backfill profile rows for accounts that signed up before the trigger existed.
insert into public.users (id, full_name)
select
  u.id,
  coalesce(
    nullif(u.raw_user_meta_data->>'full_name', ''),
    nullif(u.raw_user_meta_data->>'name', ''),
    split_part(coalesce(u.email, ''), '@', 1)
  )
from auth.users u
on conflict (id) do nothing;

-- 3. Allow a signed-in user to create their own profile row (needed when a
--    signup happened before the trigger was installed, and for upsert sync).
drop policy if exists "Users can insert their own profile" on public.users;
create policy "Users can insert their own profile"
  on public.users for insert
  with check (auth.uid() = id);
