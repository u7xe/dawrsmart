-- DawrSmart: queue security. Safe to re-run (create or replace / if not exists). No data is deleted.
-- Order of the whole database: schema.sql (queue_state), auth.sql (profiles, trigger, login_email), then this file.

-- ===== Tables =====
create table if not exists public.ticket_private (
  num int primary key,
  user_id uuid not null,
  name text not null,
  phone text not null,
  hidden boolean not null default false,
  created_at timestamptz default now()
);
alter table public.ticket_private add column if not exists hidden boolean not null default false;
alter table public.ticket_private enable row level security;

create table if not exists public.clerk_offices (user_id uuid not null, office text not null, primary key (user_id, office));
alter table public.clerk_offices enable row level security;

create table if not exists public.audit_log (
  id bigserial primary key, at timestamptz not null default now(),
  user_id uuid, action text not null, office text, ticket_num int, detail text);
alter table public.audit_log enable row level security;

-- ===== Helpers =====
create or replace function public.dawr_is_clerk() returns boolean
language sql security definer set search_path = public stable
as $$ select exists (select 1 from public.profiles where id = auth.uid() and role = 'clerk') $$;

create or replace function public.dawr_day(e jsonb) returns text
language sql stable set search_path = public
as $$ select coalesce(e->>'day', to_char(to_timestamp(((e->>'at')::bigint)/1000.0) at time zone 'Africa/Casablanca','YYYY-MM-DD')) $$;

create or replace function public.dawr_my_offices() returns text[]
language sql security definer stable set search_path = public
as $$ select coalesce(array_agg(office), '{}'::text[]) from public.clerk_offices where user_id = auth.uid() $$;

create or replace function public.dawr_can_see(p_num int) returns boolean
language sql security definer stable set search_path = public
as $$
  select exists (
    select 1 from public.queue_state q
    cross join lateral jsonb_array_elements(q.data->'tickets') e
    join public.clerk_offices c on c.user_id = auth.uid() and c.office = coalesce(e->>'office','mediouna-commune')
    where q.id = 'main' and (e->>'num')::int = p_num)
$$;

-- ===== Citizen: book a ticket (server checks slot, capacity, limit of 4, same-time conflict) =====
create or replace function public.dawr_book(p_service text, p_name text, p_phone text, p_slot text, p_office text, p_kind text, p_day text)
returns jsonb language plpgsql security definer set search_path = public
as $$
declare
  s jsonb; v int; n int; k int; cnt int; mine int; t jsonb; arr jsonb;
  nz timestamp := now() at time zone 'Africa/Casablanca';
  today text := to_char(now() at time zone 'Africa/Casablanca', 'YYYY-MM-DD');
  tomorrow text := to_char((now() at time zone 'Africa/Casablanca') + interval '1 day', 'YYYY-MM-DD');
