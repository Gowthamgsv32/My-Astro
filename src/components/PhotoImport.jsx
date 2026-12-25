import { useEffect, useRef, useState } from 'react'
import { manualChart, names, planets, signs } from '../lib/astro.js'
import { nakName } from '../lib/i18n.js'
import { SOUTH_GRID, cellRects, chartFromCellTexts, chartFromWords, gridFromWords, parseDetails } from '../lib/photoRead.js'
import { SignOptions } from './options.jsx'

// OCR runs in the browser (tesseract.js, Tamil + English), from files on our own
// site (public/ocr, copied from node_modules at build). The photo never leaves the device.
let workerPromise = null
let progressListener = null
function getWorker() {
  if (!workerPromise) {
    const base = new URL(`${import.meta.env.BASE_URL}ocr/`, window.location.href).href
    workerPromise = import('tesseract.js').then(({ createWorker }) => createWorker(['tam', 'eng'], 1, {
      workerPath: base + 'worker.min.js',
      corePath: base,
      langPath: base.replace(/\/$/, ''),
      gzip: true,
      logger: (m) => progressListener?.(m),
    })).catch((e) => { workerPromise = null; throw e })
  }
  return workerPromise
}

/** Whole-image OCR (Tamil + English) on this device → plain text. Used by the online-consultation tab. */
export async function ocrImage(file, onProgress) {
  progressListener = (m) => onProgress?.(`${STATUS_TA[m.status] || m.status}${m.progress ? ` ${Math.round(m.progress * 100)}%` : ''}`)
  try {
    const worker = await getWorker()
    await worker.setParameters({ tessedit_pageseg_mode: '3' })
    const r = await worker.recognize(file)
    return r.data.text || ''
  } finally {
    progressListener = null
  }
}

const STATUS_TA = {
  'loading tesseract core': 'OCR engine ஏற்றுகிறது',
  'initializing tesseract': 'OCR தயாராகிறது',
  'loading language traineddata': 'தமிழ் / English மொழித் தரவு ஏற்றுகிறது',
  'initializing api': 'OCR தயாராகிறது',
  'recognizing text': 'எழுத்துகளைப் படிக்கிறது',
}

function wordsOf(data) {
  const out = []
  for (const b of data.blocks || []) for (const p of b.paragraphs || []) for (const l of p.lines || []) for (const w of l.words || []) out.push({ text: w.text, bbox: w.bbox })
  return out
}

/** One chart cell, enlarged to ~180px tall, grey and contrast-stretched: small text reads much better. */
function cellCanvas(bitmap, r) {
  const scale = Math.min(4, Math.max(1, 180 / r.height))
  const c = document.createElement('canvas')
  c.width = Math.round(r.width * scale)
  c.height = Math.round(r.height * scale)
  const g = c.getContext('2d', { willReadFrequently: true })
  g.imageSmoothingQuality = 'high'
  g.drawImage(bitmap, r.left, r.top, r.width, r.height, 0, 0, c.width, c.height)
  const img = g.getImageData(0, 0, c.width, c.height)
  const d = img.data
  let lo = 255, hi = 0
  for (let i = 0; i < d.length; i += 4) {
    const v = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]
    d[i] = v
    if (v < lo) lo = v
    if (v > hi) hi = v
  }
  const k = hi - lo > 20 ? 255 / (hi - lo) : 1
  for (let i = 0; i < d.length; i += 4) {
    const v = (d[i] - lo) * k
    d[i] = d[i + 1] = d[i + 2] = v
  }
  g.putImageData(img, 0, 0)
  return c
}

