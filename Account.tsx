import { useState } from 'react'
import { useI18n } from './i18n'
import { Method, deleteAccount, login, logout, norm, register, useUser, valid } from './auth'
import { ALink, Btn, Card, cx } from './ui'
import { LEGAL_NAV } from './Legal'

type L3 = [string, string, string]
const GENERIC: L3 = ['Something went wrong. Please try again in a few minutes.', 'Une erreur est survenue. Réessayez dans quelques minutes.', 'وقع خطأ. حاول مرة أخرى بعد دقائق.']
const PASS_RULE: L3 = ['Use at least 8 characters with a lowercase letter, an uppercase letter and a digit.', 'Utilisez au moins 8 caractères avec une minuscule, une majuscule et un chiffre.', 'استعمل 8 أحرف على الأقل، مع حرف صغير وحرف كبير ورقم.']
const DEL_BTN: L3 = ['Delete my account', 'Supprimer mon compte', 'حذف حسابي']
const DEL_WARN: L3 = [
  'This deletes your account, your name, CNIE and phone, and cancels your waiting tickets. It cannot be undone.',
  'Cela supprime votre compte, votre nom, votre CNIE et votre téléphone, et annule vos tickets en attente. C’est irréversible.',
  'سيتم حذف حسابك واسمك ورقم بطاقتك وهاتفك، وإلغاء تذاكرك التي في الانتظار. لا يمكن التراجع عن ذلك.'
]
const DEL_YES: L3 = ['Yes, delete everything', 'Oui, tout supprimer', 'نعم، احذف كل شيء']
const HINT: L3 = [
  'Your account is stored securely. Your password is never visible to anyone. Your name and phone number are visible only to you and to the staff of the office you book with.',
  'Votre compte est stocké de façon sécurisée. Personne ne peut voir votre mot de passe. Votre nom et votre téléphone ne sont visibles que par vous et par le personnel du bureau où vous réservez.',
  'حسابك محفوظ بشكل آمن، ولا أحد يستطيع رؤية كلمة السر. اسمك ورقم هاتفك لا يراهما إلا أنت وموظفو المكتب الذي تحجز فيه.'
]

