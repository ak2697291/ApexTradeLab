-- Apex TradeLab — Namespaced Supabase Postgres Schema (tl_* prefix)
-- Project: SystemDesignProject (rudjdpnltcenvipuqerf)
-- Namespaced with `tl_` so zero existing tables (profiles, study_topics, ef_*, etc.) are touched.

create extension if not exists pgcrypto;

-- 1. TradeLab Profile & Preferences
create table if not exists public.tl_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  theme text not null default 'dark' check (theme in ('dark', 'light')),
  total_xp integer not null default 0 check (total_xp >= 0),
  rank_label text not null default 'Novice Observer',
  updated_at timestamptz not null default now()
);

-- 2. Completed Theory Modules, Beginner Books & Exercise Steps
create table if not exists public.tl_learning_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_type text not null check (item_type in ('lesson', 'book', 'step')),
  item_id text not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, item_type, item_id)
);

-- 3. Graded Quiz Attempts History (EX1..EX13+)
create table if not exists public.tl_quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  exercise_id text not null,
  score integer not null check (score >= 0),
  total integer not null check (total > 0),
  pct integer not null check (pct between 0 and 100),
  created_at timestamptz not null default now()
);
create index if not exists idx_tl_quiz_attempts_user_ex
  on public.tl_quiz_attempts (user_id, exercise_id, created_at desc);

-- 4. Hard Risk Circuit-Breaker Policy (1 row per user)
create table if not exists public.tl_risk_policies (
  user_id uuid primary key references auth.users(id) on delete cascade,
  account_size numeric not null default 1000000 check (account_size > 0),
  max_risk_pct numeric not null default 1.0 check (max_risk_pct > 0 and max_risk_pct <= 100),
  max_portfolio_heat numeric not null default 4.0 check (max_portfolio_heat > 0 and max_portfolio_heat <= 100),
  daily_kill_r numeric not null default -2.0 check (daily_kill_r < 0),
  monthly_pause_pct numeric not null default -6.0 check (monthly_pause_pct < 0),
  updated_at timestamptz not null default now()
);

-- 5. Paper / Live Trade Journal
create table if not exists public.tl_trade_journal (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id text,
  trade_date date not null default current_date,
  ticker text not null,
  setup text not null,
  direction text not null default 'Long',
  risk_amt numeric not null default 0 check (risk_amt >= 0),
  pnl_amt numeric not null default 0,
  r_mult numeric not null default 0,
  rule_followed boolean not null default true,
  note text not null default '',
  created_at timestamptz not null default now(),
  unique (user_id, client_id)
);
create index if not exists idx_tl_trade_journal_user_date
  on public.tl_trade_journal (user_id, trade_date desc);

-- 6. Compact Full-State Snapshot Table (fast single-request sync)
create table if not exists public.tl_academy_snapshots (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state_json jsonb not null,
  updated_at timestamptz not null default now()
);

