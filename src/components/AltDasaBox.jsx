import { useMemo, useState } from 'react'
import { planetName } from '../lib/i18n.js'
import { fmtDay } from '../lib/when.js'
import { YOGINI, ashtottariApplies, ashtottariDasa, runningAt, yoginiDasa } from '../lib/altDasa.js'

const N = (p) => planetName('ta', p)
const yName = (x) => (x.name ? `${x.name} (${N(x.lord)})` : N(x.lord))

/** யோகினி தசை and அஷ்டோத்தரி தசை – alternate dasa systems beside விம்சோத்தரி. */
export default function AltDasaBox({ chart }) {
  const moon = chart?.positions?.Moon?.longitude
  const [kind, setKind] = useState('yogini')
  const data = useMemo(() => {
    if (moon == null || !chart?.utc) return null
    return { yogini: yoginiDasa(moon, chart.utc), ashtottari: ashtottariDasa(moon, chart.utc) }
  }, [moon, chart?.utc])
  const applies = useMemo(() => (chart ? ashtottariApplies(chart) : []), [chart])
  if (!data) return null
  const tz = chart.timeZone
  const d = data[kind]
  const now = Date.now()
  const { m, s } = runningAt(d.list, now)
  const birth = +new Date(chart.utc)
  const age = (iso) => Math.max(0, (+new Date(iso) - birth) / (365.25 * 86400000))
  const bal = d.list[0]
  const balYears = (+new Date(bal.end) - birth) / (365.25 * 86400000)
  return (
    <div id="jg-altdasa" className="gp-box">
      <h3>மாற்று தசா முறைகள் – யோகினி, அஷ்டோத்தரி</h3>
      <div className="jg-tabs" role="tablist">
        <button type="button" className={kind === 'yogini' ? 'on' : ''} onClick={() => setKind('yogini')}>யோகினி தசை (36 ஆண்டு)</button>
        <button type="button" className={kind === 'ashtottari' ? 'on' : ''} onClick={() => setKind('ashtottari')}>அஷ்டோத்தரி தசை (108 ஆண்டு)</button>
      </div>
      {m && (
        <div className={`ad-now ${m.good === false ? 'bad' : m.good ? 'good' : ''}`}>
          <b>இப்போது: {yName(m)} தசை</b>{s && <> · {yName(s)} புக்தி ({fmtDay(s.start, tz)} – {fmtDay(s.end, tz)})</>}
          {m.palan && <div>{m.palan}</div>}
        </div>
      )}
      <p className="hint">பிறப்பில் இருப்பு: {yName(bal)} தசை {balYears.toFixed(2)} ஆண்டு மீதம்.</p>
      {kind === 'ashtottari' && (
        <p className={`hint ${applies.length ? 'ad-ok' : ''}`}>
          {applies.length
            ? `இந்த ஜாதகத்துக்கு அஷ்டோத்தரி பொருந்தும்: ${applies.join('; ')}.`
            : 'பராசரர் விதிப்படி இந்த ஜாதகத்துக்கு அஷ்டோத்தரி முதன்மை முறை அல்ல (ராகு லக்னாதிபதிக்குக் கேந்திர / திரிகோணத்தில் இல்லை; பட்சம் – பகல் / இரவு பொருத்தமும் இல்லை). ஒப்பீட்டுக்கு மட்டும் பாருங்கள்.'}
        </p>
      )}
      <ol className="ad-list">
        {d.list.filter((x) => age(x.end) > 0 && age(x.start) < 100).map((x) => {
          const on = x === m
          return (
            <li key={x.start} className={on ? 'on' : +new Date(x.end) < now ? 'past' : ''}>
              <details open={on}>
                <summary>
                  <b>{yName(x)}</b> · {x.years} ஆ · {fmtDay(x.start, tz)} – {fmtDay(x.end, tz)} <small>(வயது {Math.floor(age(x.start))}–{Math.floor(age(x.end))})</small>
                </summary>
                {x.palan && <p className={x.good ? 'good' : 'bad'}>{x.palan}</p>}
                <ul>
                  {x.subs.map((y) => (
                    <li key={y.start} className={y === s ? 'on' : ''}>{yName(y)} புக்தி: {fmtDay(y.start, tz)} – {fmtDay(y.end, tz)}</li>
                  ))}
                </ul>
              </details>
            </li>
          )
        })}
      </ol>
      {kind === 'yogini'
        ? <p className="hint">யோகினி: ஜன்ம நட்சத்திர எண்ணுடன் 3 கூட்டி 8-ஆல் வகுத்த மீதி – 1 மங்களா … 0 சங்கடா. சுப யோகினிகள்: {YOGINI.filter((y) => y.good).map((y) => y.name).join(', ')}. விம்சோத்தரி பலனை உறுதிப்படுத்த இதைப் பயன்படுத்தலாம்.</p>
        : <p className="hint">அஷ்டோத்தரி: திருவாதிரை முதல் நட்சத்திரக் குழுக்கள் – சூரியன் 6, சந்திரன் 15, செவ்வாய் 8, புதன் 17, சனி 10, குரு 19, ராகு 12, சுக்கிரன் 21 ஆண்டுகள் (கேது இல்லை).</p>}
    </div>
  )
}
