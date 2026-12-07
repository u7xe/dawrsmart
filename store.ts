import { useSyncExternalStore } from 'react'
import { createClient } from '@supabase/supabase-js'

export type Status = 'waiting' | 'serving' | 'done' | 'skipped'
export type Crowd = 'busy' | 'medium' | 'empty'
export type FileState = 'received' | 'processing' | 'ready'
export type Prio = 'elderly' | 'pregnant' | 'disabled'
export interface Ticket { no?: number; file?: FileState; kind?: Prio; num: number; service: string; name: string; phone: string; slot: string; status: Status; recalls: number; office?: string; priority?: boolean; at: number }
export interface State { tickets: Ticket[]; nextNum: number; crowd?: Record<string, Crowd> }

const KEY = 'dawrsmart:v1'
export const MY_KEY = 'dawrsmart:my'
// Live mode: set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY and the queue is shared across all devices.
// Without them the app runs on this browser only (LocalStorage), exactly as before.
const SB_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined
const SB_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
export const sb = SB_URL && SB_KEY ? createClient(SB_URL, SB_KEY) : null
export const isLive = !!sb

// Tickets booked before offices existed have no office: they belong to this one.
export const DEFAULT_OFFICE = 'mediouna-commune'
const where = (t: Ticket) => t.office ?? DEFAULT_OFFICE
// Number shown to people: each office counts from 1. `num` stays the unique internal id (links, QR codes).
export const disp = (t: Ticket) => t.no ?? t.num

const NAMES = ['Fatima Zahra El Idrissi', 'Youssef Benani', 'Khadija Alaoui', 'Omar Tazi', 'Salma Berrada', 'Hamza Chraibi', 'Imane Lahlou', 'Mehdi Fassi']
const SVC = ['residence', 'cnie', 'birth', 'legal']
const STAT: Status[] = ['done', 'done', 'done', 'serving', 'waiting', 'waiting', 'waiting', 'waiting']

export const slots = () => Array.from({ length: 14 }, (_, i) => `${String(9 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`)

function seed(): State {
  const tickets: Ticket[] = NAMES.map((name, i) => ({
    num: 15 + i, service: SVC[i % 4], name, phone: `06${String(10000000 + i * 913471).slice(0, 8)}`,
    slot: slots()[i], status: STAT[i], recalls: 0, office: DEFAULT_OFFICE, at: Date.now() - (8 - i) * 600000
  }))
  return { tickets, nextNum: 23 }
}

let raw: string | null = null
let cache: State = sb ? { tickets: [], nextNum: 1 } : seed()
const listeners = new Set<() => void>()
const emit = () => listeners.forEach(l => l())
const clone = (s: State): State => JSON.parse(JSON.stringify(s))

function snapshot(): State {
  if (sb) return cache
  const cur = localStorage.getItem(KEY)
  if (cur !== raw) {
    if (cur) { try { cache = JSON.parse(cur) } catch { cache = seed() } }
    else { cache = seed(); localStorage.setItem(KEY, JSON.stringify(cache)) }
    raw = localStorage.getItem(KEY)
  }
  return cache
}
function save(s: State) { raw = JSON.stringify(s); localStorage.setItem(KEY, raw); cache = s; emit() }

async function pull() {
  if (!sb) return
  const { data } = await sb.from('queue_state').select('data').eq('id', 'main').maybeSingle()
  if (data) { cache = data.data as State; emit() }
}
let started = false
function startRemote() {
  if (!sb || started) return
  started = true
  pull()
  sb.channel('queue').on('postgres_changes', { event: '*', schema: 'public', table: 'queue_state' }, () => { pull() }).subscribe()
  setInterval(pull, 15000)
}

function subscribe(l: () => void) {
  listeners.add(l); startRemote()
  const onStorage = (e: StorageEvent) => { if (e.key === KEY || e.key === null) l() }
  window.addEventListener('storage', onStorage)
  return () => { listeners.delete(l); window.removeEventListener('storage', onStorage) }
}
export const useStore = () => useSyncExternalStore(subscribe, snapshot)

// Every change re-reads the latest state and retries if another device wrote first.
// If saving really fails, it throws, so nobody is told "booked" when nothing was saved.
export const FAIL: [string, string, string] = ['Could not save. Please try again.', 'Échec de l’enregistrement. Réessayez.', 'تعذّر الحفظ. حاول مرة أخرى.']
async function mutate(fn: (s: State) => void): Promise<void> {
  if (!sb) { const s = clone(snapshot()); fn(s); save(s); return }
  for (let i = 0; i < 6; i++) {
    const { data, error } = await sb.from('queue_state').select('data,version').eq('id', 'main').single()
    if (error || !data) throw new Error('read failed')
    const s = clone(data.data as State); fn(s)
    const { data: ok, error: e2 } = await sb.from('queue_state').update({ data: s, version: data.version + 1 }).eq('id', 'main').eq('version', data.version).select('version')
    if (e2) throw new Error('write failed')
    if (ok && ok.length) { cache = s; emit(); return }
  }
  throw new Error('too many conflicts')
}

