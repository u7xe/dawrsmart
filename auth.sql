-- DawrSmart authentication foundation.
-- Run after schema.sql and before migrations/20261209_queue_security.sql.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  cnie text not null unique,
  contact_kind text not null check (contact_kind in ('email','phone','cnie')),
  contact text not null,
  role text not null default 'citizen' check (role in ('citizen','clerk')),
  created_at timestamptz not null default now(),
  constraint profiles_contact_kind_contact_unique unique (contact_kind, contact)
);
alter table public.profiles enable row level security;
drop policy if exists profiles_read_own on public.profiles;
create policy profiles_read_own on public.profiles for select to authenticated using (id = auth.uid());

create or replace function public.dawr_new_profile()
returns trigger language plpgsql security definer set search_path = public
as $$
declare
  m text := coalesce(new.raw_user_meta_data->>'contact_kind', 'cnie');
  c text := coalesce(new.raw_user_meta_data->>'contact', new.raw_user_meta_data->>'cnie', '');
begin
  if m not in ('email','phone','cnie')
     or length(trim(coalesce(new.raw_user_meta_data->>'name',''))) < 3
     or length(trim(coalesce(new.raw_user_meta_data->>'cnie',''))) < 5
     or c = '' then raise exception 'invalid profile'; end if;
  insert into public.profiles(id,name,cnie,contact_kind,contact,role)
  values (
    new.id, trim(new.raw_user_meta_data->>'name'),
    upper(regexp_replace(new.raw_user_meta_data->>'cnie', '\s', '', 'g')),
    m,
    case when m='email' then lower(trim(c))
         when m='cnie' then upper(regexp_replace(c, '\s', '', 'g'))
         else regexp_replace(c, '[\s.-]', '', 'g') end,
    'citizen'
  );
  return new;
end;
$$;
drop trigger if exists dawr_auth_user_created on auth.users;
create trigger dawr_auth_user_created after insert on auth.users
for each row execute function public.dawr_new_profile();

-- Identifier lookup is handled by supabase/functions/login; never expose it as an RPC.\nrevoke all on function public.dawr_new_profile() from public, anon, authenticated;
revoke all on function public.login_email(text,text) from public;
grant execute on function public.login_email(text,text) to anon, authenticated;
