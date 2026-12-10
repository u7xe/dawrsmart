import { useEffect, useState } from 'react'
import { SERVICES, useI18n } from './i18n'
import { CAP, DEFAULT_OFFICE, FAIL, SLOT_ERR, dayOf, deleteTicket, disp, isActive, isPast, myTickets, slotCount, todayStr, tomorrowStr, Ticket, book, serving, slotLoad, slots, useStore, waiting, Prio } from './store'
import { AT, AT_MAP, AT_MSG, CATS, KW, mapsNear, normalizeSearch } from './services'
import { useUser } from './auth'
import { CITIES, OFFICES, km, mapsUrl } from './offices'
import { CROWD, CROWD_STYLE, DOC_LINK, FEES, FILE, HEAD, LABEL, LATE, LINKS, MORE, NOTES, PRE, PRIO, WHERE } from './info'
import { Badge, Btn, Card, QR, Stat, cx } from './ui'

// Missing documents do not block the booking; the citizen is warned instead.
const WARN_DOCS = ['You are missing {n} document(s). You can still book, but the office may ask you to come back with them.', 'Il vous manque {n} pièce(s). Vous pouvez réserver, mais le bureau peut vous demander de revenir avec.', 'ينقصك {n} وثيقة. يمكنك الحجز، لكن قد يطلب منك المكتب العودة بها.']

const GUIDE_T: [string, string, string] = ['What to do now', 'Que faire maintenant', 'ماذا تفعل الآن']
const IDARATI_NOTE: [string, string, string] = ['Can’t find your procedure? Search the full official national directory on Idarati.', 'Vous ne trouvez pas votre démarche ? Consultez le répertoire national officiel Idarati.', 'ما لقيتيش المسطرة؟ قلب عليها فالدليل الوطني الرسمي إدارتي.']
const GUIDE: [string, string, string][] = [
  ['Bring the documents for your service', 'Apportez les pièces de votre service', 'أحضر وثائق الخدمة التي حجزت لها'],
  ['Arrive a few minutes before your time', 'Arrivez quelques minutes avant votre horaire', 'احضر قبل موعدك بدقائق'],
  ['Watch this page: it updates live, and you get an alert when your turn is close', 'Suivez cette page : elle se met à jour en direct et vous êtes alerté quand votre tour approche', 'تابع هذه الصفحة، فهي تتحدث مباشرة، وسيصلك تنبيه عند اقتراب دورك']
]

const DAY_T: [string, string, string] = ['Choose a day and a time', 'Choisissez le jour et l’horaire', 'اختر اليوم والموعد']
const DAY_L: Record<'today' | 'tomorrow', [string, string, string]> = { today: ['Today', 'Aujourd’hui', 'اليوم'], tomorrow: ['Tomorrow', 'Demain', 'غداً'] }
const DAY_OVER: [string, string, string] = ['Today’s slots are over, so you are booking for tomorrow.', 'Les créneaux d’aujourd’hui sont terminés : vous réservez pour demain.', 'انتهت مواعيد اليوم، لذلك ستحجز ليوم غد.']
const FUT: [string, string, string] = ['Your appointment is tomorrow. The queue opens that day.', 'Votre rendez-vous est demain. La file ouvre ce jour-là.', 'موعدك غداً. يفتح الطابور في ذلك اليوم.']

const MY_T: [string, string, string] = ['My tickets', 'Mes tickets', 'تذاكري']
const MAX_T: [string, string, string] = ['You have reached the limit of 4 active tickets.', 'Vous avez atteint la limite de 4 tickets actifs.', 'وصلت إلى الحد الأقصى: 4 تذاكر نشطة.']

// Booking (and a single ticket) live at #/citizen, the list of all my tickets at #/tickets.
export default function Citizen({ id }: { id?: string }) {
  const s = useStore()
  const pre = id?.startsWith('s-') ? id.slice(2) : ''
  const num = id && /^\d+$/.test(id) ? Number(id) : null
  const ticket = num != null ? s.tickets.find(x => x.num === num) : undefined
  return <div className="mx-auto max-w-2xl px-5 py-12">{ticket ? <Track ticket={ticket} onNew={() => { location.hash = '#/citizen' }} /> : <Wizard key={id ?? ''} start={pre} onDone={n => { location.hash = '#/citizen/' + n }} />}</div>
}

