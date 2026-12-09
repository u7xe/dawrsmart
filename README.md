# DawrSmart · دورك ذكي

Queue management web app for Moroccan public administrations. React 18 + Vite + TypeScript + Tailwind, Supabase (database, realtime, accounts). Arabic / French / English with RTL. Hash routing (`#/citizen`, `#/clerk`).

> **Status: pilot.** DawrSmart is not connected to any real administration system. Queues, tickets and statistics come from this app only. Fees, required documents and office information are for guidance: check official sources before relying on them.

## What it does

- **Citizens** pick a service, tick the documents they have, choose the right office, book a time slot and follow their place in the queue live.
- **Offices are filtered by service type.** A birth certificate shows communes and districts, an ID card shows police ID centres, a criminal record shows courts, a residence certificate shows the local authority, and so on. Online-only services (RSU, direct aid, AMO, Minhaty, auto-entrepreneur) show the official website instead of a booking.
- **Each office has its own queue** and its own ticket numbers (each office counts from 1).
- **Clerks** call the next citizen, skip, recall, set the file status and the crowd level, and see the queue of their office in real time.
- Documents that can be obtained online show a link next to them.

## Two links, one app

| Link | For | Pages |
|---|---|---|
| `dawrsmart.vercel.app` | Citizens | Booking, document check |
| `dawrsmart-mowadafin.vercel.app` | Staff | Clerk queue, analytics |

The site decides which interface to show from the host name (`mowadafin` = staff). A signed-in account with the wrong role sees a message with a link to the other site. The role is checked on the server (`dawr_is_clerk`).

## Run locally

```
npm install
npm run dev       # http://localhost:5173
```

Without Supabase keys the app runs in single-browser demo mode (LocalStorage). With keys, every device shares the same live queue.

## Set up Supabase

1. Create a project, then run `schema.sql` in the SQL Editor (creates the queue table and enables Realtime).
2. Run `auth.sql` (accounts: `profiles` table, the sign-up trigger and the `login_email` function).
3. In Authentication → Sign In / Providers → Email, turn **Confirm email** off. Accounts use an internal address built from the CNIE, so no email is ever sent.
4. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (the public / publishable key only).

The private ticket data (`ticket_private`) and the server functions `dawr_book`, `dawr_clerk_write` and `dawr_is_clerk` are created separately in the SQL Editor.

Never put a `service_role` key or the database password in the app or in this repository.

## Accounts and roles

Everyone who registers is a **citizen**. A clerk is promoted by an administrator in the Supabase SQL Editor:

```sql
update public.profiles set role = 'clerk' where cnie = 'XX123456';
```

The person then signs out and in again.

## Security model

- The public queue holds only ticket numbers, service, slot, status and office. **Names and phones are not in it**: they live in `ticket_private`, readable only by the ticket's owner and by clerks (row level security).
- Booking runs on the server (`dawr_book`): it checks the slot, the capacity (4 per slot per office, past slots refused) and the limit of 3 active tickets per account.
- Clerk actions go through `dawr_clerk_write`, which checks the clerk role and the data version.
- Direct writes to the queue table with the public key are closed. The queue stays publicly readable, because citizens need to see it live.

## Known limits (work in progress)

- A clerk is not yet bound to one office on the server.
- Charts on the analytics page (visits per hour, average wait) are demo data; today's counters are live.
- Only a few offices are real and confirmed (Casablanca police ID centres in Ain Chock and Ain Sebaa). Other entries are generic map searches.
- Fees are listed only for the ID card and the passport.

## Notes

- Document check uses Tesseract.js (`fra+ara`) in the browser. Language data downloads on first use (internet needed). It only checks legibility; it never authenticates documents.

## Deploy on Vercel

Push to GitHub, import in Vercel, framework Vite (build `npm run build`, output `dist`). Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables. Routing is hash-based, so no rewrites are needed. Add both domains to the same project.
