alter table public.pieces add column if not exists details text;
drop view if exists public.public_pieces;
create view public.public_pieces as
  select id, code, name, category_id, status, purity, gross_weight, less_weight,
         net_weight, featured, details, created_at
  from public.pieces
  where deleted_at is null and status in ('available','sold');
grant select on public.public_pieces to anon, authenticated;
