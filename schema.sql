-- DawrSmart live queue (Supabase). Run once in: Supabase > SQL Editor.
create table if not exists queue_state (
  id text primary key,
  version int not null default 0,
  data jsonb not null
);
insert into queue_state (id, data) values ('main', '{"tickets":[],"nextNum":1}') on conflict (id) do nothing;

alter table queue_state enable row level security;
create policy "anyone can read the queue" on queue_state for select using (true);
-- Pilot-grade: anyone with the public key can update. Before opening to the public, move
-- clerk actions to RPC functions restricted to authenticated clerks.
create policy "anyone can update the queue" on queue_state for update using (true) with check (true);

alter publication supabase_realtime add table queue_state;
