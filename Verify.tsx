import { useEffect, useState } from 'react'
import { SERVICES, useI18n } from './i18n'
import { Btn, Card, cx } from './ui'

interface Result { conf: number; words: number; text: string; checks: [string, boolean][] }
const SERVICE_LABEL: [string, string, string] = ['Service', 'Service', 'الخدمة']
const DOCS_LABEL: [string, string, string] = ['Required documents', 'Documents requis', 'الوثائق المطلوبة']
const CHECKLIST_NOTE: [string, string, string] = [
  'Indicative checklist only; requirements can vary and may be incomplete. Confirm the exact list with the official administration. OCR cannot confirm every required document is present.',
  'Liste indicative, potentiellement incomplète et variable selon l’administration. Confirmez la liste exacte auprès de l’administration officielle. L’OCR ne confirme pas la présence de toutes les pièces.',
  'هذه لائحة استرشادية قد تكون غير مكتملة وتختلف حسب الإدارة. تأكد من اللائحة الدقيقة لدى الإدارة الرسمية. لا يستطيع OCR تأكيد وجود جميع الوثائق المطلوبة.'
]
const PRIVACY_NOTE: [string, string, string] = [
  'The image is processed in this browser and is not uploaded by this checker.',
  'L’image est traitée dans ce navigateur et n’est pas envoyée par cet outil.',
  'تتم معالجة الصورة داخل المتصفح ولا يرفعها هذا الفاحص.'
]
const FILE_ERROR: [string, string, string] = [
  'Choose a JPG, PNG or WebP image under 10 MB.',
  'Choisissez une image JPG, PNG ou WebP de moins de 10 Mo.',
  'اختر صورة JPG أو PNG أو WebP أقل من 10 ميغابايت.'
]
const SIZE_ERROR: [string, string, string] = [
  'The image is too large. Maximum size: 10 MB.',
  'L’image est trop volumineuse. Taille maximale : 10 Mo.',
  'حجم الصورة كبير جداً. الحد الأقصى 10 ميغابايت.'
]
const OCR_ERROR: [string, string, string] = [
  'Text recognition failed. Try a clearer image.',
  'La reconnaissance du texte a échoué. Essayez une image plus nette.',
  'تعذرت قراءة النص. جرّب صورة أوضح.'
]