begin
  if auth.uid() is null then raise exception 'auth'; end if;
  if p_service is null or p_name is null or p_phone is null or p_slot is null or p_office is null or p_day is null
     or length(trim(p_name)) < 3 or length(p_name) > 80 or p_phone !~ '^(\+212|0)[5-7][0-9]{8}$'
     or p_slot !~ '^[0-2][0-9]:[0-5][0-9]$' or length(p_service) > 40 or length(p_office) > 60
     or p_day not in (today, tomorrow)
     or (p_kind is not null and p_kind not in ('elderly','pregnant','disabled')) then
    raise exception 'invalid';
  end if;
  if not (p_office = any (array['casa-anfa','casa-maarif','casa-sidi-belyout','casa-ain-chock','casa-ain-sebaa','casa-hay-mohammadi','casa-roches-noires','casa-hay-hassani','casa-ben-msick','casa-sbata','casa-sidi-bernoussi','casa-sidi-moumen','casa-al-fida','casa-mers-sultan','casa-moulay-rachid','casa-sidi-othmane','mechouar','mohammedia-ville','ain-harrouda','bni-yakhlef','ech-challalate','sidi-moussa-ben-ali','sidi-moussa-majdoub','bouskoura','dar-bouazza','nouaceur-ville','oulad-azzouz','oulad-salah','tit-mellil','lahraouyine','majjatia','sidi-hajjaj','mediouna-commune']::text[])) then raise exception 'invalid office'; end if;
  if p_service not in ('birth','marriage','death','legal','copy') then raise exception 'invalid service'; end if;
  if p_slot not in ('09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30','13:00','13:30','14:00','14:30','15:00','15:30') then raise exception 'invalid slot'; end if;
  if p_day = today and p_slot::time <= nz::time then raise exception 'past'; end if;
  select data, version into s, v from public.queue_state where id = 'main' for update;
  arr := coalesce(s->'tickets', '[]'::jsonb);
  select count(*) into cnt from jsonb_array_elements(arr) e
    where e->>'slot' = p_slot and coalesce(e->>'office','mediouna-commune') = p_office
      and public.dawr_day(e) = p_day and e->>'status' in ('waiting','serving');
  if cnt >= 4 then raise exception 'full'; end if;
  select count(*) into mine from public.ticket_private tp
    join jsonb_array_elements(arr) e on (e->>'num')::int = tp.num
    where tp.user_id = auth.uid() and e->>'status' in ('waiting','serving') and public.dawr_day(e) >= today;
  if mine >= 4 then raise exception 'limit'; end if;
  if exists (select 1 from public.ticket_private tp join jsonb_array_elements(arr) e on (e->>'num')::int = tp.num
    where tp.user_id = auth.uid() and e->>'slot' = p_slot and e->>'status' in ('waiting','serving') and public.dawr_day(e) = p_day) then
    raise exception 'conflict';
  end if;
  select coalesce(max(coalesce((e->>'no')::int,(e->>'num')::int)),0)+1 into k from jsonb_array_elements(arr) e
    where coalesce(e->>'office','mediouna-commune') = p_office and public.dawr_day(e) = p_day;
  n := coalesce((s->>'nextNum')::int, 1);
  t := jsonb_build_object('num', n, 'no', k, 'day', p_day, 'service', p_service, 'slot', p_slot, 'status', 'waiting',
        'recalls', 0, 'office', p_office, 'priority', p_kind is not null, 'at', (extract(epoch from now())*1000)::bigint);
  if p_kind is not null then t := t || jsonb_build_object('kind', p_kind); end if;
  update public.queue_state
    set data = jsonb_set(jsonb_set(coalesce(s,'{}'::jsonb), '{tickets}', arr || t), '{nextNum}', to_jsonb(n+1)), version = v+1
    where id = 'main';
  insert into public.ticket_private(num, user_id, name, phone) values (n, auth.uid(), trim(p_name), p_phone);
  return t;
end $$;

-- ===== Citizen: cancel (waiting) or hide (finished) one of my tickets =====
create or replace function public.dawr_delete_ticket(p_num int) returns text
language plpgsql security definer set search_path = public
as $$
declare s jsonb; v int; arr jsonb; st text;
begin
  if auth.uid() is null then raise exception 'auth'; end if;
  if not exists (select 1 from public.ticket_private where num = p_num and user_id = auth.uid()) then raise exception 'notfound'; end if;
  select data, version into s, v from public.queue_state where id = 'main' for update;
  arr := coalesce(s->'tickets', '[]'::jsonb);
  select e->>'status' into st from jsonb_array_elements(arr) e where (e->>'num')::int = p_num;
  if st = 'serving' then raise exception 'busy'; end if;
  if st = 'waiting' then
    update public.queue_state
      set data = jsonb_set(s, '{tickets}', (select coalesce(jsonb_agg(x.e order by x.i), '[]'::jsonb) from jsonb_array_elements(arr) with ordinality as x(e, i) where (x.e->>'num')::int <> p_num)),
          version = v + 1
      where id = 'main';
    delete from public.ticket_private where num = p_num and user_id = auth.uid();
    return 'cancelled';
  end if;
  update public.ticket_private set hidden = true where num = p_num and user_id = auth.uid();
  return 'hidden';
end $$;

-- ===== Clerk: one command per action, only for an office assigned in clerk_offices, with an audit line =====
create or replace function public.dawr_clerk_action(p_action text, p_office text, p_num int default null, p_value text default null, p_slot text default null)
returns boolean language plpgsql security definer set search_path = public
as $$
declare
  s jsonb; v int; arr jsonb; res jsonb := '[]'::jsonb; e jsonb; x jsonb; sc jsonb; k text;
  today text := to_char(now() at time zone 'Africa/Casablanca','YYYY-MM-DD');
  cur int; nxt int; skp int; tnum int;
