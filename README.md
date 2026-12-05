# DawrSmart · دورك ذكي
Queue management for Moroccan public administrations. React + Vite + TypeScript + Tailwind. AR / FR / EN with RTL. Dark theme.

## Run
```bash
npm install
npm run dev        # http://localhost:5173
```
Works instantly with no API keys. State lives in LocalStorage and syncs across browser tabs.

## Demo (two tabs)
1. Tab A `#/citizen` → Residence certificate → tick documents → book → ticket **#23** + QR.
2. Tab B `#/clerk` → **NEXT CITIZEN** (repeat until #23). Tab A updates live.
3. `Reset demo data` on the clerk page restarts the scenario.

## Notes
- Document check uses Tesseract.js (`fra+ara`). Language data downloads on first use (internet needed). It only checks legibility; it never authenticates documents.
- Analytics charts are labeled demo data; today's counters are live.
- Supabase is optional: run `schema.sql`, copy `.env.example` to `.env`. Wiring the store to Supabase Realtime is not implemented yet.

## Deploy on Vercel
Push to GitHub → Import in Vercel → framework Vite (build `npm run build`, output `dist`). Routing is hash-based, so no rewrites are needed.
