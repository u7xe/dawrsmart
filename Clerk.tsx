import { useI18n } from './i18n'
import { nextCitizen, recall, requeue, resetDemo, serving, skipCurrent, skipped, useStore, waiting, isLive } from './store'
import { Badge, Btn, Card, Stat, cx } from './ui'

export default function Clerk() {
  const { t } = useI18n(); const s = useStore()
  const cur = serving(s), wait = waiting(s), skp = skipped(s)
  const served = s.tickets.filter(x => x.status === 'done').length
  const noMore = !cur && !wait.length
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-2xl font-semibold">{t('k.title')}</h1>
        <div className="stagger flex gap-3"><Card className="min-w-[8rem] !p-4 text-center"><Stat label={t('k.waiting')} value={wait.length} tone="gold" /></Card><Card className="min-w-[8rem] !p-4 text-center"><Stat label={t('k.served')} value={served} tone="green" /></Card></div>
      </div>
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-2">
          <Card className={cx('!p-8', cur && '!border-green-dark')}>
            <div className="text-sm text-muted">{t('k.current')}</div>
            <div key={cur?.num} className="pop mt-2 text-8xl font-semibold tabular-nums">{cur ? `#${cur.num}` : '—'}</div>
            <div className="mt-3 min-h-[2.5rem] text-muted">{cur ? <>{cur.priority && <span className="me-1 text-gold" aria-label="priority">★</span>}{cur.name}<br /><span className="text-sm">{t('s.' + cur.service)}</span></> : t('k.none')}</div>
          </Card>
          <button onClick={nextCitizen} disabled={noMore} className="h-24 w-full rounded-2xl bg-green-dark text-2xl font-semibold tracking-wide text-white shadow-lg shadow-green/10 transition hover:bg-green active:scale-[.99] disabled:opacity-40 disabled:pointer-events-none">{t('k.next')}</button>
          <div className="grid grid-cols-2 gap-3"><Btn variant="ghost" onClick={skipCurrent} disabled={!cur}>{t('k.skip')}</Btn><Btn variant="gold" onClick={recall} disabled={!cur && !skp.length}>{t('k.recall')}</Btn></div>
          {skp.length > 0 && <Card className="!p-4"><div className="mb-2 px-2 text-sm text-muted">{t('k.skipped')}</div>{skp.map(x => <div key={x.num} className="flex items-center justify-between rounded-lg px-2 py-2"><span className="tabular-nums">#{x.num} · {x.name}</span><button onClick={() => requeue(x.num)} className="text-sm text-gold hover:underline">{t('k.requeue')}</button></div>)}</Card>}
        </div>
        <Card className="overflow-hidden !p-0 lg:col-span-3">
          <div className="border-b border-line px-6 py-4 font-medium">{t('k.today')}</div>
          <div className="overflow-x-auto"><table className="w-full text-sm">
            <thead className="text-muted"><tr className="border-b border-line">{['num', 'name', 'service', 'slot', 'status'].map(c => <th key={c} className="px-6 py-3 text-start font-normal">{t('k.' + c)}</th>)}</tr></thead>
            <tbody>{[...s.tickets].sort((a, b) => a.num - b.num).map(x => (
              <tr key={x.num} className={cx('border-b border-line/60 last:border-0', x.status === 'serving' && 'bg-green-tint')}>
                <td className="px-6 py-3 font-medium tabular-nums">#{x.num}</td><td className="px-6 py-3">{x.priority && <span className="me-1 text-gold" aria-label="priority">★</span>}{x.name}</td><td className="px-6 py-3 text-muted">{t('s.' + x.service)}</td><td className="px-6 py-3 tabular-nums" dir="ltr">{x.slot}</td><td className="px-6 py-3"><Badge s={x.status} /></td>
              </tr>))}</tbody>
          </table></div>
        </Card>
      </div>
      {!isLive && <div className="mt-8 text-center"><button onClick={resetDemo} className="text-sm text-muted hover:text-ink">{t('k.reset')}</button></div>}
    </div>
  )
}
