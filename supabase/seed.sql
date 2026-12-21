-- Seed style groups, categories and the 10 known pieces. Run after 001_init.sql.
insert into public.style_groups (name, slug, sort_order) values
 ('Temple Jewellery','temple-jewellery',1),('Nakshi Jewellery','nakshi-jewellery',2),
 ('Daily Use Lightweight','daily-use-lightweight',3),('Bridal','bridal',4),
 ('Men''s Jewellery','mens-jewellery',5),('Ladies Jewellery','ladies-jewellery',6)
on conflict (slug) do nothing;

insert into public.categories (name, slug, style_group_id, sort_order)
select v.name, v.slug, g.id, v.ord from (values
 ('Haram & Long Necklace','haram-long-necklace','temple-jewellery',1),
 ('Short Necklace & Choker','short-necklace-choker','ladies-jewellery',2),
 ('Pearl Necklace & Hara','pearl-necklace-hara','ladies-jewellery',3),
 ('Stone Necklace','stone-necklace','ladies-jewellery',4),
 ('Bangles & Kada','bangles-kada','ladies-jewellery',5),
 ('Earrings & Jhumka','earrings-jhumka','daily-use-lightweight',6),
 ('Rings','rings','daily-use-lightweight',7),
 ('Daily Use Chain','daily-use-chain','daily-use-lightweight',8),
 ('Bracelets','bracelets','daily-use-lightweight',9),
 ('Maang Tika','maang-tika','bridal',10),
 ('Bridal Sets','bridal-sets','bridal',11),
 ('Daily-Wear Sets','daily-wear-sets','daily-use-lightweight',12),
 ('Men''s & Groom Collection','mens-groom-collection','mens-jewellery',13),
 ('Antique Watch','antique-watch','mens-jewellery',14)
) as v(name, slug, gslug, ord) join public.style_groups g on g.slug = v.gslug
on conflict (slug) do nothing;

insert into public.pieces (code, name, category_id, status, net_weight, gross_weight, less_weight, featured)
select v.code, v.name, c.id, v.status, v.net, v.gross, v.less, v.featured from (values
 ('MB-1001','Hara','pearl-necklace-hara','available',21.430,null::numeric,null::numeric,true),
 ('MB-1002','Necklace','short-necklace-choker','available',25.900,null,null,true),
 ('MB-1003','Necklace','short-necklace-choker','available',22.020,null,null,true),
 ('MB-1004','Stone Necklace','stone-necklace','available',22.850,null,null,true),
 ('MB-1005','Stone Necklace','stone-necklace','available',16.980,null,null,true),
 ('MB-1006','Bangles','bangles-kada','available',24.710,null,null,true),
 ('MB-1007','Bangles','bangles-kada','available',19.830,null,null,false),
 ('MB-1008','Antique Watch','antique-watch','available',12.720,null,null,false),
 ('MB-1009','Antique Watch','antique-watch','sold',10.350,null,null,true),
 ('I26619','S T Hangings','earrings-jhumka','available',1.300,2.080,0.780,false)
) as v(code, name, cslug, status, net, gross, less, featured)
join public.categories c on c.slug = v.cslug
on conflict (code) do nothing;
-- Private fields (party_name, stone_charges) intentionally left empty in seed.
-- Photos live in the public product-media storage bucket; I26619 has no photo yet.
insert into public.piece_media (piece_id, url, kind, sort_order)
select p.id, 'https://kutrondxyfwlxwgtoffj.supabase.co/storage/v1/object/public/product-media/' || v.file, 'image', 1
from (values
 ('MB-1001','hara-21-430.jpg'),('MB-1002','necklace-25-900.jpg'),('MB-1003','necklace-22-020.jpg'),
 ('MB-1004','stone-necklace-22-850.jpg'),('MB-1005','stone-necklace-16-980.jpg'),('MB-1006','bangles-24-710.jpg'),
 ('MB-1007','bangles-19-830.jpg'),('MB-1008','antique-watch-12-72.jpg'),('MB-1009','antique-watch-10-35.jpg')
) as v(code, file) join public.pieces p on p.code = v.code
where not exists (select 1 from public.piece_media m where m.piece_id = p.id);
