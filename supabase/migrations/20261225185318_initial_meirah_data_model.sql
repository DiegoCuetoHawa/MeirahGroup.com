-- Meirah Group shared data model. Public writes go through validated Edge Functions.
begin;

create extension if not exists btree_gist with schema extensions;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
revoke all on function public.set_updated_at() from public, anon, authenticated;

create table public.staff_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (length(trim(full_name)) between 1 and 200),
  email text not null unique,
  role text not null check (role in ('ceo','developer','advisor','operations','content')),
  category_id text not null default '',
  permissions jsonb not null default '{}'::jsonb check (jsonb_typeof(permissions) = 'object'),
  active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.staff_directory (
  id uuid primary key references public.staff_profiles(id) on delete cascade,
  display_name text not null,
  avatar_url text not null default '',
  accepts_appointments boolean not null default false,
  availability_configured boolean not null default false,
  availability jsonb not null default '{}'::jsonb check (jsonb_typeof(availability) = 'object'),
  active boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.properties (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  slug text not null unique,
  title text not null,
  title_en text not null default '',
  description text not null default '',
  description_en text not null default '',
  zone text not null,
  property_type text not null,
  beds integer check (beds >= 0),
  baths numeric check (baths >= 0),
  land_area numeric check (land_area >= 0),
  built_area numeric check (built_area >= 0),
  latitude numeric check (latitude between -90 and 90),
  longitude numeric check (longitude between -180 and 180),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index properties_public_list_idx on public.properties (published, zone, property_type);

create table public.property_offers (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete restrict,
  operation text not null check (operation in ('sale','rent_month','rent_night')),
  currency text not null check (currency in ('USD','DOP','EUR')),
  amount numeric(15,2) not null check (amount > 0),
  status text not null default 'draft' check (status in ('draft','available','reserved','closed','archived')),
  updated_at timestamptz not null default now(),
  unique(property_id, operation)
);
create index property_offers_property_idx on public.property_offers (property_id, status);

create table public.property_media (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete restrict,
  storage_path text not null unique,
  media_type text not null check (media_type in ('image','video')),
  sort_order integer not null default 0 check (sort_order >= 0),
  alt_text text not null default '',
  is_cover boolean not null default false
);
create index property_media_gallery_idx on public.property_media (property_id, sort_order);
create unique index property_one_cover on public.property_media(property_id) where is_cover;

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null unique,
  name text not null check (length(trim(name)) between 1 and 200),
  phone text not null check (length(phone) between 7 and 32),
  email text,
  interest text not null,
  message text not null default '',
  consent_at timestamptz not null,
  consent_source text not null default 'contact_form',
  stage text not null default 'new' check (stage in ('new','qualified','visit','offer','closed')),
  priority text not null default 'medium' check (priority in ('high','medium','low')),
  assigned_to uuid references public.staff_profiles(id) on delete set null,
  notes text not null default '',
  follow_up_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index leads_crm_created_idx on public.leads (stage, created_at desc);
create index leads_assignee_idx on public.leads (assigned_to, stage);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null references public.staff_profiles(id) on delete restrict,
  lead_id uuid references public.leads(id) on delete restrict,
  property_id uuid references public.properties(id) on delete restrict,
  client_name text not null check (length(trim(client_name)) between 1 and 200),
  client_phone text not null check (length(client_phone) between 7 and 32),
  client_email text,
  client_message text not null default '',
  need_type text not null default 'general',
  modality text not null default 'whatsapp',
  period tstzrange not null check (not isempty(period) and lower(period) is not null and upper(period) is not null),
  status text not null default 'pending' check (status in ('pending','confirmed','cancelled','completed')),
  created_at timestamptz not null default now(),
  exclude using gist (staff_id with =, period with &&) where (status in ('pending','confirmed'))
);
create index appointments_staff_period_idx on public.appointments using gist (staff_id, period);

create table public.reservations (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete restrict,
  lead_id uuid references public.leads(id) on delete restrict,
  client_name text not null check (length(trim(client_name)) between 1 and 200),
  client_phone text not null check (length(client_phone) between 7 and 32),
  client_email text,
  guest_count integer check (guest_count is null or guest_count > 0),
  stay daterange not null check (not isempty(stay) and lower(stay) is not null and upper(stay) is not null),
  status text not null default 'pending' check (status in ('pending','confirmed','cancelled','completed')),
  created_at timestamptz not null default now(),
  exclude using gist (property_id with =, stay with &&) where (status in ('pending','confirmed'))
);
create index reservations_property_stay_idx on public.reservations using gist (property_id, stay);

create table public.email_subscriptions (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (length(trim(email)) between 3 and 320),
  categories jsonb not null default '{"properties":true,"availability":true,"investment":true,"blog":true}'::jsonb
    check (jsonb_typeof(categories) = 'object'),
  verified_at timestamptz,
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.notification_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in ('property_created','availability_changed','investment_opportunity','blog_published')),
  property_id uuid references public.properties(id) on delete set null,
  payload jsonb not null default '{}'::jsonb check (jsonb_typeof(payload) = 'object'),
  created_by uuid references public.staff_profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.email_queue (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.notification_events(id) on delete cascade,
  subscription_id uuid not null references public.email_subscriptions(id) on delete cascade,
  status text not null default 'queued' check (status in ('queued','sending','sent','failed','cancelled')),
  attempt_count integer not null default 0 check (attempt_count >= 0),
  next_attempt_at timestamptz not null default now(),
  last_error text not null default '',
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  unique(event_id, subscription_id)
);
create index email_queue_delivery_idx on public.email_queue (status, next_attempt_at);

create or replace function public.has_staff_role(roles text[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.staff_profiles
    where id = auth.uid() and active and role = any(roles)
  );
$$;
revoke all on function public.has_staff_role(text[]) from public, anon;
grant execute on function public.has_staff_role(text[]) to authenticated;

create trigger staff_profiles_set_updated_at before update on public.staff_profiles
  for each row execute function public.set_updated_at();
create trigger staff_directory_set_updated_at before update on public.staff_directory
  for each row execute function public.set_updated_at();
create trigger properties_set_updated_at before update on public.properties
  for each row execute function public.set_updated_at();
create trigger property_offers_set_updated_at before update on public.property_offers
  for each row execute function public.set_updated_at();
create trigger leads_set_updated_at before update on public.leads
  for each row execute function public.set_updated_at();

alter table public.staff_profiles enable row level security;
alter table public.staff_directory enable row level security;
alter table public.properties enable row level security;
alter table public.property_offers enable row level security;
alter table public.property_media enable row level security;
alter table public.leads enable row level security;
alter table public.appointments enable row level security;
alter table public.reservations enable row level security;
alter table public.email_subscriptions enable row level security;
alter table public.notification_events enable row level security;
alter table public.email_queue enable row level security;

revoke all on public.staff_profiles, public.staff_directory, public.properties,
  public.property_offers, public.property_media, public.leads, public.appointments,
  public.reservations, public.email_subscriptions, public.notification_events, public.email_queue
  from anon, authenticated;

grant select on public.staff_directory, public.properties, public.property_offers, public.property_media
  to anon, authenticated;
grant select on public.staff_profiles, public.leads, public.appointments, public.reservations,
  public.email_subscriptions, public.notification_events, public.email_queue to authenticated;
grant insert, update, delete on public.staff_directory, public.properties,
  public.property_offers, public.property_media to authenticated;
grant update on public.leads to authenticated;
grant update (status) on public.appointments to authenticated;
grant update on public.reservations to authenticated;

create policy "Public active appointment directory" on public.staff_directory for select
  to anon, authenticated using (active and accepts_appointments and availability_configured);
create policy "Leadership manages appointment directory" on public.staff_directory for all
  to authenticated using (public.has_staff_role(array['ceo','developer']))
  with check (public.has_staff_role(array['ceo','developer']));
create policy "Public published properties" on public.properties for select
  to anon, authenticated using (published);
create policy "Public published offers" on public.property_offers for select
  to anon, authenticated using (status = 'available' and exists (
    select 1 from public.properties p where p.id = property_id and p.published
  ));
create policy "Public published media" on public.property_media for select
  to anon, authenticated using (exists (
    select 1 from public.properties p where p.id = property_id and p.published
  ));
create policy "Staff manage inventory" on public.properties for all
  to authenticated using (public.has_staff_role(array['ceo','developer','content']))
  with check (public.has_staff_role(array['ceo','developer','content']));
create policy "Staff manage offers" on public.property_offers for all
  to authenticated using (public.has_staff_role(array['ceo','developer','content']))
  with check (public.has_staff_role(array['ceo','developer','content']));
create policy "Staff manage media" on public.property_media for all
  to authenticated using (public.has_staff_role(array['ceo','developer','content']))
  with check (public.has_staff_role(array['ceo','developer','content']));
create policy "Read own profile or manage team" on public.staff_profiles for select
  to authenticated using (id = auth.uid() or public.has_staff_role(array['ceo','developer']));
create policy "Leadership manages staff profiles" on public.staff_profiles for update
  to authenticated using (public.has_staff_role(array['ceo','developer']))
  with check (public.has_staff_role(array['ceo','developer']));
create policy "Leadership and operations manage leads" on public.leads for all
  to authenticated using (public.has_staff_role(array['ceo','developer','operations']))
  with check (public.has_staff_role(array['ceo','developer','operations']));
create policy "Advisor reads assigned leads" on public.leads for select
  to authenticated using (assigned_to = auth.uid() and public.has_staff_role(array['advisor']));
create policy "Advisor updates assigned leads" on public.leads for update
  to authenticated using (assigned_to = auth.uid() and public.has_staff_role(array['advisor']))
  with check (assigned_to = auth.uid() and public.has_staff_role(array['advisor']));
create policy "Leadership and operations manage appointments" on public.appointments for all
  to authenticated using (public.has_staff_role(array['ceo','developer','operations']))
  with check (public.has_staff_role(array['ceo','developer','operations']));
create policy "Advisor reads own appointments" on public.appointments for select
  to authenticated using (staff_id = auth.uid() and public.has_staff_role(array['advisor']));
create policy "Advisor changes own appointment status" on public.appointments for update
  to authenticated using (staff_id = auth.uid() and public.has_staff_role(array['advisor']))
  with check (staff_id = auth.uid() and public.has_staff_role(array['advisor']));
create policy "Leadership and operations manage reservations" on public.reservations for all
  to authenticated using (public.has_staff_role(array['ceo','developer','operations']))
  with check (public.has_staff_role(array['ceo','developer','operations']));
create policy "Leadership manages subscriptions" on public.email_subscriptions for select
  to authenticated using (public.has_staff_role(array['ceo','developer','operations']));
create policy "Leadership reads notifications" on public.notification_events for select
  to authenticated using (public.has_staff_role(array['ceo','developer','operations','content']));
create policy "Leadership reads email queue" on public.email_queue for select
  to authenticated using (public.has_staff_role(array['ceo','developer','operations']));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('property-media', 'property-media', true, 52428800,
  array['image/jpeg','image/png','image/webp','image/avif','video/mp4','video/webm'])
on conflict (id) do nothing;

create policy "Inventory staff upload property media" on storage.objects for insert
  to authenticated with check (
    bucket_id = 'property-media' and public.has_staff_role(array['ceo','developer','content'])
  );
create policy "Inventory staff update property media" on storage.objects for update
  to authenticated using (
    bucket_id = 'property-media' and public.has_staff_role(array['ceo','developer','content'])
  ) with check (
    bucket_id = 'property-media' and public.has_staff_role(array['ceo','developer','content'])
  );
create policy "Inventory staff delete property media" on storage.objects for delete
  to authenticated using (
    bucket_id = 'property-media' and public.has_staff_role(array['ceo','developer','content'])
  );

-- Contact, appointment, reservation, and subscription submissions must pass through
-- a server-side function that validates consent, rate limits, and idempotency.
-- Resend secrets and domain verification are configured after account credentials are available.
commit;

