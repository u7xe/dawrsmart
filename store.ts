import { useSyncExternalStore } from 'react'
import { createClient } from '@supabase/supabase-js'

export type Status = 'waiting' | 'serving' | 'done' | 'skipped'
export type Crowd = 'busy' | 'medium' | 'empty'
export type FileState = 'received' | 'processing' | 'ready'
export type Prio = 'elderly' | 'pregnant' | 'disabled'
export interface Ticket { file?: FileState; kind?: Prio; num: number; service: string; name: string; phone: string; slot: string; status: Status; recalls: number; office?: string; priority?: boolean; at: number }
export interface State { tickets: Ticket[]; nextNum: number; crowd?: Record<string, Crowd> }

const KEY = 'dawrsmart:v1'
export const MY_KEY = 'dawrsmart:my'
// Live mode: set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY and the queue is shared across all devices.
// Without them the app runs on this browser only (LocalStorage), exactly as before.
const SB_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined
const SB_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
export const sb = SB_URL && SB_KEY ? createClient(SB_URL, SB_KEY) : null
export const isLive = !!sb

const NAMES = ['Fatima Zahra El Idrissi', 'Youssef Benani', 'Khadija Alaoui', 'Omar Tazi', 'Salma Berrada', 'Hamza Chraibi', 'Imane Lahlou', 'Mehdi Fassi']
const SVC = ['residence', 'cnie', 'birth', 'legal']
const STAT: Status[] = ['done', 'done', 'done', 'serving', 'waiting', 'waiting', 'waiting', 'waiting']

export const slots = () => Array.from({ length: 14 }, (_, i) => `${String(9 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`)

function seed(): State {
  const tickets: Ticket[] = NAMES.map((name, i) => ({
    num: 15 + i, service: SVC[i % 4], name, phone: `06${String(10000000 + i * 913471).slice(0, 8)}`,
    slot: slots()[i], status: STAT[i], recalls: 0, office: 'mediouna-commune', at: Date.now() - (8 - i) * 600000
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
async function mutate(fn: (s: State) => void) {
  if (!sb) { const s = clone(snapshot()); fn(s); save(s); return }
  for (let i = 0; i < 6; i++) {
    const { data } = await sb.from('queue_state').select('data,version').eq('id', 'main').single()
    if (!data) return
    const s = clone(data.data as State); fn(s)
    // Only a clerk account can write the queue: the server function checks the role.
    const { data: ok, error } = await sb.rpc('queue_clerk_write', { p_data: s, p_version: data.version })
    if (error) return
    if (ok) { cache = s; emit(); return }
  }
}

export const serving = (s: State) => s.tickets.find(t => t.status === 'serving')
export const waiting = (s: State) => s.tickets.filter(t => t.status === 'waiting').sort((a, b) => Number(!!b.priority) - Number(!!a.priority) || a.num - b.num)
export const skipped = (s: State) => s.tickets.filter(t => t.status === 'skipped').sort((a, b) => a.num - b.num)

export async function book(service: string, name: string, phone: string, slot: string, office?: string, kind?: Prio): Promise<Ticket> {
  if (sb) {
    // The server assigns the ticket number, so a citizen cannot touch other people's tickets.
    const { data, error } = await sb.rpc('queue_book', { p_service: service, p_name: name, p_phone: phone, p_slot: slot, p_office: office ?? null, p_kind: kind ?? null })
    if (error || !data) throw new Error(error?.message ?? 'booking failed')
    const ticket = data as Ticket
    localStorage.setItem(MY_KEY, String(ticket.num))
    await pull()
    return ticket
  }
  let t!: Ticket
  await mutate(s => { t = { num: s.nextNum++, service, name, phone, slot, status: 'waiting', recalls: 0, office, priority: !!kind, kind, at: Date.now() }; s.tickets.push(t) })
  localStorage.setItem(MY_KEY, String(t.num))
  return t
}
export const nextCitizen = () => mutate(s => {
  const c = serving(s); if (c) c.status = 'done'
  const n = waiting(s)[0]; if (n) { n.status = 'serving'; n.recalls = 0 }
})
export const skipCurrent = () => mutate(s => { const c = serving(s); if (c) c.status = 'skipped' })
export const recall = () => mutate(s => {
  const c = serving(s)
  if (c) c.recalls++
  else { const k = skipped(s).pop(); if (k) { k.status = 'serving'; k.recalls = 1 } }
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
export const slotLoad = (s: State, slot: string) =>
  (BASE[Number(slot.slice(0, 2)) - 9] ?? 1) + s.tickets.filter(t => t.slot === slot && (t.status === 'waiting' || t.status === 'serving')).length