begin
  if auth.uid() is null or not public.dawr_is_clerk() then raise exception 'forbidden'; end if;
  if p_office is null or not exists (select 1 from public.clerk_offices where user_id = auth.uid() and office = p_office) then raise exception 'forbidden'; end if;
  if p_action not in ('next','skip','recall','requeue','file','crowd','slotcrowd') then raise exception 'invalid'; end if;
  if p_action in ('crowd','slotcrowd') and (p_value is null or p_value not in ('','busy','medium','empty')) then raise exception 'invalid'; end if;
  if p_action = 'file' and (p_value is null or p_value not in ('','received','processing','ready')) then raise exception 'invalid'; end if;
  if p_action = 'slotcrowd' and (p_slot is null or p_slot !~ '^[0-2][0-9]:[0-5][0-9]$') then raise exception 'invalid'; end if;

  select data, version into s, v from public.queue_state where id = 'main' for update;
  s := coalesce(s, '{}'::jsonb);
  arr := coalesce(s->'tickets', '[]'::jsonb);

  if p_action in ('requeue','file') and p_num is null then raise exception 'invalid'; end if;
  if p_action in ('requeue','file') and not exists (
    select 1 from jsonb_array_elements(arr) e2
    where (e2->>'num')::int = p_num
      and coalesce(e2->>'office','mediouna-commune') = p_office
      and public.dawr_day(e2) = today
      and (p_action <> 'requeue' or e2->>'status' = 'skipped')) then
    raise exception 'forbidden';
  end if;

  select (e2->>'num')::int into cur from jsonb_array_elements(arr) e2
    where coalesce(e2->>'office','mediouna-commune') = p_office and e2->>'status' = 'serving' and public.dawr_day(e2) = today limit 1;
  select (e2->>'num')::int into nxt from jsonb_array_elements(arr) e2
    where coalesce(e2->>'office','mediouna-commune') = p_office and e2->>'status' = 'waiting' and public.dawr_day(e2) = today
    order by (case when (e2->>'priority')::boolean then 0 else 1 end), (e2->>'num')::int limit 1;
  select (e2->>'num')::int into skp from jsonb_array_elements(arr) e2
    where coalesce(e2->>'office','mediouna-commune') = p_office and e2->>'status' = 'skipped' and public.dawr_day(e2) = today
    order by (e2->>'num')::int desc limit 1;

  if p_action in ('next','skip','recall','requeue','file') then
    for e in select t.value from jsonb_array_elements(arr) with ordinality as t(value, i) order by t.i loop
      x := e; tnum := (e->>'num')::int;
      if p_action = 'next' then
        if coalesce(e->>'office','mediouna-commune') = p_office and public.dawr_day(e) = today and e->>'status' = 'serving' then
          x := jsonb_set(x, '{status}', '"done"');
        elsif tnum = nxt then
          x := jsonb_set(jsonb_set(x, '{status}', '"serving"'), '{recalls}', '0');
        end if;
      elsif p_action = 'skip' then
        if tnum = cur then x := jsonb_set(x, '{status}', '"skipped"');
        elsif coalesce(e->>'office','mediouna-commune') = p_office and public.dawr_day(e) = today and e->>'status' = 'serving' then
          x := jsonb_set(x, '{status}', '"done"');
        end if;
      elsif p_action = 'recall' then
        if cur is not null then
          if tnum = cur then x := jsonb_set(x, '{recalls}', to_jsonb(coalesce((x->>'recalls')::int, 0) + 1));
          elsif coalesce(e->>'office','mediouna-commune') = p_office and public.dawr_day(e) = today and e->>'status' = 'serving' then
            x := jsonb_set(x, '{status}', '"done"');
          end if;
        elsif tnum = skp then x := jsonb_set(jsonb_set(x, '{status}', '"serving"'), '{recalls}', '1');
        end if;
      elsif p_action = 'requeue' then
        if tnum = p_num then x := jsonb_set(x, '{status}', '"waiting"'); end if;
      elsif p_action = 'file' then
        if tnum = p_num then
          if p_value = '' then x := x - 'file'; else x := jsonb_set(x, '{file}', to_jsonb(p_value)); end if;
        end if;
      end if;
      res := res || jsonb_build_array(x);
    end loop;
    s := jsonb_set(s, '{tickets}', res);
  elsif p_action = 'crowd' then
    if p_value = '' then s := jsonb_set(s, '{crowd}', coalesce(s->'crowd','{}'::jsonb) - p_office, true);
    else s := jsonb_set(s, '{crowd}', coalesce(s->'crowd','{}'::jsonb) || jsonb_build_object(p_office, p_value), true); end if;
  elsif p_action = 'slotcrowd' then
    select coalesce(jsonb_object_agg(t.key, t.value), '{}'::jsonb) into sc
      from jsonb_each(coalesce(s->'slotCrowd','{}'::jsonb)) as t where split_part(t.key,'|',2) >= today;
    k := p_office || '|' || today || '|' || p_slot;
    if p_value = '' then sc := sc - k; else sc := sc || jsonb_build_object(k, p_value); end if;
    s := jsonb_set(s, '{slotCrowd}', sc, true);
  end if;

  update public.queue_state set data = s, version = v + 1 where id = 'main';
  insert into public.audit_log(user_id, action, office, ticket_num, detail)
    values (auth.uid(), p_action, p_office,
      coalesce(p_num, case p_action when 'next' then nxt when 'skip' then cur when 'recall' then coalesce(cur, skp) end),
      coalesce(p_value, p_slot));
  return true;
