import { useI18n } from './i18n'
import { ALink } from './ui'
import { SERVICES } from './services'
import { OFFICES } from './offices'
import { isActive, myTickets, useStore } from './store'

type L3 = [string, string, string]
const BIG: L3 = ['Find the service I need', 'Trouver la démarche qu’il me faut', 'نقلب على الخدمة اللي محتاج']
const WHAT: L3 = [
  'Find the right procedure, prepare your documents, choose a supported office and follow your queue — from one simple place.',
  'Trouvez la bonne démarche, préparez vos documents, choisissez un bureau disponible et suivez votre tour — au même endroit.',
  'لقى المسطرة المناسبة، وجد الوثائق، اختار مكتب متاح وتابع دورك — من بلاصة وحدة.'
]
const STEPS: L3[] = [
  ['Choose what you need', 'Choisissez votre besoin', 'اختار شنو محتاج'],
  ['Check the indicative document list and official source', 'Vérifiez la liste indicative et la source officielle', 'تأكد من لائحة الوثائق والمصدر الرسمي'],
  ['Book only at a supported office, then follow your ticket', 'Réservez uniquement dans un bureau pris en charge, puis suivez votre ticket', 'حجز غير فالمكاتب المدعومة وتابع التذكرة ديالك']
]
const MINE: L3 = ['You have {n} active ticket(s). View them', 'Vous avez {n} ticket(s) actif(s). Les consulter', 'عندك {n} تذكرة نشيطة. شوفهم']
const EX: Record<'tag' | 'office' | 'ahead' | 'wait', L3> = {
  tag: ['Ticket preview · example', 'Aperçu du ticket · exemple', 'مثال على التذكرة'],
  office: ['Anfa District · example', 'Arrondissement Anfa · exemple', 'مقاطعة أنفا · مثال'],
  ahead: ['3 people ahead · example', '3 personnes avant · exemple', '3 أشخاص قبلك · مثال'],
  wait: ['Estimated wait · example', 'Attente estimée · exemple', 'انتظار تقديري · مثال']
}
const PATHS: { title: L3; desc: L3; ids: string[] }[] = [
  { title: ['Identity & civil status', 'Identité et état civil', 'الهوية والحالة المدنية'], desc: ['Personal papers and civil records', 'Documents personnels et état civil', 'الوثائق الشخصية والحالة المدنية'], ids: ['cnie', 'birth', 'residence'] },
  { title: ['Family, health & support', 'Famille, santé et aides', 'الأسرة والصحة والدعم'], desc: ['Social registry, health coverage and benefits', 'Registre social, couverture médicale et aides', 'السجل الاجتماعي والتغطية الصحية والدعم'], ids: ['rsu', 'health-coverage', 'family-allowance'] },
  { title: ['Study & training', 'Études et formation', 'الدراسة والتكوين'], desc: ['School papers, vocational training and diplomas', 'Scolarité, formation professionnelle et diplômes', 'وثائق الدراسة والتكوين والشهادات'], ids: ['school-certificate', 'vocational-training', 'degree-equivalence'] },
  { title: ['Work & business', 'Emploi et entreprise', 'الخدمة والمقاولة'], desc: ['Jobseeker support and business creation', 'Recherche d’emploi et création d’entreprise', 'البحث عن عمل وإنشاء المقاولة'], ids: ['jobseeker', 'autoent', 'company-creation'] },
  { title: ['Home & property', 'Logement et immobilier', 'السكن والعقار'], desc: ['Land information and urban authorisations', 'Informations foncières et autorisations urbaines', 'معلومات العقار والرخص العمرانية'], ids: ['land-title', 'building-permit', 'occupancy-permit'] },
  { title: ['Transport & vehicles', 'Transport et véhicules', 'النقل والمركبات'], desc: ['Vehicle papers and traffic procedures', 'Documents du véhicule et démarches routières', 'وثائق المركبة وإجراءات السير'], ids: ['carGrise', 'vehicle-fines', 'vehicle-inspection'] }
]
const NOTE: L3 = [
  'DawrSmart is an independent pilot, not a government portal. Requirements can vary. Confirm details with the administration or official portal before travelling.',
  'DawrSmart est un projet pilote indépendant, pas un portail gouvernemental. Les exigences peuvent varier. Confirmez-les auprès de l’administration ou du portail officiel avant de vous déplacer.',
  'دورك ذكي مشروع تجريبي مستقل وماشي بوابة حكومية. الشروط تقدر تختلف؛ تأكد من الإدارة أو البوابة الرسمية قبل التنقل.'
]
const OFFICIAL: L3 = ['Open the official Idarati directory', 'Consulter le répertoire officiel Idarati', 'فتح الدليل الرسمي إدارتي']
const FEATS: { key: string; path: string }[] = [
  { key: 'f1', path: 'M8 7V3m8 4V3M4 11h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z' },
  { key: 'f2', path: 'M9 12l2 2 4-4M7 3h8l4 4v13a1 1 0 01-1 1H7a1 1 0 01-1-1V4a1 1 0 011-1z' },
  { key: 'f3', path: 'M12 7v5l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z' }
]

