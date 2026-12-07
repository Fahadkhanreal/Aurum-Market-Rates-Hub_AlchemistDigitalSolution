create extension if not exists pgcrypto;

create table if not exists latest_rates (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('gold','silver','currency','fuel','crypto','stocks')),
  market_scope text not null check (market_scope in ('international','pakistan_interbank','pakistan_open','sarafa')),
  symbol text not null,
  name text not null,
  purity_karat int,
  unit text,
  buy_price numeric,
  sell_price numeric,
  price_usd numeric,
  price_pkr numeric,
  change_value numeric,
  change_percent numeric,
  source_name text not null,
  updated_at timestamptz not null default now(),
  unique (symbol, market_scope)
);
create index if not exists latest_rates_category on latest_rates (category);

create table if not exists rate_history (
  id bigint generated always as identity primary key,
  rate_id uuid not null references latest_rates(id) on delete cascade,
  price_usd numeric,
  price_pkr numeric,
  recorded_at timestamptz not null default now()
);
create index if not exists rate_history_rate_time on rate_history (rate_id, recorded_at desc);

create table if not exists scraper_logs (
  id bigint generated always as identity primary key,
  job_name text not null,
  status text not null check (status in ('success','fallback_used','failed')),
  records_updated int not null default 0,
  error_message text,
  execution_ms int,
  ran_at timestamptz not null default now()
);
create index if not exists scraper_logs_ran_at on scraper_logs (ran_at desc);
create index if not exists scraper_logs_job_ran on scraper_logs (job_name, ran_at desc);

-- Extra tables for the admin console
create table if not exists fallback_rates (
  key text primary key,
  value_pkr numeric not null,
  updated_at timestamptz not null default now(),
  updated_by text
);

create table if not exists app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists audit_log (
  id bigint generated always as identity primary key,
  admin_email text not null,
  action text not null,
  details text,
  created_at timestamptz not null default now()
);
create index if not exists audit_log_created on audit_log (created_at desc);

-- Row level security: public can read rates only; everything else via service role
alter table latest_rates enable row level security;
alter table rate_history enable row level security;
alter table scraper_logs enable row level security;
alter table fallback_rates enable row level security;
alter table app_settings enable row level security;
alter table audit_log enable row level security;

drop policy if exists public_read_latest on latest_rates;
create policy public_read_latest on latest_rates for select using (true);

drop policy if exists public_read_history on rate_history;
create policy public_read_history on rate_history for select using (true);

-- Seed fallback_rates
insert into fallback_rates (key, value_pkr, updated_by)
values
  ('petrol_super', 266.45, 'system_seed'),
  ('hsd', 272.15, 'system_seed'),
  ('kerosene', 185.20, 'system_seed'),
  ('ldo', 168.90, 'system_seed')
on conflict (key) do nothing;

-- Seed app_settings
insert into app_settings (key, value)
values
  ('reject_invalid', 'true'::jsonb),
  ('block_spikes', 'true'::jsonb),
  ('compute_change', 'true'::jsonb),
  ('max_spike_percent', '30'::jsonb)
on conflict (key) do nothing;
