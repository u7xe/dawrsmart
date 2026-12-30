import { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode, useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { Lang, useI18n } from './i18n'
import { Status } from './store'
export const cx = (...a: (string | false | undefined)[]) => a.filter(Boolean).join(' ')
const base = 'inline-flex items-center justify-center gap-2 rounded-xl px-5 h-11 text-sm font-semibold transition duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[.98] disabled:opacity-40 disabled:pointer-events-none'
const V = { primary: 'bg-green-dark text-white shadow-sm hover:bg-green', ghost: 'border border-line bg-panel text-ink hover:border-green hover:bg-raise', gold: 'bg-gold text-white shadow-sm hover:brightness-105' }
type VP = { variant?: keyof typeof V }
export const Btn = ({ variant = 'primary', className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & VP) => <button className={cx(base, V[variant], className)} {...p} />
export const ALink = ({ variant = 'primary', className, ...p }: AnchorHTMLAttributes<HTMLAnchorElement> & VP) => <a className={cx(base, V[variant], className)} {...p} />
export const Card = ({ children, className }: { children: ReactNode; className?: string }) => <div className={cx('rounded-2xl border border-line bg-panel p-6 shadow-soft transition duration-200 hover:border-green/40', className)}>{children}</div>
const BADGE: Record<Status, string> = { waiting: 'border border-gold/25 bg-gold-tint text-[#8A6827]', serving: 'border border-green/20 bg-green-tint text-green-dark', done: 'border border-line bg-raise text-muted', skipped: 'border border-red-200 bg-red-50 text-red-700' }
export const Badge = ({ s }: { s: Status }) => { const { t } = useI18n(); return <span className={cx('rounded-full px-2.5 py-1 text-xs font-semibold', BADGE[s])}>{t('st.' + s)}</span> }
export const Logo = () => <span className="inline-flex items-center gap-2.5"><svg width="34" height="34" viewBox="0 0 36 36" aria-hidden><rect x="1" y="1" width="34" height="34" rx="11" fill="#15583A" /><path d="M18 5 29 16 18 31 7 16Z" fill="none" stroke="#E8F1E8" strokeWidth="1.5" /><path d="M18 10 24 16 18 24 12 16Z" fill="none" stroke="#D8B66B" strokeWidth="1.5" /><circle cx="18" cy="18" r="2" fill="#D8B66B" /></svg><span className="font-bold tracking-tight text-green-dark">DawrSmart <span className="font-medium text-muted">· دورك ذكي</span></span></span>
export function LangSwitch() {
 const { lang, setLang } = useI18n()
 return <div className="flex rounded-xl border border-line bg-panel p-0.5 text-xs" role="group" aria-label="Language">{(['ar','zgh','fr','en'] as Lang[]).map(l => <button key={l} onClick={() => setLang(l)} aria-pressed={lang===l} className={cx('rounded-[10px] px-2.5 py-1.5 transition-colors',lang===l?'bg-green-tint font-semibold text-green-dark':'text-muted hover:text-ink')}>{l==='ar'?'ع':l==='zgh'?'ⵣ':l.toUpperCase()}</button>)}</div>
}
export function QR({ value, size = 168 }: { value: string; size?: number }) {
 const [src,setSrc]=useState('')
 useEffect(()=>{QRCode.toDataURL(value,{margin:1,width:size*2,color:{dark:'#15583A',light:'#FFFFFF'}}).then(setSrc)},[value,size])
 return src?<img src={src} width={size} height={size} alt="QR" className="rounded-xl border border-line bg-white p-1.5"/>:<div style={{width:size,height:size}} className="rounded-xl bg-raise"/>
}
export const Stat = ({ label, value, tone }: { label: string; value: ReactNode; tone?: 'gold'|'green' }) => <div><div className={cx('text-3xl font-semibold tabular-nums',tone==='gold'&&'text-gold',tone==='green'&&'text-green-dark')}>{value}</div><div className="mt-1 text-sm text-muted">{label}</div></div>
