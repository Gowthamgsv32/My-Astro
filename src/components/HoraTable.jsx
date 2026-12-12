import { useState } from 'react'
import { HORA_USE, horas } from '../lib/hora.js'
import { planetName } from '../lib/i18n.js'
import { fmtTime } from '../lib/when.js'

const MODE_KEY = 'astro.horaMode'

/** இன்றைய ஓரை: 24 planetary hours from sunrise, the current one highlighted. */
export default function HoraTable({ p, lang = 'ta' }) {
  const [mode, setMode] = useState(() => localStorage.getItem(MODE_KEY) || 'prop')
  const [all, setAll] = useState(false)
  if (!p?.nextSunrise) return <section className="hora-card"><h3>⏱ இன்றைய ஓரை</h3><p className="hint">கணிக்கிறது…</p></section>
  const pick = (m) => { localStorage.setItem(MODE_KEY, m); setMode(m) }
  const list = horas(p, mode)
  const cur = list.find((h) => h.now)
  const nextGood = list.find((h) => h.subha && Date.parse(h.start) > Date.now())
  const shown = all ? list : list.filter((h) => Date.parse(h.end) > Date.now()).slice(0, 8)
  const T = (iso) => fmtTime(iso, p.zone)

  return (
    <section className="hora-card" aria-label="இன்றைய ஓரை">
      <div className="hora-head">
        <h3>⏱ இன்றைய ஓரை</h3>
        <div className="seg" role="group" aria-label="ஓரை கணிப்பு முறை">
          <button type="button" className={mode === 'prop' ? 'on' : ''} onClick={() => pick('prop')}>உதய–அஸ்தமன பகுப்பு</button>
          <button type="button" className={mode === 'equal' ? 'on' : ''} onClick={() => pick('equal')}>1 மணி நேரம்</button>
        </div>
      </div>
      {cur && (
        <div className={`hora-now ${cur.subha ? 'good' : 'bad'}`}>
          <span className="hora-planet big">{planetName(lang, cur.lord)}</span>
          <div>
            <b>இப்போது {planetName(lang, cur.lord)} ஓரை</b> · {T(cur.start)} – {T(cur.end)}
            <small>{HORA_USE[cur.lord]}</small>
            {!cur.subha && nextGood && <small className="hora-next">அடுத்த சுப ஓரை: {planetName(lang, nextGood.lord)} · {T(nextGood.start)}</small>}
          </div>
        </div>
      )}
      <ol className="hora-list">
        {shown.map((h) => (
          <li key={h.i} className={`${h.subha ? 'good' : 'bad'}${h.now ? ' now' : ''}`}>
            <span className="hora-time">{h.day ? '☀' : '☾'} {T(h.start)} – {T(h.end)}</span>
            <span className="hora-planet">{planetName(lang, h.lord)}</span>
            <span className="hora-tag">{h.subha ? 'சுபம்' : 'தவிர்'}</span>
          </li>
        ))}
      </ol>
      <button type="button" className="hora-more" onClick={() => setAll(!all)}>{all ? 'அடுத்த 8 மட்டும்' : 'முழு நாள் (24 ஓரை)'}</button>
      <p className="hint">குரு, சுக்கிரன், புதன், சந்திரன் ஓரைகள் சுப காரியங்களுக்கு உகந்தவை; சூரியன், செவ்வாய், சனி ஓரைகளில் சுப காரியம் தவிர்ப்பது வழக்கம்.</p>
    </section>
  )
}
