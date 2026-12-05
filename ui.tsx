import { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode, useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { Lang, useI18n } from './i18n'
import { Status } from './store'

export const cx = (...a: (string | false | undefined)[]) => a.filter(Boolean).join(' ')
const base = 'inline-flex items-center justify-center gap-2 rounded-xl px-5 h-11 text-sm font-medium transition duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[.98] disabled:opacity-40 disabled:pointer-events-none'
const V = { primary: 'bg-green-dark text-white hover:bg-green', ghost: 'border border-line text-ink hover:bg-raise', gold: 'bg-gold text-night hover:brightness-110' }
type VP = { variant?: keyof typeof V }
export const Btn = ({ variant = 'primary', className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & VP) => <button className={cx(base, V[variant], className)} {...p} />
export const ALink = ({ variant = 'primary', className, ...p }: AnchorHTMLAttributes<HTMLAnchorElement> & VP) => <a className={cx(base, V[variant], className)} {...p} />
export const Card = ({ children, className }: { children: ReactNode; className?: string }) => <div className={cx('rounded-2xl border border-line bg-gradient-to-b from-raise/60 to-panel p-6 shadow-lg shadow-black/20 transition-colors duration-300 hover:border-green-dark/60', className)}>{children}</div>

const BADGE: Record<Status, string> = { waiting: 'bg-gold/10 text-gold', serving: 'bg-green/15 text-green', done: 'bg-white/5 text-muted', skipped: 'bg-red-400/10 text-red-300' }
export const Badge = ({ s }: { s: Status }) => { const { t } = useI18n(); return <span className={cx('rounded-full px-2.5 py-1 text-xs font-medium', BADGE[s])}>{t('st.' + s)}</span> }

export const Logo = () => (
  <span className="inline-flex items-center gap-2.5">
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden><rect width="32" height="32" rx="9" fill="#132019" stroke="#1E2C23" /><path d="M9 22V10h6a6 6 0 010 12H9z" fill="none" stroke="#2BAA66" strokeWidth="2.2" /><circle cx="23" cy="9.5" r="2.5" fill="#C8A35B" /></svg>
    <span className="font-semibold tracking-tight">DawrSmart <span className="font-normal text-muted">· دورك ذكي</span></span>
  </span>
)

export function LangSwitch() {
  const { lang, setLang } = useI18n()
  return (
    <div className="flex rounded-xl border border-line p-0.5 text-xs" role="group" aria-label="Language">
      {(['ar', 'zgh', 'fr', 'en'] as Lang[]).map(l => (
        <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l} className={cx('rounded-[10px] px-2.5 py-1.5 transition-colors', lang === l ? 'bg-raise text-ink' : 'text-muted hover:text-ink')}>{l === 'ar' ? 'ع' : l === 'zgh' ? 'ⵣ' : l.toUpperCase()}</button>
      ))}
    </div>
  )
}

export function QR({ value, size = 168 }: { value: string; size?: number }) {
  const [src, setSrc] = useState('')
  useEffect(() => { QRCode.toDataURL(value, { margin: 1, width: size * 2, color: { dark: '#0A1F14', light: '#FFFFFF' } }).then(setSrc) }, [value, size])
  return src ? <img src={src} width={size} height={size} alt="QR" className="rounded-xl bg-white p-1.5" /> : <div style={{ width: size, height: size }} className="rounded-xl bg-raise" />
}

export const Stat = ({ label, value, tone }: { label: string; value: ReactNode; tone?: 'gold' | 'green' }) => (
  <div><div className={cx('text-3xl font-semibold tabular-nums', tone === 'gold' && 'text-gold', tone === 'green' && 'text-green')}>{value}</div><div className="mt-1 text-sm text-muted">{label}</div></div>
)
