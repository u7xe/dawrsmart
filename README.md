# DawrSmart — دورك ذكي

DawrSmart is an independent pilot that helps people navigate Moroccan administrative procedures and supported local queue services. Citizens can discover a procedure, review an indicative document checklist, open official sources, book at supported pilot offices, receive a QR ticket and follow the queue. Clerks can advance the queue and update ticket/file status.

> DawrSmart is not a government portal and does not represent any Moroccan administration. It is a curated pilot guide and queue prototype. Always confirm requirements, fees, eligibility and office details with the competent administration or official portal.

## What is included

- An expanded searchable national guide across 21 categories, including identity, family, civil status, social protection, pensions, education, employment, justice, land, urban permits, business, commerce, agriculture, fisheries, environment, tourism, consular services, transport and customs. This remains a curated directory, not a complete mirror of every official procedure.
- Homepage pathways grouped by common citizen needs, so visitors can start from a life situation instead of knowing the exact administrative service name.
- English, French and Arabic interface, with Darija search aliases. Tamazight (Tifinagh) is selectable and has a partial draft dictionary; untranslated labels currently fall back to French. Native-speaker review and completion are still required before describing Amazigh support as complete.
- Indicative document preparation lists, official destination links where identified, locality-aware map search and nearest listed pilot office sorting.
- Appointment booking, QR ticket, ticket history and queue tracking for supported offices only.
- Clerk workspace for next, skip, recall, requeue and file status.
- Real analytics derived from the selected ticket data, clearly distinguished between local demo data and live database data.
- On-device OCR assistance for image legibility. OCR extracts text only; it does not authenticate or validate official documents.
- Installable PWA shell with limited static-asset caching. Offline booking, queue sync and background push are not supported.
- Accessibility improvements including keyboard skip navigation, visible focus styles and reduced-motion support.

## Official national reference

The official [Idarati portal](https://www.idarati.ma) remains the source of truth for procedures not yet catalogued here. Morocco's [open-data portal publishes a national spreadsheet of procedures listed on Idarati](https://www.data.gov.ma/data/ar/dataset/listes-des-actes-administratifs) (snapshot dated 28 October 2025), including procedure name, responsible body, place of issue/deposit and possible fees. This is the basis for a later verified import and refresh workflow. The Ministry's 18 September 2026 announcement describes the refreshed portal as providing access to 874 online services and 2,533 published administrative acts. DawrSmart is a smaller curated guide, not a mirror or complete copy of Idarati.

## Coverage and accuracy limits

- The DawrSmart catalogue is an expanded curated selection, not every administrative procedure in Morocco. New guide entries with no verified checklist intentionally direct users to official sources instead of guessing documents or fees.
- The service guide is intended for nationwide discovery, but the local office list is a pilot subset, not a nationwide verified directory. Map search is a fallback and does not prove that an office supports DawrSmart live booking.
- Only offices explicitly integrated in the queue can accept live bookings in this app.
- Document lists and fee notes are indicative and can vary by service, location, applicant situation and current rules. Confirm before travelling.
- External links may lead to a general institutional portal rather than a deep link to the exact procedure.
- The app is not an official government service.

## Local development

1. Install Node.js 20 or later.
2. Install dependencies with `npm ci`.
3. Copy `.env.example` to `.env.local` and configure the Supabase URL and anon key only if using live mode.
4. Run `npm run dev`.

Useful checks:

- `npm run validate:json` — validates checked-in JSON configuration files.
- `npm run typecheck` — TypeScript check.
- CI runs the logic tests with Vitest.
- `npm run build` — production build.

## Supabase database setup

Run these SQL files in Supabase → SQL Editor, in this order:

1. `schema.sql` — creates the shared queue table and enables Realtime.
2. `auth.sql` — creates citizen profiles and the sign-up trigger.
3. `migrations/20261209_queue_security.sql` — stores personal ticket details separately and routes booking and clerk actions through restricted database functions.
4. `migrations/20261210_private_login_lookup.sql` — revokes and removes the legacy public login lookup RPC.
5. `migrations/20261211_single_clerk_all_offices.sql` — lets the sole registered clerk manage every supported office; when a second clerk exists, office assignments apply again.
6. Deploy `supabase/functions/login/index.ts` as the `login` Edge Function with JWT verification disabled for this public sign-in endpoint. Keep `SUPABASE_SERVICE_ROLE_KEY` only in Supabase server-side secrets; never put it in a `VITE_` variable or browser code.

**Do not apply migrations to a live database until you have a backup and reviewed the SQL.** The repository does not verify whether these files have been applied to your Supabase project.

### Clerk access

While exactly one account has the `clerk` role, that clerk can manage every supported office in the pilot list. This is intentionally limited to the single-clerk setup. As soon as a second clerk account is registered, each clerk can access only offices listed in `clerk_offices`.

To add a second clerk or assign specific offices, use a trusted administrator session:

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

The current pilot still derives an internal Supabase Auth email from the CNIE. The login lookup is now performed only inside the `login` Edge Function; the browser receives only the normal Auth session, never the internal email. This is not a production-ready identity-verification flow. Supabase email confirmation cannot be completed at the generated placeholder address. Do not open registration to real citizens or store real personal data until a proper verified email/phone authentication flow, account recovery and account-deletion process are implemented and reviewed.

## Privacy and security

- The public queue is designed to contain queue metadata, not names or phone numbers.
- Personal ticket details are stored in `ticket_private`; policies are intended to restrict access to the owner and assigned office clerks. Verify the deployed RLS policies and grants before real use.
- Booking and clerk actions use database functions. Do not grant clients direct write access to queue/private-ticket tables.
- Never put the Supabase `service_role` key or database password in frontend code or this repository.
- Configure `VITE_DATA_CONTACT_EMAIL` to show a real contact address for privacy requests. Do not invent a contact address.
- The privacy text is not legal advice or a legal review. Obtain a review against Moroccan Law 09-08 and applicable CNDP requirements before public launch.
- Confirm official document requirements, fees and office locations before relying on them.

## Deployment checklist

- Apply and verify SQL in the intended Supabase project only after backup and review.
- Confirm RLS policies, grants, functions, Realtime and clerk-office assignments in the deployed database.
- Replace the pilot authentication flow with verified contact/identity and account recovery/deletion.
- Configure environment variables in the hosting provider.
- Configure a real privacy contact and a data-request process.
- Test booking, cancellation, multiple clerks, queue transitions, network failure, keyboard/screen-reader navigation and mobile installation against the deployed site.
- Do not treat a successful build or HTTP 200 response as proof of production readiness.
