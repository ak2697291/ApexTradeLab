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

-- Explicit Data API Role Grants (no anon access to private trading data)
revoke all on table public.tl_profiles, public.tl_learning_progress, public.tl_quiz_attempts,
  public.tl_risk_policies, public.tl_trade_journal, public.tl_academy_snapshots from anon;
grant select, insert, update, delete on table public.tl_profiles, public.tl_learning_progress,
  public.tl_quiz_attempts, public.tl_risk_policies, public.tl_trade_journal, public.tl_academy_snapshots
  to authenticated;

-- Enable Row-Level Security (RLS) on every table
alter table public.tl_profiles enable row level security;
alter table public.tl_learning_progress enable row level security;
alter table public.tl_quiz_attempts enable row level security;
alter table public.tl_risk_policies enable row level security;
alter table public.tl_trade_journal enable row level security;
alter table public.tl_academy_snapshots enable row level security;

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
    'tl_academy_snapshots'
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
