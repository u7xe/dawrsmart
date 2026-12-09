import { useSyncExternalStore } from 'react'
import { createClient } from '@supabase/supabase-js'

export type Status = 'waiting' | 'serving' | 'done' | 'skipped'
export type Crowd = 'busy' | 'medium' | 'empty'
export type FileState = 'received' | 'processing' | 'ready'
export type Prio = 'elderly' | 'pregnant' | 'disabled'
export interface Ticket { day?: string; no?: number; file?: FileState; kind?: Prio; num: number; service: string; name: string; phone: string; slot: string; status: Status; recalls: number; office?: string; priority?: boolean; at: number }
export interface State { tickets: Ticket[]; nextNum: number; crowd?: Record<string, Crowd>; slotCrowd?: Record<string, Crowd> }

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
// Days are local dates (YYYY-MM-DD). When today's slots are over, citizens can book tomorrow.
const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const todayStr = () => ymd(new Date())
export const tomorrowStr = () => { const d = new Date(); d.setDate(d.getDate() + 1); return ymd(d) }
export const dayOf = (t: Ticket) => t.day ?? ymd(new Date(t.at))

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

// Names and phones are not in the public queue: they live in ticket_private, which the server
// only returns to the ticket's owner and to clerks. They are merged in here, on the device.
let priv: Record<number, { name: string; phone: string; hidden?: boolean }> = {}
const withPriv = (s: State): State => ({ ...s, tickets: s.tickets.map(t => ({ ...t, name: priv[t.num]?.name ?? t.name ?? '', phone: priv[t.num]?.phone ?? t.phone ?? '' })) })

// A ticket still counts (slot taken, limit of 4) while it is waiting or being served, today or later.
export const isActive = (t: Ticket) => (t.status === 'waiting' || t.status === 'serving') && dayOf(t) >= todayStr()

// All of the citizen's own tickets, kept until they remove them (the server only returns the ones they own).
// Active ones first, then the history, newest first.
export const myTickets = (s: State): Ticket[] =>
  s.tickets
    .filter(t => (sb ? !!priv[t.num] && !priv[t.num].hidden : String(t.num) === localStorage.getItem(MY_KEY)))
    .sort((a, b) => Number(isActive(b)) - Number(isActive(a)) || (isActive(a) ? dayOf(a).localeCompare(dayOf(b)) || a.slot.localeCompare(b.slot) : b.at - a.at))

async function pull() {
  if (!sb) return
  const [q, p] = await Promise.all([
    sb.from('queue_state').select('data').eq('id', 'main').maybeSingle(),
    sb.from('ticket_private').select('num,name,phone,hidden')
  ])
  if (p.data) priv = Object.fromEntries(p.data.map(r => [r.num, { name: r.name, phone: r.phone, hidden: !!r.hidden }]))
  if (q.data) { cache = withPriv(q.data.data as State); emit() }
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
    // Only clerks can write: the server checks the role (dawr_clerk_write).
    const { data: ok, error: e2 } = await sb.rpc('dawr_clerk_write', { p_data: s, p_version: data.version })
    if (e2) throw new Error('write failed')
    if (ok === true) { cache = withPriv(s); emit(); return }
  }
  throw new Error('too many conflicts')
}

// One independent queue per office. Pass the office id to get that office's queue;
// without it you get every office. Only TODAY's tickets are in the live queue.
const inOffice = (s: State, office?: string) => s.tickets.filter(t => dayOf(t) === todayStr() && (!office || where(t) === office))
export const serving = (s: State, office?: string) => inOffice(s, office).find(t => t.status === 'serving')
export const waiting = (s: State, office?: string) => inOffice(s, office).filter(t => t.status === 'waiting').sort((a, b) => Number(!!b.priority) - Number(!!a.priority) || a.num - b.num)
export const skipped = (s: State, office?: string) => inOffice(s, office).filter(t => t.status === 'skipped').sort((a, b) => a.num - b.num)