-- 7. Arcade Stats, Streak & Unlocked Badges
create table if not exists public.tl_arcade_stats (
  user_id uuid primary key references auth.users(id) on delete cascade,
  streak_count integer not null default 1,
  streak_last_date date not null default current_date,
  arcade_xp integer not null default 0,
  games_played integer not null default 0,
  best_score integer not null default 0,
  best_combo integer not null default 0,
  unlocked_badges jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- 8. Apex AI Mentor Chat History
create table if not exists public.tl_ai_conversations (
  user_id uuid primary key references auth.users(id) on delete cascade,
  messages jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- Explicit Data API Role Grants (no anon access to private trading data)
revoke all on table public.tl_profiles, public.tl_learning_progress, public.tl_quiz_attempts,
  public.tl_risk_policies, public.tl_trade_journal, public.tl_academy_snapshots,
  public.tl_arcade_stats, public.tl_ai_conversations from anon;
grant select, insert, update, delete on table public.tl_profiles, public.tl_learning_progress,
  public.tl_quiz_attempts, public.tl_risk_policies, public.tl_trade_journal, public.tl_academy_snapshots,
  public.tl_arcade_stats, public.tl_ai_conversations
  to authenticated;

-- Enable Row-Level Security (RLS) on every private table
alter table public.tl_profiles enable row level security;
alter table public.tl_learning_progress enable row level security;
alter table public.tl_quiz_attempts enable row level security;
alter table public.tl_risk_policies enable row level security;
alter table public.tl_trade_journal enable row level security;
alter table public.tl_academy_snapshots enable row level security;
alter table public.tl_arcade_stats enable row level security;
alter table public.tl_ai_conversations enable row level security;

-- Owner-only Policies using `TO authenticated` + `(select auth.uid())` initplan pattern
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'tl_profiles',
    'tl_learning_progress',
    'tl_quiz_attempts',
    'tl_risk_policies',
    'tl_trade_journal',
    'tl_academy_snapshots',
    'tl_arcade_stats',
    'tl_ai_conversations'
  ] loop
    execute format('drop policy if exists %I on public.%I', tbl || '_select_own', tbl);
    execute format('drop policy if exists %I on public.%I', tbl || '_insert_own', tbl);
    execute format('drop policy if exists %I on public.%I', tbl || '_update_own', tbl);
    execute format('drop policy if exists %I on public.%I', tbl || '_delete_own', tbl);

    execute format(
      'create policy %I on public.%I for select to authenticated using ((select auth.uid()) = user_id)',
      tbl || '_select_own', tbl
    );
    execute format(
      'create policy %I on public.%I for insert to authenticated with check ((select auth.uid()) = user_id)',
      tbl || '_insert_own', tbl
    );
    execute format(
      'create policy %I on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)',
      tbl || '_update_own', tbl
    );
    execute format(
      'create policy %I on public.%I for delete to authenticated using ((select auth.uid()) = user_id)',
      tbl || '_delete_own', tbl
    );
  end loop;
end $$;

-- ============================================================================
-- Public Read-Only Content Catalog Tables (seeded via supabase/seed_content.sql)
-- ============================================================================

create table if not exists public.tl_modules (
  id text primary key,
  sort_order integer not null,
  code text not null,
  title text not null,
  level text not null,
  duration text not null,
  icon text not null,
  summary text not null,
  sources jsonb not null default '[]'::jsonb,
  quick_checks jsonb not null default '[]'::jsonb,
  sections jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.tl_real_examples (
  key text primary key,
  module_id text not null,
  section_index integer not null,
  tag text not null,
  title text not null,
  story text not null,
  lesson text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.tl_patterns (
  id text primary key,
  kind text not null,
  name text not null,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.tl_strategies (
  id text primary key,
  name text not null,
  category text not null,
  payload jsonb not null,
  guide jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.tl_option_presets (
  id text primary key,
  name text not null,
  bias text not null,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.tl_exercises (
  id text primary key,
  sort_order integer not null,
  day_label text not null,
  phase text not null,
  module_id text not null,
  title text not null,
  duration text not null,
  objectives jsonb not null default '[]'::jsonb,
  steps jsonb not null default '[]'::jsonb,
  quiz jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.tl_books (
  id text primary key,
  sort_order integer,
  is_beginner_track boolean not null default false,
  category text not null,
  title text not null,
  author text not null,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.tl_trading_types (
  id text primary key,
  name text not null,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

-- Public read-only access (writes revoked from anon & authenticated)
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'tl_modules',
    'tl_real_examples',
    'tl_patterns',
    'tl_strategies',
    'tl_option_presets',
    'tl_exercises',
    'tl_books',
    'tl_trading_types'
  ] loop
    execute format('revoke all on table public.%I from anon, authenticated', tbl);
    execute format('grant select on table public.%I to anon, authenticated', tbl);
    execute format('alter table public.%I enable row level security', tbl);
    execute format('drop policy if exists %I on public.%I', tbl || '_public_read', tbl);
    execute format(
      'create policy %I on public.%I for select to anon, authenticated using (true)',
      tbl || '_public_read', tbl
    );
  end loop;
end $$;
