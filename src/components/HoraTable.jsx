import { useState } from 'react'
import { HORA_USE, KIND_LABEL, KIND_SHORT, antaras, horas } from '../lib/hora.js'
import { planetName } from '../lib/i18n.js'
import { fmtTime } from '../lib/when.js'

const MODE_KEY = 'astro.horaMode'
const KINDS = ['adhi', 'subha', 'dbad', 'bad']

/** இன்றைய ஓரை: 24 planetary hours from sunrise, coloured by the weekday's ஓரை அட்டவணை, with அந்தரம். */
export default function HoraTable({ p, lang = 'ta' }) {
  const [mode, setMode] = useState(() => localStorage.getItem(MODE_KEY) || 'prop')
  const [all, setAll] = useState(false)
  const [open, setOpen] = useState(null)
  if (!p?.nextSunrise) return <section className="hora-card"><h3>⏱ இன்றைய ஓரை</h3><p className="hint">கணிக்கிறது…</p></section>
  const pick = (m) => { localStorage.setItem(MODE_KEY, m); setMode(m) }
  const list = horas(p, mode)
  const cur = list.find((h) => h.now)
  const curAntara = cur && antaras(cur).find((a) => a.now)
  const nextGood = list.find((h) => h.subha && Date.parse(h.start) > Date.now())
  const shown = all ? list : list.filter((h) => Date.parse(h.end) > Date.now()).slice(0, 8)
  const T = (iso) => fmtTime(iso, p.zone)
  const P = (pl) => planetName(lang, pl)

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
        <div className={`hora-now k-${cur.kind}`}>
          <span className="hora-planet big">{P(cur.lord)}</span>
          <div>
            <b>இப்போது {P(cur.lord)} ஓரை</b> · {T(cur.start)} – {T(cur.end)}
            <small className="hora-kind">{KIND_LABEL[cur.kind]} · {HORA_USE[cur.lord]}</small>
            {curAntara && <small>அந்தரம்: <b className={curAntara.good ? 'ok' : 'no'}>{P(curAntara.lord)}</b> · {T(curAntara.start)} – {T(curAntara.end)}{curAntara.good ? '' : ' (தவிர்க்கவும்)'}</small>}
            {!cur.subha && nextGood && <small className="hora-next">அடுத்த நல்ல ஓரை: {P(nextGood.lord)} · {T(nextGood.start)}</small>}
          </div>
        </div>
      )}
      <ul className="hora-legend" aria-label="ஓரை வகைகள்">
        {KINDS.map((k) => <li key={k} className={`k-${k}`}><i />{KIND_LABEL[k]}</li>)}
      </ul>
      <ol className="hora-list">
        {shown.map((h) => (
          <li key={h.i} className={`k-${h.kind}${h.now ? ' now' : ''}`}>
            <button type="button" className="hora-row" aria-expanded={open === h.i} onClick={() => setOpen(open === h.i ? null : h.i)}>
              <span className="hora-time">{h.day ? '☀' : '☾'} {T(h.start)} – {T(h.end)}</span>
              <span className="hora-planet">{P(h.lord)}</span>
              <span className="hora-tag">{KIND_SHORT[h.kind]}</span>
              <span className="hora-caret" aria-hidden="true">{open === h.i ? '▴' : '▾'}</span>
            </button>
            {open === h.i && (
              <ol className="antara-list" aria-label="அந்தரம்">
                {antaras(h).map((a) => (
                  <li key={a.i} className={`${a.good ? 'ok' : 'no'}${a.now ? ' now' : ''}`}>
                    <span>{T(a.start)} – {T(a.end)}</span><b>{P(h.lord)} – {P(a.lord)}</b><em>{a.good ? 'சரி' : 'தவிர்'}</em>
                  </li>
                ))}
              </ol>
            )}
          </li>
        ))}
      </ol>
      <button type="button" className="hora-more" onClick={() => setAll(!all)}>{all ? 'அடுத்த 8 மட்டும்' : 'முழு நாள் (24 ஓரை)'}</button>
      <p className="hint">ஒவ்வொரு கிழமைக்கும் ஓரை அட்டவணைப்படி வண்ணம். ஓரையைத் தொட்டால் அதன் 5 அந்தரங்கள் (சிறு பகுதிகள்) தெரியும்; சிவப்பு அந்தரத்தைத் தவிர்க்கவும்.</p>
    </section>
  )
}
