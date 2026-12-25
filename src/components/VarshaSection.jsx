import { useEffect, useState } from 'react'
import { nakshatras, signs } from '../lib/astro.js'
import { LORD_HOUSE, MUNTHA_PALAN, varshaphal } from '../lib/varsha.js'
import { TA } from '../lib/nutpam.js'
import SouthIndianChart from './SouthIndianChart.jsx'

const CHENNAI = { lat: 13.0827, lon: 80.2707, tz: 'Asia/Kolkata' }
const d = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit', timeZone: 'Asia/Kolkata' })

/** வருஷ பலன் (தாஜிக): இந்த வயதுக்கான வருஷ ஜாதகம், முந்தா, ஆண்டு அதிபதி, முத்த தசை. */
export default function VarshaSection({ chart, place }) {
  const pl = place && Number.isFinite(+place.lat) ? { lat: +place.lat, lon: +place.lon, tz: place.tz || 'Asia/Kolkata' } : CHENNAI
  const [age, setAge] = useState(null)
  const [r, setR] = useState(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    let live = true
    varshaphal(chart, pl, age).then((x) => live && (setR(x), setErr(''))).catch((e) => live && setErr(e.message))
    return () => { live = false }
  }, [chart, pl.lat, pl.lon, pl.tz, age]) // eslint-disable-line react-hooks/exhaustive-deps
  const now = Date.now()
  const curM = r?.mudda.find((m) => +new Date(m.start) <= now && now < +new Date(m.end))
  const mp = r && MUNTHA_PALAN[r.munthaHouse]
  return (
    <section id="sec-varsha" className="result-block varsha">
      <h2 className="result-title">📅 வருஷ பலன் (தாஜிக)</h2>
      <p className="hint">ஒவ்வொரு பிறந்தநாளிலும் சூரியன் பிறந்த பாகைக்குத் திரும்பும் நேரத்தின் ஜாதகம் – அந்த ஒரு வருடத்துக்கான பலன். தசா புக்தி, கோசாரத்துடன் சேர்த்துப் பாருங்கள்.</p>
      {err && <p className="error">{err}</p>}
      {!r ? <p>கணக்கிடுகிறது…</p> : <>
        <div className="varsha-nav">
          <button type="button" className="ghost" disabled={r.age <= 0} onClick={() => setAge(r.age - 1)}>◀ முந்தைய</button>
          <b>{r.age + 1}-ம் வயது வருடம்</b>
          <button type="button" className="ghost" onClick={() => setAge(r.age + 1)}>அடுத்த ▶</button>
        </div>
        <ul className="nt-list">
          <li><b>வருஷப் பிறப்பு:</b> {r.local.date.split('-').reverse().join('-')} {r.local.time} ({r.day ? 'பகல்' : 'இரவு'}) – அடுத்த பிறந்தநாள் வரை.</li>
          <li><b>வருஷ லக்னம்:</b> {signs[r.chart.ascSign]} · சந்திரன் {signs[r.chart.positions.Moon.sign]}, {nakshatras[Math.floor(r.chart.positions.Moon.longitude / (360 / 27))]}</li>
          <li className={`nt-${mp[0] === 'g' ? 'good' : 'warn'}`}><b>முந்தா:</b> {signs[r.muntha]} – வருஷ லக்னத்துக்கு {r.munthaHouse}-ம் இடம்: {mp[1]}</li>
          <li className="nt-good"><b>ஆண்டு அதிபதி (வருஷேஸ்வரன்):</b> {TA[r.lord]} – வருஷ ஜாதகத்தில் {r.lordHouse}-ம் இடம்: இந்த வருடம் {LORD_HOUSE[r.lordHouse]} விஷயங்கள் முன்னிலை பெறும். இந்த ஆண்டு {TA[r.lord]} வழிபாடு நல்லது.</li>
        </ul>
        <div className="varsha-grid">
          <SouthIndianChart chart={r.chart} center={['வருஷ', `${r.age + 1}-ம் வயது`]} />
          <div>
            <h4>பஞ்சாதிகாரிகள் <span className="nt-lock">🔒 ஜோதிடருக்கு மட்டும்</span></h4>
            <table className="mini-table astro-only"><thead><tr><td>அதிகாரி</td><td>கிரகம்</td><td>இடம்</td><td title="வருஷ லக்னப் பார்வை">பார்வை</td></tr></thead><tbody>
              {r.off.map((o) => <tr key={o.role} className={o.p === r.lord ? 'hl' : ''}><td>{o.role}</td><td>{TA[o.p]}</td><td>{o.house}-ல்</td><td>{o.aspect === 'f' ? 'நட்பு ✓' : o.aspect === 'e' ? 'பகை' : '—'}</td></tr>)}
            </tbody></table>
            <p className="hint astro-only">ஆண்டு அதிபதி: வருஷ லக்னத்தை நட்புப் பார்வை (3, 5, 9, 11) பார்க்கும் அதிகாரி முதலில், இல்லையெனில் பகைப் பார்வை (1, 4, 7, 10); பலர் இருந்தால் அதிக பலம் (உச்சம் / ஆட்சி / நட்பு + கேந்திரம்) பெற்றவர்; சந்திரன் தவிர. பஞ்சவர்கீய பலம் சேர்க்காத எளிய கணிப்பு.</p>
            {!r.day && r.chart.ascSign >= 9 && <p className="hint astro-only">கவனம்: இரவு வருஷப் பிறப்பில் மகரம் / கும்பம் / மீனம் லக்னத்துக்கு த்ரிராசிபதி நூல்களில் வேறுபடுகிறது (இங்கே சந்திரன் / புதன் / செவ்வாய்; சில மென்பொருள்கள் பகல் அதிபதியையே – செவ்வாய் / குரு / சந்திரன் – எடுக்கின்றன).</p>}
            <h4>முத்த தசை (360 நாள் விம்சோத்தரி – பிறப்பு இருப்பு விகிதத்துடன்)</h4>
            <table className="mini-table"><tbody>
              {r.mudda.map((m) => <tr key={m.p + m.start} className={m === curM ? 'hl' : ''}><td>{TA[m.p]}{m.part === 'balance' ? ' (இருப்பு)' : m.part === 'rest' ? ' (மீதி)' : ''}</td><td>{d(m.start)} – {d(m.end)}</td></tr>)}
            </tbody></table>
            {curM && <p className="hint">இப்போது {TA[curM.p]} முத்த தசை – அந்தக் கிரகம் வருஷ ஜாதகத்தில் {(r.chart.positions[curM.p].sign - r.chart.ascSign + 12) % 12 + 1}-ம் இடம்: {LORD_HOUSE[(r.chart.positions[curM.p].sign - r.chart.ascSign + 12) % 12 + 1]}.</p>}
          </div>
        </div>
        {!place?.lat && <p className="hint">பிறந்த ஊர் விவரம் இல்லை – சென்னை கணக்கு.</p>}
      </>}
    </section>
  )
}
