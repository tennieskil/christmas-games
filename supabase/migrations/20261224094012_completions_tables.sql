create table public.puzzle_completions (
  id uuid primary key default gen_random_uuid(),
  team_name text not null,
  puzzle_id integer not null,
  duration_seconds integer,
  completed_at timestamp with time zone not null default now()
);

create table public.emoji_completions (
  id uuid primary key default gen_random_uuid(),
  team_name text not null,
  duration_seconds integer not null,
  completed_at timestamp with time zone not null default now()
);

alter table public.puzzle_completions enable row level security;
alter table public.emoji_completions enable row level security;

create policy "Enable read access for all users"
on public.puzzle_completions for select to public using (true);

create policy "Enable insert for all users"
on public.puzzle_completions for insert to public with check (true);

create policy "Enable read access for all users"
on public.emoji_completions for select to public using (true);

create policy "Enable insert for all users"
on public.emoji_completions for insert to public with check (true);

-- The app has no login, so it uses the anon role
grant select, insert on public.puzzle_completions, public.emoji_completions to anon, authenticated;
grant select, insert, update on public.forehead_words to anon, authenticated;

-- The leaderboard subscribes to inserts
alter publication supabase_realtime add table public.puzzle_completions, public.emoji_completions;