end $$;

-- ===== Preserve legacy personal fields privately before removing them from the public queue =====
-- Old tickets have no reliable Auth owner. Preserve their contact data for assigned clerks
-- instead of guessing an owner or discarding it.
alter table public.ticket_private alter column user_id drop not null;

insert into public.ticket_private(num, user_id, name, phone)
select (e->>'num')::int, null,
       coalesce(e->>'name',''), coalesce(e->>'phone','')
from public.queue_state q
cross join lateral jsonb_array_elements(coalesce(q.data->'tickets','[]'::jsonb)) e
where q.id = 'main'
  and (e ? 'name' or e ? 'phone')
  and not exists (
    select 1 from public.ticket_private tp where tp.num = (e->>'num')::int
  )
on conflict (num) do nothing;

-- Public queue remains readable, but must not contain personal contact fields.
update public.queue_state q
set data = jsonb_set(
  q.data,
  '{tickets}',
  coalesce((
    select jsonb_agg(e - 'name' - 'phone' order by ord)
    from jsonb_array_elements(coalesce(q.data->'tickets','[]'::jsonb))
         with ordinality as t(e, ord)
  ), '[]'::jsonb)
)
where q.id = 'main'
  and exists (
    select 1 from jsonb_array_elements(coalesce(q.data->'tickets','[]'::jsonb)) e
    where e ? 'name' or e ? 'phone'
  );

-- ===== Policies: the queue is publicly readable (no personal data in it); private data is owner + assigned clerks =====
drop policy if exists "anyone can update the queue" on public.queue_state;
drop policy if exists tp_read on public.ticket_private;
create policy tp_read on public.ticket_private for select to authenticated
  using (user_id = auth.uid() or public.dawr_can_see(num));

-- ===== Old, unsafe functions are removed =====
do $$ declare r record; begin
  for r in select p.oid::regprocedure as f from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname in ('queue_clerk_write','queue_book','dawr_clerk_write') loop
    execute 'drop function ' || r.f;
  end loop;
end $$;
drop function if exists public.dawr_book(text,text,text,text,text,text);

-- ===== Grants: nothing is writable directly; everything goes through the functions =====
revoke insert, update, delete on public.profiles from anon, authenticated;
revoke insert, update, delete on public.queue_state from anon, authenticated;
revoke insert, update, delete on public.ticket_private from anon, authenticated;
revoke all on public.clerk_offices, public.audit_log from anon, authenticated;

revoke all on function public.dawr_is_clerk() from public, anon;
revoke all on function public.dawr_my_offices() from public, anon;
revoke all on function public.dawr_can_see(int) from public, anon;
revoke all on function public.dawr_book(text,text,text,text,text,text,text) from public, anon;
revoke all on function public.dawr_delete_ticket(int) from public, anon;
revoke all on function public.dawr_clerk_action(text,text,int,text,text) from public, anon;
grant execute on function public.dawr_is_clerk() to authenticated;
grant execute on function public.dawr_my_offices() to authenticated;
grant execute on function public.dawr_can_see(int) to authenticated;
grant execute on function public.dawr_book(text,text,text,text,text,text,text) to authenticated;
grant execute on function public.dawr_delete_ticket(int) to authenticated;
grant execute on function public.dawr_clerk_action(text,text,int,text,text) to authenticated;
