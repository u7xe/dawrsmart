import { useEffect, useState } from 'react'
import { useI18n } from './i18n'
import { LangSwitch, Logo, cx } from './ui'
import Landing from './Landing'
import Citizen from './Citizen'
import Clerk from './Clerk'
import Verify from './Verify'
import Analytics from './Analytics'
import Account from './Account'
import { useUser } from './auth'
import { isLive } from './store'

const useHash = () => {
  const [h, setH] = useState(location.hash || '#/')
  useEffect(() => { const f = () => { setH(location.hash || '#/'); window.scrollTo(0, 0) }; window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f) }, [])
  return h.replace(/^#\/?/, '').split('/')
}
const NAV = ['citizen', 'clerk', 'verify', 'analytics']

export default function App() {
  const { t } = useI18n()
  const [page, arg] = useHash()
  const user = useUser()
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b border-line bg-night/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <a href="#/" aria-label="DawrSmart"><Logo /></a>
          <nav className="hidden items-center gap-1 md:flex">{NAV.map(n => <a key={n} href={`#/${n}`} className={cx('rounded-lg px-3 py-2 text-sm transition-colors', page === n ? 'bg-raise text-ink' : 'text-muted hover:text-ink')}>{t('nav.' + n)}</a>)}</nav>
          <div className="flex items-center gap-2"><a href="#/account" className={cx('max-w-[7rem] truncate rounded-lg px-3 py-2 text-sm transition-colors', page === 'account' ? 'bg-raise text-ink' : 'text-muted hover:text-ink')}>{user ? user.name.split(' ')[0] : t('u.signin')}</a><LangSwitch /></div>
        </div>
        <nav className="flex gap-1 overflow-x-auto border-t border-line px-4 py-2 md:hidden">{NAV.map(n => <a key={n} href={`#/${n}`} className={cx('whitespace-nowrap rounded-lg px-3 py-1.5 text-sm', page === n ? 'bg-raise text-ink' : 'text-muted')}>{t('nav.' + n)}</a>)}</nav>
      </header>
      <main className="flex-1">
        <div key={page} className="rise">
        {!user && page !== '' && page !== 'account' ? <Account required /> : page === 'citizen' ? <Citizen id={arg} /> : page === 'clerk' ? <Clerk /> : page === 'verify' ? <Verify /> : page === 'analytics' ? <Analytics /> : page === 'account' ? <Account /> : <Landing />}
        </div>
      </main>
      {!isLive && <footer className="border-t border-line py-6 text-center text-xs text-muted">{t('foot')}</footer>}
    </div>
  )
}
