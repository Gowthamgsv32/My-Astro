import { useEffect, useMemo, useState } from 'react'
import { saturnSignOn } from '../lib/astro.js'
import { SIMPLE_REMEDIES, SR_CATEGORIES, SR_SOURCE, remediesForChart } from '../lib/simpleRemedies.js'

const todayIso = () => new Date().toISOString().slice(0, 10)
export const useSaturnToday = () => {
  const [sat, setSat] = useState(null)
  useEffect(() => {
    let live = true
    saturnSignOn(todayIso()).then((s) => live && setSat(s)).catch(() => {})
    return () => { live = false }
  }, [])
  return sat
}

/** 100 எளிய பரிகாரங்கள்: the ones that suit this chart, then all of them by need, with a search. */
export default function SimpleRemediesSection({ chart }) {
  const sat = useSaturnToday()
  const mine = useMemo(() => remediesForChart(chart, { saturnSign: sat }), [chart, sat])
  const [cat, setCat] = useState('')
  const [q, setQ] = useState('')
  const list = SIMPLE_REMEDIES.filter((r) => (!cat || r.cats.includes(cat)) && (!q || (r.title + r.text).includes(q.trim())))

  return (
    <section id="sec-remedy" className="result-block remedies">
      <h2 className="result-title">எளிய பரிகாரங்கள்</h2>
      <p className="hint">{SR_SOURCE} – PDF எண்ணும் பக்கமும் ஒவ்வொன்றுக்கும் உண்டு.</p>

      <div className="palan-card good">
        <h3>இந்த ஜாதகத்திற்குப் பொருத்தமானவை</h3>
        <ul className="sr-list">
          {mine.map((r) => <Item key={r.no} r={r} why={r.why} />)}
        </ul>
      </div>

      <div className="palan-card">
        <h3>தேவைக்கேற்ப எல்லாப் பரிகாரங்களும் ({SIMPLE_REMEDIES.length})</h3>
        <div className="sr-filter">
          <button type="button" className={cat ? '' : 'on'} onClick={() => setCat('')}>அனைத்தும்</button>
          {SR_CATEGORIES.map(([k, label]) => <button type="button" key={k} className={cat === k ? 'on' : ''} onClick={() => setCat(k)}>{label}</button>)}
        </div>
        <input className="sr-search" type="search" placeholder="தேடுக – எ.கா. கடன், திருமணம், வேலை" value={q} onChange={(e) => setQ(e.target.value)} />
        <ul className="sr-list">{list.map((r) => <Item key={r.no} r={r} />)}</ul>
        {!list.length && <p className="muted">பொருந்தும் பரிகாரம் இல்லை.</p>}
      </div>
      <p className="hint">இவை நம்பிக்கை சார்ந்த பொதுவான பரிகாரங்கள்; உடல் நலப் பிரச்சனைகளுக்கு மருத்துவரையும் அணுகவும்.</p>
    </section>
  )
}

function Item({ r, why }) {
  return (
    <li>
      <b>{r.no}. {r.title}</b>{why && <span className="pill madhyamam">{why}</span>}
      <div>{r.text} <span className="page">(பக். {r.page})</span></div>
    </li>
  )
}
