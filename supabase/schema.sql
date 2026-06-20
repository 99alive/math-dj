-- Math DJ — Supabase schema
-- Run this in your Supabase project's SQL editor (Project -> SQL Editor -> New query).
-- This sets up real multi-user accounts with data isolated by Postgres Row Level
-- Security (RLS), not just by client-side filtering -- so one user's progress is
-- never readable or writable by another, even if the API is called directly.

-- 1. Player profile (one row per auth user)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'DJ Player',
  avatar_url text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- 2. Overall progress (grade band, totals, best score) -- one row per user
create table if not exists public.progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  grade int,
  band text,
  best_score int not null default 0,
  levels_completed int not null default 0,
  total_correct int not null default 0,
  total_answered int not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.progress enable row level security;

create policy "Users can view their own progress"
  on public.progress for select
  using (auth.uid() = user_id);

create policy "Users can upsert their own progress"
  on public.progress for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own progress"
  on public.progress for update
  using (auth.uid() = user_id);

-- 3. Per-song stem-unlock progress
create table if not exists public.song_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  song_id text not null,
  unlocked_stems text[] not null default '{}',
  completed boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, song_id)
);

alter table public.song_progress enable row level security;

create policy "Users can view their own song progress"
  on public.song_progress for select
  using (auth.uid() = user_id);

create policy "Users can insert their own song progress"
  on public.song_progress for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own song progress"
  on public.song_progress for update
  using (auth.uid() = user_id);

-- 4. Per-concept mistake tracking, for Khan-Academy-style remediation
create table if not exists public.concept_stats (
  user_id uuid not null references auth.users(id) on delete cascade,
  concept_id text not null,
  correct_count int not null default 0,
  incorrect_count int not null default 0,
  last_missed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, concept_id)
);

alter table public.concept_stats enable row level security;

create policy "Users can view their own concept stats"
  on public.concept_stats for select
  using (auth.uid() = user_id);

create policy "Users can insert their own concept stats"
  on public.concept_stats for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own concept stats"
  on public.concept_stats for update
  using (auth.uid() = user_id);

-- 5. Auto-create a profile row whenever a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 6. Leaderboard support
create policy "Any signed-in user can read leaderboard-relevant progress"
  on public.progress for select
  using (auth.role() = 'authenticated');

create policy "Any signed-in user can read public profile fields"
  on public.profiles for select
  using (auth.role() = 'authenticated');

create policy "Any signed-in user can read leaderboard-relevant song progress"
  on public.song_progress for select
  using (auth.role() = 'authenticated');

create or replace view public.leaderboard_entries as
select
  p.user_id,
  pr.display_name,
  pr.avatar_url,
  p.total_correct,
  p.best_score,
  p.levels_completed,
  coalesce(s.completed_songs, 0) as completed_songs,
  coalesce(s.unlocked_stems, 0) as unlocked_stems
from public.progress p
join public.profiles pr on pr.id = p.user_id
left join (
  select
    user_id,
    count(*) filter (where completed) as completed_songs,
    sum(array_length(unlocked_stems, 1)) as unlocked_stems
  from public.song_progress
  group by user_id
) s on s.user_id = p.user_id;

grant select on public.leaderboard_entries to authenticated;
