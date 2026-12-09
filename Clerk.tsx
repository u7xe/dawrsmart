import { useEffect, useState } from 'react'
import { useI18n } from './i18n'
import { OFFICES } from './offices'
import { CROWD, CROWD_STYLE, FILE, HEAD, PRIO } from './info'
import { Crowd, DEFAULT_OFFICE, sb, FAIL, dayOf, disp, isPast, setSlotCrowd, slotLevel, slots, todayStr, nextCitizen, recall, requeue, resetDemo, serving, skipCurrent, skipped, useStore, waiting, isLive, setCrowd, setFile, FileState } from './store'
import { Badge, Btn, Card, Stat, cx } from './ui'

const SLOTS_T: [string, string, string] = ['Time-slot crowding, today', 'Affluence par créneau, aujourd’hui', 'ازدحام المواعيد، اليوم']
const SLOTS_H: [string, string, string] = ['Automatic from the bookings. Tap a time to set it yourself (✎); the last tap returns it to automatic.', 'Automatique selon les réservations. Touchez un horaire pour le fixer vous-même (✎) ; le dernier toucher le remet en automatique.', 'تلقائي حسب الحجوزات. اضغط على موعد لتحديده بنفسك (✎)، والضغطة الأخيرة ترجعه تلقائياً.']

const NO_OFFICE: [string, string, string] = ['No office is assigned to your account yet. Ask the administrator.', 'Aucun bureau n’est assigné à votre compte. Contactez l’administrateur.', 'لم يتم ربط حسابك بأي مكتب بعد. اتصل بالمسؤول.']

