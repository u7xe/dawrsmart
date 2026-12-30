import { useEffect, useState } from 'react'
import { useI18n } from './i18n'
import { Card, LangSwitch, Logo, cx } from './ui'
import Landing from './Landing'
import Citizen, { Tickets } from './Citizen'
import Clerk from './Clerk'
import Verify from './Verify'
import Analytics from './Analytics'
import Account from './Account'
import Legal, { LEGAL_NAV } from './Legal'
import { useUser } from './auth'
import { isLive, sb } from './store'

const useHash = () => {
  const [h, setH] = useState(location.hash || '#/')
  useEffect(() => { const f = () => { setH(location.hash || '#/'); window.scrollTo(0, 0) }; window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f) }, [])
  return h.replace(/^#\/?/, '').split('/')
}
const STAFF = location.hostname.includes('mowadafin')
const SITE_NAV = STAFF ? ['clerk', 'analytics'] : ['citizen', 'tickets', 'verify']
const GUARDED = ['citizen', 'tickets', 'verify', 'clerk', 'analytics']
const TICKETS_L = ['My tickets', 'Mes tickets', 'تذاكري']
const OTHER = STAFF ? 'https://dawrsmart.vercel.app' : 'https://dawrsmart-mowadafin.vercel.app'
const MSG: Record<string, [string, string, string]> = {
  staff: ['This link is for citizens. Staff sign in here:', 'Ce lien est réservé aux citoyens. Les agents se connectent ici :', 'هاد الرابط ديال المواطنين. الموظفين يدخلو من هنا:'],
  citizen: ['This link is for staff. Citizens sign in here:', 'Ce lien est réservé au personnel. Les citoyens se connectent ici:', 'هاد الرابط ديال الموظفين. المواطنين يدخلو من هنا:']
}
function WrongSite({ lang }: { lang: string }) {
  const m = MSG[STAFF ? 'citizen' : 'staff'][lang === 'ar' ? 2 : lang === 'fr' ? 1 : 0]
  return <div className="mx-auto max-w-md px-4 py-16"><Card className="!p-6 text-center"><p className="mb-4">{m}</p><a href={OTHER} className="font-medium text-gold hover:underline" dir="ltr">{OTHER.replace('https://', '')}</a></Card></div>
}
function useIsClerk(cached: boolean, signedIn: boolean): boolean {
  const [srv, setSrv] = useState<boolean | null>(null)
  useEffect(() => {
    if (!sb || !signedIn) { setSrv(null); return }
    let alive = true
    sb.rpc('dawr_is_clerk').then(({ data, error }) => { if (alive) setSrv(error ? false : data === true) })
    return () => { alive = false }
  }, [signedIn, cached])
  return sb && signedIn && srv !== null ? srv : cached
}

export default function App() {
  const { t, lang } = useI18n()
  const label = (n: string) => n === 'tickets' ? TICKETS_L[lang === 'ar' ? 2 : lang === 'fr' ? 1 : 0] : t('nav.' + n)
  const [page, arg] = useHash()
  const user = useUser()
  const isClerk = useIsClerk(user?.role === 'clerk', !!user)
  const wrongSite = !!user && (STAFF ? !isClerk : isClerk)
  const nav = wrongSite ? [] : SITE_NAV
  const redirecting = (STAFF && page === '') || (GUARDED.includes(page) && !SITE_NAV.includes(page))
  useEffect(() => {
    if (STAFF && page === '') location.hash = '#/clerk'
    else if (GUARDED.includes(page) && !SITE_NAV.includes(page)) location.hash = '#/' + SITE_NAV[0]
  }, [page])
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-green-dark focus:px-4 focus:py-3 focus:text-white">{lang === 'ar' ? 'انتقل إلى المحتوى' : lang === 'en' ? 'Skip to content' : 'Aller au contenu'}</a>
      <header className="sticky top-0 z-10 border-b border-line bg-panel/90 shadow-sm backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <a href="#/" aria-label="DawrSmart"><Logo /></a>
          <nav aria-label={lang === 'ar' ? 'التنقل الرئيسي' : lang === 'en' ? 'Main navigation' : 'Navigation principale'} className="hidden items-center gap-1 md:flex">{nav.map(n => <a key={n} href={`#/${n}`} aria-current={page === n ? 'page' : undefined} className={cx('rounded-lg px-3 py-2 text-sm transition-colors', page === n ? 'bg-green-tint font-semibold text-green-dark' : 'text-muted hover:bg-raise hover:text-ink')}>{label(n)}</a>)}</nav>
          <div className="flex items-center gap-2"><a href="#/account" className={cx('max-w-[7rem] truncate rounded-lg px-3 py-2 text-sm transition-colors', page === 'account' ? 'bg-raise text-ink' : 'text-muted hover:text-ink')}>{user ? user.name.split(' ')[0] : t('u.signin')}</a><LangSwitch /></div>
        </div>
        <nav aria-label={lang === 'ar' ? 'التنقل على الهاتف' : lang === 'en' ? 'Mobile navigation' : 'Navigation mobile'} className="no-bar flex gap-1 overflow-x-auto border-t border-line px-4 py-2 md:hidden">{nav.map(n => <a key={n} href={`#/${n}`} aria-current={page === n ? 'page' : undefined} className={cx('whitespace-nowrap rounded-lg px-3 py-1.5 text-sm', page === n ? 'bg-green-tint font-semibold text-green-dark' : 'text-muted')}>{label(n)}</a>)}</nav>
      </header>
      <main id="main-content" tabIndex={-1} className="flex-1">
        <div key={page} className="rise">
          {redirecting ? null : wrongSite && page !== 'account' ? <WrongSite lang={lang} /> : !user && page !== '' && page !== 'account' && page !== 'privacy' && page !== 'terms' ? <Account required /> : page === 'citizen' ? <Citizen id={arg} /> : page === 'tickets' ? <Tickets /> : page === 'clerk' ? <Clerk /> : page === 'verify' ? <Verify /> : page === 'analytics' ? <Analytics /> : page === 'account' ? <Account /> : page === 'privacy' ? <Legal kind="privacy" /> : page === 'terms' ? <Legal kind="terms" /> : <Landing />}
        </div>
      </main>
      <footer className="border-t border-line px-5 py-6 text-center text-xs text-muted">
        <div>{LEGAL_NAV.note[lang === 'ar' ? 2 : lang === 'fr' ? 1 : 0]}</div>
        <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-2"><a href="#/privacy" className="hover:text-ink">{LEGAL_NAV.privacy[lang === 'ar' ? 2 : lang === 'fr' ? 1 : 0]}</a><a href="#/terms" className="hover:text-ink">{LEGAL_NAV.terms[lang === 'ar' ? 2 : lang === 'fr' ? 1 : 0]}</a><a href="https://www.idarati.ma" target="_blank" rel="noopener noreferrer" className="hover:text-ink">Idarati ↗</a></div>
        {!isLive && <div className="mt-2">{t('foot')}</div>}
      </footer>
    </div>
  )
}
