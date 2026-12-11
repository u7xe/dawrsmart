import { useSyncExternalStore } from 'react'
import { sb } from './store'

export type Method = 'email' | 'cnie' | 'phone'
export type Role = 'citizen' | 'clerk'
export interface User { id: string; name: string; shown: string; role: Role }

// Accounts live in Supabase Auth. The CNIE is the account's identity: Supabase gets an internal
// address built from it, and the real email / phone are stored in `profiles` so any of the
// three can be used to log in. The role (citizen / clerk) is set only in the database.
const PK = 'dawrsmart:profile'
const authEmail = (cnie: string) => `${cnie.toLowerCase()}@dawrsmart.example.com`

export const norm = (m: Method, v: string) => m === 'email' ? v.trim().toLowerCase() : m === 'cnie' ? v.replace(/\s/g, '').toUpperCase() : v.replace(/[\s.-]/g, '')
export const valid = (m: Method, v: string) => m === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) : m === 'cnie' ? /^[A-Z]{1,2}\d{5,8}$/.test(v) : /^(\+212|0)[5-7]\d{8}$/.test(v)
const mask = (v: string) => v.slice(0, 2) + '***' + v.slice(-2)

const listeners = new Set<() => void>()
const read = (): User | null => { try { return JSON.parse(localStorage.getItem(PK) || 'null') } catch { return null } }
let user: User | null = read() // cached copy, so the page does not flash "sign in" on reload
function set(u: User | null) {
  user = u
  try { u ? localStorage.setItem(PK, JSON.stringify(u)) : localStorage.removeItem(PK) } catch { /* ignore */ }
  listeners.forEach(l => l())
}

async function load(): Promise<User | null> {
  if (!sb) return null
  const { data: s } = await sb.auth.getSession()
  const uid = s.session?.user.id
  if (!uid) return null
  const { data } = await sb.from('profiles').select('id,name,cnie,role').eq('id', uid).maybeSingle()
  return data ? { id: data.id, name: data.name, shown: mask(data.cnie), role: data.role as Role } : null
}

let started = false
function start() {
  if (!sb || started) return
  started = true
  load().then(set)
  sb.auth.onAuthStateChange(ev => {
    if (ev === 'SIGNED_OUT') set(null)
    else setTimeout(() => { load().then(set) }, 0)
  })
}

export async function register(name: string, cnie: string, m: Method, contact: string, pw: string): Promise<'ok' | 'exists' | 'error'> {
  if (!sb) return 'error'
  const c = norm('cnie', cnie)
  const { data, error } = await sb.auth.signUp({
    email: authEmail(c), password: pw,
    options: { data: { name: name.trim(), cnie: c, contact_kind: m, contact: norm(m, contact) } }
  })
  if (error) {
    if (/registered|exists|database/i.test(error.message)) return 'exists'
    return 'error'
  }
  if (!data.session) return 'error'
  set(await load())
  return 'ok'
}

// Identifier lookup and password verification stay server-side. The browser never receives
// the internal Auth email or learns whether an identifier exists.
export async function login(m: Method, id: string, pw: string): Promise<'ok' | 'invalid'> {
  if (!sb || !valid(m, norm(m, id)) || !pw) return 'invalid'
  const { data, error } = await sb.functions.invoke('login', {
    body: { kind: m, value: norm(m, id), password: pw }
  })
  if (error || !data?.access_token || !data?.refresh_token) return 'invalid'
  const { error: sessionError } = await sb.auth.setSession({
    access_token: data.access_token,
    refresh_token: data.refresh_token
  })
  if (sessionError) return 'invalid'
  set(await load())
  return 'ok'
}

// Delete the account and its personal data (done on the server by dawr_delete_my_account).
export async function deleteAccount(): Promise<'ok' | 'error'> {
  if (!sb) return 'error'
  const { error } = await sb.rpc('dawr_delete_my_account')
  if (error) return 'error'
  set(null)
  try { localStorage.removeItem('dawrsmart:my') } catch { /* ignore */ }
  await sb.auth.signOut({ scope: 'local' }).catch(() => undefined)
  return 'ok'
}

export const logout = () => { set(null); sb?.auth.signOut() }

export function useUser(): User | null {
  return useSyncExternalStore(l => { listeners.add(l); start(); return () => { listeners.delete(l) } }, () => user)
}
