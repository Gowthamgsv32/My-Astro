import { useEffect, useMemo, useState } from 'react'
import { saturnSignOn } from '../lib/astro.js'
import { currentPeriod } from '../lib/dasa.js'
import { planetName } from '../lib/i18n.js'
import { SIMPLE_REMEDIES, SR_CATEGORIES, SR_SOURCE, remediesForChart } from '../lib/simpleRemedies.js'
import { PALICH_REMEDIES, PB_SOURCE, PLANET_FLOWER, palichForChart } from '../lib/palichRemedies.js'
import { SD_SOURCE, SIDDHAR_REMEDIES } from '../lib/siddharRemedies.js'
import { RxAdd, fromBook } from './RxSection.jsx'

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

const ALL = [...SIMPLE_REMEDIES, ...PALICH_REMEDIES, ...SIDDHAR_REMEDIES]
const SOURCES = [['', 'எல்லா நூல்களும்'], ['simple', SR_SOURCE], ['palich', PB_SOURCE], ['siddhar', SD_SOURCE]]

/** Simple remedies from two books: the ones that suit this chart, then all of them by need and book, with a search. */
export default function SimpleRemediesSection({ chart }) {
  const sat = useSaturnToday()
  const mine = useMemo(() => {
    const a = remediesForChart(chart, { saturnSign: sat })
    const b = palichForChart(chart, { saturnSign: sat })
    return [...a.slice(0, -1), ...b, ...a.slice(-1)]
  }, [chart, sat])
  const dasaLord = chart.dasa ? currentPeriod(chart.dasa)?.dasa : null
  const [cat, setCat] = useState('')
  const [src, setSrc] = useState('')
  const [q, setQ] = useState('')
  const list = ALL.filter((r) => (!cat || r.cats.includes(cat)) && (!src || (r.src || 'simple') === src) && (!q || (r.title + r.text).includes(q.trim())))

  return (
    <section id="sec-remedy" className="result-block remedies">
      <h2 className="result-title">எளிய பரிகாரங்கள்</h2>
      <p className="hint">{SR_SOURCE} (எண் 1–100), {PB_SOURCE} (P1–P{PALICH_REMEDIES.length}), {SD_SOURCE} (S எண்கள்) – PDF பக்கமும் ஒவ்வொன்றுக்கும் உண்டு.</p>

      <div className="palan-card good">
        <h3>இந்த ஜாதகத்திற்குப் பொருத்தமானவை</h3>
        <ul className="sr-list">
          {mine.map((r) => <Item key={r.no} r={r} why={r.why} chart={chart} />)}
          {dasaLord && PLANET_FLOWER[dasaLord] && (
            <li><b>நடப்பு தசா நாதனுக்கு உரிய மலர்</b><span className="pill madhyamam">தசை: {planetName('ta', dasaLord)}</span>
              <div>{planetName('ta', dasaLord)} – {PLANET_FLOWER[dasaLord]}; நவகிரக சன்னிதியில் இந்த மலரால் அர்ச்சனை செய்யலாம். <span className="page">({PB_SOURCE} பக். 85)</span></div></li>
          )}
        </ul>
      </div>

      <div className="palan-card">
        <h3>தேவைக்கேற்ப எல்லாப் பரிகாரங்களும் ({ALL.length})</h3>
        <div className="sr-filter">
          {SOURCES.map(([k, label]) => <button type="button" key={k || 'all'} className={src === k ? 'on' : ''} onClick={() => setSrc(k)}>{label}</button>)}
        </div>
        <div className="sr-filter">
          <button type="button" className={cat ? '' : 'on'} onClick={() => setCat('')}>அனைத்தும்</button>
          {SR_CATEGORIES.map(([k, label]) => <button type="button" key={k} className={cat === k ? 'on' : ''} onClick={() => setCat(k)}>{label}</button>)}
        </div>
        <input className="sr-search" type="search" placeholder="தேடுக – எ.கா. கடன், திருமணம், வேலை" value={q} onChange={(e) => setQ(e.target.value)} />
        <ul className="sr-list">{list.map((r) => <Item key={r.no} r={r} chart={chart} />)}</ul>
        {!list.length && <p className="muted">பொருந்தும் பரிகாரம் இல்லை.</p>}
      </div>
      <p className="hint">இவை நம்பிக்கை சார்ந்த பொதுவான பரிகாரங்கள்; உடல் நலப் பிரச்சனைகளுக்கு மருத்துவரையும் அணுகவும்.</p>
    </section>
  )
}

function Item({ r, why, chart }) {
  return (
    <li className={r.astro ? 'astro-only' : undefined}>
      <b>{r.astro ? '🔒 ' : ''}{r.no}. {r.title}</b>{why && <span className="pill madhyamam">{why}</span>}{r.astro ? <span className="pill none">ஜோதிடருக்கு மட்டும்</span> : <RxAdd chart={chart} item={fromBook(r)} />}
      <div>{r.text} <span className="page">({r.src === 'palich' ? `${PB_SOURCE} ` : r.src === 'siddhar' ? `${SD_SOURCE} ` : ''}பக். {r.page})</span></div>
    </li>
  )
}
