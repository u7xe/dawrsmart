# DawrSmart — دورك ذكي

DawrSmart is an independent pilot for digital administration queues in Morocco. Citizens can review service checklists, reserve a time, receive a QR ticket and follow the queue. Clerks can advance the queue and update ticket/file status.

> This is a pilot project, not an official government service. Document requirements, fees and office details must be confirmed with the relevant administration before real-world use.

## Features

- Expanded Moroccan public-service directory covering identity, civil status, social protection, education, employment, justice, land, urban permits, business, transport, customs and citizen complaints (46 catalogued entries).
- Link to the official Idarati national procedure directory for procedures not yet listed in DawrSmart. The Ministry reports more than 2,700 procedures there; DawrSmart is a curated guide, not a complete copy of that catalogue.
- Search services in Arabic, French and Darija aliases; when a local office is not listed, open a map search using the entered locality.
- Document lists are indicative preparation checklists, not exhaustive official requirements. Citizens must confirm exact requirements, eligibility, fees and processing location with the linked official portal or competent administration.

- Citizen booking flow with office, service, day and time selection.
- Ticket QR code and queue status.
- Clerk workspace for next, skip, recall, requeue and file status.
- Arabic, French and English interface.
- Local demo mode when Supabase environment variables are not configured.
- Live shared queue when Supabase is configured.
- On-device OCR assistance. OCR extracts text only; it does not prove that a document is genuine or valid.

## Local development

1. Install Node.js 20 or later.
2. Install dependencies with `npm ci`.
3. Copy `.env.example` to `.env.local` and configure the Supabase URL and anon key only if using live mode.
4. Run `npm run dev`.

Useful checks:

- `npm run validate:json` — validates the checked-in JSON configuration files.
- `npm run typecheck` — TypeScript check.
- `npm test` is not configured; CI currently runs the logic tests with Vitest.
- `npm run build` — production build.

## Supabase database setup

Run these SQL files in Supabase → SQL Editor, in this order:

1. `schema.sql` — creates the shared queue table and enables Realtime.
2. `auth.sql` — creates citizen profiles, the sign-up trigger and login lookup function.
3. `migrations/20261209_queue_security.sql` — stores personal ticket details separately and routes booking and clerk actions through restricted database functions.

**Do not apply migrations to a live database until you have a backup and reviewed the SQL.** The repository does not verify whether these files have been applied to your Supabase project.

### Give a clerk access to an office

Only do this from a trusted administrator session:

```sql
update public.profiles set role = 'clerk' where cnie = 'XX123456';
insert into public.clerk_offices(user_id, office)
select id, 'casa-anfa' from public.profiles where cnie = 'XX123456'
on conflict do nothing;
```

Use an office ID defined in `offices.ts`. The clerk should sign out and back in after the role change.

### Audit log

```sql
select at, action, office, ticket_num from public.audit_log order by id desc limit 50;
```

### Authentication pilot limitation

The current pilot derives an internal Supabase Auth email from the CNIE. This is not a production-ready identity-verification flow. Supabase email confirmation cannot be completed at the generated placeholder address. Do not open registration to real citizens or store real personal data until a proper verified email/phone authentication flow and account-recovery process are implemented.

## PWA and offline behavior

The local office dataset is currently a pilot subset, not a nationwide verified directory. Map search is a fallback and does not mean that an office has integrated DawrSmart live queue booking. The app includes an installable web-app manifest and a service worker that caches the application shell/static assets. This does **not** provide background push notifications or offline booking. Queue updates and bookings still require a network connection.

## Privacy and security

- The public queue is designed to contain queue metadata, not names or phone numbers.
- Personal ticket details are stored in `ticket_private`; policies restrict access to the owner and assigned office clerks.
- Booking and clerk actions use database functions. Do not grant clients direct write access to queue/private-ticket tables.
- Never put the Supabase `service_role` key or database password in frontend code or this repository.
- Configure `VITE_DATA_CONTACT_EMAIL` to show a real contact address for privacy requests. Do not invent a contact address.
- The privacy text is not legal advice or a legal review. Obtain a review against Moroccan Law 09-08 before public launch.
- Confirm official document requirements, fees and office locations before relying on them.

## Deployment checklist

- Apply and verify the SQL files in the intended Supabase project.
- Confirm RLS policies, grants, functions, Realtime and clerk-office assignments in the deployed database.
- Configure environment variables in the hosting provider.
- Configure a real privacy contact and account-deletion/data-request process.
- Test booking, cancellation, multiple clerks, queue transitions, network failure and mobile installation against the deployed site.
- Do not treat a successful build or HTTP 200 response as proof of production readiness.
