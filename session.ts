import { useSyncExternalStore } from 'react'

// ⚠️ نسخة تجريبية (Demo): كلشي كيتخزن فـ LocalStorage.
// للإنتاج الحقيقي خاص Supabase Auth + RLS (شوف schema.sql).

export type Role = 'citizen' | 'clerk'
export interface User {
  id: string
  role: Role
  firstName: string
  lastName: string
  email: string
  phone: string // مطبّع: 0612345678
  cnie: string // مطبّع: AB123456
  office?: string // للموظف فقط
  hash: string
}
export type PublicUser = Omit<User, 'hash'>
export type AuthError = 'name' | 'email' | 'phone' | 'cnie' | 'pass' | 'code' | 'office' | 'exists' | 'bad'
export type Result = { ok: true; user: PublicUser } | { ok: false; error: AuthError }

const USERS_KEY = 'dawr.users'
const SESSION_KEY = 'dawr.session'
// رمز تفعيل حساب الموظف. غادي يبان فالكود، يعني ماشي سر حقيقي. للدّيمو فقط.
export const STAFF_CODE = 'DAWR-STAFF-2026'

/* ---------- تطبيع وتحقق ---------- */
export const normEmail = (s: string) => s.trim().toLowerCase()
export const normCnie = (s: string) => s.replace(/\s|-/g, '').toUpperCase()
export const normPhone = (s: string) => {
  const d = s.replace(/[\s.\-()]/g, '')
  if (d.startsWith('+212')) return '0' + d.slice(4)
  if (d.startsWith('00212')) return '0' + d.slice(5)
  return d
}
const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)
const isPhone = (s: string) => /^0[5-7]\d{8}$/.test(s)
const isCnie = (s: string) => /^[A-Z]{1,2}\d{5,6}$/.test(s)

/** واش اللي كتب إيميل، هاتف ولا بطاقة وطنية */
export function kindOf(id: string): 'email' | 'phone' | 'cnie' {
  if (id.includes('@')) return 'email'
  if (isCnie(normCnie(id))) return 'cnie'
  return 'phone'
}

/* ---------- التخزين ---------- */
function readUsers(): User[] {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || '[]') } catch { return [] }
}
function writeUsers(u: User[]) {
  try { localStorage.setItem(USERS_KEY, JSON.stringify(u)) } catch { /* storage ممتلئ ولا مقفول */ }
}
async function sha256(s: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')
}
const strip = ({ hash: _h, ...rest }: User): PublicUser => rest

/* ---------- الجلسة (reactive) ---------- */
const listeners = new Set<() => void>()
const emit = () => listeners.forEach(l => l())
let cache: { raw: string | null | undefined; user: PublicUser | null } = { raw: undefined, user: null }

function snapshot(): PublicUser | null {
  let raw: string | null = null
  try { raw = localStorage.getItem(SESSION_KEY) } catch { /* ignore */ }
  if (raw !== cache.raw) {
    let user: PublicUser | null = null
    try { user = raw ? JSON.parse(raw) : null } catch { user = null }
    cache = { raw, user }
  }
  return cache.user
}
function subscribe(cb: () => void) {
  listeners.add(cb)
  window.addEventListener('storage', cb) // مزامنة بين التابات
  return () => { listeners.delete(cb); window.removeEventListener('storage', cb) }
}
function setSession(u: PublicUser | null) {
  try {
    if (u) localStorage.setItem(SESSION_KEY, JSON.stringify(u))
    else localStorage.removeItem(SESSION_KEY)
  } catch { /* ignore */ }
  emit()
}

export const useSession = () => useSyncExternalStore(subscribe, snapshot, () => null)
export const getSession = snapshot
export const signOut = () => setSession(null)

/* ---------- التسجيل ---------- */
export interface SignUpInput {
  role: Role
  firstName: string
  lastName: string
  email: string
  phone: string
  cnie: string
  password: string
  office?: string
  staffCode?: string
}

export async function signUp(i: SignUpInput): Promise<Result> {
  const firstName = i.firstName.trim(), lastName = i.lastName.trim()
  const email = normEmail(i.email), phone = normPhone(i.phone), cnie = normCnie(i.cnie)
  if (firstName.length < 2 || lastName.length < 2) return { ok: false, error: 'name' }
  if (!isEmail(email)) return { ok: false, error: 'email' }
  if (!isPhone(phone)) return { ok: false, error: 'phone' }
  if (!isCnie(cnie)) return { ok: false, error: 'cnie' }
  if (i.password.length < 8) return { ok: false, error: 'pass' }
  // الدور ما كيتحددش بحرية: الموظف خاصو الرمز والمكتب
  if (i.role === 'clerk') {
    if (i.staffCode !== STAFF_CODE) return { ok: false, error: 'code' }
    if (!i.office) return { ok: false, error: 'office' }
  }
  const users = readUsers()
  if (users.some(u => u.email === email || u.phone === phone || u.cnie === cnie)) return { ok: false, error: 'exists' }
  const id = crypto.randomUUID()
  const user: User = {
    id, role: i.role, firstName, lastName, email, phone, cnie,
    office: i.role === 'clerk' ? i.office : undefined,
    hash: await sha256(id + ':' + i.password),
  }
  writeUsers([...users, user])
  setSession(strip(user))
  return { ok: true, user: strip(user) }
}

/* ---------- الدخول: إيميل ولا هاتف ولا CNIE ---------- */
export async function signIn(identifier: string, password: string): Promise<Result> {
  const raw = identifier.trim()
  const kind = kindOf(raw)
  const key = kind === 'email' ? normEmail(raw) : kind === 'cnie' ? normCnie(raw) : normPhone(raw)
  const user = readUsers().find(u => u[kind] === key)
  if (!user || (await sha256(user.id + ':' + password)) !== user.hash) return { ok: false, error: 'bad' }
  setSession(strip(user))
  return { ok: true, user: strip(user) }
}

export const homeFor = (r: Role) => (r === 'clerk' ? '#/clerk' : '#/citizen')
