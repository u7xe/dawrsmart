import { useI18n } from './i18n'
import { ALink } from './ui'
import { SERVICES } from './services'
import { OFFICES } from './offices'
import { isActive, myTickets, useStore } from './store'

type L3 = [string, string, string] // [English, Français, العربية]

const BIG: L3 = ['I want to get a document done', 'Je veux faire un document', 'أريد إنجاز وثيقة']
const WHAT: L3 = [
  'DawrSmart tells you which papers to bring and which office to go to, then lets you book a time and follow your place in line from your phone.',
  'DawrSmart vous dit quelles pièces apporter et à quel bureau aller, puis vous réservez un horaire et suivez votre place depuis votre téléphone.',
  'دورك ذكي يخبرك بالوثائق المطلوبة وبالمكتب الذي يجب أن تذهب إليه، ثم تحجز موعدك وتتابع دورك من هاتفك.'
]
const STEPS: L3[] = [
  ['Choose the document you need', 'Choisissez le document voulu', 'اختر الوثيقة التي تريدها'],
  ['See the papers to bring and the right office', 'Voyez les pièces à apporter et le bon bureau', 'اعرف الأوراق المطلوبة والمكتب المناسب'],
  ['Pick a time, then follow your place from your phone', 'Choisissez un horaire et suivez votre place sur votre téléphone', 'اختر موعداً وتابع دورك من هاتفك']
]
const MINE: L3 = ['You have {n} active ticket(s). See them', 'Vous avez {n} ticket(s) actif(s). Les voir', 'لديك {n} تذكرة نشطة. اعرضها']
const EX: Record<'tag' | 'office' | 'ahead' | 'wait', L3> = {
  tag: ['Example of your ticket', 'Exemple de votre ticket', 'مثال على تذكرتك'],
  office: ['Anfa District', 'Arrondissement Anfa', 'مقاطعة أنفا'],
  ahead: ['3 people ahead of you', '3 personnes avant vous', '3 أشخاص قبلك'],
  wait: ['About 20 min wait', 'Attente d’environ 20 min', 'انتظار حوالي 20 دقيقة']
}

export default function Landing() {
  const { t, lang } = useI18n()
  const li = lang === 'ar' ? 2 : lang === 'en' ? 0 : 1
  const my = myTickets(useStore()).filter(isActive)
  const feats = [['f1', 'M8 7V3m8 4V3M4 11h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z'], ['f2', 'M9 12l2 2 4-4M7 3h8l4 4v13a1 1 0 01-1 1H7a1 1 0 01-1-1V4a1 1 0 011-1z'], ['f3', 'M12 7v5l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z']]
  return (
    <>
      {my.length > 0 && <a href="#/citizen" className="block bg-green-dark px-5 py-3 text-center font-medium text-white hover:opacity-90">{MINE[li].replace('{n}', String(my.length))}</a>}
      <nav aria-label={t('h.quick')} className="border-b border-line bg-panel/60 backdrop-blur">
        <div className="no-bar stagger mx-auto flex max-w-6xl gap-2 overflow-x-auto px-5 py-3">
          {['residence', 'cnie', 'birth', 'legal'].map(id => (
            <a key={id} href={`#/citizen/s-${id}`} className="shrink-0 whitespace-nowrap rounded-full border border-line bg-raise px-4 py-2 text-sm hover:border-gold hover:text-gold">{t('s.' + id)}</a>
          ))}
          <a href="#/citizen/s-all" className="shrink-0 whitespace-nowrap rounded-full bg-green-dark px-4 py-2 text-sm text-white hover:bg-green">{t('h.all')}</a>
        </div>
      </nav>
      <section className="rise mx-auto grid max-w-6xl items-center gap-14 px-5 py-16 md:grid-cols-2 md:py-24">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold-tint px-4 py-1.5 text-sm text-gold"><span className="h-2 w-2 animate-pulse rounded-full bg-gold" />{t('h.badge')}</div>
          <h1 className="shine text-4xl font-semibold leading-[1.15] tracking-tight md:text-6xl">{t('hero.title')}</h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">{WHAT[li]}</p>
          <div className="mt-9">
            <ALink href="#/citizen/s-all" className="h-16 w-full px-10 text-xl sm:w-auto">{BIG[li]}</ALink>
          </div>
          <ol className="mt-8 space-y-3">
            {STEPS.map((s, i) => (
              <li key={i} className="flex items-center gap-3 text-muted">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-green-dark text-sm font-semibold text-white">{i + 1}</span>{s[li]}
              </li>
            ))}
          </ol>
        </div>
        <div className="relative mx-auto w-full max-w-sm">
          <svg className="absolute -inset-10 -z-0 opacity-40" viewBox="0 0 100 100" fill="none" stroke="#C8A35B" strokeWidth=".25" aria-hidden><rect x="22" y="22" width="56" height="56" /><rect x="22" y="22" width="56" height="56" transform="rotate(45 50 50)" /></svg>
          <div className="float relative rounded-3xl border border-line bg-panel p-8 shadow-2xl shadow-black/40">
            <div className="flex items-center gap-2 text-sm text-muted"><span className="h-2 w-2 rounded-full bg-gold" />{EX.tag[li]}</div>
            <div className="mt-8 text-sm text-muted">{t('t.yours')}</div>
            <div className="mt-1 text-8xl font-semibold tabular-nums text-gold">#7</div>
            <div className="mt-4 font-medium">{EX.office[li]}</div>
            <div className="mt-8 space-y-2 border-t border-line pt-5 text-sm">
              <div className="flex items-center justify-between"><span className="text-muted">{t('t.ahead')}</span><span className="font-medium text-gold">{EX.ahead[li]}</span></div>
              <div className="flex items-center justify-between"><span className="text-muted">{t('t.wait')}</span><span className="font-medium">{EX.wait[li]}</span></div>
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-5 pb-12">
        <div className="grid grid-cols-3 gap-4 rounded-2xl border border-line bg-panel/70 p-6 text-center backdrop-blur">
          {([[SERVICES.length, 'h.services'], [OFFICES.filter(o => o.kind === 'commune').length, 'h.offices'], [4, 'h.langs']] as [number, string][]).map(([n, k]) => (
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
      <section className="mx-auto max-w-6xl px-5 pb-24">
        <div className="rounded-3xl border border-gold/30 bg-gradient-to-br from-green-tint to-gold-tint p-10 text-center">
          <h2 className="text-2xl font-semibold md:text-3xl">{t('h.end')}</h2>
          <ALink href="#/citizen/s-all" variant="gold" className="mt-6 h-12 px-8">{BIG[li]}</ALink>
        </div>
      </section>
    </>
  )
}