export default function Account({ required }: { required?: boolean }) {
  const { t, lang } = useI18n(); const user = useUser()
  const li = lang === 'ar' ? 2 : lang === 'en' ? 0 : 1
  const [mode, setMode] = useState<'in' | 'up'>('in')
  const [m, setM] = useState<Method>('email')
  const [f, setF] = useState({ name: '', cnie: '', id: '', pw: '' })
  const methods: Method[] = mode === 'up' ? ['email', 'phone'] : ['email', 'cnie', 'phone']
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [askDel, setAskDel] = useState(false)
  const field = 'mt-2 h-11 w-full rounded-xl border border-line bg-raise px-4 text-ink placeholder:text-muted/60'

  const doDelete = async () => {
    setErr(''); setBusy(true)
    const r = await deleteAccount()
    setBusy(false)
    if (r === 'error') setErr(GENERIC[li]); else location.hash = '#/'
  }

  const submit = async () => {
    setErr('')
    if (mode === 'up' && f.name.trim().split(/\s+/).filter(w => w.length > 1).length < 2) return setErr(t('c.eName'))
    if (mode === 'up' && !valid('cnie', norm('cnie', f.cnie))) return setErr(t('u.eCnie'))
    if (!valid(m, norm(m, f.id))) return setErr(t('u.eId'))
    if (f.pw.length < 8) return setErr(t('u.pass8'))
    if (mode === 'up' && !(/[a-z]/.test(f.pw) && /[A-Z]/.test(f.pw) && /\d/.test(f.pw))) return setErr(PASS_RULE[li])
    setBusy(true)
    const r = mode === 'up' ? await register(f.name.trim(), f.cnie, m, f.id, f.pw) : await login(m, f.id, f.pw)
    setBusy(false)
    if (r === 'exists') setErr(t('u.eExists')); else if (r === 'invalid') setErr(t('u.eInvalid')); else if (r === 'error') setErr(GENERIC[li]); else if (!required) location.hash = '#/citizen'
  }

  if (user) return (
    <div className="mx-auto max-w-md px-5 py-16">
      <Card className="pop !p-8 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-green-tint text-xl font-semibold text-green">{user.name.charAt(0).toUpperCase()}</div>
        <h1 className="mt-5 text-xl font-semibold">{t('u.hello')} {user.name.split(' ')[0]}</h1>
        <p className="mt-1 text-sm text-muted" dir="ltr">{user.shown}</p>
        <div className="mt-8 flex flex-col gap-3"><ALink href="#/citizen">{t('cta.book')}</ALink><Btn variant="ghost" onClick={logout}>{t('u.out')}</Btn></div>
        <div className="mt-8 border-t border-line pt-5">
          {!askDel ? <button type="button" onClick={() => setAskDel(true)} className="text-sm text-red-300 hover:underline">{DEL_BTN[li]}</button> : (
            <div role="alert">
              <p className="text-sm leading-relaxed text-red-300">{DEL_WARN[li]}</p>
              <div className="mt-4 flex flex-col gap-3">
                <button type="button" disabled={busy} onClick={doDelete} className="h-11 rounded-xl border border-red-400 px-5 text-sm text-red-300 hover:bg-red-400/10 disabled:opacity-50">{busy ? '…' : DEL_YES[li]}</button>
                <Btn variant="ghost" onClick={() => setAskDel(false)}>{t('c.back')}</Btn>
              </div>
              {err && <p className="mt-3 text-sm text-red-300">{err}</p>}
            </div>
          )}
        </div>
      </Card>
    </div>
  )

  return (
    <div className="mx-auto max-w-md px-5 py-16">
      {required && <p className="mb-6 rounded-xl border border-gold/30 bg-gold-tint p-4 text-sm text-gold" role="status">{t('u.required')}</p>}
      <div className="mb-8 grid grid-cols-2 rounded-xl border border-line p-0.5 text-sm" role="tablist">
        {(['in', 'up'] as const).map(k => <button key={k} role="tab" aria-selected={mode === k} onClick={() => { setMode(k); setErr(''); if (k === 'up' && m === 'cnie') setM('email') }} className={cx('h-10 rounded-[10px] transition-colors', mode === k ? 'bg-raise text-ink' : 'text-muted hover:text-ink')}>{t(k === 'in' ? 'u.signin' : 'u.register')}</button>)}
      </div>
      <h1 className="text-2xl font-semibold">{t(mode === 'in' ? 'u.signin' : 'u.register')}</h1>
      <div className="mt-6 text-sm text-muted">{mode === 'up' ? t('u.contact') : t('u.method')}</div>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={t('u.method')}>
        {methods.map(k => <button key={k} aria-pressed={m === k} onClick={() => { setM(k); setErr('') }} className={cx('h-9 rounded-full border px-4 text-sm transition-colors', m === k ? 'border-gold bg-gold-tint text-gold' : 'border-line text-muted hover:text-ink')}>{t('u.' + k)}</button>)}
      </div>
      <div className="mt-6 space-y-5">
        {mode === 'up' && <label className="block text-sm text-muted">{t('c.name')}<input className={field} value={f.name} onChange={e => setF({ ...f, name: e.target.value })} autoComplete="name" /></label>}
        {mode === 'up' && <label className="block text-sm text-muted">{t('u.id.cnie')}<input className={field} dir="ltr" value={f.cnie} onChange={e => setF({ ...f, cnie: e.target.value })} autoComplete="off" placeholder="AB123456" /></label>}
        <label className="block text-sm text-muted">{t('u.id.' + m)}<input className={field} dir="ltr" value={f.id} onChange={e => setF({ ...f, id: e.target.value })} inputMode={m === 'phone' ? 'tel' : m === 'email' ? 'email' : 'text'} autoComplete={m === 'email' ? 'email' : 'username'} placeholder={m === 'email' ? 'name@email.com' : m === 'cnie' ? 'AB123456' : '0612345678'} /></label>
        <label className="block text-sm text-muted">{t('u.pass')}<input className={field} type="password" dir="ltr" value={f.pw} onChange={e => setF({ ...f, pw: e.target.value })} autoComplete={mode === 'up' ? 'new-password' : 'current-password'} onKeyDown={e => e.key === 'Enter' && submit()} /></label>
        <p className="min-h-[1.25rem] text-sm text-red-300" role="alert">{err}</p>
        <Btn className="w-full" disabled={busy} onClick={submit}>{busy ? '…' : t(mode === 'in' ? 'u.signin' : 'u.register')}</Btn>
        <p className="text-xs leading-relaxed text-muted/80">{HINT[li]}</p>
        <p className="text-xs text-muted"><a href="#/privacy" className="text-green hover:underline">{LEGAL_NAV.privacy[li]}</a> · <a href="#/terms" className="text-green hover:underline">{LEGAL_NAV.terms[li]}</a></p>
      </div>
    </div>
  )
}
