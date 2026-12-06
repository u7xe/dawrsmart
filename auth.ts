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
  if (!sb) { alert('DEBUG: Supabase keys missing in this build'); return 'error' }
  const c = norm('cnie', cnie)
  const { data, error } = await sb.auth.signUp({
    email: authEmail(c), password: pw,
    options: { data: { name: name.trim(), cnie: c, contact_kind: m, contact: norm(m, contact) } }
  })
  if (error) { alert('DEBUG signUp error: ' + error.message); return /registered|exists|database/i.test(error.message) ? 'exists' : 'error' }
  if (!data.session) { alert('DEBUG: account created but no session. "Confirm email" is ON in Supabase.'); return 'error' }
  set(await load())
  return 'ok'
}

export async function login(m: Method, id: string, pw: string): Promise<'ok' | 'invalid'> {
  if (!sb) return 'invalid'
  const { data: email } = await sb.rpc('login_email', { p_kind: m, p_value: norm(m, id) })
  if (!email) { alert('DEBUG: no account found for this identifier'); return 'invalid' }
  const { error } = await sb.auth.signInWithPassword({ email: email as string, password: pw })
  if (error) { alert('DEBUG signIn error: ' + error.message); return 'invalid' }
  set(await load())
  return 'ok'
}

export const logout = () => { set(null); sb?.auth.signOut() }

export function useUser(): User | null {
  return useSyncExternalStore(l => { listeners.add(l); start(); return () => { listeners.delete(l) } }, () => user)
}
