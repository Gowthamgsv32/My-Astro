import { useState } from 'react'
import { moonStarAt, nakshatras } from '../lib/astro.js'
import { ADAIPPU_GROUPS, adaippuMonths } from '../lib/veeduAdaippu.js'
import { localToUtc } from '../lib/time.js'
import { DateSelects, TimeSelects, birthDateTime } from './fields.jsx'

// இறந்தால் வீடு அடைப்பு: the Moon's star at the time of death → months the house is kept closed.
const ZONE = 'Asia/Kolkata'
const FMT = new Intl.DateTimeFormat('ta-IN', { timeZone: ZONE, day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true })
const fmt = (iso) => (iso ? FMT.format(new Date(iso)) : '—')

export default function VeeduAdaippuCard() {
  const [form, setForm] = useState({ year: '', month: '', day: '', hour: '', minute: '', ampm: 'AM' })
  const [res, setRes] = useState(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const run = async () => {
    const dt = birthDateTime(form)
    if (!dt) return setErr('தேதி, நேரம் இரண்டையும் தேர்வு செய்யவும்.')
    setErr(''); setBusy(true)
    try {
      setRes(await moonStarAt(localToUtc(dt.date, dt.time, ZONE)))
    } catch (e) {
      setErr(e.message)
    } finally {
      setBusy(false)
    }
  }

  const m = res ? adaippuMonths(res.nakshatra) : 0
  return (
    <section className="veedu-card">
      <h3>🏠 இறந்தால் வீடு அடைப்பு – நட்சத்திரப்படி</h3>
      <p className="hint">இறந்த தேதியும் நேரமும் (இந்திய நேரம்) கொடுத்தால், அந்நேர நட்சத்திரமும் வீடு அடைப்புக் காலமும் வரும்.</p>
      <div className="veedu-form">
        <DateSelects form={form} setForm={setForm} idPrefix="Death " />
        <TimeSelects form={form} setForm={setForm} idPrefix="Death " />
        <button type="button" className="primary" onClick={run} disabled={busy}>{busy ? 'கணக்கிடுகிறது…' : 'கணக்கிடு'}</button>
      </div>
      {err && <p className="today-msg">{err}</p>}
      {res && (
        <div className={`veedu-result${m ? ' closed' : ''}`}>
          <div>நட்சத்திரம்: <b>{nakshatras[res.nakshatra]}</b> <small>({fmt(res.start)} முதல் {fmt(res.end)} வரை)</small></div>
          <div className="veedu-verdict">{m ? <>வீடு அடைப்பு: <b>{m} மாதம்</b></> : <>இந்த நட்சத்திரத்திற்கு வீடு அடைப்பு <b>இல்லை</b></>}</div>
        </div>
      )}
      <ul className="veedu-table">
        {ADAIPPU_GROUPS.map(([months, naks]) => (
          <li key={months} className={res && m === months ? 'on' : ''}><span>{months} மாதம்</span>{naks.map((n) => nakshatras[n]).join(', ')}</li>
        ))}
        <li className={res && !m ? 'on' : ''}><span>இல்லை</span>மற்ற நட்சத்திரங்கள்</li>
      </ul>
    </section>
  )
}
