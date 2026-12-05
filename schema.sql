-- DawrSmart — optional Supabase schema (demo mode uses LocalStorage)
create table if not exists offices (id uuid primary key default gen_random_uuid(), name text not null, city text not null);
create table if not exists tickets (
  id uuid primary key default gen_random_uuid(),
  office_id uuid references offices(id),
  num int not null,
  service text not null check (service in ('residence','cnie','birth','legal')),
  name text not null,
  phone text not null check (phone ~ '^(\+212|0)[5-7][0-9]{8}$'),
  slot text not null,
  status text not null default 'waiting' check (status in ('waiting','serving','done','skipped')),
  recalls int not null default 0,
  created_at timestamptz not null default now(),
  unique (office_id, num, created_at)
);
alter table tickets enable row level security;
create policy "citizens create tickets" on tickets for insert with check (true);
create policy "read tickets" on tickets for select using (true);
create policy "clerks update tickets" on tickets for update using (auth.role() = 'authenticated');
alter publication supabase_realtime add table tickets;
