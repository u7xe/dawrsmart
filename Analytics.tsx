import { useState } from 'react'
import { SERVICES, useI18n } from './i18n'
import { DEFAULT_OFFICE, useStore } from './store'
import { HEAD, LABEL } from './info'
import { Card, Stat } from './ui'

const HOURS = [['08', 14], ['09', 38], ['10', 52], ['11', 47], ['12', 29], ['13', 21], ['14', 34], ['15', 26]] as [string, number][]
const wait = (a: number) => Math.round(a * 2.2)

export default function Analytics() {
  const { t, lang } = useI18n(); const s = useStore()
  const li = lang === 'ar' ? 2 : lang === 'en' ? 0 : 1
  const [office, setOffice] = useState('')
  const max = Math.max(...HOURS.map(h => h[1]))
  // Live counters: only today's tickets, for the chosen office (or all offices).
  const d0 = new Date(); d0.setHours(0, 0, 0, 0)
  const used = [...new Set(s.tickets.map(x => x.office ?? DEFAULT_OFFICE))]
  const today = s.tickets.filter(x => x.at >= d0.getTime() && (!office || (x.office ?? DEFAULT_OFFICE) === office))
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-semibold">{t('a.title')}</h1><span className="rounded-full border border-gold/30 bg-gold-tint px-3 py-1 text-xs text-gold">{t('a.demo')}</span></div>
      <Card className="mb-6 flex flex-wrap items-center gap-x-12 gap-y-4">
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <span className="text-sm text-muted">{t('a.today')}</span>
          <select aria-label={HEAD.office[li]} value={office} onChange={e => setOffice(e.target.value)} className="h-10 rounded-xl border border-line bg-raise px-3 text-sm text-ink"><option value="">{LABEL.all[li]}</option>{used.map(id => <option key={id} value={id}>{t('o.' + id)}</option>)}</select>
        </div>
        <Stat label={t('a.booked')} value={today.length} tone="gold" /><Stat label={t('k.served')} value={today.filter(x => x.status === 'done').length} tone="green" /><Stat label={t('k.waiting')} value={today.filter(x => x.status === 'waiting').length} /></Card>
      <div className="grid gap-6 md:grid-cols-5">
        <Card className="md:col-span-3"><div className="mb-6 font-medium">{t('a.vol')}</div>
          <div className="flex h-48 items-end gap-3" dir="ltr">{HOURS.map(([h, v]) => <div key={h} className="flex h-full flex-1 flex-col items-center justify-end gap-2"><span className="text-xs tabular-nums text-muted">{v}</span><div className="grow-up w-full rounded-t-md bg-green-dark transition-colors hover:bg-green" style={{ height: `${(v / max) * 100}%` }} /><span className="text-xs text-muted">{h}h</span></div>)}</div></Card>
        <Card className="md:col-span-2"><div className="mb-6 font-medium">{t('a.wait')}</div>
          <div className="space-y-5">{[...SERVICES].sort((a, b) => b.avg - a.avg).slice(0, 6).map(x => <div key={x.id}><div className="mb-2 flex justify-between text-sm"><span>{t('s.' + x.id)}</span><span className="tabular-nums text-gold">{wait(x.avg)}</span></div><div className="h-1.5 rounded-full bg-raise"><div className="h-full rounded-full bg-gold" style={{ width: `${(wait(x.avg) / 35) * 100}%` }} /></div></div>)}</div></Card>
      </div>
    </div>
  )
}