export default function Landing() {
  const { t, lang } = useI18n()
  const li = lang === 'ar' ? 2 : lang === 'en' ? 0 : 1
  const my = myTickets(useStore()).filter(isActive)
  return (
    <>
      {my.length > 0 && <a href="#/tickets" className="block bg-green-dark px-5 py-3 text-center font-medium text-white hover:opacity-90">{MINE[li].replace('{n}', String(my.length))}</a>}
      <nav aria-label={t('h.quick')} className="border-b border-line bg-panel/60 backdrop-blur">
        <div className="no-bar stagger mx-auto flex max-w-6xl gap-2 overflow-x-auto px-5 py-3">
          {['residence', 'cnie', 'birth', 'legal'].map(id => <a key={id} href={`#/citizen/s-${id}`} className="shrink-0 whitespace-nowrap rounded-full border border-line bg-raise px-4 py-2 text-sm hover:border-gold hover:text-gold">{t('s.' + id)}</a>)}
          <a href="#/citizen/s-all" className="shrink-0 whitespace-nowrap rounded-full bg-green-dark px-4 py-2 text-sm text-white hover:bg-green">{t('h.all')}</a>
        </div>
      </nav>
      <section className="rise mx-auto grid max-w-6xl items-center gap-14 px-5 py-16 md:grid-cols-2 md:py-24">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold-tint px-4 py-1.5 text-sm text-gold"><span className="h-2 w-2 animate-pulse rounded-full bg-gold" />{t('h.badge')}</div>
          <h1 className="shine text-4xl font-semibold leading-[1.15] tracking-tight md:text-6xl">{t('hero.title')}</h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">{WHAT[li]}</p>
          <div className="mt-9"><ALink href="#/citizen/s-all" className="h-16 w-full px-10 text-xl sm:w-auto">{BIG[li]}</ALink></div>
          <ol className="mt-8 space-y-3">
            {STEPS.map((s, i) => <li key={i} className="flex items-center gap-3 text-muted"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-green-dark text-sm font-semibold text-white">{i + 1}</span>{s[li]}</li>)}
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
      <section className="mx-auto max-w-6xl px-5 pb-16" aria-labelledby="pathways-title">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-sm font-medium text-gold">{BIG[li]}</p><h2 id="pathways-title" className="mt-2 text-2xl font-semibold">{lang === 'ar' ? 'بدا من الحاجة ديالك' : lang === 'en' ? 'Start with your situation' : 'Commencez par votre besoin'}</h2></div>
          <a href="#/citizen/s-all" className="text-sm text-green hover:underline">{t('h.all')} ↗</a>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PATHS.map((p, i) => <article key={i} className="rounded-2xl border border-line bg-panel p-5 transition hover:border-green-dark">
            <h3 className="font-semibold">{p.title[li]}</h3><p className="mt-1 text-sm text-muted">{p.desc[li]}</p>
            <div className="mt-4 flex flex-wrap gap-2">{p.ids.map(id => <a key={id} href={`#/citizen/s-${id}`} className="rounded-lg border border-line bg-raise px-3 py-2 text-sm hover:border-gold hover:text-gold">{t('s.' + id)}</a>)}</div>
          </article>)}
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-5 pb-12">
        <div className="grid grid-cols-3 gap-4 rounded-2xl border border-line bg-panel/70 p-6 text-center">
          {([[SERVICES.length, 'h.services'], [OFFICES.length, 'h.offices'], [4, 'h.langs']] as [number, string][]).map(([n, k]) => <div key={k}><div className="text-3xl font-semibold tabular-nums text-gold md:text-5xl">{n}</div><div className="mt-1 text-sm text-muted">{t(k)}</div></div>)}
        </div>
        <p className="mt-3 text-center text-xs text-muted">{lang === 'ar' ? 'عدد الخدمات المدرجة والمكاتب التجريبية، وليس تغطية وطنية كاملة.' : lang === 'en' ? 'Catalogued services and pilot-listed offices, not complete nationwide coverage.' : 'Services répertoriés et bureaux pilotes, sans couverture nationale exhaustive.'}</p>
      </section>
      <section className="mx-auto max-w-6xl px-5 pb-16">
        <div className="stagger grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3">
          {FEATS.map(({ key, path }) => <div key={key} className="bg-panel p-8 transition-colors hover:bg-raise"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#C8A35B" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={path} /></svg><h2 className="mt-5 text-lg font-medium">{t(key + '.t')}</h2><p className="mt-2 leading-relaxed text-muted">{t(key + '.d')}</p></div>)}
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-5 pb-24">
        <div className="rounded-3xl border border-gold/30 bg-gradient-to-br from-green-tint to-gold-tint p-8 text-center md:p-10">
          <h2 className="text-2xl font-semibold md:text-3xl">{t('h.end')}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-muted">{NOTE[li]}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3"><ALink href="#/citizen/s-all" variant="gold" className="h-12 px-8">{BIG[li]}</ALink><a href="https://www.idarati.ma" target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center rounded-xl border border-line bg-panel px-5 text-sm font-medium hover:border-gold">{OFFICIAL[li]} ↗</a></div>
        </div>
      </section>
    </>
  )
}
