import { useState } from 'react'
import { useI18n } from './i18n'
import { OFFICES } from './offices'
import { Card, cx } from './ui'
import { AuthError, Role, homeFor, signIn, signUp } from './session'

type L = 'ar' | 'fr' | 'en'
const T: Record<string, Record<L, string>> = {
  login: { ar: 'تسجيل الدخول', fr: 'Connexion', en: 'Log in' },
  signup: { ar: 'إنشاء حساب', fr: 'Créer un compte', en: 'Sign up' },
  citizen: { ar: 'مواطن', fr: 'Citoyen', en: 'Citizen' },
  clerk: { ar: 'موظف', fr: 'Agent', en: 'Clerk' },
  id: { ar: 'الإيميل أو الهاتف أو رقم البطاقة الوطنية', fr: 'E-mail, téléphone ou CNIE', en: 'Email, phone or national ID' },
  pass: { ar: 'كلمة السر', fr: 'Mot de passe', en: 'Password' },
  first: { ar: 'الاسم الشخصي', fr: 'Prénom', en: 'First name' },
  last: { ar: 'الاسم العائلي', fr: 'Nom', en: 'Last name' },
  email: { ar: 'الإيميل', fr: 'E-mail', en: 'Email' },
  phone: { ar: 'رقم الهاتف', fr: 'Téléphone', en: 'Phone' },
  cnie: { ar: 'رقم البطاقة الوطنية', fr: 'N° CNIE', en: 'National ID number' },
  office: { ar: 'المكتب', fr: 'Bureau', en: 'Office' },
  code: { ar: 'رمز تفعيل الموظف', fr: 'Code agent', en: 'Staff code' },
  go: { ar: 'دخول', fr: 'Se connecter', en: 'Log in' },
  create: { ar: 'إنشاء الحساب', fr: 'Créer le compte', en: 'Create account' },
  noAcc: { ar: 'ماعندكش حساب؟ سجل', fr: 'Pas de compte ? Inscription', en: 'No account? Sign up' },
  hasAcc: { ar: 'عندك حساب؟ دخول', fr: 'Déjà inscrit ? Connexion', en: 'Have an account? Log in' },
}
const E: Record<AuthError, Record<L, string>> = {
  name: { ar: 'كتب الاسم الشخصي والعائلي (حرفين على الأقل).', fr: 'Saisissez prénom et nom (2 caractères min.).', en: 'Enter first and last name (2+ characters).' },
  email: { ar: 'الإيميل ما صحيحش.', fr: 'E-mail invalide.', en: 'Invalid email.' },
  phone: { ar: 'الهاتف خاصو يكون بحال 0612345678 ولا +212612345678.', fr: 'Format attendu : 0612345678 ou +212612345678.', en: 'Use 0612345678 or +212612345678.' },
  cnie: { ar: 'رقم البطاقة الوطنية ما صحيحش (مثال: AB123456).', fr: 'CNIE invalide (ex. AB123456).', en: 'Invalid national ID (e.g. AB123456).' },
  pass: { ar: 'كلمة السر خاصها 8 حروف على الأقل.', fr: 'Mot de passe : 8 caractères minimum.', en: 'Password needs 8+ characters.' },
  code: { ar: 'رمز تفعيل الموظف غالط.', fr: 'Code agent incorrect.', en: 'Wrong staff code.' },
  office: { ar: 'اختار المكتب.', fr: 'Choisissez un bureau.', en: 'Choose an office.' },
  exists: { ar: 'هاد الإيميل ولا الهاتف ولا البطاقة مسجلين من قبل.', fr: 'E-mail, téléphone ou CNIE déjà utilisé.', en: 'Email, phone or ID already registered.' },
  bad: { ar: 'المعلومات ماشي صحاح. تأكد وعاود.', fr: 'Identifiants incorrects.', en: 'Incorrect credentials.' },
}

const input = 'h-11 w-full rounded-xl border border-line bg-raise px-3 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-green'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="flex flex-col gap-1 text-xs text-muted">{label}{children}</label>
}

