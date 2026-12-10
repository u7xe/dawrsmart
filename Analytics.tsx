import { useMemo, useState } from 'react'
import { SERVICES, useI18n } from './i18n'
import { DEFAULT_OFFICE, dayOf, isLive, todayStr, useStore } from './store'
import { HEAD, LABEL } from './info'
import { Card, Stat } from './ui'

const MODE: [string, string, string] = ['Live database data', 'Données de la base en direct', 'بيانات مباشرة من قاعدة البيانات']
const DEMO: [string, string, string] = ['Demo data · not real activity', 'Données de démonstration · pas une activité réelle', 'بيانات تجريبية · ليست نشاطاً حقيقياً']
const SERVICE_VOLUME: [string, string, string] = ['Bookings by service', 'Réservations par service', 'الحجوزات حسب الخدمة']
const EMPTY: [string, string, string] = ['No bookings yet for this selection.', 'Aucune réservation pour cette sélection.', 'لا توجد حجوزات في هذا الاختيار بعد']
const HOURS = Array.from({ length: 7 }, (_, i) => i + 9)

export default function Analytics() {
  const { t, lang } = useI18n()
  const s = useStore()
  const li = lang === 'ar' ? 2 : lang === 'en' ? 0 : 1
  const [office, setOffice] = useState('')
  const today = s.tickets.filter(x => dayOf(x) === todayStr() && (!office || (x.office ?? DEFAULT_OFFICE) === office))
  // Group by the appointment slot, not ticket creation timestamp.
  const hourly = useMemo(() => HOURS.map(hour => ({
    hour,
    count: today.filter(ticket => Number(ticket.slot.slice(0, 2)) === hour).length
  })), [today])
  const byService = SERVICES.map(service => ({
    id: service.id,
    count: today.filter(ticket => ticket.service === service.id).length
  })).filter(x => x.count > 0).sort((a, b) => b.count - a.count)
  const maxHour = Math.max(1, ...hourly.map(x => x.count))
  const maxService = Math.max(1, ...byService.map(x => x.count))
  const used = [...new Set(s.tickets.map(x => x.office ?? DEFAULT_OFFICE))]
  const live = isLive

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{t('a.title')}</h1>
        <span className="rounded-full border border-line bg-raise px-3 py-1 text-xs text-muted">{(live ? MODE : DEMO)[li]}</span>
      </div>
      <Card className="mb-6 flex flex-wrap items-center gap-x-12 gap-y-4">
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <span className="text-sm text-muted">{t('a.today')}</span>
          <select aria-label={HEAD.office[li]} value={office} onChange={e => setOffice(e.target.value)} className="h-10 rounded-xl border border-line bg-raise px-3 text-sm text-ink">
            <option value="">{LABEL.all[li]}</option>
            {used.map(id => <option key={id} value={id}>{t('o.' + id)}</option>)}
          </select>
        </div>
        <Stat label={t('a.booked')} value={today.length} tone="gold" />
        <Stat label={t('k.served')} value={today.filter(x => x.status === 'done').length} tone="green" />
        <Stat label={t('k.waiting')} value={today.filter(x => x.status === 'waiting').length} />
      </Card>

      {today.length === 0 ? (
        <Card className="py-12 text-center text-sm text-muted">{EMPTY[li]}</Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-5">
          <Card className="md:col-span-3">
            <div className="mb-6 font-medium">{t('a.vol')}</div>
            <div className="flex h-48 items-end gap-2 sm:gap-3" dir="ltr">
              {hourly.map(({ hour, count }) => (
                <div key={hour} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
                  <span className="text-xs tabular-nums text-muted">{count || ''}</span>
                  <div className="flex w-full grow items-end">
                    <div className="w-full rounded-t-md bg-green-dark transition-colors" style={{ height: count ? `${Math.max(5, (count / maxHour) * 100)}%` : '2px' }} />
                  </div>
                  <span className="text-[11px] text-muted">{String(hour).padStart(2, '0')}h</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted">{live ? MODE[li] : DEMO[li]}</p>
          </Card>
          <Card className="md:col-span-2">
            <div className="mb-6 font-medium">{SERVICE_VOLUME[li]}</div>
            {byService.length === 0 ? <p className="text-sm text-muted">{EMPTY[li]}</p> : (
              <div className="space-y-5">
                {byService.map(x => (
                  <div key={x.id}>
                    <div className="mb-2 flex justify-between gap-3 text-sm">
                      <span>{t('s.' + x.id)}</span><span className="tabular-nums text-gold">{x.count}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-raise">
                      <div className="h-full rounded-full bg-gold" style={{ width: `${(x.count / maxService) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  )
}
