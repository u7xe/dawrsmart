import { useSyncExternalStore } from 'react'

export type Status = 'waiting' | 'serving' | 'done' | 'skipped'
export interface Ticket { num: number; service: string; name: string; phone: string; slot: string; status: Status; recalls: number; office?: string; at: number }
export interface State { tickets: Ticket[]; nextNum: number }

const KEY = 'dawrsmart:v1'
export const MY_KEY = 'dawrsmart:my'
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
let cache: State = seed()
const listeners = new Set<() => void>()

function snapshot(): State {
  const cur = localStorage.getItem(KEY)
  if (cur !== raw) {
    if (cur) { try { cache = JSON.parse(cur) } catch { cache = seed() } }
    else { cache = seed(); localStorage.setItem(KEY, JSON.stringify(cache)) }
    raw = localStorage.getItem(KEY)
  }
  return cache
}
function save(s: State) {
  raw = JSON.stringify(s); localStorage.setItem(KEY, raw); cache = s
  listeners.forEach(l => l())
}
function subscribe(l: () => void) {
  listeners.add(l)
  const onStorage = (e: StorageEvent) => { if (e.key === KEY || e.key === null) l() }
  window.addEventListener('storage', onStorage)
  return () => { listeners.delete(l); window.removeEventListener('storage', onStorage) }
}
export const useStore = () => useSyncExternalStore(subscribe, snapshot)

const mutate = (fn: (s: State) => void) => { const s: State = JSON.parse(JSON.stringify(snapshot())); fn(s); save(s) }

export const serving = (s: State) => s.tickets.find(t => t.status === 'serving')
export const waiting = (s: State) => s.tickets.filter(t => t.status === 'waiting').sort((a, b) => a.num - b.num)
export const skipped = (s: State) => s.tickets.filter(t => t.status === 'skipped').sort((a, b) => a.num - b.num)

export function book(service: string, name: string, phone: string, slot: string, office?: string): Ticket {
  let t!: Ticket
  mutate(s => { t = { num: s.nextNum++, service, name, phone, slot, status: 'waiting', recalls: 0, office, at: Date.now() }; s.tickets.push(t) })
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
export const resetDemo = () => { localStorage.removeItem(MY_KEY); save(seed()) }

// Smart slots: typical hourly demand (9h..15h) + live bookings on the slot
const BASE = [2, 3, 3, 1, 0, 1, 1]
export const slotLoad = (s: State, slot: string) =>
  (BASE[Number(slot.slice(0, 2)) - 9] ?? 1) + s.tickets.filter(t => t.slot === slot && (t.status === 'waiting' || t.status === 'serving')).length
