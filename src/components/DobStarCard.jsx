import { useState } from 'react'
import { nakshatras, panchangOnDate, signs } from '../lib/astro.js'
import { MONTH_NO, MONTH_TA, dobStar, refinedStar } from '../lib/dobStar.js'
import { rasiOf } from '../lib/porutham.js'
import { DateSelects } from './fields.jsx'

// பிறந்த தேதியைக் கொண்டு நட்சத்திரம், ராசி அறிதல் – the PDF's hand method, step by step,
// beside the exact Swiss Ephemeris answer for the same date.

const TITHI = ['பிரதமை', 'துவிதியை', 'திருதியை', 'சதுர்த்தி', 'பஞ்சமி', 'சஷ்டி', 'சப்தமி', 'அஷ்டமி', 'நவமி', 'தசமி', 'ஏகாதசி', 'துவாதசி', 'திரயோதசி', 'சதுர்த்தசி']
/** Method tithi 1..30 → name. */
const tithiName = (t) => (t === 15 ? 'பௌர்ணமி' : t === 30 ? 'அமாவாசை' : `${t < 15 ? 'வளர்பிறை' : 'தேய்பிறை'} ${TITHI[(t - 1) % 15]}`)
const pad = (n) => String(n).padStart(2, '0')

export default function DobStarCard() {
  const [form, setForm] = useState({ year: '', month: '', day: '' })
  const [res, setRes] = useState(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const run = async () => {
    if (!form.year || !form.month || !form.day) return setErr('ஆண்டு, மாதம், நாள் தேர்வு செய்யவும்.')
    setErr(''); setBusy(true)
    try {
      const ds = `${form.year}-${pad(form.month)}-${pad(form.day)}`
      const pc = await panchangOnDate(ds)
      setRes({ ds, s: dobStar(ds, pc.sunNak), pc })
    } catch (e) {
      setErr(e.message)
    } finally {
      setBusy(false)
    }
  }

  const s = res?.s, pc = res?.pc
  const rf = s ? refinedStar(pc.sunSign * 30 + pc.sunDeg, s.t) : null
  const deg = (x) => `${signs[Math.floor(x / 30)]} ${Math.floor(x % 30)}°`
  const exactT = pc ? pc.tithi + 1 : null
  const tOk = s && exactT === s.t
  const nOk = s && pc.nakshatra === rf.nak
  const near = (a, b, n) => Math.min((a - b + n) % n, (b - a + n) % n) <= 1

  return (
    <section className="dob-star">
      <h3>🔢 பிறந்த தேதியிலிருந்து நட்சத்திரம் – எளிய கணிதம்</h3>
      <p className="hint">பிறந்த நேரம் தெரியாதபோது தேதியை மட்டும் வைத்து திதி, நட்சத்திரம், ராசியை மனக்கணக்கில் அறியும் முறை (தகவல்: GRV). கீழே துல்லியக் கணக்கும் ஒப்பிடப்படும்.</p>
      <div className="dob-form">
        <DateSelects form={form} setForm={setForm} idPrefix="Dob " />
        <button type="button" className="primary" onClick={run} disabled={busy}>{busy ? 'கணக்கிடுகிறது…' : 'கணக்கிடு'}</button>
      </div>
      {err && <p className="today-msg">{err}</p>}
      {s && (
        <>
          <ol className="dob-steps">
            <li>பிறந்த வருடம் ÷ 19 → மீதி: <b>{s.y}</b> ÷ 19 = {Math.floor(s.y / 19)}, மீதி <b>{s.rem}</b></li>
            <li>மீதி × 11: {s.rem} × 11 = <b>{s.times}</b></li>
            <li>மாத எண் கூட்டுக ({MONTH_TA[s.m - 1]} = {MONTH_NO[s.m - 1]}): {s.times} + {s.mno} = <b>{s.times + s.mno}</b></li>
            <li>பிறந்த தேதி கூட்டுக: {s.times + s.mno} + {s.d} = <b>{s.sum}</b></li>
            <li>÷ 30 → மீதி = திதி: {s.sum} ÷ 30 = {s.quotient}, மீதி <b>{s.sum % 30}</b>{s.sum % 30 === 0 ? ' (0 → 30)' : ''} → <b>{tithiName(s.t)}</b> (திதி {s.t})</li>
            <li>அன்று சூரியன் நின்ற நட்சத்திரம் <b>{nakshatras[pc.sunNak]}</b> (சூரியன் {signs[pc.sunSign]} {Math.floor(pc.sunDeg) + 1}-வது பாகை) + {s.add} நட்சத்திரம்{s.skip ? ` (திதி ${s.t} − ${s.skip}: ஒவ்வொரு 10 திதிக்கும் 1 குறைவு)` : ''} → <b>{nakshatras[s.nak]}</b></li>
            <li className="dob-refine">திருத்தம் (சூரிய பாகையுடன்): சந்திரன் ≈ சூரியன் {deg(pc.sunSign * 30 + pc.sunDeg)} + ({s.t} × 12° − 6°) = <b>{deg(rf.moon)}</b> → <b>{nakshatras[rf.nak]}</b></li>
          </ol>
          <div className="dob-compare">
            <div className="dob-col">
              <span>PDF முறை</span>
              <b>{tithiName(s.t)}</b>
              <b>{nakshatras[s.nak]}</b>
              <small>ராசி: {signs[rasiOf(s.nak, 0)]}{rasiOf(s.nak, 0) !== rasiOf(s.nak, 3) ? ` / ${signs[rasiOf(s.nak, 3)]}` : ''}</small>
            </div>
            <div className="dob-col refine">
              <span>திருத்திய முறை</span>
              <b>{tithiName(s.t)}</b>
              <b>{nakshatras[rf.nak]}</b>
              <small>ராசி: {signs[rf.sign]}</small>
            </div>
            <div className="dob-col exact">
              <span>துல்லியக் கணக்கு (சூரிய உதயத்தில்)</span>
              <b className={tOk ? 'ok' : near(exactT, s.t, 30) ? 'near' : 'off'}>{tithiName(exactT)}</b>
              <b className={nOk ? 'ok' : near(pc.nakshatra, rf.nak, 27) ? 'near' : 'off'}>{nakshatras[pc.nakshatra]}</b>
              <small>ராசி: {signs[pc.moonSign]}</small>
            </div>
          </div>
          <p className="hint">{tOk && nOk ? '✓ இந்தத் தேதிக்கு திருத்திய முறையும் துல்லியக் கணக்கும் ஒன்றாக உள்ளன.' : 'எளிய கணிதம் ஓர் அண்ணளவு. நேரம் தெரிந்தால் ஜாதகம் tab-ல் துல்லியமாகக் கணக்கிடவும்.'} 1940–2035 தேதிகளில் சோதனை: திதி சரியாக ~53%, ±1-க்குள் ~98%; நட்சத்திரம் – PDF முறையில் ±1-க்குள் ~75%, திருத்திய முறையில் சரியாக ~54%, ±1-க்குள் ~98%. சந்திரன் ஒரு நாளில் நட்சத்திரம் மாறலாம் – பிறந்த நேரத்தைப் பொறுத்து முன் / பின் நட்சத்திரமும் வரலாம்.</p>
        </>
      )}
    </section>
  )
}
