import { useState } from 'react'
import { signName } from '../lib/i18n.js'
import { RASI_NATURE, RN_SRC } from '../lib/rasiNature.js'

export const SRC_RASI = 'ராசி காரகத்துவம் (12 ராசி)'
const SIGNS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]

/** 12 rasi karakatvam lists (about 260 points each); opens on the lagna sign, chips for lagna / rasi. */
export default function RasiKarakaCard({ chart, lang, extra }) {
  const lag = chart.ascSign
  const moon = chart.positions?.Moon?.sign
  const [sign, setSign] = useState(Number.isInteger(lag) ? lag : 0)
  const [q, setQ] = useState('')
  if (!extra?.rasi) return null
  const items = extra.rasi[sign] || []
  const shown = q.trim() ? items.map((t, i) => [i, t]).filter(([, t]) => t.includes(q.trim())) : items.map((t, i) => [i, t])
  const planetsIn = Object.entries(chart.positions || {}).filter(([, v]) => v?.sign === sign).map(([p]) => p)
  return (
    <details id="rasi-karaka" className="astro-only rk-card">
      <summary>♈ ராசி காரகத்துவம் – 12 ராசிகளும் குறிப்பவை ({items.length} குறிப்புகள்)</summary>
      <div className="rk-bar">
        <select value={sign} onChange={(e) => setSign(Number(e.target.value))} aria-label="ராசி">
          {SIGNS.map((s) => <option key={s} value={s}>{signName(lang, s)}{s === lag ? ' (லக்னம்)' : ''}{s === moon ? ' (ராசி)' : ''}</option>)}
        </select>
        {Number.isInteger(lag) && <button type="button" className={sign === lag ? 'on' : ''} onClick={() => setSign(lag)}>லக்னம்</button>}
        {Number.isInteger(moon) && <button type="button" className={sign === moon ? 'on' : ''} onClick={() => setSign(moon)}>சந்திர ராசி</button>}
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="தேடு (எ.கா. வீடு, தொழில்)" />
      </div>
      <p className="muted">
        இந்த ராசி இந்த ஜாதகத்தில் {(((sign - lag + 12) % 12) + 1)}-ம் பாவம்{planetsIn.length ? `; இங்கே நிற்கும் கிரகம்: ${planetsIn.join(', ')}` : ''}.
        லக்ன / ராசிக்கு பொருத்திப் பார்க்கும் குறிப்புகள் – அனுபவ ரீதியானவை, எல்லாமே எல்லோருக்கும் பொருந்தாது.
      </p>
      {RASI_NATURE[sign] && (
        <div className="rk-nature">
          <p><b>உருவப் பலன்:</b> {RASI_NATURE[sign].u}</p>
          <p><b>குண இயல்பு:</b> {RASI_NATURE[sign].n}</p>
          <p><b>ஏற்ற தொழில்கள்:</b> {RASI_NATURE[sign].j} <small>({RN_SRC})</small></p>
        </div>
      )}
      <ol className="rk-list">
        {shown.map(([i, t]) => <li key={i} value={i + 1}>{t}</li>)}
      </ol>
      <p className="muted">ஆதாரம்: {SRC_RASI}. மரணம் / தற்கொலை / செய்வினை சார்ந்த சில வரிகள் நீக்கப்பட்டன.</p>
    </details>
  )
}
