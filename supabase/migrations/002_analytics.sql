create table if not exists public.analytics_events (
  id bigint generated always as identity primary key,
  event text not null,
  path text not null,
  piece_code text,
  category text,
  search_term text,
  referrer text,
  visitor_id text,
  session_id text,
  device text,
  created_at timestamptz not null default now()
);
create index if not exists analytics_events_created_idx on public.analytics_events(created_at desc);
create index if not exists analytics_events_event_idx on public.analytics_events(event, created_at desc);
alter table public.analytics_events enable row level security;
-- No public policies: only the server (service role) writes/reads analytics.
