alter table public.staff_profiles
  add column if not exists must_change_password boolean not null default true;

create or replace function private.clear_staff_password_change_requirement()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.encrypted_password is distinct from old.encrypted_password then
    update public.staff_profiles
       set must_change_password = false,
           updated_at = now()
     where id = new.id
       and must_change_password = true;
  end if;
  return new;
end;
$$;

revoke all on function private.clear_staff_password_change_requirement() from public, anon, authenticated;

drop trigger if exists staff_password_change_after_auth_update on auth.users;
create trigger staff_password_change_after_auth_update
after update of encrypted_password on auth.users
for each row
when (old.encrypted_password is distinct from new.encrypted_password)
execute function private.clear_staff_password_change_requirement();
