-- M.B.Jewellers production schema. Run in Supabase SQL editor (or supabase db push).
create extension if not exists pgcrypto;

create table public.style_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null, slug text not null unique,
  sort_order int not null default 0, visible boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null, slug text not null unique,
  style_group_id uuid not null references public.style_groups(id),
  cover_image text, sort_order int not null default 0, visible boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.pieces (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,               -- POS tag code, one per physical piece
  name text not null,
  category_id uuid not null references public.categories(id),
  status text not null default 'available' check (status in ('available','reserved','sold','hidden')),
  purity text not null default '91.6',
  gross_weight numeric(10,3),              -- optional: only when specifically added
  less_weight numeric(10,3),
  net_weight numeric(10,3) not null check (net_weight > 0),
  featured boolean not null default false,
  party_name text,                          -- PRIVATE: admin only, never in public view
  stone_charges numeric(12,2),              -- PRIVATE: admin only, never in public view
  deleted_at timestamptz,                   -- soft delete / trash
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index pieces_category_idx on public.pieces(category_id);
create index pieces_status_idx on public.pieces(status) where deleted_at is null;
create table public.piece_media (
  id uuid primary key default gen_random_uuid(),
  piece_id uuid not null references public.pieces(id) on delete cascade,
  url text not null, kind text not null check (kind in ('image','video')),
  sort_order int not null default 1, created_at timestamptz not null default now()
);
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null, phone text not null, address text default '', pincode text default '',
  piece_code text not null, amount_paid numeric(12,2), payment_reference text default '',
  tracking_id text default '',  -- BVC tracking id (admin only)
  stage text not null default 'enquiry' check (stage in ('enquiry','price_confirmed','prepaid','reserved_paid','bvc_booked','delivered','sold')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.activity_log (
  id uuid primary key default gen_random_uuid(),
  actor text not null, action text not null, detail text default '',
  created_at timestamptz not null default now()
);
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','staff')),
  active boolean not null default true
);

-- Public catalogue view: ONLY customer-safe columns (no party_name / stone_charges).
create view public.public_pieces as
  select id, code, name, category_id, status, purity, gross_weight, less_weight,
         net_weight, featured, created_at
  from public.pieces
  where deleted_at is null and status in ('available','sold');

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and active and role in ('owner','staff'));
$$;

alter table public.style_groups enable row level security;
alter table public.categories enable row level security;
alter table public.pieces enable row level security;
alter table public.piece_media enable row level security;
alter table public.orders enable row level security;
alter table public.activity_log enable row level security;
alter table public.profiles enable row level security;

-- Public read: groups, categories, media, and the public_pieces view only.
create policy "public read groups" on public.style_groups for select using (visible);
create policy "public read categories" on public.categories for select using (visible);
create policy "public read media" on public.piece_media for select using (true);
grant select on public.public_pieces to anon, authenticated;
-- No anon policy on pieces/orders/activity/profiles: private columns unreachable by customers.
-- Staff full access (server also enforces role before using the service role).
create policy "staff all groups" on public.style_groups for all using (public.is_staff()) with check (public.is_staff());
create policy "staff all categories" on public.categories for all using (public.is_staff()) with check (public.is_staff());
create policy "staff all pieces" on public.pieces for all using (public.is_staff()) with check (public.is_staff());
create policy "staff all media" on public.piece_media for all using (public.is_staff()) with check (public.is_staff());
create policy "staff all orders" on public.orders for all using (public.is_staff()) with check (public.is_staff());
create policy "staff read activity" on public.activity_log for select using (public.is_staff());
create policy "staff insert activity" on public.activity_log for insert with check (public.is_staff());
create policy "own profile" on public.profiles for select using (id = auth.uid());

-- Storage bucket for product photos/videos (public read, staff write).
insert into storage.buckets (id, name, public) values ('product-media','product-media', true)
  on conflict (id) do nothing;
create policy "public read product media" on storage.objects for select using (bucket_id = 'product-media');
create policy "staff write product media" on storage.objects for insert with check (bucket_id = 'product-media' and public.is_staff());
create policy "staff update product media" on storage.objects for update using (bucket_id = 'product-media' and public.is_staff());
create policy "staff delete product media" on storage.objects for delete using (bucket_id = 'product-media' and public.is_staff());