export async function book(service: string, name: string, phone: string, slot: string, office?: string, kind?: Prio, day?: string): Promise<Ticket> {
  if (sb) {
    // Booking runs on the server: it checks the slot, the capacity and the limit per account.
    const { data, error } = await sb.rpc('dawr_book', { p_service: service, p_name: name, p_phone: phone, p_slot: slot, p_office: office ?? DEFAULT_OFFICE, p_kind: kind ?? null, p_day: day ?? todayStr() })
    if (error) throw new Error(/full|past|limit|conflict/.exec(error.message)?.[0] ?? 'failed')
    const tk = { ...(data as Ticket), name, phone }
    localStorage.setItem(MY_KEY, String(tk.num))
    await pull()
    return tk
  }
  let t!: Ticket
  await mutate(s => { const o = office ?? DEFAULT_OFFICE; const d = day ?? todayStr(); if (isPast(slot, d)) throw new Error('past'); if (slotCount(s, slot, o, d) >= CAP) throw new Error('full'); const no = Math.max(0, ...s.tickets.filter(x => where(x) === o && dayOf(x) === d).map(disp)) + 1; t = { num: s.nextNum++, no, day: d, service, name, phone, slot, status: 'waiting', recalls: 0, office, priority: !!kind, kind, at: Date.now() }; s.tickets.push(t) })
  localStorage.setItem(MY_KEY, String(t.num))
  return t
}
// Clerk actions only touch the queue of the office they are working in.
// In live mode each action is ONE command sent to the server (dawr_clerk_action), which checks that this
// clerk is assigned to that office and writes an audit log line. The browser never rewrites the queue.
const act = async (action: string, office: string, extra: Record<string, unknown> = {}): Promise<void> => {
  const { error } = await sb!.rpc('dawr_clerk_action', { p_action: action, p_office: office, ...extra })
  if (error) throw new Error(error.message)
  await pull()
}
export const nextCitizen = (office?: string): Promise<void> => sb && office ? act('next', office) : mutate(s => {
  const c = serving(s, office); if (c) c.status = 'done'
  const n = waiting(s, office)[0]; if (n) { n.status = 'serving'; n.recalls = 0 }
})
export const skipCurrent = (office?: string): Promise<void> => sb && office ? act('skip', office) : mutate(s => { const c = serving(s, office); if (c) c.status = 'skipped' })
export const recall = (office?: string): Promise<void> => sb && office ? act('recall', office) : mutate(s => {
  const c = serving(s, office)
  if (c) c.recalls++
  else { const k = skipped(s, office).pop(); if (k) { k.status = 'serving'; k.recalls = 1 } }
})
export const requeue = (num: number, office?: string): Promise<void> => sb && office ? act('requeue', office, { p_num: num }) : mutate(s => { const t = s.tickets.find(x => x.num === num); if (t) t.status = 'waiting' })
export const setCrowd = (office: string, c: Crowd | ''): Promise<void> => sb ? act('crowd', office, { p_value: c }) : mutate(s => {
  const all = { ...(s.crowd ?? {}) }
  if (c) all[office] = c; else delete all[office]
  s.crowd = all
})
export const setFile = (num: number, f: FileState | '', office?: string): Promise<void> => sb && office ? act('file', office, { p_num: num, p_value: f }) : mutate(s => { const t = s.tickets.find(x => x.num === num); if (t) t.file = f || undefined })
// Remove a ticket from "my tickets". A waiting ticket is cancelled (its slot is freed); a ticket being served cannot be removed.
export async function deleteTicket(num: number): Promise<void> {
  if (sb) {
    const { error } = await sb.rpc('dawr_delete_ticket', { p_num: num })
    if (error) throw new Error(/busy/.test(error.message) ? 'busy' : 'failed')
    await pull()
    return
  }
  await mutate(s => { s.tickets = s.tickets.filter(x => x.num !== num) })
}
export const resetDemo = () => { localStorage.removeItem(MY_KEY); if (!sb) save(seed()) }

// Crowding of a time slot: set by the clerk if they chose a level, otherwise automatic from real bookings
// (0-1 booked = empty, 2-3 = medium, full = busy).
const LEVEL_SCORE: Record<Crowd, number> = { empty: 0, medium: 1, busy: 2 }
export const slotLevel = (s: State, slot: string, office?: string, day?: string): Crowd => {
  const set = s.slotCrowd?.[`${office ?? DEFAULT_OFFICE}|${day ?? todayStr()}|${slot}`]
  if (set) return set
  const n = slotCount(s, slot, office, day)
  return n >= CAP ? 'busy' : n >= 2 ? 'medium' : 'empty'
}
// Sorting score used to suggest the quietest slot (level first, then number of bookings).
export const slotLoad = (s: State, slot: string, office?: string, day?: string) =>
  LEVEL_SCORE[slotLevel(s, slot, office, day)] * 10 + slotCount(s, slot, office, day)
// Clerk: set (or clear, with '') the crowding of one of today's slots for an office.
export const setSlotCrowd = (office: string, slot: string, c: Crowd | ''): Promise<void> => sb ? act('slotcrowd', office, { p_slot: slot, p_value: c }) : mutate(s => {
  const all = { ...(s.slotCrowd ?? {}) }
  for (const key of Object.keys(all)) if (key.split('|')[1] < todayStr()) delete all[key]
  const k = `${office}|${todayStr()}|${slot}`
  if (c) all[k] = c; else delete all[k]
  s.slotCrowd = all
})

// Real capacity: at most CAP people per time slot, per office. Past slots are closed.
export const CAP = 4
export const isPast = (slot: string, day?: string) => { if (day && day > todayStr()) return false; const [h, m] = slot.split(':').map(Number); const d = new Date(); return h * 60 + m <= d.getHours() * 60 + d.getMinutes() }
export const slotCount = (s: State, slot: string, office?: string, day?: string) =>
  s.tickets.filter(t => t.slot === slot && dayOf(t) === (day ?? todayStr()) && (t.status === 'waiting' || t.status === 'serving') && (!office || where(t) === office)).length
export const SLOT_ERR: Record<'full' | 'past' | 'limit' | 'conflict' | 'none', [string, string, string]> = {
  full: ['This time slot is full. Choose another.', 'Ce créneau est complet. Choisissez-en un autre.', 'هذا الموعد ممتلئ. اختر موعداً آخر.'],
  past: ['This time has passed. Choose another.', 'Cet horaire est passé. Choisissez-en un autre.', 'فات هذا الوقت. اختر موعداً آخر.'],
  limit: ['You already have 4 active tickets, the maximum.', 'Vous avez déjà 4 tickets actifs, le maximum.', 'لديك 4 تذاكر نشطة، وهذا هو الحد الأقصى.'],
  conflict: ['You already have a ticket at this time. Choose another time.', 'Vous avez déjà un ticket à cette heure. Choisissez un autre horaire.', 'لديك تذكرة أخرى في نفس الوقت. اختر وقتاً آخر.'],
  none: ['No time slots left today at this office. Try another office or come back tomorrow.', 'Plus de créneaux aujourd’hui dans ce bureau. Essayez un autre bureau ou revenez demain.', 'لا توجد مواعيد متبقية اليوم في هذا المكتب. جرّب مكتباً آخر أو عد غداً.']
}
