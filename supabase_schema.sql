-- FunLand Kids Gaming Platform Database Schema

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Profiles Table (Handles parents and children accounts)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique,
  role text default 'parent' check (role in ('parent', 'child')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Children Profiles
create table if not exists public.children (
  id uuid default gen_random_uuid() primary key,
  parent_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  avatar text default '🦖',
  level integer default 1,
  xp integer default 0,
  coins integer default 100,
  streak integer default 1,
  last_played timestamp with time zone default timezone('utc'::text, now()),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Game Scores Table
create table if not exists public.scores (
  id uuid default gen_random_uuid() primary key,
  child_id uuid references public.children(id) on delete cascade not null,
  game_id text not null,
  score integer not null,
  level_reached integer,
  played_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Achievements Table
create table if not exists public.achievements (
  id text primary key,
  title text not null,
  description text not null,
  icon text not null,
  coins_reward integer not null,
  xp_reward integer not null
);

-- 5. Child Achievements (Join Table)
create table if not exists public.child_achievements (
  child_id uuid references public.children(id) on delete cascade not null,
  achievement_id text references public.achievements(id) on delete cascade not null,
  unlocked_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (child_id, achievement_id)
);

-- 6. Playtime Sessions (For Parent Dashboard analytics)
create table if not exists public.playtime_sessions (
  id uuid default gen_random_uuid() primary key,
  child_id uuid references public.children(id) on delete cascade not null,
  game_id text not null,
  duration_seconds integer not null,
  played_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Row Level Security (RLS) Configuration
alter table public.profiles enable row level security;
alter table public.children enable row level security;
alter table public.scores enable row level security;
alter table public.achievements enable row level security;
alter table public.child_achievements enable row level security;
alter table public.playtime_sessions enable row level security;

-- Policies for Profiles
create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Policies for Children
create policy "Parents can view their children"
  on public.children for select
  using (parent_id = auth.uid());

create policy "Parents can insert their children"
  on public.children for insert
  with check (parent_id = auth.uid());

create policy "Parents can update their children"
  on public.children for update
  using (parent_id = auth.uid());

-- Policies for Scores
create policy "Parents can view scores of their children"
  on public.scores for select
  using (child_id in (select id from public.children where parent_id = auth.uid()));

create policy "Anyone can insert scores (handled via API/game execution)"
  on public.scores for insert
  with check (true);

-- Seed Default Achievements
insert into public.achievements (id, title, description, icon, coins_reward, xp_reward) values
('first_flip', 'First Flip!', 'Find a match in the Memory game', '🧠', 50, 100)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  icon = excluded.icon,
  coins_reward = excluded.coins_reward,
  xp_reward = excluded.xp_reward;

insert into public.achievements (id, title, description, icon, coins_reward, xp_reward) values
('pop_master', 'Balloon Popper', 'Pop 20 balloons in Balloon Pop', '🎈', 100, 200)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  icon = excluded.icon,
  coins_reward = excluded.coins_reward,
  xp_reward = excluded.xp_reward;

insert into public.achievements (id, title, description, icon, coins_reward, xp_reward) values
('math_whiz', 'Math Whiz', 'Answer 5 math questions correctly in a row', '✏️', 150, 300)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  icon = excluded.icon,
  coins_reward = excluded.coins_reward,
  xp_reward = excluded.xp_reward;

insert into public.achievements (id, title, description, icon, coins_reward, xp_reward) values
('speedy_runner', 'Speedy Runner', 'Run 100 meters in Endless Runner', '🏃', 120, 250)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  icon = excluded.icon,
  coins_reward = excluded.coins_reward,
  xp_reward = excluded.xp_reward;

insert into public.achievements (id, title, description, icon, coins_reward, xp_reward) values
('puzzle_master', 'Puzzle Master', 'Place 4 pieces in the Drag & Drop Puzzle', '🧩', 80, 150)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  icon = excluded.icon,
  coins_reward = excluded.coins_reward,
  xp_reward = excluded.xp_reward;
