# DawrSmart · دورك ذكي

Queue management web app for Moroccan public administrations. React 18 + Vite + TypeScript + Tailwind, Supabase (database, realtime, accounts). Arabic / French / English with RTL. Hash routing (`#/citizen`, `#/clerk`).

> **Status: pilot.** DawrSmart is not connected to any real administration system. Queues, tickets and statistics come from this app only. Fees, required documents and office information are for guidance: check official sources before relying on them.

## What it does
- **Citizens** pick a service, tick the documents they have, choose the right office, book a time slot and follow their place in the queue live.
- **Offices are filtered by service type.** A birth certificate shows communes and districts, an ID card shows police ID centres, a criminal record shows courts, a residence certificate shows the local authority, and so on. Online-only services (RSU, direct aid, AMO, Minhaty, auto-entrepreneur) show the official website instead of a booking.
- **Clerks** call the next citizen, skip, recall, and see the queue in real time.
- Documents that can be obtained online show a link next to them.

## Two links, one app
| Link | For | Pages |
|---|---|---|
| `dawrsmart.vercel.app` | Citizens | Booking, document check |
| `dawrsmart-mowadafin.vercel.app` | Staff | Clerk queue, analytics |

The site decides which interface to show from the host name (`mowadafin` = staff). A signed-in account with the wrong role sees a message with a link to the other site.

## Run locally
```bash
npm install
npm run dev        # http://localhost:5173
```
Without Supabase keys the app runs in single-browser demo mode (LocalStorage). With keys, every device shares the same live queue.

## Set up Supabase
1. Create a project, then run `schema.sql` in the SQL Editor (creates the queue table and enables Realtime).
2. Run `auth.sql` (accounts: `profiles` table, the sign-up trigger and the `login_email` function).
3. In **Authentication → Sign In / Providers → Email**, turn **Confirm email** off. Accounts use an internal address built from the CNIE, so no email is ever sent.
4. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (the public / publishable key only).

Never put a `service_role` key or the database password in the app or in this repository.

## Accounts and roles
Everyone who registers is a **citizen**. A clerk is promoted by an administrator in the Supabase SQL Editor:
```sql
update public.profiles set role = 'clerk' where cnie = 'XX123456';
```
The person then signs out and in again.

## Known limits (work in progress)
- The queue table is still readable and writable with the public key (pilot-grade). Moving clerk actions to protected server functions and hiding names and phone numbers from the public queue is the next security step.
- One shared queue for now: separating queues per office is planned.
- Statistics on the analytics page are demo data; today's counters are live.

## Notes
- Document check uses Tesseract.js (`fra+ara`). Language data downloads on first use (internet needed). It only checks legibility; it never authenticates documents.

## Deploy on Vercel
Push to GitHub, import in Vercel, framework Vite (build `npm run build`, output `dist`). Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables. Routing is hash-based, so no rewrites are needed. Add both domains to the same project.
