-- Give the one currently registered clerk access to every supported queue office.
-- This global access is enabled only while exactly one clerk account exists.
-- Once a second clerk is registered, normal clerk_offices assignments apply.
-- No account, ticket, or office data is changed.

create or replace function public.dawr_is_single_clerk() returns boolean
language sql security definer stable set search_path = public
as $$
  select auth.uid() is not null
     and (select count(*) from public.profiles where role = 'clerk') = 1
     and exists (select 1 from public.profiles where id = auth.uid() and role = 'clerk')
$$;

create or replace function public.dawr_my_offices() returns text[]
language sql security definer stable set search_path = public
as $$
  select case
    when public.dawr_is_single_clerk() then array[
      'casa-anfa','casa-maarif','casa-sidi-belyout','casa-ain-chock',
      'casa-ain-sebaa','casa-hay-mohammadi','casa-roches-noires','casa-hay-hassani',
      'casa-ben-msick','casa-sbata','casa-sidi-bernoussi','casa-sidi-moumen',
      'casa-al-fida','casa-mers-sultan','casa-moulay-rachid','casa-sidi-othmane',
      'mechouar','mohammedia-ville','ain-harrouda','bni-yakhlef','ech-challalate',
      'sidi-moussa-ben-ali','sidi-moussa-majdoub','bouskoura','dar-bouazza',
      'nouaceur-ville','oulad-azzouz','oulad-salah','tit-mellil','lahraouyine',
      'majjatia','sidi-hajjaj','mediouna-commune'
    ]::text[]
    else coalesce(
      (select array_agg(office order by office)
       from public.clerk_offices where user_id = auth.uid()),
      '{}'::text[]
    )
  end
$$;

create or replace function public.dawr_can_see(p_num int) returns boolean
language sql security definer stable set search_path = public
as $$
  select exists (
    select 1
    from public.queue_state q
    cross join lateral jsonb_array_elements(q.data->'tickets') e
    where q.id = 'main'
      and (e->>'num')::int = p_num
      and (
        public.dawr_is_single_clerk()
        or exists (
          select 1 from public.clerk_offices c
          where c.user_id = auth.uid()
            and c.office = coalesce(e->>'office','mediouna-commune')
        )
      )
  )
$$;

create or replace function public.dawr_clerk_action(p_action text, p_office text, p_num int default null, p_value text default null, p_slot text default null)
returns boolean language plpgsql security definer set search_path = public
as $$
declare
  s jsonb; v int; arr jsonb; res jsonb := '[]'::jsonb; e jsonb; x jsonb; sc jsonb; k text;
  today text := to_char(now() at time zone 'Africa/Casablanca','YYYY-MM-DD');
  cur int; nxt int; skp int; tnum int;
begin
  if auth.uid() is null or not public.dawr_is_clerk() then raise exception 'forbidden'; end if;
  if p_office is null or (
    not public.dawr_is_single_clerk()
    and not exists (select 1 from public.clerk_offices where user_id = auth.uid() and office = p_office)
  ) then raise exception 'forbidden'; end if;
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

revoke all on function public.dawr_is_single_clerk() from public, anon;
grant execute on function public.dawr_is_single_clerk() to authenticated;