export default function Clerk() {
  const { t, lang } = useI18n(); const s = useStore()
  const li = lang === 'ar' ? 2 : lang === 'en' ? 0 : 1
  const [office, setOffice] = useState(DEFAULT_OFFICE)
  const run = (p: Promise<unknown>) => { p.catch(() => alert(FAIL[li])) }
  // Live mode: a clerk only sees the offices assigned to them on the server (null = still loading).
  const [mine, setMine] = useState<string[] | null>(sb ? null : [])
  useEffect(() => {
    if (!sb) return
    sb.rpc('dawr_my_offices').then(({ data, error }) => {
      const ids = error ? [] : ((data as string[] | null) ?? [])
      setMine(ids)
      if (ids.length) setOffice(o => (ids.includes(o) ? o : ids[0]))
    })
  }, [])
  const list = sb ? OFFICES.filter(o => (mine ?? []).includes(o.id)) : OFFICES
  const level = s.crowd?.[office] ?? 'none'
  // Everything below belongs to the office chosen above: each office has its own queue.
  const cur = serving(s, office), wait = waiting(s, office), skp = skipped(s, office)
  const served = s.tickets.filter(x => x.status === 'done' && dayOf(x) === todayStr() && (x.office ?? DEFAULT_OFFICE) === office).length
  const tomorrowN = s.tickets.filter(x => dayOf(x) > todayStr() && x.status === 'waiting' && (x.office ?? DEFAULT_OFFICE) === office).length
  const noMore = !cur && !wait.length
  if (sb && mine === null) return null
  if (sb && mine && mine.length === 0) return <div className="mx-auto max-w-md px-5 py-16"><Card className="!p-6 text-center">{NO_OFFICE[li]}</Card></div>
  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-2xl font-semibold">{t('k.title')}</h1>
        <div className="stagger flex gap-3"><Card className="min-w-[8rem] !p-4 text-center"><Stat label={t('k.waiting')} value={wait.length} tone="gold" /></Card><Card className="min-w-[8rem] !p-4 text-center"><Stat label={t('k.served')} value={served} tone="green" /></Card></div>
      </div>
      <Card className="mb-6 !p-5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-medium">{HEAD.office[li]}</span>
          <select aria-label={HEAD.office[li]} value={office} onChange={e => setOffice(e.target.value)} className="h-10 rounded-xl border border-line bg-raise px-3 text-sm text-ink">{list.map(o => <option key={o.id} value={o.id}>{t('o.' + o.id)}</option>)}</select>
          {tomorrowN > 0 && <span className="text-sm text-gold">{['Booked for tomorrow', 'Réservés pour demain', 'محجوز لغد'][li]}: {tomorrowN}</span>}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="font-medium">{HEAD.crowd[li]}</span>
          <div className="flex flex-wrap gap-2">{(['busy', 'medium', 'empty', 'none'] as const).map(c => <button key={c} type="button" aria-pressed={level === c} onClick={() => run(setCrowd(office, c === 'none' ? '' : c))} className={cx('h-10 rounded-full border px-4 text-sm', level === c ? CROWD_STYLE[c] : 'border-line text-muted hover:text-ink')}>{CROWD[c][li]}</button>)}</div>
        </div>
      </Card>
      <Card className="mb-6 !p-5">
        <div className="font-medium">{SLOTS_T[li]}</div>
        <p className="mt-1 text-xs text-muted">{SLOTS_H[li]}</p>
        <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-7" dir="ltr">
          {slots().map(sl => {
            const lv = slotLevel(s, sl, office)
            const manual = !!s.slotCrowd?.[`${office}|${todayStr()}|${sl}`]
            const next: Crowd | '' = !manual ? 'empty' : lv === 'empty' ? 'medium' : lv === 'medium' ? 'busy' : ''
            return <button key={sl} type="button" disabled={isPast(sl)} title={CROWD[lv][li]} onClick={() => run(setSlotCrowd(office, sl, next))} className={cx('h-11 rounded-lg border text-sm tabular-nums disabled:opacity-40', CROWD_STYLE[lv])}>{sl}{manual && ' ✎'}</button>
          })}
        </div>
      </Card>
      {wait.some(x => x.priority) && <div className="pop mb-6 rounded-2xl border border-gold bg-gold-tint p-4 text-gold" role="status">
        <div className="font-medium">★ {PRIO.waiting[li]}</div>
        <div className="mt-2 flex flex-wrap gap-2 text-sm">{wait.filter(x => x.priority).map(x => <span key={x.num} className="rounded-full border border-gold/40 px-3 py-1">#{disp(x)} · {x.name}{x.kind ? ' · ' + PRIO[x.kind][li] : ''}</span>)}</div>
      </div>}
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-5 lg:mx-auto lg:w-full lg:max-w-xl">
          <Card className={cx('!p-8', cur && '!border-green-dark')}>
            <div className="text-sm text-muted">{t('k.current')}</div>
            <div key={cur?.num} className="pop mt-2 text-8xl font-semibold tabular-nums">{cur ? `#${disp(cur)}` : '—'}</div>
            <div className="mt-3 min-h-[2.5rem] text-muted">{cur ? <>{cur.priority && <span className="me-2 text-gold">★ {cur.kind ? PRIO[cur.kind][li] : PRIO.col[li]}</span>}{cur.name}<br /><span className="text-sm">{t('s.' + cur.service)}</span></> : t('k.none')}</div>
          </Card>
          <button onClick={() => run(nextCitizen(office))} disabled={noMore} className="h-24 w-full rounded-2xl bg-green-dark text-2xl font-semibold tracking-wide text-white shadow-lg shadow-green/10 transition hover:bg-green active:scale-[.99] disabled:opacity-40 disabled:pointer-events-none">{t('k.next')}</button>
          <div className="grid grid-cols-2 gap-3"><Btn variant="ghost" onClick={() => run(skipCurrent(office))} disabled={!cur}>{t('k.skip')}</Btn><Btn variant="gold" onClick={() => run(recall(office))} disabled={!cur && !skp.length}>{t('k.recall')}</Btn></div>
          {skp.length > 0 && <Card className="!p-4"><div className="mb-2 px-2 text-sm text-muted">{t('k.skipped')}</div>{skp.map(x => <div key={x.num} className="flex items-center justify-between rounded-lg px-2 py-2"><span className="tabular-nums">#{disp(x)} · {x.name}</span><button onClick={() => run(requeue(x.num, office))} className="text-sm text-gold hover:underline">{t('k.requeue')}</button></div>)}</Card>}
        </div>
        <Card className="overflow-hidden !p-0 lg:col-span-5">
          <div className="border-b border-line px-6 py-4 font-medium">{t('k.today')}</div>
          {noMore && <p className="px-4 py-6 text-center text-muted">{t('k.empty')}</p>}
          <ul>{(cur ? [cur, ...wait] : wait).map(x => (
            <li key={x.num} className={cx('flex flex-wrap items-center justify-between gap-3 border-b border-line/60 px-4 py-3 text-sm last:border-0', x.status === 'serving' && 'bg-green-tint')}>
              <div className="min-w-0 flex-1 basis-60">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold tabular-nums">#{disp(x)}</span><span className="font-medium">{x.name}</span>
                  {x.priority && <span className="rounded-full border border-gold bg-gold-tint px-2.5 py-0.5 text-xs font-medium text-gold">★ {x.kind ? PRIO[x.kind][li] : PRIO.col[li]}</span>}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-muted"><span>{t('s.' + x.service)}</span><span className="tabular-nums" dir="ltr">{x.slot}</span>{x.phone && <span dir="ltr">{x.phone}</span>}<Badge s={x.status} /></div>
              </div>
              <label className="flex w-full flex-col gap-1 text-xs text-muted sm:w-60">{HEAD.file[li]}
                <select value={x.file ?? ''} onChange={e => run(setFile(x.num, e.target.value as FileState | '', office))} className={cx('h-11 w-full rounded-xl border bg-raise px-3 text-sm', x.file === 'ready' ? 'border-green text-green' : x.file ? 'border-gold text-gold' : 'border-line text-ink')}><option value="">{FILE.none[li]}</option>{(['received', 'processing', 'ready'] as const).map(k => <option key={k} value={k}>{FILE[k][li]}</option>)}</select>
              </label>
            </li>))}
          </ul>
        </Card>
      </div>
      {!isLive && <div className="mt-8 text-center"><button onClick={resetDemo} className="text-sm text-muted hover:text-ink">{t('k.reset')}</button></div>}
    </div>
  )
}