export function Tickets() {
  const s = useStore()
  return <div className="mx-auto max-w-2xl px-5 py-12"><MyTickets list={myTickets(s)} /></div>
}

const DEL: [string, string, string] = ['Remove', 'Supprimer', 'حذف']
const DEL2: [string, string, string] = ['Tap again to confirm', 'Appuyez encore pour confirmer', 'اضغط مرة أخرى للتأكيد']
const DEL_BUSY: [string, string, string] = ['This ticket is being served, it cannot be removed now.', 'Ce ticket est en cours de service, il ne peut pas être supprimé.', 'هذه التذكرة قيد الخدمة، لا يمكن حذفها الآن.']
const HIST: [string, string, string] = ['History', 'Historique', 'السجل']
const KEEP: [string, string, string] = ['Your tickets stay here until you remove them. Removing a waiting ticket cancels it.', 'Vos tickets restent ici jusqu’à ce que vous les supprimiez. Supprimer un ticket en attente l’annule.', 'تبقى تذاكرك هنا إلى أن تحذفها بنفسك. حذف تذكرة في الانتظار يلغيها.']

function MyTickets({ list }: { list: Ticket[] }) {
  const { t, lang } = useI18n()
  const li = lang === 'ar' ? 2 : lang === 'en' ? 0 : 1
  const [ask, setAsk] = useState<number | null>(null)
  const [msg, setMsg] = useState('')
  const active = list.filter(isActive)
  const old = list.filter(x => !isActive(x))
  const del = (n: number) => {
    if (ask !== n) { setAsk(n); setMsg(''); return }
    setAsk(null)
    deleteTicket(n).catch((e: Error) => setMsg(e.message === 'busy' ? DEL_BUSY[li] : FAIL[li]))
  }
  const row = (x: Ticket) => (
    <div key={x.num} className="flex items-stretch gap-2">
      <a href={'#/citizen/' + x.num} className="flex flex-1 items-center gap-4 rounded-2xl border border-line bg-panel p-5 transition hover:border-green-dark">
        <span className="text-4xl font-semibold tabular-nums text-gold">#{disp(x)}</span>
        <span className="flex-1"><span className="block font-medium">{t('s.' + x.service)}</span><span className="block text-sm text-muted">{t('o.' + (x.office ?? DEFAULT_OFFICE))} · {dayOf(x) > todayStr() ? DAY_L.tomorrow[li] : dayOf(x) < todayStr() ? dayOf(x) : DAY_L.today[li]} · <span dir="ltr">{x.slot}</span></span></span>
        <Badge s={x.status} />
      </a>
      <button type="button" onClick={() => del(x.num)} className={cx('rounded-2xl border px-4 text-sm', ask === x.num ? 'border-red-400 text-red-300' : 'border-line text-muted hover:text-ink')}>{ask === x.num ? DEL2[li] : DEL[li]}</button>
    </div>
  )
  return (
    <div>
      <h1 className="text-2xl font-semibold">{MY_T[li]} <span className="text-base font-normal text-muted">({active.length}/4)</span></h1>
      <p className="mt-2 text-sm text-muted">{KEEP[li]}</p>
      <div className="mt-6 space-y-3">{active.map(row)}</div>
      {old.length > 0 && <><h2 className="mb-3 mt-8 text-sm text-gold">{HIST[li]}</h2><div className="space-y-3">{old.map(row)}</div></>}
      {msg && <p className="mt-4 text-sm text-red-300" role="alert">{msg}</p>}
      {active.length >= 4 ? <p className="mt-6 text-sm text-gold">{MAX_T[li]}</p> : <a href="#/citizen" className="mt-6 inline-flex h-12 items-center rounded-xl bg-green-dark px-6 font-medium text-white hover:opacity-90">{t('t.new')}</a>}
    </div>
  )
}