export default function Auth() {
  const { t, lang } = useI18n()
  const l = (['ar', 'fr', 'en'].includes(lang) ? lang : 'ar') as L
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [role, setRole] = useState<Role>('citizen')
  const [f, setF] = useState({ id: '', password: '', firstName: '', lastName: '', email: '', phone: '', cnie: '', office: '', staffCode: '' })
  const [err, setErr] = useState<AuthError | null>(null)
  const [busy, setBusy] = useState(false)
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value })

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true); setErr(null)
    const r = mode === 'login'
      ? await signIn(f.id, f.password)
      : await signUp({ ...f, role })
    setBusy(false)
    if (r.ok) location.hash = homeFor(r.user.role)
    else setErr(r.error)
  }

  const tab = (active: boolean) => cx('h-11 flex-1 rounded-xl border text-sm font-medium', active ? 'border-green bg-green-tint text-green' : 'border-line text-muted hover:text-ink')

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <Card className="!p-6">
        <h1 className="mb-5 text-2xl font-semibold">{T[mode][l]}</h1>
        <form onSubmit={submit} className="space-y-4" noValidate>
          {mode === 'signup' && (
            <div className="flex gap-2" role="group">
              {(['citizen', 'clerk'] as const).map(r => (
                <button key={r} type="button" aria-pressed={role === r} onClick={() => setRole(r)} className={tab(role === r)}>{T[r][l]}</button>
              ))}
            </div>
          )}

          {mode === 'login' ? (
            <>
              <Field label={T.id[l]}><input className={input} dir="ltr" autoComplete="username" value={f.id} onChange={set('id')} /></Field>
              <Field label={T.pass[l]}><input className={input} dir="ltr" type="password" autoComplete="current-password" value={f.password} onChange={set('password')} /></Field>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Field label={T.first[l]}><input className={input} autoComplete="given-name" value={f.firstName} onChange={set('firstName')} /></Field>
                <Field label={T.last[l]}><input className={input} autoComplete="family-name" value={f.lastName} onChange={set('lastName')} /></Field>
              </div>
              <Field label={T.email[l]}><input className={input} dir="ltr" type="email" autoComplete="email" value={f.email} onChange={set('email')} /></Field>
              <Field label={T.phone[l]}><input className={input} dir="ltr" type="tel" autoComplete="tel" placeholder="0612345678" value={f.phone} onChange={set('phone')} /></Field>
              <Field label={T.cnie[l]}><input className={input} dir="ltr" placeholder="AB123456" value={f.cnie} onChange={set('cnie')} /></Field>
              {role === 'clerk' && (
                <>
                  <Field label={T.office[l]}>
                    <select className={input} value={f.office} onChange={set('office')}>
                      <option value="" />
                      {OFFICES.map(o => <option key={o.id} value={o.id}>{t('o.' + o.id)}</option>)}
                    </select>
                  </Field>
                  <Field label={T.code[l]}><input className={input} dir="ltr" value={f.staffCode} onChange={set('staffCode')} /></Field>
                </>
              )}
              <Field label={T.pass[l]}><input className={input} dir="ltr" type="password" autoComplete="new-password" value={f.password} onChange={set('password')} /></Field>
            </>
          )}

          {err && <p role="alert" className="rounded-xl border border-gold bg-gold-tint p-3 text-sm text-gold">{E[err][l]}</p>}

          <button type="submit" disabled={busy} className="h-12 w-full rounded-xl bg-green-dark font-semibold text-white transition hover:bg-green disabled:opacity-40">
            {mode === 'login' ? T.go[l] : T.create[l]}
          </button>
        </form>
        <button type="button" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setErr(null) }} className="mt-4 w-full text-center text-sm text-muted hover:text-ink">
          {mode === 'login' ? T.noAcc[l] : T.hasAcc[l]}
        </button>
      </Card>
    </div>
  )
}
