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

create or replace function public.login_email(p_kind text,p_value text)
returns text language sql security definer set search_path = public stable
as $$
  select lower(p.cnie) || '@dawrsmart.example.com'
  from public.profiles p
  where
    (p_kind='cnie' and p.cnie=upper(regexp_replace(trim(p_value), '\s', '', 'g')))
    or
    (p_kind in ('email','phone') and p.contact_kind=p_kind and
      p.contact=case when p_kind='email' then lower(trim(p_value))
                     else regexp_replace(trim(p_value), '[\s.-]', '', 'g') end)
  limit 1
$$;
revoke all on function public.dawr_new_profile() from public, anon, authenticated;
revoke all on function public.login_email(text,text) from public;
grant execute on function public.login_email(text,text) to anon, authenticated;
