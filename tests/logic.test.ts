import { afterEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { norm, valid } from '../auth'
import { CAP, disp, isPast, serving, skipped, slotCount, slotLevel, todayStr, tomorrowStr, waiting } from '../store'
import type { State, Ticket } from '../store'
import { CATS, DOCS, SERVICES, normalizeSearch } from '../services'
import { CITIES, OFFICES } from '../offices'

const tk = (num: number, o: Partial<Ticket> = {}): Ticket => ({ num, service: 'birth', name: '', phone: '', slot: '09:00', status: 'waiting', recalls: 0, office: 'a', at: Date.now(), ...o })
const st = (tickets: Ticket[], extra: Partial<State> = {}): State => ({ tickets, nextNum: 100, ...extra })

afterEach(() => { vi.useRealTimers() })

describe('identifiers', () => {
  it('normalizes and validates a CNIE', () => {
    expect(norm('cnie', ' ab 123456 ')).toBe('AB123456')
    expect(valid('cnie', 'AB123456')).toBe(true)
    expect(valid('cnie', 'A1')).toBe(false)
  })
  it('validates Moroccan phone numbers and emails', () => {
    expect(valid('phone', '0612345678')).toBe(true)
    expect(valid('phone', '+212612345678')).toBe(true)
    expect(valid('phone', '0412345678')).toBe(false)
    expect(valid('email', 'a@b.co')).toBe(true)
    expect(valid('email', 'nope')).toBe(false)
  })
})

describe('independent queues', () => {
  const s = st([tk(1, { office: 'a' }), tk(2, { office: 'b', status: 'serving' }), tk(3, { office: 'a', status: 'skipped' })])
  it('each office only sees its own tickets', () => {
    expect(waiting(s, 'a').map(t => t.num)).toEqual([1])
    expect(serving(s, 'a')).toBeUndefined()
    expect(serving(s, 'b')?.num).toBe(2)
    expect(skipped(s, 'a').map(t => t.num)).toEqual([3])
    expect(waiting(s, 'b')).toEqual([])
  })
  it('puts priority tickets first, then by number', () => {
    const q = waiting(st([tk(2), tk(5, { priority: true }), tk(3)]), 'a')
    expect(q.map(t => t.num)).toEqual([5, 2, 3])
  })
  it('keeps tickets of other days out of today\'s queue', () => {
    const old = tk(1, { at: Date.now() - 2 * 86400000 })
    expect(waiting(st([old]), 'a')).toEqual([])
    expect(waiting(st([tk(2, { day: tomorrowStr() })]), 'a')).toEqual([])
  })
  it('shows the per-office number when there is one', () => {
    expect(disp(tk(57, { no: 3 }))).toBe(3)
    expect(disp(tk(57))).toBe(57)
  })
})

describe('time slots', () => {
  it('counts only active tickets of that office and day', () => {
    const s = st([tk(1), tk(2), tk(3, { status: 'done' }), tk(4, { office: 'b' }), tk(5, { day: tomorrowStr() })])
    expect(slotCount(s, '09:00', 'a')).toBe(2)
    expect(slotCount(s, '09:00', 'a', tomorrowStr())).toBe(1)
  })
  it('computes the automatic crowd level from bookings', () => {
    const many = (n: number) => st(Array.from({ length: n }, (_, i) => tk(i + 1)))
    expect(slotLevel(many(0), '09:00', 'a')).toBe('empty')
    expect(slotLevel(many(2), '09:00', 'a')).toBe('medium')
    expect(slotLevel(many(CAP), '09:00', 'a')).toBe('busy')
  })
  it('lets the clerk override the automatic level', () => {
    const s = st([], { slotCrowd: { [`a|${todayStr()}|09:00`]: 'busy' } })
    expect(slotLevel(s, '09:00', 'a')).toBe('busy')
    expect(slotLevel(s, '10:00', 'a')).toBe('empty')
  })
  it('closes slots that already passed today but not tomorrow\'s', () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 11, 9, 10, 0, 0))
    expect(isPast('09:30')).toBe(true)
    expect(isPast('10:30')).toBe(false)
    expect(isPast('09:30', tomorrowStr())).toBe(false)
  })
})


describe('service and office catalogue integrity', () => {
  it('uses unique service identifiers and known categories', () => {
    const ids = SERVICES.map(service => service.id)
    expect(new Set(ids).size).toBe(ids.length)
    const categories = new Set(CATS.map(category => category.id))
    expect(SERVICES.every(service => categories.has(service.cat))).toBe(true)
  })

  it('defines every document referenced by a service checklist', () => {
    const referenced = [...new Set(SERVICES.flatMap(service => service.docs))]
    expect(referenced.filter(key => !(key in DOCS))).toEqual([])
  })

  it('uses unique office identifiers and known cities', () => {
    const ids = OFFICES.map(office => office.id)
    const cities = new Set(CITIES.map(city => city.id))
    expect(new Set(ids).size).toBe(ids.length)
    expect(OFFICES.every(office => cities.has(office.city))).toBe(true)
    expect(OFFICES.every(office => office.kind === 'commune')).toBe(true)
  })
})

describe('national service discovery', () => {
  it('normalizes French accents and common Arabic letter variants', () => {
    expect(normalizeSearch('État civil')).toBe('etat civil')
    expect(normalizeSearch('إجراءات إدارية')).toBe('اجراءات اداريه')
    expect(normalizeSearch('شهادة السكنى')).toContain('شهاده')
  })
  it('keeps catalogue entries in visible categories with unique ids', () => {
    expect(new Set(SERVICES.map(s => s.id)).size).toBe(SERVICES.length)
    expect(SERVICES.every(s => CATS.some(c => c.id === s.cat))).toBe(true)
    expect(CATS.length).toBeGreaterThanOrEqual(20)
    expect(SERVICES.length).toBeGreaterThanOrEqual(65)
  })
  it('uses official-source guide entries rather than guessed checklists', () => {
    const guideEntries = SERVICES.filter(s => s.at === 'guide')
    expect(guideEntries.length).toBeGreaterThan(0)
    expect(guideEntries.every(s => s.link && s.docs.length === 0 && s.avg === 0)).toBe(true)
  })
})

describe('private authentication lookup', () => {
  it('does not expose the legacy CNIE lookup as a database RPC', () => {
    const sql = readFileSync(new URL('../auth.sql', import.meta.url), 'utf8')
    const migration = readFileSync(new URL('../migrations/20261210_private_login_lookup.sql', import.meta.url), 'utf8')
    const client = readFileSync(new URL('../auth.ts', import.meta.url), 'utf8')
    expect(sql).not.toContain('create or replace function public.login_email')
    expect(sql).not.toContain('grant execute on function public.login_email')
    expect(migration).toContain('drop function if exists public.login_email')
    expect(client).toContain("sb.functions.invoke('login'")
    expect(client).not.toContain("sb.rpc('login_email'")
  })
})
