import { useSyncExternalStore } from 'react'

export type Method = 'email' | 'cnie' | 'phone'
export interface User { id: string; keys: string[]; shown: string; name: string; salt: string; hash: string }

const UK = 'dawrsmart:users', SK = 'dawrsmart:session'
const enc = new TextEncoder()
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('')
const sha = async (s: string) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)))
async function pbkdf2(pw: string, salt: string) {
  const k = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits'])
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(salt), iterations: 100000, hash: 'SHA-256' }, k, 256))
}

export const norm = (m: Method, v: string) => m === 'email' ? v.trim().toLowerCase() : m === 'cnie' ? v.replace(/\s/g, '').toUpperCase() : v.replace(/[\s.-]/g, '')
export const valid = (m: Method, v: string) => m === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) : m === 'cnie' ? /^[A-Z]{1,2}\d{5,8}$/.test(v) : /^(\+212|0)[5-7]\d{8}$/.test(v)
const mask = (v: string) => v.slice(0, 2) + '***' + v.slice(-2)

const users = (): User[] => {
  try { return (JSON.parse(localStorage.getItem(UK) || '[]') as any[]).map(u => ({ ...u, keys: u.keys ?? [u.key] })) } catch { return [] }
}
const listeners = new Set<() => void>()
const setSession = (id: string | null) => { id ? localStorage.setItem(SK, id) : localStorage.removeItem(SK); listeners.forEach(l => l()) }

// Sign-up needs a name, a CNIE number and one contact (email or phone). Any of the two identifiers can sign in.
export async function register(name: string, cnie: string, m: Method, contact: string, pw: string): Promise<'ok' | 'exists'> {
  const c = norm('cnie', cnie), keys = [await sha('cnie:' + c), await sha(m + ':' + norm(m, contact))], all = users()
  if (all.some(u => u.keys.some(k => keys.includes(k)))) return 'exists'
  const salt = crypto.randomUUID(), u: User = { id: crypto.randomUUID(), keys, shown: mask(c), name, salt, hash: await pbkdf2(pw, salt) }
  localStorage.setItem(UK, JSON.stringify([...all, u])); setSession(u.id)
  return 'ok'
}
export async function login(m: Method, id: string, pw: string): Promise<'ok' | 'invalid'> {
  const key = await sha(m + ':' + norm(m, id)), u = users().find(x => x.keys.includes(key))
  if (!u || (await pbkdf2(pw, u.salt)) !== u.hash) return 'invalid'
  setSession(u.id); return 'ok'
}
export const logout = () => setSession(null)

export function useUser(): User | null {
  const id = useSyncExternalStore(l => { listeners.add(l); return () => { listeners.delete(l) } }, () => localStorage.getItem(SK))
  return id ? users().find(u => u.id === id) ?? null : null
}