function Wizard({ onDone, start }: { onDone: (n: number) => void; start: string }) {
  const first = SERVICES.some(x => x.id === start) ? start : ''
  const [cat, setCat] = useState('')
  const { t, lang } = useI18n()
  const [step, setStep] = useState(first ? 1 : 0)
  const [svc, setSvc] = useState(first)
  const [q, setQ] = useState('')
  const [office, setOffice] = useState('')
  const [pos, setPos] = useState<{ lat: number; lng: number } | null>(null)
  const [loc, setLoc] = useState<'idle' | 'busy' | 'denied'>('idle')
  const offices = OFFICES.map(o => ({ ...o, d: pos ? Math.round(km(pos.lat, pos.lng, o.lat, o.lng)) : null })).sort((a, b) => Number(!!a.generic) - Number(!!b.generic) || (a.d ?? 0) - (b.d ?? 0))
  const [oq, setOq] = useState('')
  const [prio, setPrio] = useState<Prio | ''>('')
  const [area, setArea] = useState('')
  const li = lang === 'ar' ? 2 : lang === 'en' ? 0 : 1
  const service = SERVICES.find(x => x.id === svc)
  const at = service?.at ?? 'commune'
  const noBooking = at !== 'commune' // only communes and districts have a queue in the app
  const nearest = pos ? offices.find(o => o.kind === at && !o.generic)?.id : undefined
  const chosen = OFFICES.find(o => o.id === office && o.kind === at)
  const shown = offices.filter(o => o.kind === at && (!area || o.city === area) && (t('o.' + o.id) + ' ' + o.n.join(' ') + ' ' + t('city.' + o.city)).toLowerCase().includes(oq.trim().toLowerCase()))
  const locate = () => {
    if (!navigator.geolocation) { setLoc('denied'); return }
    setLoc('busy')
    navigator.geolocation.getCurrentPosition(p => {
      const me = { lat: p.coords.latitude, lng: p.coords.longitude }
      setPos(me); setLoc('idle')
      const n = OFFICES.filter(o => o.kind === at && !o.generic).sort((a, b) => km(me.lat, me.lng, a.lat, a.lng) - km(me.lat, me.lng, b.lat, b.lng))[0]
      if (n) { setOffice(n.id); setArea(''); setOq('') }
    }, () => setLoc('denied'), { timeout: 10000, maximumAge: 300000 })
  }
  const st = useStore()
  const my = myTickets(st).filter(isActive)
  const [dayPick, setDayPick] = useState<'today' | 'tomorrow' | ''>('')
  const todayOpen = slots().some(sl => !isPast(sl) && slotCount(st, sl, office, todayStr()) < CAP)
  const day = dayPick || (todayOpen ? 'today' : 'tomorrow')
  const dayStr = day === 'today' ? todayStr() : tomorrowStr()
  const loads = slots().map(sl => [sl, slotLoad(st, sl, office, dayStr)] as [string, number])
  const open = (sl: string) => !isPast(sl, dayStr) && slotCount(st, sl, office, dayStr) < CAP && !my.some(x => dayOf(x) === dayStr && x.slot === sl)
  const free = loads.filter(l => open(l[0]))
  const best = free.length ? free.reduce((a, b) => (b[1] < a[1] ? b : a))[0] : ''
  const dot = (n: number) => (n < 10 ? 'bg-green' : n < 20 ? 'bg-gold' : 'bg-red-400')
  const words = normalizeSearch(q).split(/\s+/).filter(Boolean)
  const [ticked, setTicked] = useState<number[]>([])
  const user = useUser()
  const [f, setF] = useState({ name: user?.name ?? '', phone: '', slot: '' })
  const [err, setErr] = useState<Record<string, string>>({})
  const docs = svc ? (service?.docs ?? []).map(d => t('doc.' + d)) : []
  const keys = service?.docs ?? []
  const missing = docs.map((d, i) => ({ d, k: keys[i] })).filter((_, i) => !ticked.includes(i))
  const shareText = () => [t('s.' + svc), MORE.missing[li] + ':', ...missing.map(m => '- ' + m.d + (WHERE[m.k] ? ' (' + WHERE[m.k][li] + ')' : ''))].join('\n')
  const host = (u: string) => u.replace(/^https?:\/\/(www\.)?/, '')
  const steps = ['c.s1', 'c.s2', 'c.s4', 'c.s3']

  const submit = () => {
    const e: Record<string, string> = {}
    if (f.name.trim().split(/\s+/).filter(w => w.length > 1).length < 2) e.name = t('c.eName')
    if (!/^(\+212|0)[5-7]\d{8}$/.test(f.phone.replace(/[\s.-]/g, ''))) e.phone = t('c.ePhone')
    if (!f.slot) e.slot = t('c.eSlot'); else if (!open(f.slot)) e.slot = SLOT_ERR.full[li]
    setErr(e)
    if (!Object.keys(e).length) book(svc, f.name.trim(), f.phone.replace(/[\s.-]/g, ''), f.slot, office, prio || undefined, dayStr).then(tk => onDone(tk.num)).catch((e: Error) => setErr(['full', 'past', 'limit', 'conflict'].includes(e.message) ? { slot: SLOT_ERR[e.message as 'full' | 'past' | 'limit' | 'conflict'][li] } : { submit: FAIL[li] }))
  }
  const field = 'mt-2 h-11 w-full rounded-xl border border-line bg-raise px-4 text-ink placeholder:text-muted/60'

  return (
    <div>
      <ol className="mb-10 flex items-center gap-3 text-sm">
        {steps.map((k, i) => (
          <li key={k} className={cx('flex items-center gap-3', i <= step ? 'text-ink' : 'text-muted')}>
            <span className={cx('grid h-6 w-6 place-items-center rounded-full text-xs', i <= step ? 'bg-green-dark text-white' : 'border border-line')}>{i + 1}</span>
            <span className={cx(i !== step && 'hidden sm:inline')}>{t(k)}</span>
            {i < 3 && <span className="h-px w-6 bg-line" />}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <div>
          <h1 className="mb-5 text-2xl font-semibold">{t('c.s1')}</h1>
          <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={t('c.search')} aria-label={t('c.search')} className="mb-3 h-11 w-full rounded-xl border border-line bg-raise px-4 text-ink placeholder:text-muted/60" />
          <a href="https://www.idarati.ma" target="_blank" rel="noopener noreferrer" className="mb-5 inline-block text-sm text-green hover:underline">{IDARATI_NOTE[li]} ↗</a>
          <div className="no-bar mb-8 flex gap-2 overflow-x-auto">
            {['', ...CATS.map(c => c.id)].map(c => <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={cx('shrink-0 whitespace-nowrap rounded-full border px-4 py-1.5 text-sm', cat === c ? 'border-gold bg-gold-tint text-gold' : 'border-line text-muted hover:text-ink')}>{c ? t('cat.' + c) : t('h.all')}</button>)}
          </div>
          {CATS.filter(c => !cat || c.id === cat).map(c => {
            const list = SERVICES.filter(s => s.cat === c.id && words.every(w => normalizeSearch(t('s.' + s.id) + ' ' + (KW[s.id] ?? '')).includes(w)))
            return list.length ? (
              <section key={c.id} className="mb-8">
                <h2 className="mb-3 text-sm text-gold">{t('cat.' + c.id)}</h2>
                <div className="stagger grid gap-3 sm:grid-cols-2">
                  {list.map(s => (
                    <button key={s.id} onClick={() => { setSvc(s.id); setTicked([]); setOffice(''); setArea(''); setOq(''); setStep(1) }} className="flex w-full items-center justify-between rounded-2xl border border-line bg-panel p-5 text-start transition duration-200 hover:-translate-y-1 hover:border-green-dark hover:bg-raise hover:shadow-lg hover:shadow-green/10">
                      <span><span className="block font-medium">{t('s.' + s.id)}</span>{s.avg > 0 && <span className="mt-1 block text-sm text-muted">{t('c.avg', { n: s.avg })}</span>}</span>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={cx('text-gold', lang === 'ar' && 'rotate-180')}><path d="M9 6l6 6-6 6" /></svg>
                    </button>
                  ))}
                </div>
              </section>
            ) : null
          })}
        </div>
      )}

      {step === 1 && (
        <div>
          <h1 className="text-2xl font-semibold">{t('s.' + svc)}</h1>
          {noBooking && (
            <div className="mt-4 rounded-xl border border-green-dark bg-green-tint p-4 text-sm" role="status">
              <p className="font-medium">{at === 'online' ? AT_MSG.online[li] : at === 'consulate' ? AT_MSG.consulate[li] : <>{AT_MSG.elsewhere[li]} <strong>{AT[at][li]}</strong></>}</p>
              {service?.link && <a href={service.link} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block rounded-xl bg-green-dark px-4 py-2 font-medium text-white hover:opacity-90"><span dir="ltr">{AT_MSG.open[li]} · {host(service.link)}</span></a>}
              {AT_MAP[at] && <><input type="search" value={oq} onChange={e => setOq(e.target.value)} placeholder={t('c.searchOffice')} aria-label={t('c.searchOffice')} className="mt-3 h-10 w-full rounded-lg border border-line bg-raise px-3 text-sm text-ink placeholder:text-muted/60" /><a href={mapsNear(at, oq)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block rounded-xl bg-green-dark px-4 py-2 font-medium text-white hover:opacity-90">{AT_MSG.nearest[li]} · {oq.trim() || AT[at][li]}</a></>}
            </div>
          )}
          <p className="mt-2 text-muted">{t('c.hint')}</p>
          <p className="mb-4 mt-1 text-xs text-muted/80">{t('c.note')}</p>
          <div className="mb-6 rounded-xl border border-gold/30 bg-gold-tint p-4 text-sm text-gold">
            <div className="font-medium">{LABEL.fee[li]}: {(FEES[svc] ?? LABEL.ask)[li]}</div>
            {NOTES[svc] && <p className="mt-2 leading-relaxed">{NOTES[svc][li]}</p>}
            {PRE[svc] && <a href={PRE[svc]} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-green hover:underline">{LINKS.preApply[li]} · <span dir="ltr">{host(PRE[svc])}</span></a>}
          </div>
          {docs.length === 0 && <div className="mb-5 rounded-xl border border-line bg-panel p-4 text-sm text-muted">{lang === 'ar' ? 'ما عندناش لائحة وثائق مؤكدة لهاد المسطرة. راجع المصدر الرسمي قبل ما توجد الملف.' : lang === 'en' ? 'We do not have a verified document checklist for this procedure yet. Check the official source before preparing your file.' : 'Nous ne disposons pas encore d’une liste de pièces vérifiée pour cette démarche. Consultez la source officielle avant de préparer votre dossier.'}</div>}
          <ul className="stagger space-y-2">
            {docs.map((d, i) => (
              <li key={i}>
                <label className={cx('flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition-colors', ticked.includes(i) ? 'border-green-dark bg-green-tint' : 'border-line bg-panel')}>
                  <input type="checkbox" className="h-5 w-5 accent-[#2BAA66]" checked={ticked.includes(i)} onChange={() => setTicked(x => x.includes(i) ? x.filter(y => y !== i) : [...x, i])} />{d}
                </label>
                {DOC_LINK[keys[i]] && <a href={DOC_LINK[keys[i]]} target="_blank" rel="noopener noreferrer" className="mx-1 mt-1 inline-block text-xs text-green hover:underline">{LINKS.getOnline[li]} · <span dir="ltr">{host(DOC_LINK[keys[i]])}</span></a>}
              </li>
            ))}
          </ul>
          {!noBooking && missing.length > 0 && <p className="mt-4 rounded-xl border border-gold/30 bg-gold-tint p-3 text-sm text-gold" role="status">{WARN_DOCS[li].replace('{n}', String(missing.length))}</p>}
          {missing.length > 0 && <div className="mt-2 rounded-xl border border-line bg-panel p-4 text-sm">
            <div className="font-medium">{MORE.missing[li]} ({missing.length})</div>
            <ul className="mt-2 space-y-2">{missing.map(m => <li key={m.k}>{m.d}{WHERE[m.k] && <span className="block text-xs text-muted">{WHERE[m.k][li]}</span>}{DOC_LINK[m.k] && <a href={DOC_LINK[m.k]} target="_blank" rel="noopener noreferrer" className="block text-xs text-green hover:underline">{LINKS.getOnline[li]} · <span dir="ltr">{host(DOC_LINK[m.k])}</span></a>}</li>)}</ul>
            <a href={'mailto:?subject=' + encodeURIComponent('DawrSmart: ' + t('s.' + svc)) + '&body=' + encodeURIComponent(shareText().replace(/\n/g, '\r\n'))} className="mt-3 inline-block text-green hover:underline">{MORE.share[li]}</a>
          </div>}
          <div className="mt-4 flex gap-3"><Btn variant="ghost" onClick={() => setStep(0)}>{t('c.back')}</Btn>{!noBooking && <Btn onClick={() => setStep(2)}>{t('c.continue')}</Btn>}</div>
        </div>
      )}

      {step === 2 && (
        <div>
          <h1 className="text-2xl font-semibold">{t('c.s4')}</h1>
          <div className="mb-4 mt-4 rounded-xl border border-gold/30 bg-gold-tint p-4 text-sm text-gold" role="status">
            {at === 'commune' ? AT_MSG.onlyHere[li] : AT_MSG.elsewhere[li]} <strong>{at === 'commune' ? AT.commune[li] : AT[at][li]}</strong>
          </div>
          <p className="mb-6 mt-2 text-sm text-muted">{t('c.locNote')}</p>
          <Btn variant="ghost" disabled={loc === 'busy'} onClick={locate}>{loc === 'busy' ? '…' : t('c.useLoc')}</Btn>
          {loc === 'denied' && <p className="mt-3 text-sm text-gold">{t('c.locDenied')}</p>}
          <input type="search" value={oq} onChange={e => setOq(e.target.value)} placeholder={t('c.searchOffice')} aria-label={t('c.searchOffice')} className="mt-4 h-11 w-full rounded-xl border border-line bg-raise px-4 text-ink placeholder:text-muted/60" />
          <p className="mt-4 text-sm text-muted">{LABEL.live[li]}</p>
          <div className="no-bar mt-3 flex gap-2 overflow-x-auto">
            {['', ...CITIES.map(c => c.id)].map(c => <button key={c} type="button" aria-pressed={area === c} onClick={() => setArea(c)} className={cx('shrink-0 whitespace-nowrap rounded-full border px-4 py-1.5 text-sm', area === c ? 'border-gold bg-gold-tint text-gold' : 'border-line text-muted hover:text-ink')}>{c ? t('city.' + c) : LABEL.all[li]}</button>)}
          </div>
          <div className="mt-4 max-h-[26rem] space-y-2 overflow-y-auto pe-1">
            {shown.length === 0 && <div className="rounded-xl border border-line bg-panel p-4 text-sm text-muted"><p>{AT_MSG.noOffice[li]}</p><a href={mapsNear(at, oq)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-green hover:underline">{AT_MSG.nearest[li]} · {oq.trim() || AT[at][li]}</a></div>}
            {shown.map(o => (
              <label key={o.id} className={cx('flex cursor-pointer items-start gap-4 rounded-xl border p-4 transition-colors', office === o.id ? 'border-green-dark bg-green-tint' : 'border-line bg-panel')}>
                <input type="radio" name="office" className="mt-1 h-5 w-5 accent-[#2BAA66]" checked={office === o.id} onChange={() => setOffice(o.id)} />
                <span className="flex-1"><span className="block font-medium">{t('o.' + o.id)}{o.id === nearest && <span className="ms-2 rounded-full bg-gold-tint px-2 py-0.5 text-xs font-normal text-gold">{['Nearest', 'Le plus proche', 'الأقرب'][li]}</span>}</span><span className="block text-sm text-muted">{t('city.' + o.city)}{o.d != null ? `, ~${o.d} ${t('c.km')}` : ''}</span></span>
                <span className={cx('whitespace-nowrap rounded-full border px-2.5 py-1 text-xs', CROWD_STYLE[st.crowd?.[o.id] ?? 'none'])}>{CROWD[st.crowd?.[o.id] ?? 'none'][li]}</span>
                <a href={mapsUrl(o)} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} className="text-sm text-green hover:underline">{t('c.directions')}</a>
              </label>
            ))}
          </div>
          {chosen && <div className="pop mt-4 rounded-xl border border-green-dark bg-green-tint p-4 text-sm" role="status"><span className="text-muted">{LABEL.go[li]}: </span><span className="font-medium">{t('o.' + chosen.id)}</span>{NOTES[svc] && <p className="mt-2 text-gold">{NOTES[svc][li]}</p>}</div>}
          <div className="mt-6 flex gap-3"><Btn variant="ghost" onClick={() => setStep(1)}>{t('c.back')}</Btn><Btn disabled={!chosen} onClick={() => setStep(3)}>{t('c.continue')}</Btn></div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-5">
          <h1 className="text-2xl font-semibold">{t('c.s3')}</h1>
          {missing.length > 0 && <p className="rounded-xl border border-gold/30 bg-gold-tint p-3 text-sm text-gold" role="status">{WARN_DOCS[li].replace('{n}', String(missing.length))}</p>}
          <label className="block text-sm text-muted">{t('c.name')}<input className={field} value={f.name} onChange={e => setF({ ...f, name: e.target.value })} autoComplete="name" /><em className="mt-1 block text-xs not-italic text-red-300">{err.name}</em></label>
          <label className="block text-sm text-muted">{t('c.phone')}<input className={field} dir="ltr" inputMode="tel" placeholder="06 12 34 56 78" value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} autoComplete="tel" /><em className="mt-1 block text-xs not-italic text-red-300">{err.phone}</em></label>
          <div className="text-sm text-muted">{DAY_T[li]}
            <div className="mt-2 flex gap-2">{(['today', 'tomorrow'] as const).map(k => <button key={k} type="button" disabled={k === 'today' && !todayOpen} aria-pressed={day === k} onClick={() => { setDayPick(k); setF({ ...f, slot: '' }) }} className={cx('h-9 rounded-full border px-4 text-sm', day === k ? 'border-gold bg-gold-tint text-gold' : 'border-line text-muted hover:text-ink', k === 'today' && !todayOpen && 'pointer-events-none line-through opacity-40')}>{DAY_L[k][li]}</button>)}</div>
            {!todayOpen && <p className="mt-2 text-xs text-gold">{DAY_OVER[li]}</p>}
            <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-7" dir="ltr">{loads.map(([sl, n]) => <button key={sl} type="button" aria-pressed={f.slot === sl} disabled={!open(sl)} onClick={() => setF({ ...f, slot: sl })} className={cx('relative h-10 rounded-lg border text-sm tabular-nums transition-colors', !open(sl) && 'pointer-events-none line-through opacity-40', f.slot === sl ? 'border-gold bg-gold-tint text-gold' : 'border-line text-ink hover:bg-raise', sl === best && f.slot !== sl && 'border-green-dark')}>{sl}<span className={cx('absolute end-1.5 top-1.5 h-1.5 w-1.5 rounded-full', dot(n))} /></button>)}</div>
            {best ? <button type="button" onClick={() => setF({ ...f, slot: best })} className="mt-3 text-sm text-green hover:underline">{t('c.best', { n: best })}</button> : <p className="mt-3 text-sm text-gold">{SLOT_ERR.none[li]}</p>}
            <p className="mt-1 text-xs text-muted/80">{t('c.legend')}</p>
            <em className="mt-1 block text-xs not-italic text-red-300">{err.slot}</em>
          </div>
          <label className="block text-sm text-muted">{PRIO.label[li]}
            <select className={field} value={prio} onChange={e => setPrio(e.target.value as Prio | '')}>
              <option value="">{PRIO.none[li]}</option>
              {(['elderly', 'pregnant', 'disabled'] as const).map(k => <option key={k} value={k}>{PRIO[k][li]}</option>)}
            </select>
            <span className="mt-1 block text-xs">{MORE.proof[li]}</span>
          </label>
          {err.submit && <p className="text-sm text-red-300" role="alert">{err.submit}</p>}
          <div className="flex gap-3 pt-2"><Btn variant="ghost" onClick={() => setStep(2)}>{t('c.back')}</Btn><Btn onClick={submit}>{t('c.confirm')}</Btn></div>
        </div>
      )}
    </div>
  )
}

function Track({ ticket, onNew }: { ticket: Ticket; onNew: () => void }) {
  const { t, lang } = useI18n(); const s = useStore()
  const li = lang === 'ar' ? 2 : lang === 'en' ? 0 : 1
  const cur = serving(s, ticket.office ?? DEFAULT_OFFICE)
  const ahead = Math.max(0, waiting(s, ticket.office ?? DEFAULT_OFFICE).findIndex(x => x.num === ticket.num))
  const avg = SERVICES.find(x => x.id === ticket.service)?.avg ?? 5
  const future = !!ticket.day && ticket.day > todayStr()
  const msg = future ? FUT[li] : ticket.status === 'skipped' ? LATE[li] : ticket.status === 'serving' && ticket.recalls > 0 ? t('t.recalled') : t('t.' + ticket.status)
  const [notif, setNotif] = useState<string>(typeof Notification !== 'undefined' ? Notification.permission : 'denied')
  useEffect(() => {
    document.title = ticket.status === 'serving' ? `#${disp(ticket)} ${t('t.serving')}` : `#${disp(ticket)} - ${ahead} ${t('t.ahead')}`
    return () => { document.title = 'DawrSmart · دورك ذكي' }
  }, [ticket.status, ticket.num, ahead])
  useEffect(() => {
    if (notif !== 'granted') return
    if (ticket.status === 'skipped') new Notification(`#${disp(ticket)}`, { body: LATE[li] })
    else if (ticket.status === 'serving') new Notification(`#${disp(ticket)}`, { body: t('t.serving') })
    else if (ticket.status === 'waiting' && !future && ahead <= 2) new Notification(`#${disp(ticket)}`, { body: `${ahead} ${t('t.ahead')}` })
  }, [ticket.status, ahead, ticket.recalls, notif])
  const ics = () => {
    const [h, m] = ticket.slot.split(':').map(Number), d = ticket.day ? new Date(ticket.day + 'T12:00:00') : new Date()
    const st = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m)
    const f = (x: Date) => x.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
    const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DawrSmart//EN', 'BEGIN:VEVENT', `UID:${ticket.num}-${st.getTime()}@dawrsmart`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(st)}`, `DTEND:${f(new Date(st.getTime() + 1800000))}`, `SUMMARY:${t('s.' + ticket.service)} #${disp(ticket)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = `dawrsmart-${ticket.num}.ics`; a.click()
  }
  const office = OFFICES.find(o => o.id === ticket.office)
  const url = `${location.origin}${location.pathname}#/citizen/${ticket.num}`
  return (
    <div>
      <Card className={cx('pop !p-8', ticket.status === 'serving' && '!border-green-dark')}>
        <div className="flex items-start justify-between gap-6">
          <div>
            <div className="text-sm text-muted">{t('t.yours')} · {t('s.' + ticket.service)}</div>
            <div key={ticket.num} className="mt-2 text-7xl font-semibold tabular-nums text-gold">#{disp(ticket)}</div>
            <div className="mt-3 text-sm text-muted">{ticket.name} · {future && <>{DAY_L.tomorrow[li]} · </>}<span dir="ltr">{ticket.slot}</span></div>
            {office && <div className="mt-4"><div className="text-lg font-medium">{t('o.' + office.id)}</div><a href={mapsUrl(office)} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm text-green hover:underline">{t('c.directions')}</a></div>}
          </div>
          <div className="hidden text-center sm:block"><QR value={url} size={132} /><div className="mt-2 max-w-[132px] text-xs text-muted">{t('t.scan')}</div></div>
        </div>
        <div className={cx('mt-8 flex items-center gap-3 rounded-xl p-4 font-medium', ticket.status === 'serving' ? 'bg-green-tint text-green' : 'bg-raise')} role="status" aria-live="polite">
          <Badge s={ticket.status} /><span>{msg}</span>
        </div>
        <div className="mt-4 space-y-2 text-sm">
          <div className={cx('flex justify-between gap-3 rounded-xl border p-4', ticket.file ? 'border-gold bg-gold-tint' : 'border-line')} role="status"><span className="text-muted">{HEAD.file[li]}</span><span key={ticket.file} className={cx('pop font-semibold', ticket.file && 'text-gold')}>{FILE[ticket.file ?? 'none'][li]}</span></div>
          {office && <div className="flex justify-between gap-3"><span className="text-muted">{HEAD.crowd[li]}</span><span className={cx('rounded-full border px-2.5 py-0.5 text-xs', CROWD_STYLE[s.crowd?.[office.id] ?? 'none'])}>{CROWD[s.crowd?.[office.id] ?? 'none'][li]}</span></div>}
        </div>
        <div className={cx('mt-8 grid grid-cols-3 gap-4 border-t border-line pt-6', future && 'hidden')}>
          <Stat label={t('t.now')} value={cur ? `#${disp(cur)}` : '—'} />
          <Stat label={t('t.ahead')} value={ticket.status === 'waiting' ? ahead : 0} tone="gold" />
          <Stat label={t('t.wait')} value={<span key={ahead} className="pop inline-block">{ticket.status === 'waiting' ? ahead * avg : 0}<span className="text-base text-muted"> {t('t.min')}</span></span>} />
        </div>
      </Card>
      <Card className="mt-6 !p-6">
        <div className="font-medium">{GUIDE_T[li]}</div>
        <ol className="mt-3 space-y-2 text-sm text-muted">{GUIDE.map((g, i) => <li key={i} className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-green-dark text-xs font-semibold text-white">{i + 1}</span>{g[li]}</li>)}</ol>
      </Card>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Btn variant="ghost" onClick={ics}>{t('t.cal')}</Btn>
        {typeof Notification !== 'undefined' && notif === 'default' && <Btn variant="ghost" onClick={() => Notification.requestPermission().then(setNotif)}>{t('t.notify')}</Btn>}
        <Btn variant="ghost" onClick={() => { location.hash = '#/tickets' }}>{MY_T[li]}</Btn>
        <Btn variant="ghost" onClick={onNew}>{t('t.new')}</Btn>
      </div>
    </div>
  )
}
