import { useEffect, useMemo, useState } from 'react'
import { sunriseDays } from '../lib/astro.js'
import { EVENTS, findMuhurtham } from '../lib/muhurtham.js'
import { WEDDING_DAY_RULES } from '../lib/nadiMarriage.js'
import { nakName, pick, planetName, signName } from '../lib/i18n.js'
import { TAMIL_MONTHS, WEEKDAYS, YOGAS } from '../lib/tables.js'
import { taraLabel } from '../lib/nakshatraWorship.js'
import { tithiLabel } from './BasicDetails.jsx'
import { fmtTime } from '../lib/when.js'

const todayIn = (tz) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())

/** முகூர்த்த நாள் தேடல்: good days for an event in the coming weeks, optionally for the loaded chart. */
export default function MuhurthamFinder({ loc, chart, lang = 'ta' }) {
  const [event, setEvent] = useState('marriage')
  const [range, setRange] = useState(90)
  const [mine, setMine] = useState(true)
  const [days, setDays] = useState(null)
  const tz = loc?.timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata'
  const lat = loc?.lat, lon = loc?.lon

  useEffect(() => {
    let live = true
    setDays(null)
    sunriseDays(todayIn(tz), range, { lat, lon, timeZone: tz }).then((d) => live && setDays(d)).catch(() => live && setDays([]))
    return () => { live = false }
  }, [tz, lat, lon, range])

  const pNak = chart?.panchang && mine ? chart.panchang.nakshatra : null
  const pMoon = chart?.positions?.Moon?.sign
  const found = useMemo(() => {
    if (!days) return null
    return findMuhurtham(days, event, pNak == null ? null : { nakshatra: pNak, moonSign: pMoon })
  }, [days, event, pNak, pMoon])
  const T = (iso) => fmtTime(iso, tz)

  return (
    <section className="muhurtham" aria-label="முகூர்த்த நாள் தேடல்">
      <div className="mu-head">
        <h3>🪔 முகூர்த்த நாள் தேடல்</h3>
        <p className="hint">திதி, நட்சத்திரம், கிழமை, யோகம், தமிழ் மாதம் பார்த்து வரும் நல்ல நாட்கள் · {loc?.label || 'சென்னை'} நேரம்</p>
      </div>
      <div className="mu-events" role="radiogroup" aria-label="நிகழ்ச்சி">
        {Object.entries(EVENTS).map(([k, e]) => (
          <button key={k} type="button" role="radio" aria-checked={event === k} className={event === k ? 'on' : ''} onClick={() => setEvent(k)}>{e.icon} {e.label}</button>
        ))}
      </div>
      <div className="mu-opts">
        <label>காலம்
          <select value={range} onChange={(e) => setRange(+e.target.value)}>
            {[30, 60, 90, 180].map((n) => <option key={n} value={n}>அடுத்த {n} நாட்கள்</option>)}
          </select>
        </label>
        {chart?.panchang && (
          <label className="mu-mine"><input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} /> {chart.name || 'ஜாதகர்'} ({nakName(lang, chart.panchang.nakshatra)}, {signName(lang, chart.positions.Moon.sign)}) – தாரா பலம், சந்திராஷ்டமம் சேர்த்து</label>
        )}
      </div>
      {event === 'marriage' && (
        <details className="mu-rules">
          <summary>திருமண நாள் விதிகள் – நாடி நூல் [{WEDDING_DAY_RULES.length}]</summary>
          <ol>{WEDDING_DAY_RULES.map((r) => <li key={r}>{r}</li>)}</ol>
        </details>
      )}
      {!found ? <p className="hint">நாட்களைக் கணிக்கிறது…</p> : !found.length ? <p className="mu-empty">இந்தக் காலத்தில் எல்லா விதிகளும் பொருந்தும் நாள் இல்லை – காலத்தை நீட்டிப் பாருங்கள்.</p> : (
        <>
          <p className="mu-count"><b>{found.length}</b> நல்ல நாட்கள் · ★ அதிகம் = அதிக பொருத்தம்</p>
          <ol className="mu-list">
            {found.map((d) => (
              <li key={d.date} className={`mu-day s${d.stars5}`}>
                <div className="mu-date">
                  <b>{d.date.slice(8, 10)}</b>
                  <span>{new Date(d.date + 'T12:00:00Z').toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' })}</span>
                  <small>{pick(lang, WEEKDAYS[d.weekday])}</small>
                </div>
                <div className="mu-body">
                  <div className="mu-top"><span className="mu-stars" aria-label={`${d.stars5} / 5`}>{'★'.repeat(d.stars5)}<i>{'★'.repeat(5 - d.stars5)}</i></span><small>{pick(lang, TAMIL_MONTHS[d.tamilMonth])} {d.tamilDay}</small></div>
                  <p><b>{nakName(lang, d.star)}</b> · {tithiLabel(lang, d.rise.tithi)} · {pick(lang, YOGAS[d.rise.yoga])} யோகம்</p>
                  <p className="mu-times">
                    {d.hora && <span className="ok">✓ {planetName(lang, d.hora.lord)} ஓரை {T(d.hora.start)} – {T(d.hora.end)}</span>}
                    <span className="no">ராகு காலம் {T(d.rahu[0])}–{T(d.rahu[1])}</span>
                    <span className="no">எமகண்டம் {T(d.yama[0])}–{T(d.yama[1])}</span>
                  </p>
                  {(d.tara || d.why.length > 0) && <p className="mu-why">{d.tara ? `${taraLabel(d.tara)} · ` : ''}{d.why.join(' · ')}</p>}
                </div>
              </li>
            ))}
          </ol>
        </>
      )}
      <p className="go-foot">இவை பஞ்சாங்க சுத்தி பார்த்த நாட்கள் மட்டும். லக்ன சுத்தி, இருவர் ஜாதகப் பொருத்தம், குடும்ப வழக்கம் பார்த்து ஜோதிடர் இறுதி நேரத்தை உறுதி செய்ய வேண்டும்.</p>
    </section>
  )
}
