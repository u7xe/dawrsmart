# Supabase database

Run the SQL in the Supabase SQL Editor, in this order:

1. `schema.sql` (repo root): the `queue_state` table (one row `id = 'main'`) with Realtime on.
2. `auth.sql`: `profiles`, the sign-up trigger on `auth.users`, and `login_email`. (If this file is not in the repo yet, add it: it was run once by hand.)
3. `migrations/20261209_queue_security.sql`: private ticket data, server functions, clerk-to-office assignment, audit log, and the lock-down of direct writes. Safe to run again.

## Give a clerk access to an office
```sql
update public.profiles set role = 'clerk' where cnie = 'XX123456';
insert into public.clerk_offices(user_id, office)
select id, 'casa-anfa' from public.profiles where cnie = 'XX123456' on conflict do nothing;
```
The office ids are the ones in `offices.ts`. The person signs out and in again.

## Who did what
```sql
select at, action, office, ticket_num from public.audit_log order by id desc limit 50;
```

## Rules
- The queue (`queue_state`) is publicly readable and holds no names or phone numbers.
- Names and phones live in `ticket_private`: readable only by the ticket owner and by clerks of that ticket's office.
- Nothing can be written directly with the public key: booking, cancelling and clerk actions go through the functions `dawr_book`, `dawr_delete_ticket` and `dawr_clerk_action`.
- Never put the `service_role` key or the database password in the app or in this repository.
