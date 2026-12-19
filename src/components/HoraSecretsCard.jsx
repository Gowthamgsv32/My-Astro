import { birthHora } from '../lib/goldenPoints3.js'
import { HS_RULES, HS_SOURCE, HS_USE, HS_WEEK, personalHoras } from '../lib/horaSecrets.js'
import { currentPeriod } from '../lib/dasa.js'
import { planetName } from '../lib/i18n.js'

const DAYS = ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி']

/** Weekday hora notes (for the panchang hora table): pass weekday 0–6. */
export function HoraWeekNotes({ weekday, lang = 'ta' }) {
  const w = HS_WEEK[weekday]
  if (!w) return null
  const P = (xs) => xs.map((p) => planetName(lang, p)).join(', ') || '—'
  return (
    <details className="hs-notes">
      <summary>🔑 ஓரை ரகசியங்கள் – இன்று {DAYS[weekday]}</summary>
      <ul>
        <li><b className="ok">கண்டிப்பாக வெற்றி தரும் ஓரை:</b> {P(w.win)}</li>
        <li><b className="no">இன்று தோல்வி தரும் ஓரை:</b> {P(w.fail)} · <b className="no">ஆகாத ஓரை:</b> {P(w.bad)}</li>
        {w.severe.length > 0 && <li><b className="no">கடும் பாதிப்பு ஓரை:</b> {P(w.severe)}</li>}
      </ul>
      <ul>{Object.entries(HS_USE).map(([p, t]) => <li key={p}><b>{planetName(lang, p)}:</b> {t}</li>)}</ul>
      <p className="muted">ராகு, கேதுவுக்கு ஓரை இல்லை. ஆதாரம்: {HS_SOURCE}</p>
    </details>
  )
}

/** This chart's own good / avoid horas. */
export default function HoraSecretsCard({ chart, lang = 'ta' }) {
  const now = chart.dasa ? currentPeriod(chart.dasa) : null
  const bh = birthHora(chart)
  const r = personalHoras(chart, bh, now ? [now.dasa, now.bhukti] : [])
  if (!r) return null
  const P = (p) => planetName(lang, p)
  const goodSet = new Set(r.good.map(([p]) => p)), badSet = new Set(r.avoid.map(([p]) => p))
  const why = new Map([...r.good, ...r.avoid].map(([p]) => [p, []]))
  r.good.forEach(([p, w]) => why.get(p).push(...w.map((x) => '✓ ' + x)))
  r.avoid.forEach(([p, w]) => why.get(p).push(...w.map((x) => '✗ ' + x)))
  const good = r.good.filter(([p]) => !badSet.has(p)), bad = r.avoid.filter(([p]) => !goodSet.has(p))
  const mixed = [...why.keys()].filter((p) => goodSet.has(p) && badSet.has(p))
  return (
    <section id="hora-secrets" className="palan-card hs-card">
      <h3>🔑 உங்கள் ஓரை – எந்த ஓரையில் தொடங்கலாம்?</h3>
      {bh && <p>பிறந்த ஓரை: <b>{P(bh)}</b> – இந்த கிரக ஓரை எப்போதும் நன்மை செய்யும்.</p>}
      <div className="hs-grid">
        <div><h4 className="ok">நன்மை தரும் ஓரை</h4><ul>{good.map(([p, w]) => <li key={p}><b>{P(p)}</b> – {w.join(', ')}</li>)}{good.length === 0 && <li>—</li>}</ul></div>
        <div><h4 className="no">தவிர்க்க வேண்டிய ஓரை</h4><ul>{bad.map(([p, w]) => <li key={p}><b>{P(p)}</b> – {w.join(', ')}</li>)}{bad.length === 0 && <li>—</li>}</ul></div>
        {mixed.length > 0 && <div><h4>கலப்பு (இரண்டும்) – கிழமை அட்டவணைப்படி முடிவு</h4><ul>{mixed.map((p) => <li key={p}><b>{P(p)}</b> – {why.get(p).join(', ')}</li>)}</ul></div>}
      </div>
      {r.dasa.length > 0 && <p>நடப்பு தசா / புத்தி பலன் நடக்கும் ஓரை: {r.dasa.map(([p, w]) => <span key={w + p}><b>{P(p)}</b> ({w}) </span>)}</p>}
      <details><summary>ஓரை விதிகள் (நூல்)</summary><ul>{HS_RULES.map((t) => <li key={t}>{t}</li>)}</ul></details>
      <p className="muted">ஆதாரம்: {HS_SOURCE}</p>
    </section>
  )
}
