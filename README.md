# DawrSmart — database setup

Run these SQL files in Supabase → SQL Editor, in this order:

1. `schema.sql` — creates the shared queue table and enables Realtime.
2. `auth.sql` — creates citizen profiles, the sign-up trigger and login lookup function.
3. `migrations/20261209_queue_security.sql` — stores personal ticket details separately and routes booking and clerk actions through restricted database functions.

## Give a clerk access to an office

Only do this from a trusted administrator session:

```sql
update public.profiles set role = 'clerk' where cnie = 'XX123456';
insert into public.clerk_offices(user_id, office)
select id, 'casa-anfa' from public.profiles where cnie = 'XX123456'
on conflict do nothing;
```

Use an office ID defined in `offices.ts`. The clerk should sign out and back in after the role change.

## Audit log

```sql
select at, action, office, ticket_num from public.audit_log order by id desc limit 50;
```

## Supabase Auth setting

The app creates an internal Auth email from the CNIE (`<cnie>@dawrsmart.example.com`). In Supabase Auth, disable email confirmation for this pilot flow; otherwise sign-up will wait for a confirmation message sent to this synthetic address. Use a real email/phone only as the contact stored in the profile.

## Security notes

- The public queue contains queue metadata, not citizen names or phone numbers.
- Names and phone numbers are stored in `ticket_private`; row-level policies limit reads to the ticket owner and assigned office clerks.
- Booking, cancellation and clerk actions use database functions. Do not grant clients direct write access to queue or private-ticket tables.
- Never put the Supabase `service_role` key or database password in frontend code or this repository.
- Apply the SQL files in order and verify the policies and functions in Supabase before enabling the live app for real users.
