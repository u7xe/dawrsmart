-- DawrSmart shared queue state.
-- Safe to re-run. Apply auth.sql and migrations/20261209_queue_security.sql afterwards.

create table if not exists public.queue_state (
  id text primary key,
  version int not null default 0,
  data jsonb not null
);

insert into public.queue_state (id, data)
values ('main', '{"tickets":[],"nextNum":1}'::jsonb)
on conflict (id) do nothing;

alter table public.queue_state enable row level security;

drop policy if exists "anyone can read the queue" on public.queue_state;
create policy "anyone can read the queue"
  on public.queue_state for select
  using (true);

-- No client-side writes. All live mutations must use the restricted RPC functions
-- installed by migrations/20261209_queue_security.sql.
drop policy if exists "anyone can update the queue" on public.queue_state;
revoke insert, update, delete on public.queue_state from anon, authenticated;
grant select on public.queue_state to anon, authenticated;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'queue_state'
  ) then
    alter publication supabase_realtime add table public.queue_state;
  end if;
end
$$;