const pad = (n) => String(n).padStart(2, '0')
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "ஜாதகம் Photo மூலம்": upload a horoscope photo, read it, review, then fill the form or use the chart. */
export default function PhotoImport({ setForm, onChart, notify }) {
  const [file, setFile] = useState(null)
  const [url, setUrl] = useState('')
  const [natural, setNatural] = useState(null)
  const [sel, setSel] = useState(null)
  const [drag, setDrag] = useState(null)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState('')
  const [result, setResult] = useState(null)
  const [chartPick, setChartPick] = useState(null)
  const imgRef = useRef(null)

  useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])

  const choose = (f) => {
    if (!f) return
    if (!f.type.startsWith('image/')) return notify('படம் (JPG / PNG) மட்டும் தேர்வு செய்யவும்', true)
    setFile(f)
    setUrl(URL.createObjectURL(f))
    setSel(null)
    setResult(null)
    setChartPick(null)
  }

  // Drag on the photo to mark the Rasi chart (optional).
  const pointAt = (e) => {
    const r = imgRef.current.getBoundingClientRect()
    return [Math.min(Math.max(e.clientX - r.left, 0), r.width), Math.min(Math.max(e.clientY - r.top, 0), r.height)]
  }
  const down = (e) => { e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); const p = pointAt(e); setDrag({ a: p, b: p }) }
  const move = (e) => { if (drag) setDrag((d) => ({ ...d, b: pointAt(e) })) }
  const up = () => {
    if (!drag) return
    const r = imgRef.current.getBoundingClientRect()
    const [x0, x1] = [drag.a[0], drag.b[0]].sort((a, b) => a - b)
    const [y0, y1] = [drag.a[1], drag.b[1]].sort((a, b) => a - b)
    setDrag(null)
    if (x1 - x0 < 30 || y1 - y0 < 30) return
    setSel({ x: x0 / r.width, y: y0 / r.height, w: (x1 - x0) / r.width, h: (y1 - y0) / r.height })
  }
  const box = drag
    ? { left: Math.min(drag.a[0], drag.b[0]), top: Math.min(drag.a[1], drag.b[1]), width: Math.abs(drag.a[0] - drag.b[0]), height: Math.abs(drag.a[1] - drag.b[1]) }
    : sel && imgRef.current
      ? { left: sel.x * imgRef.current.clientWidth, top: sel.y * imgRef.current.clientHeight, width: sel.w * imgRef.current.clientWidth, height: sel.h * imgRef.current.clientHeight }
      : null

  const read = async () => {
    if (!file) return
    setBusy(true)
    setResult(null)
    setProgress('OCR engine ஏற்றுகிறது…')
    progressListener = (m) => setProgress(`${STATUS_TA[m.status] || m.status}${m.progress ? ` ${Math.round(m.progress * 100)}%` : ''}`)
    try {
      const worker = await getWorker()
      await worker.setParameters({ tessedit_pageseg_mode: '3' })
      const full = await worker.recognize(file, {}, { text: true, blocks: true })
      const details = parseDetails(full.data.text)
      let chart = null
      let chartText = ''
      let fullWords = wordsOf(full.data)
      let grid = sel && natural
        ? { x: sel.x * natural.w, y: sel.y * natural.h, w: (sel.w * natural.w) / 4, h: (sel.h * natural.h) / 4, from: 'selection' }
        : gridFromWords(fullWords)
      if (!grid) {
        // Page reading skips table cells; a sparse-text pass finds the sign names in the chart.
        setProgress('கட்டத்தைத் தேடுகிறது…')
        await worker.setParameters({ tessedit_pageseg_mode: '11' })
        fullWords = wordsOf((await worker.recognize(file, {}, { blocks: true })).data)
        grid = gridFromWords(fullWords)
      }
      if (grid) {
        // Read each of the 12 cells on its own: short abbreviations are found far more reliably.
        await worker.setParameters({ tessedit_pageseg_mode: '6' })
        const rects = cellRects(grid).filter((r) => r.left >= 0 && r.top >= 0 && r.width > 8 && r.height > 8)
        const readCells = async (enhanced) => {
          const cells = {}
          const bitmap = enhanced ? await createImageBitmap(file) : null
          for (const [i, r] of rects.entries()) {
            setProgress(`கட்டம் படிக்கிறது ${i + 1}/${rects.length}${enhanced ? ' (மீண்டும்)' : ''}`)
            const { sign, ...rectangle } = r
            const part = enhanced
              ? await worker.recognize(cellCanvas(bitmap, r), {}, { text: true })
              : await worker.recognize(file, { rectangle }, { text: true })
            cells[sign] = part.data.text
          }
          return cells
        }
        // Read each of the 12 cells on its own: short abbreviations are found far more reliably.
        const cells = await readCells(false)
        chart = chartFromCellTexts(cells, grid.from)
        chartText = rects.map((r) => `${signs[r.sign]}: ${(cells[r.sign] || '').replace(/\s+/g, ' ').trim()}`).join('\n')
        if (chart.missing.length || chart.lagna == null) {
          // Second look with the cells enlarged and cleaned, only for what is still missing.
          const extra = chartFromCellTexts(await readCells(true), grid.from)
          if (chart.lagna == null) chart.lagna = extra.lagna
          for (const pl of chart.missing) if (extra.signs[pl] != null) chart.signs[pl] = extra.signs[pl]
          chart.missing = planets.filter((pl) => chart.signs[pl] == null)
        }
      } else if (!details.date && !details.time) {
        // Only a chart in the photo (no birth details): treat the whole photo as the grid.
        chart = chartFromWords(fullWords, { imageWidth: natural?.w, imageHeight: natural?.h })
      }
      await worker.setParameters({ tessedit_pageseg_mode: '3' })
      // Lagna / Rasi written as text help where the grid missed them.
      if (chart) {
        if (chart.lagna == null && details.lagna != null) chart.lagna = details.lagna
        if (chart.signs.Moon == null && details.rasi != null) { chart.signs.Moon = details.rasi; chart.missing = chart.missing.filter((p) => p !== 'Moon') }
      }
      const found = planets.filter((p) => chart?.signs[p] != null).length + (chart?.lagna != null ? 1 : 0)
      setResult({ details, chart, found, text: full.data.text + (chartText ? '\n\n[கட்டம்]\n' + chartText : '') })
      setChartPick(chart ? { lagna: chart.lagna, ...chart.signs } : null)
      setProgress('')
    } catch (e) {
      setProgress('')
      notify('Photo படிக்க முடியவில்லை: ' + (e?.message || e), true)
    } finally {
      progressListener = null
      setBusy(false)
    }
  }

  const d = result?.details || {}
  const hasDetails = d.date || d.time || d.place || d.name
  const fillForm = () => {
    setForm((f) => ({
      ...f,
      ...(d.name ? { name: d.name } : {}),
      ...(d.gender ? { gender: d.gender } : {}),
      ...(d.date ? { year: String(d.date.y), month: String(d.date.m), day: String(d.date.d) } : {}),
      ...(d.time ? { hour: String(d.time.h), minute: String(d.time.m), ampm: d.time.ampm } : {}),
      ...(d.place ? { placeText: d.place, place: null } : {}),
    }))
    notify(d.place ? 'Form நிரப்பப்பட்டது. பிறந்த இடத்தை Search செய்து தேர்வு செய்யவும், பிறகு கணக்கிடவும்.' : 'Form நிரப்பப்பட்டது. விவரங்களை சரிபார்த்து கணக்கிடவும்.')
    document.getElementById('bf-name')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
  const chartReady = chartPick && chartPick.lagna != null && planets.every((p) => chartPick[p] != null)
  const useChart = () => {
    try {
      onChart(manualChart(chartPick.lagna, Object.fromEntries(planets.map((p) => [p, chartPick[p]]))))
      notify('Photo கட்டம் பயன்படுத்தப்பட்டது')
      setTimeout(() => document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' }), 50)
    } catch (e) { notify(e.message, true) }
  }
  const setPick = (k, v) => setChartPick((c) => ({ ...c, [k]: v === '' ? null : Number(v) }))

  return (
    <details className="photo-import manual-details">
      <summary>📷 <span className="sum-more">ஜாதகம் / பிறப்பு விவரம் </span>Photo மூலம் <small className="sum-more">(Upload)</small></summary>
      <div className="photo-body">
        <p className="hint">ஜாதக புத்தகம், கணினி ஜாதகம் அல்லது பிறப்புச் சான்றிதழ் Photo. படம் உங்கள் கருவியிலேயே படிக்கப்படும், எங்கும் அனுப்பப்படாது.</p>
        <label className="photo-pick">
          <input type="file" accept="image/*" onChange={(e) => choose(e.target.files?.[0])} />
          <span>{file ? 'வேறு Photo தேர்வு' : 'Photo தேர்வு செய்யவும் / Camera'}</span>
        </label>

        {url && (
          <>
            <p className="hint">ராசி கட்டம் இருந்தால், அந்தக் கட்டத்தின் மேல் <b>drag செய்து</b> தேர்வு செய்யுங்கள் (கட்டத்தின் வெளிக் கோடு வரை) – சரியாகப் படிக்க உதவும்.</p>
            <div className="photo-stage" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => setDrag(null)}>
              <img ref={imgRef} src={url} alt="ஜாதக Photo" draggable="false" onLoad={(e) => setNatural({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })} />
              {box && <div className="photo-sel" style={box}>{[1, 2, 3].map((i) => <i key={'v' + i} style={{ left: `${i * 25}%` }} />)}{[1, 2, 3].map((i) => <i key={'h' + i} className="h" style={{ top: `${i * 25}%` }} />)}</div>}
            </div>
            <div className="photo-actions">
              <button type="button" className="primary" onClick={read} disabled={busy || !natural}>{busy ? 'படிக்கிறது…' : 'Photo-வை படி'}</button>
              {sel && <button type="button" onClick={() => setSel(null)}>கட்டத் தேர்வை நீக்கு</button>}
              {progress && <span className="hint">{progress}</span>}
            </div>
          </>
        )}

        {result && (
          <div className="photo-result">
            <h3>கண்டுபிடித்த விவரங்கள் – சரிபார்க்கவும்</h3>
            {hasDetails || d.lagna != null || d.rasi != null || d.star != null ? (
              <table className="details-table photo-table"><tbody>
                {d.name && <tr><th>பெயர்</th><td>{d.name}</td></tr>}
                {d.gender && <tr><th>பாலினம்</th><td>{d.gender === 'female' ? 'பெண்' : 'ஆண்'}</td></tr>}
                {d.date && <tr><th>பிறந்த தேதி</th><td>{pad(d.date.d)}-{MONTHS[d.date.m - 1]}-{d.date.y}</td></tr>}
                {d.time && <tr><th>பிறந்த நேரம்</th><td>{d.time.h}:{pad(d.time.m)} {d.time.ampm}{d.time.guessed && <span className="warn-text"> (AM/PM தெரியவில்லை – சரிபார்க்கவும்)</span>}</td></tr>}
                {d.place && <tr><th>பிறந்த இடம்</th><td>{d.place}</td></tr>}
                {d.lagna != null && <tr><th>லக்னம்</th><td>{signs[d.lagna]}</td></tr>}
                {d.rasi != null && <tr><th>ராசி</th><td>{signs[d.rasi]}</td></tr>}
                {d.star != null && <tr><th>நட்சத்திரம்</th><td>{nakName('ta', d.star)}</td></tr>}
              </tbody></table>
            ) : <p className="hint">பிறப்பு விவரங்கள் (தேதி / நேரம் / இடம்) கிடைக்கவில்லை.</p>}
            {hasDetails && (
              <>
                <button type="button" className="primary" onClick={fillForm}>Form-ல் நிரப்பு</button>
                <p className="hint">தேதி, நேரம், இடம் இருந்தால் Form மூலம் கணக்கிடுவதே மிகச் சரியானது (டிகிரி, நவாம்சம், தசை எல்லாம் வரும்).</p>
              </>
            )}

            {!chartPick && (
              <p className="hint">ராசி கட்டம் தானாகக் கிடைக்கவில்லை. Photo-வில் கட்டத்தின் மேல் drag செய்து தேர்வு செய்து, மீண்டும் "Photo-வை படி" அழுத்தவும்.</p>
            )}
            {chartPick && (
              <div className="photo-chart">
                <h4>ராசி கட்டம் ({result.found}/10 கிடைத்தது{result.chart.grid === 'image' ? ' – முழு படத்தை கட்டமாகக் கொண்டது' : ''})</h4>
                {result.chart.grid !== 'selection' && <p className="hint">சரியாக வர, கட்டத்தின் மேல் drag செய்து தேர்வு செய்து மீண்டும் படிக்கவும்.</p>}
                {result.found < 10 && <p className="hint">சிவப்பு நிறப் பெட்டிகளை நீங்களே தேர்வு செய்யவும்.</p>}
                {result.chart.conflicts.length > 0 && <p className="warn-text">இரண்டு இடங்களில் படித்தது: {result.chart.conflicts.map((p) => names[p]).join(', ')} – சரிபார்க்கவும்.</p>}
                <MiniGrid pick={chartPick} />
                <div className="manual photo-selects">
                  <label>லக்னம்<select value={chartPick.lagna ?? ''} onChange={(e) => setPick('lagna', e.target.value)} className={chartPick.lagna == null ? 'missing' : ''}><option value="">—</option><SignOptions /></select></label>
                  {planets.map((p) => (
                    <label key={p}>{names[p]}
                      <select value={chartPick[p] ?? ''} onChange={(e) => setPick(p, e.target.value)} className={chartPick[p] == null ? 'missing' : ''}><option value="">—</option><SignOptions /></select>
                    </label>
                  ))}
                </div>
                <button type="button" className="primary" onClick={useChart} disabled={!chartReady}>{chartReady ? 'இந்த கட்டத்தை பயன்படுத்து' : 'எல்லா கிரகங்களையும் தேர்வு செய்யவும்'}</button>
              </div>
            )}

            <details className="photo-raw">
              <summary>படித்த எழுத்துகள் (raw text)</summary>
              <pre>{result.text}</pre>
            </details>
          </div>
        )}
      </div>
    </details>
  )
}

const SHORT = { lagna: 'ல', Sun: 'சூ', Moon: 'சந்', Mars: 'செவ்', Mercury: 'பு', Jupiter: 'குரு', Venus: 'சுக்', Saturn: 'சனி', Rahu: 'ரா', Ketu: 'கே' }

function MiniGrid({ pick }) {
  return (
    <div className="mini-grid" aria-label="படித்த கட்டம்">
      {SOUTH_GRID.flatMap((row, r) => row.map((s, c) => (s === null
        ? (r === 1 && c === 1 ? <div key="mid" className="mini-mid" style={{ gridRow: '2 / 4', gridColumn: '2 / 4' }}>ராசி</div> : null)
        : (
          <div key={s} className="mini-cell" style={{ gridRow: r + 1, gridColumn: c + 1 }}>
            <small>{signs[s]}</small>
            <span>{Object.keys(SHORT).filter((k) => pick[k] === s).map((k) => SHORT[k]).join(' ')}</span>
          </div>
        ))))}
    </div>
  )
}
