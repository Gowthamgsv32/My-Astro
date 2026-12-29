import { useEffect, useMemo, useState } from 'react'
import { moonInSign, nextSignChanges, signs } from '../lib/astro.js'
import { gocharaReport } from '../lib/gochara.js'
import { planetName, signName } from '../lib/i18n.js'
import { fmtDay, fmtWhen } from '../lib/when.js'
import { useLiveTransit } from './SouthIndianChart.jsx'
import AvTransitCard from './AvTransitCard.jsx'

const dms = (d) => `${Math.floor(d)}°${String(Math.floor((d % 1) * 60)).padStart(2, '0')}′`
const SLOW = ['Saturn', 'Jupiter', 'Rahu', 'Ketu']

/** இன்றைய கோச்சார பலன்: live transit from the janma rasi, Saturn / Jupiter status, சந்திராஷ்டமம். */
export default function GocharaSection({ chart, lang = 'ta' }) {
  const transit = useLiveTransit(true)
  const rep = useMemo(() => gocharaReport(chart, transit, { age: chart.utc ? Math.floor((Date.now() - Date.parse(chart.utc)) / 31557600000) : null }), [chart, transit])
  const [changes, setChanges] = useState(null)
  const [ashtama, setAshtama] = useState(null)
  const cs = rep?.chandrashtamaSign
  useEffect(() => {
    let live = true
    nextSignChanges().then((c) => live && setChanges(c)).catch(() => {})
    return () => { live = false }
  }, [])
  useEffect(() => {
    if (cs == null) return undefined
    let live = true
    moonInSign(cs, new Date(), 62).then((w) => live && setAshtama(w)).catch(() => {})
    return () => { live = false }
  }, [cs])

  if (!Number.isInteger(chart?.positions?.Moon?.sign)) return null
  const P = (p) => planetName(lang, p)
  const pct = rep ? Math.round((rep.score / 9) * 100) : 0

  return (
    <section id="sec-gochara" className="result-block gochara">
      <div className="go-head">
        <div>
          <h2 className="result-title">இன்றைய கோச்சார பலன்</h2>
          <p className="hint">ஜென்ம ராசி <b>{signName(lang, chart.positions.Moon.sign)}</b>-லிருந்து இப்போதைய கிரக சஞ்சாரம் · {transit ? <><i className="live-dot" /> {fmtWhen(transit.at)} (live)</> : 'கணிக்கிறது…'}</p>
        </div>
        {rep && (
          <div className="go-score" style={{ '--pct': pct }} aria-label={`9-ல் ${rep.score} கிரகங்கள் சாதகம்`}>
            <div><b>{rep.score}<small>/9</small></b><span>சாதகம்</span></div>
          </div>
        )}
      </div>

      {rep && (
        <>
          <div className="go-alerts">
            {rep.alerts.map((a) => <span key={a.key} className={`go-alert ${a.tone}`}>{a.tone === 'good' ? '✅' : a.tone === 'bad' ? '⚠️' : 'ℹ️'} {a.text}</span>)}
          </div>

          <div className="go-grid">
            {rep.rows.map((r) => {
              const ch = changes?.[r.planet]
              return (
                <div key={r.planet} className={`go-card ${r.good ? 'good' : 'bad'}`}>
                  <div className="go-card-top">
                    <b>{P(r.planet)}{r.retro && r.planet !== 'Rahu' && r.planet !== 'Ketu' ? <em className="go-retro"> (வ)</em> : null}</b>
                    <span className={`go-badge ${r.good ? 'good' : 'bad'}`}>{r.good ? 'சாதகம்' : 'கவனம்'}</span>
                  </div>
                  <div className="go-pos">
                    <span className="go-house">{r.house}</span>
                    <span>{signName(lang, r.sign)} {dms(r.degree)}<small>ராசிக்கு {r.house}-ம் இடம்{r.fromLagna ? ` · லக்னத்துக்கு ${r.fromLagna}` : ''}</small></span>
                  </div>
                  <p>{r.note}</p>
                  {ch && <small className={`go-next${SLOW.includes(r.planet) ? ' slow' : ''}`}>➜ {signs[ch.to]} {r.planet === 'Moon' || r.planet === 'Sun' || r.planet === 'Mercury' ? fmtWhen(ch.at) : fmtDay(ch.at)}</small>}
                </div>
              )
            })}
          </div>

          <div className="go-ashtama">
            <h3>🌙 சந்திராஷ்டம நாட்கள் <small>(சந்திரன் {signName(lang, rep.chandrashtamaSign)} ராசியில் – அடுத்த 2 மாதம்)</small></h3>
            {!ashtama ? <p className="hint">கணிக்கிறது…</p> : (
              <ul>
                {ashtama.map((w) => (
                  <li key={w.start} className={w.now ? 'now' : ''}>{w.now && <b>இப்போது · </b>}{fmtWhen(w.start)} <span>→</span> {fmtWhen(w.end)}</li>
                ))}
              </ul>
            )}
          </div>
          <AvTransitCard chart={chart} />
          <p className="go-foot">கோச்சாரம் பொதுப் பலன் மட்டும்; நடப்பு தசா புத்தியும் ஜாதக பலமும் சேர்த்துப் பார்க்க வேண்டும். <b>(வ)</b> = வக்ரம். ➜ = அடுத்த ராசி மாற்றம்.</p>
        </>
      )}
    </section>
  )
}