// One independent queue per office. Pass the office id to get that office's queue;
// without it you get every ticket (used by the statistics page).
const inOffice = (s: State, office?: string) => (office ? s.tickets.filter(t => where(t) === office) : s.tickets)
export const serving = (s: State, office?: string) => inOffice(s, office).find(t => t.status === 'serving')
export const waiting = (s: State, office?: string) => inOffice(s, office).filter(t => t.status === 'waiting').sort((a, b) => Number(!!b.priority) - Number(!!a.priority) || a.num - b.num)
export const skipped = (s: State, office?: string) => inOffice(s, office).filter(t => t.status === 'skipped').sort((a, b) => a.num - b.num)

export async function book(service: string, name: string, phone: string, slot: string, office?: string, kind?: Prio): Promise<Ticket> {
  let t!: Ticket
  await mutate(s => { const o = office ?? DEFAULT_OFFICE; if (isPast(slot)) throw new Error('past'); if (slotCount(s, slot, o) >= CAP) throw new Error('full'); const no = Math.max(0, ...s.tickets.filter(x => where(x) === o).map(disp)) + 1; t = { num: s.nextNum++, no, service, name, phone, slot, status: 'waiting', recalls: 0, office, priority: !!kind, kind, at: Date.now() }; s.tickets.push(t) })
  localStorage.setItem(MY_KEY, String(t.num))
  return t
}
// Clerk actions only touch the queue of the office they are working in.
export const nextCitizen = (office?: string) => mutate(s => {
  const c = serving(s, office); if (c) c.status = 'done'
  const n = waiting(s, office)[0]; if (n) { n.status = 'serving'; n.recalls = 0 }
})
export const skipCurrent = (office?: string) => mutate(s => { const c = serving(s, office); if (c) c.status = 'skipped' })
export const recall = (office?: string) => mutate(s => {
  const c = serving(s, office)
  if (c) c.recalls++
  else { const k = skipped(s, office).pop(); if (k) { k.status = 'serving'; k.recalls = 1 } }
})
export const requeue = (num: number) => mutate(s => { const t = s.tickets.find(x => x.num === num); if (t) t.status = 'waiting' })
export const setCrowd = (office: string, c: Crowd | '') => mutate(s => {
  const all = { ...(s.crowd ?? {}) }
  if (c) all[office] = c; else delete all[office]
  s.crowd = all
})
export const setFile = (num: number, f: FileState | '') => mutate(s => { const t = s.tickets.find(x => x.num === num); if (t) t.file = f || undefined })
export const resetDemo = () => { localStorage.removeItem(MY_KEY); if (!sb) save(seed()) }

// Smart slots: typical hourly demand (9h..15h) + live bookings on the slot
const BASE = [2, 3, 3, 1, 0, 1, 1]
export const slotLoad = (s: State, slot: string, office?: string) =>
  (BASE[Number(slot.slice(0, 2)) - 9] ?? 1) + slotCount(s, slot, office)

// Real capacity: at most CAP people per time slot, per office. Past slots are closed.
export const CAP = 4
export const isPast = (slot: string) => { const [h, m] = slot.split(':').map(Number); const d = new Date(); return h * 60 + m <= d.getHours() * 60 + d.getMinutes() }
export const slotCount = (s: State, slot: string, office?: string) =>
  s.tickets.filter(t => t.slot === slot && (t.status === 'waiting' || t.status === 'serving') && (!office || where(t) === office)).length
export const SLOT_ERR: Record<'full' | 'past' | 'none', [string, string, string]> = {
  full: ['This time slot is full. Choose another.', 'Ce créneau est complet. Choisissez-en un autre.', 'هذا الموعد ممتلئ. اختر موعداً آخر.'],
  past: ['This time has passed. Choose another.', 'Cet horaire est passé. Choisissez-en un autre.', 'فات هذا الوقت. اختر موعداً آخر.'],
  none: ['No time slots left today at this office. Try another office or come back tomorrow.', 'Plus de créneaux aujourd’hui dans ce bureau. Essayez un autre bureau ou revenez demain.', 'لا توجد مواعيد متبقية اليوم في هذا المكتب. جرّب مكتباً آخر أو عد غداً.']
}
