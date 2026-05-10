-- ============================================================
-- Ivan & Candice — Household Budget · Supabase Schema
-- Run this entire file in your Supabase SQL Editor
-- ============================================================

-- Categories (parent + sub, self-referential)
create table if not exists categories (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  icon          text not null default '📦',
  group_name    text not null default 'Personal',
  parent_id     uuid references categories(id) on delete cascade,
  planned       numeric default 0,
  due_day       integer,           -- 1–31: day of month bill is due
  is_weekly     boolean default false,
  weekly_amount numeric default 0, -- budget per week when is_weekly = true
  display_order integer default 0,
  created_at    timestamptz default now()
);

-- Income (one row per paycheck per month)
create table if not exists income (
  id               uuid primary key default gen_random_uuid(),
  month_key        text not null,     -- '2026-05'
  person           text not null,     -- 'ivan' | 'candice'
  name             text not null,
  expected_amount  numeric not null,
  confirmed_amount numeric,
  is_confirmed     boolean default false,
  pay_date         date,
  week_num         integer,           -- 1–5
  created_at       timestamptz default now()
);

-- Transactions (actual spending logged against a sub-category)
create table if not exists transactions (
  id           uuid primary key default gen_random_uuid(),
  category_id  uuid references categories(id) on delete cascade,
  month_key    text not null,
  week_num     integer,
  description  text default '',
  amount       numeric not null,
  date         date not null,
  created_at   timestamptz default now()
);

-- ── Row Level Security ───────────────────────────────────────
-- Personal app — open access (no auth needed)
alter table categories   enable row level security;
alter table income       enable row level security;
alter table transactions enable row level security;

drop policy if exists "open_access" on categories;
drop policy if exists "open_access" on income;
drop policy if exists "open_access" on transactions;

create policy "open_access" on categories   for all using (true) with check (true);
create policy "open_access" on income       for all using (true) with check (true);
create policy "open_access" on transactions for all using (true) with check (true);

-- ── Indexes for performance ──────────────────────────────────
create index if not exists idx_income_month       on income(month_key);
create index if not exists idx_transactions_month on transactions(month_key);
create index if not exists idx_categories_parent  on categories(parent_id);
