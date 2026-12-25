alter table public.property_media
  add column if not exists source_url text;
