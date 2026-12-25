begin;

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create or replace function private.has_staff_role(roles text[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.staff_profiles
    where id = (select auth.uid()) and active and role = any(roles)
  );
$$;
revoke all on function private.has_staff_role(text[]) from public, anon;
grant execute on function private.has_staff_role(text[]) to authenticated;

drop policy "Public active appointment directory" on public.staff_directory;
drop policy "Leadership manages appointment directory" on public.staff_directory;
create policy "Public active appointment directory" on public.staff_directory for select
  to anon using (active and accepts_appointments and availability_configured);
create policy "Authenticated appointment directory read" on public.staff_directory for select
  to authenticated using (
    (active and accepts_appointments and availability_configured)
    or (select private.has_staff_role(array['ceo','developer']))
  );
create policy "Leadership inserts appointment directory" on public.staff_directory for insert
  to authenticated with check ((select private.has_staff_role(array['ceo','developer'])));
create policy "Leadership updates appointment directory" on public.staff_directory for update
  to authenticated using ((select private.has_staff_role(array['ceo','developer'])))
  with check ((select private.has_staff_role(array['ceo','developer'])));
create policy "Leadership deletes appointment directory" on public.staff_directory for delete
  to authenticated using ((select private.has_staff_role(array['ceo','developer'])));

drop policy "Public published properties" on public.properties;
drop policy "Staff manage inventory" on public.properties;
create policy "Public published properties" on public.properties for select
  to anon using (published);
create policy "Authenticated published or staff properties" on public.properties for select
  to authenticated using (published or (select private.has_staff_role(array['ceo','developer','content'])));
create policy "Staff insert inventory" on public.properties for insert
  to authenticated with check ((select private.has_staff_role(array['ceo','developer','content'])));
create policy "Staff update inventory" on public.properties for update
  to authenticated using ((select private.has_staff_role(array['ceo','developer','content'])))
  with check ((select private.has_staff_role(array['ceo','developer','content'])));
create policy "Staff delete inventory" on public.properties for delete
  to authenticated using ((select private.has_staff_role(array['ceo','developer','content'])));

drop policy "Public published offers" on public.property_offers;
drop policy "Staff manage offers" on public.property_offers;
create policy "Public published offers" on public.property_offers for select
  to anon using (status = 'available' and exists (
    select 1 from public.properties p where p.id = property_id and p.published
  ));
create policy "Authenticated published or staff offers" on public.property_offers for select
  to authenticated using (
    (status = 'available' and exists (
      select 1 from public.properties p where p.id = property_id and p.published
    )) or (select private.has_staff_role(array['ceo','developer','content']))
  );
create policy "Staff insert offers" on public.property_offers for insert
  to authenticated with check ((select private.has_staff_role(array['ceo','developer','content'])));
create policy "Staff update offers" on public.property_offers for update
  to authenticated using ((select private.has_staff_role(array['ceo','developer','content'])))
  with check ((select private.has_staff_role(array['ceo','developer','content'])));
create policy "Staff delete offers" on public.property_offers for delete
  to authenticated using ((select private.has_staff_role(array['ceo','developer','content'])));

drop policy "Public published media" on public.property_media;
drop policy "Staff manage media" on public.property_media;
create policy "Public published media" on public.property_media for select
  to anon using (exists (
    select 1 from public.properties p where p.id = property_id and p.published
  ));
create policy "Authenticated published or staff media" on public.property_media for select
  to authenticated using (
    exists (select 1 from public.properties p where p.id = property_id and p.published)
    or (select private.has_staff_role(array['ceo','developer','content']))
  );
create policy "Staff insert media" on public.property_media for insert
  to authenticated with check ((select private.has_staff_role(array['ceo','developer','content'])));
create policy "Staff update media" on public.property_media for update
  to authenticated using ((select private.has_staff_role(array['ceo','developer','content'])))
  with check ((select private.has_staff_role(array['ceo','developer','content'])));
create policy "Staff delete media" on public.property_media for delete
  to authenticated using ((select private.has_staff_role(array['ceo','developer','content'])));

drop policy "Read own profile or manage team" on public.staff_profiles;
drop policy "Leadership manages staff profiles" on public.staff_profiles;
create policy "Read own profile or manage team" on public.staff_profiles for select
  to authenticated using (
    id = (select auth.uid()) or (select private.has_staff_role(array['ceo','developer']))
  );
create policy "Leadership updates staff profiles" on public.staff_profiles for update
  to authenticated using ((select private.has_staff_role(array['ceo','developer'])))
  with check ((select private.has_staff_role(array['ceo','developer'])));

drop policy "Leadership and operations manage leads" on public.leads;
drop policy "Advisor reads assigned leads" on public.leads;
drop policy "Advisor updates assigned leads" on public.leads;
grant insert on public.leads to authenticated;
create policy "Staff read permitted leads" on public.leads for select
  to authenticated using (
    (select private.has_staff_role(array['ceo','developer','operations']))
    or (assigned_to = (select auth.uid()) and (select private.has_staff_role(array['advisor'])))
  );
create policy "Staff insert leads" on public.leads for insert
  to authenticated with check ((select private.has_staff_role(array['ceo','developer','operations'])));
create policy "Staff update permitted leads" on public.leads for update
  to authenticated using (
    (select private.has_staff_role(array['ceo','developer','operations']))
    or (assigned_to = (select auth.uid()) and (select private.has_staff_role(array['advisor'])))
  ) with check (
    (select private.has_staff_role(array['ceo','developer','operations']))
    or (assigned_to = (select auth.uid()) and (select private.has_staff_role(array['advisor'])))
  );
create policy "Leadership deletes leads" on public.leads for delete
  to authenticated using ((select private.has_staff_role(array['ceo','developer','operations'])));

drop policy "Leadership and operations manage appointments" on public.appointments;
drop policy "Advisor reads own appointments" on public.appointments;
drop policy "Advisor changes own appointment status" on public.appointments;
create policy "Staff read permitted appointments" on public.appointments for select
  to authenticated using (
    (select private.has_staff_role(array['ceo','developer','operations']))
    or (staff_id = (select auth.uid()) and (select private.has_staff_role(array['advisor'])))
  );
create policy "Staff update permitted appointment status" on public.appointments for update
  to authenticated using (
    (select private.has_staff_role(array['ceo','developer','operations']))
    or (staff_id = (select auth.uid()) and (select private.has_staff_role(array['advisor'])))
  ) with check (
    (select private.has_staff_role(array['ceo','developer','operations']))
    or (staff_id = (select auth.uid()) and (select private.has_staff_role(array['advisor'])))
  );

drop policy "Leadership and operations manage reservations" on public.reservations;
create policy "Leadership and operations read reservations" on public.reservations for select
  to authenticated using ((select private.has_staff_role(array['ceo','developer','operations'])));
create policy "Leadership and operations update reservations" on public.reservations for update
  to authenticated using ((select private.has_staff_role(array['ceo','developer','operations'])))
  with check ((select private.has_staff_role(array['ceo','developer','operations'])));

drop policy "Leadership manages subscriptions" on public.email_subscriptions;
create policy "Leadership manages subscriptions" on public.email_subscriptions for select
  to authenticated using ((select private.has_staff_role(array['ceo','developer','operations'])));
drop policy "Leadership reads notifications" on public.notification_events;
create policy "Leadership reads notifications" on public.notification_events for select
  to authenticated using ((select private.has_staff_role(array['ceo','developer','operations','content'])));
drop policy "Leadership reads email queue" on public.email_queue;
create policy "Leadership reads email queue" on public.email_queue for select
  to authenticated using ((select private.has_staff_role(array['ceo','developer','operations'])));

drop policy "Inventory staff upload property media" on storage.objects;
drop policy "Inventory staff update property media" on storage.objects;
drop policy "Inventory staff delete property media" on storage.objects;
create policy "Inventory staff read property media" on storage.objects for select
  to authenticated using (
    bucket_id = 'property-media' and (select private.has_staff_role(array['ceo','developer','content']))
  );
create policy "Inventory staff upload property media" on storage.objects for insert
  to authenticated with check (
    bucket_id = 'property-media' and (select private.has_staff_role(array['ceo','developer','content']))
  );
create policy "Inventory staff update property media" on storage.objects for update
  to authenticated using (
    bucket_id = 'property-media' and (select private.has_staff_role(array['ceo','developer','content']))
  ) with check (
    bucket_id = 'property-media' and (select private.has_staff_role(array['ceo','developer','content']))
  );
create policy "Inventory staff delete property media" on storage.objects for delete
  to authenticated using (
    bucket_id = 'property-media' and (select private.has_staff_role(array['ceo','developer','content']))
  );

create index if not exists appointments_lead_idx on public.appointments (lead_id);
create index if not exists appointments_property_idx on public.appointments (property_id);
create index if not exists email_queue_subscription_idx on public.email_queue (subscription_id);
create index if not exists notification_events_creator_idx on public.notification_events (created_by);
create index if not exists notification_events_property_idx on public.notification_events (property_id);
create index if not exists reservations_lead_idx on public.reservations (lead_id);

drop function public.has_staff_role(text[]);
commit;

