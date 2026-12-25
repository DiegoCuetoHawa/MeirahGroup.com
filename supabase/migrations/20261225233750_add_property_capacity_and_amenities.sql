alter table public.properties
  add column if not exists max_guests integer check (max_guests is null or max_guests >= 0),
  add column if not exists parking_spaces integer check (parking_spaces is null or parking_spaces >= 0),
  add column if not exists amenities jsonb not null default '[]'::jsonb
    check (jsonb_typeof(amenities) = 'array');
