import { useState } from 'react'
import { useI18n } from './i18n'
import { Btn, Card, cx } from './ui'

interface Result { conf: number; words: number; text: string; checks: [string, boolean][] }

export default function Verify() {
  const { t } = useI18n()
  const [file, setFile] = useState<File | null>(null)
  const [url, setUrl] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState(false)
  const [res, setRes] = useState<Result | null>(null)

  const pick = (f?: File) => { if (!f) return; setFile(f); setRes(null); setErr(false); setUrl(URL.createObjectURL(f)) }
  const run = async () => {
    if (!file) return
    setBusy(true); setErr(false)
    try {
      const { createWorker } = await import('tesseract.js')
      const w = await createWorker('fra+ara')
      const { data } = await w.recognize(file); await w.terminate()
      const text = data.text.trim()
      const lines = text.split('\n')
      setRes({
        conf: Math.round(data.confidence), words: text.split(/\s+/).filter(x => x.length > 1).length, text,
        checks: [
          ['v.c.text', text.length >= 40],
          ['v.c.date', /\b\d{1,2}[\/.\-]\d{1,2}[\/.\-]\d{2,4}\b/.test(text)],
          ['v.c.id', /\b[A-Z]{1,2}\s?\d{5,8}\b/i.test(text)],
          ['v.c.name', lines.some(l => (l.match(/\p{L}{3,}/gu) || []).length >= 2)]
        ]
      })
    } catch { setErr(true) } finally { setBusy(false) }
  }
  const level = res ? (res.conf >= 75 ? 'good' : res.conf >= 50 ? 'fair' : 'poor') : 'poor'

  return (
    <div className="mx-auto max-w-2xl px-5 py-12">
      <h1 className="text-2xl font-semibold">{t('v.title')}</h1>
      <p className="mt-2 text-muted">{t('v.sub')}</p>
      <label className="mt-8 flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-line bg-panel p-8 text-center transition-colors hover:border-green-dark">
        {url ? <img src={url} alt="" className="max-h-64 rounded-lg" /> : <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#C8A35B" strokeWidth="1.6" strokeLinecap="round"><path d="M12 16V4m0 0L7 9m5-5l5 5M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3" /></svg>}
        <span className="text-sm text-muted">{file ? file.name : t('v.choose')}</span>
        <input type="file" accept="image/*" className="sr-only" onChange={e => pick(e.target.files?.[0])} />
      </label>
      <div className="mt-4 flex items-center gap-4"><Btn onClick={run} disabled={!file || busy}>{busy ? t('v.reading') : t('v.run')}</Btn><span className="text-xs text-muted">{t('v.first')}</span></div>
      {err && <p className="mt-4 text-sm text-red-300">{t('v.err')}</p>}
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
