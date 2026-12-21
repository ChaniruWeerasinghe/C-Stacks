-- Run this SQL once in your Supabase SQL Editor to enable live multi-user trees on cstacks.app/tree
-- Then set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your environment variables.

create table if not exists public.christmas_trees (
  id text primary key,
  owner_name text not null check (char_length(owner_name) between 2 and 32),
  style text not null default 'nordic-pine',
  customization jsonb not null default '{}'::jsonb,
  owner_token text not null,
  created_at timestamptz not null default now(),
  unlock_date timestamptz not null default '2026-12-25T00:00:00Z'
);

-- Safe migration if the table already existed before customization was added
alter table public.christmas_trees
  add column if not exists customization jsonb not null default '{}'::jsonb;

create table if not exists public.christmas_gifts (
  id text primary key,
  tree_id text not null references public.christmas_trees(id) on delete cascade,
  sender_name text not null check (char_length(sender_name) between 2 and 32),
  message text not null check (char_length(message) between 1 and 400),
  design jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_christmas_gifts_tree_id on public.christmas_gifts(tree_id);

alter table public.christmas_trees enable row level security;
alter table public.christmas_gifts enable row level security;

-- Public read/insert policies for shareable trees
drop policy if exists "Anyone can view trees" on public.christmas_trees;
create policy "Anyone can view trees"
  on public.christmas_trees for select
  using (true);

drop policy if exists "Anyone can create a tree" on public.christmas_trees;
create policy "Anyone can create a tree"
  on public.christmas_trees for insert
  with check (true);

drop policy if exists "Anyone can view gifts on a tree" on public.christmas_gifts;
create policy "Anyone can view gifts on a tree"
  on public.christmas_gifts for select
  using (true);

drop policy if exists "Anyone can leave a gift" on public.christmas_gifts;
create policy "Anyone can leave a gift"
  on public.christmas_gifts for insert
  with check (true);