export default function Verify() {
  const { t, lang } = useI18n()
  const li = lang === 'ar' ? 2 : lang === 'en' ? 0 : 1
  const [service, setService] = useState('residence')
  const [file, setFile] = useState<File | null>(null)
  const [url, setUrl] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<'type' | 'size' | 'ocr' | ''>('')
  const [res, setRes] = useState<Result | null>(null)
  const selected = SERVICES.find(x => x.id === service) ?? SERVICES[0]

  useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])

  const pick = (f?: File) => {
    if (!f) return
    setRes(null)
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) { setFile(null); setUrl(''); setErr('type'); return }
    if (f.size > 10 * 1024 * 1024) { setFile(null); setUrl(''); setErr('size'); return }
    setErr('')
    setFile(f)
    setUrl(URL.createObjectURL(f))
  }

  const run = async () => {
    if (!file) return
    setBusy(true); setErr('')
    let worker: Awaited<ReturnType<typeof import('tesseract.js')['createWorker']>> | null = null
    try {
      const { createWorker } = await import('tesseract.js')
      worker = await createWorker('fra+ara')
      const { data } = await worker.recognize(file)
      const text = data.text.trim()
      const lines = text.split('\n')
      setRes({
        conf: Math.round(data.confidence),
        words: text.split(/\s+/).filter(x => x.length > 1).length,
        text,
        checks: [
          ['v.c.text', text.length >= 40],
          ['v.c.date', /\b\d{1,2}[/.\-]\d{1,2}[/.\-]\d{2,4}\b/.test(text)],
          ['v.c.id', /\b[A-Z]{1,2}\s?\d{5,8}\b/i.test(text)],
          ['v.c.name', lines.some(l => (l.match(/\p{L}{3,}/gu) || []).length >= 2)]
        ]
      })
    } catch { setErr('ocr') }
    finally { if (worker) await worker.terminate(); setBusy(false) }
  }
  const level = res ? (res.conf >= 75 ? 'good' : res.conf >= 50 ? 'fair' : 'poor') : 'poor'

  return (
    <div className="mx-auto max-w-2xl px-5 py-12">
      <h1 className="text-2xl font-semibold">{t('v.title')}</h1>
      <p className="mt-2 text-muted">{t('v.sub')}</p>

      <Card className="mt-6">
        <label className="block text-sm text-muted">
          {SERVICE_LABEL[li]}
          <select value={service} onChange={e => setService(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-line bg-raise px-3 text-ink">
            {SERVICES.map(x => <option key={x.id} value={x.id}>{t('s.' + x.id)}</option>)}
          </select>
        </label>
        <h2 className="mt-5 text-sm font-medium">{DOCS_LABEL[li]}</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {selected.docs.map(doc => <li key={doc} className="flex items-start gap-2 text-sm text-muted"><span className="text-gold">•</span><span>{t('doc.' + doc)}</span></li>)}
        </ul>
        <p className="mt-4 text-xs leading-relaxed text-muted">{CHECKLIST_NOTE[li]}</p>
      </Card>

      <label className="mt-6 flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-line bg-panel p-8 text-center transition-colors hover:border-green-dark">
        {url ? <img src={url} alt="" className="max-h-64 rounded-lg" /> : <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#C8A35B" strokeWidth="1.6" strokeLinecap="round"><path d="M12 16V4m0 0L7 9m5-5l5 5M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3" /></svg>}
        <span className="text-sm text-muted">{file ? file.name : t('v.choose')}</span>
        <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={e => pick(e.target.files?.[0])} />
      </label>
      <div className="mt-4 flex items-center gap-4"><Btn onClick={run} disabled={!file || busy}>{busy ? t('v.reading') : t('v.run')}</Btn><span className="text-xs text-muted">{PRIVACY_NOTE[li]}</span></div>
      {err && <p className="mt-4 text-sm text-red-300" role="alert">{({type:FILE_ERROR,size:SIZE_ERROR,ocr:OCR_ERROR})[err][li]}</p>}
      {res && (
        <Card className="pop mt-8">
          <div className="flex items-center justify-between"><span className="text-muted">{t('v.conf')}</span><span className={cx('font-medium', level === 'good' ? 'text-green' : level === 'fair' ? 'text-gold' : 'text-red-300')}>{res.conf}% · {t('v.' + level)}</span></div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-raise"><div className={cx('h-full rounded-full', level === 'good' ? 'bg-green' : level === 'fair' ? 'bg-gold' : 'bg-red-400')} style={{ width: `${res.conf}%` }} /></div>
          <div className="mt-4 flex justify-between text-sm"><span className="text-muted">{t('v.words')}</span><span className="tabular-nums">{res.words}</span></div>
          <ul className="mt-5 space-y-2 border-t border-line pt-5 text-sm">{res.checks.map(([k, ok]) => <li key={k} className="flex items-center gap-3"><span className={cx('grid h-5 w-5 place-items-center rounded-full text-xs', ok ? 'bg-green/15 text-green' : 'bg-white/5 text-muted')}>{ok ? '✓' : '–'}</span><span className={ok ? '' : 'text-muted'}>{t(k)}</span></li>)}</ul>
          {res.text && <details className="mt-5 border-t border-line pt-4 text-sm"><summary className="cursor-pointer text-muted">{t('v.text')}</summary><pre className="mt-3 max-h-48 overflow-auto whitespace-pre-wrap text-muted">{res.text}</pre></details>}
        </Card>
      )}
      <p className="mt-8 rounded-xl border border-gold/30 bg-gold-tint p-4 text-sm leading-relaxed text-gold">{t('v.disc')}</p>
    </div>
  )
}
