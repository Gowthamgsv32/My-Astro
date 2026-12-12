import { useState } from 'react'
import { GOWRI, gowri } from '../lib/hora.js'
import { fmtTime } from '../lib/when.js'


/** கௌரி பஞ்சாங்கம்: day and night in 8 parts each, the current one highlighted. */
export default function GowriTable({ p }) {
  const [all, setAll] = useState(false)
  if (!p?.nextSunrise) return null
  const list = gowri(p)
  const cur = list.find((x) => x.now)
  const nextGood = list.find((x) => x.good && Date.parse(x.start) > Date.now())
  const shown = all ? list : list.filter((x) => Date.parse(x.end) > Date.now()).slice(0, 6)
  const T = (iso) => fmtTime(iso, p.zone)

  return (
    <section className="hora-card gowri-card" aria-label="கௌரி பஞ்சாங்கம்">
      <div className="hora-head">
        <h3>🌼 கௌரி நல்ல நேரம்</h3>
        <span className="hora-unit">சூரிய உதயம் {T(p.sunrise)} முதல் · ஒவ்வொன்றும் 1½ மணி நேரம்</span>
      </div>
      {cur && (
        <div className={`gowri-now g-${cur.key} ${cur.good ? 'good' : 'bad'}`}>
          <span className="gowri-name big">{cur.name}</span>
          <div>
            <b>இப்போது {cur.name}</b> · {T(cur.start)} – {T(cur.end)}
            <small>{cur.use}</small>
            {!cur.good && nextGood && <small className="hora-next">அடுத்த நல்ல நேரம்: {nextGood.name} · {T(nextGood.start)}</small>}
          </div>
        </div>
      )}
      <ol className="gowri-list">
        {shown.map((x) => (
          <li key={x.i} className={`g-${x.key}${x.now ? ' now' : ''}`}>
            <span className="hora-time">{x.day ? '☀' : '☾'} {T(x.start)} – {T(x.end)}</span>
            <span className="gowri-name">{x.name}</span>
            <span className="hora-tag">{x.good ? 'நல்லது' : 'தவிர்'}</span>
          </li>
        ))}
      </ol>
      <button type="button" className="hora-more" onClick={() => setAll(!all)}>{all ? 'அடுத்தவை மட்டும்' : 'முழு நாள் (16 நேரம்)'}</button>
      <details className="gowri-key">
        <summary>ஒவ்வொரு கௌரி நேரமும் எதற்கு?</summary>
        <ul>
          {Object.entries(GOWRI).map(([k, v]) => <li key={k} className={`g-${k}`}><span className="gowri-name">{v.name}</span>{v.use}</li>)}
        </ul>
      </details>
    </section>
  )
}
