import { useI18n } from './i18n'
import { useStore, serving, waiting } from './store'
import { ALink } from './ui'
import { SERVICES } from './services'
import { OFFICES } from './offices'

export default function Landing() {
  const { t } = useI18n(); const s = useStore(); const cur = serving(s)
  const feats = [['f1', 'M8 7V3m8 4V3M4 11h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z'], ['f2', 'M9 12l2 2 4-4M7 3h8l4 4v13a1 1 0 01-1 1H7a1 1 0 01-1-1V4a1 1 0 011-1z'], ['f3', 'M12 7v5l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z']]
  return (
    <>
      <nav aria-label={t('h.quick')} className="border-b border-line bg-panel/60 backdrop-blur">
        <div className="no-bar stagger mx-auto flex max-w-6xl gap-2 overflow-x-auto px-5 py-3">
          {['residence', 'cnie', 'birth', 'legal'].map(id => (
            <a key={id} href={`#/citizen/s-${id}`} className="shrink-0 whitespace-nowrap rounded-full border border-line bg-raise px-4 py-2 text-sm hover:border-gold hover:text-gold">{t('s.' + id)}</a>
          ))}
          <a href="#/citizen/s-all" className="shrink-0 whitespace-nowrap rounded-full bg-green-dark px-4 py-2 text-sm text-white hover:bg-green">{t('h.all')}</a>
        </div>
      </nav>
      <section className="rise mx-auto grid max-w-6xl items-center gap-14 px-5 py-20 md:grid-cols-2 md:py-28">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold-tint px-4 py-1.5 text-sm text-gold"><span className="h-2 w-2 animate-pulse rounded-full bg-gold" />{t('h.badge')}</div>
          <h1 className="shine text-4xl font-semibold leading-[1.15] tracking-tight md:text-6xl">{t('hero.title')}</h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">{t('hero.sub')}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <ALink href="#/citizen" className="h-12 px-6">{t('cta.book')}</ALink>
            <ALink href="#/clerk" variant="ghost" className="h-12 px-6">{t('cta.clerk')}</ALink>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-sm">
          <svg className="absolute -inset-10 -z-0 opacity-40" viewBox="0 0 100 100" fill="none" stroke="#C8A35B" strokeWidth=".25" aria-hidden><rect x="22" y="22" width="56" height="56" /><rect x="22" y="22" width="56" height="56" transform="rotate(45 50 50)" /></svg>
          <div className="float relative rounded-3xl border border-line bg-panel p-8 shadow-2xl shadow-black/40">
            <div className="flex items-center gap-2 text-sm text-muted"><span className="h-2 w-2 rounded-full bg-green" />{t('live.tag')}</div>
            <div className="mt-8 text-sm text-muted">{t('live.now')}</div>
            <div key={cur?.num} className="pop mt-1 text-8xl font-semibold tabular-nums text-ink">{cur ? `#${cur.num}` : '—'}</div>
            <div className="mt-8 flex items-center justify-between border-t border-line pt-5 text-sm"><span className="text-muted">{t('live.waiting')}</span><span className="font-medium text-gold tabular-nums">{waiting(s).length}</span></div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-5 pb-12">
        <div className="grid grid-cols-3 gap-4 rounded-2xl border border-line bg-panel/70 p-6 text-center backdrop-blur">
          {([[SERVICES.length, 'h.services'], [OFFICES.length, 'h.offices'], [4, 'h.langs']] as [number, string][]).map(([n, k]) => (
            <div key={k}><div className="text-3xl font-semibold tabular-nums text-gold md:text-5xl">{n}</div><div className="mt-1 text-sm text-muted">{t(k)}</div></div>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-5 pb-16">
        <div className="stagger grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3">
          {feats.map(([k, d]) => (
            <div key={k} className="bg-panel p-8 transition-colors hover:bg-raise">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#C8A35B" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
              <h2 className="mt-5 text-lg font-medium">{t(k + '.t')}</h2>
              <p className="mt-2 leading-relaxed text-muted">{t(k + '.d')}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-5 pb-16">
        <h2 className="mb-8 text-center text-2xl font-semibold md:text-3xl">{t('h.how')}</h2>
        <ol className="stagger grid gap-4 md:grid-cols-4">
          {['c.s1', 'c.s2', 'c.s4', 'c.s3'].map((k, i) => (
            <li key={k} className="rounded-2xl border border-line bg-panel p-6 transition duration-300 hover:-translate-y-1 hover:border-green-dark">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-green-dark font-semibold text-white">{i + 1}</span>
              <div className="mt-4 font-medium">{t(k)}</div>
            </li>
          ))}
        </ol>
      </section>
      <section className="mx-auto max-w-6xl px-5 pb-24">
        <div className="rounded-3xl border border-gold/30 bg-gradient-to-br from-green-tint to-gold-tint p-10 text-center">
          <h2 className="text-2xl font-semibold md:text-3xl">{t('h.end')}</h2>
          <ALink href="#/citizen" variant="gold" className="mt-6 h-12 px-8">{t('cta.book')}</ALink>
        </div>
      </section>
    </>
  )
}
