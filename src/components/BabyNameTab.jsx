import { useState } from 'react'
import { calculateChart, names, nakshatras, signs } from '../lib/astro.js'
import { PADA_LETTERS, letterForms, nameFits } from '../lib/nameStar.js'
import NameStarCard from './NameStarCard.jsx'
import { ClearableInput, DateSelects, PlaceField, TimeSelects, birthDateTime, formFieldsFrom, placeFromItem } from './fields.jsx'

// குழந்தை பெயர் எழுத்து: birth details → நட்சத்திரம் பாதம் → the letters a name should start with,
// from the same "பெயரின் முதல் எழுத்து – நட்சத்திரம்" table used for பெயர் பொருத்தம்.

const empty = { name: '', year: '', month: '', day: '', hour: '', minute: '', ampm: 'AM', placeText: '', place: null, offset: '+05:30' }
const STAR_LORDS = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury']
const SIGN_LORDS = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter']
const PADA_SPAN = 360 / 108
const NEAR_MIN = 30 // warn when the birth time is this close to a பாதம் change
const FIT = {
  pada: ['good', '✓ பாத எழுத்து – மிகப் பொருத்தம்'],
  star: ['average', '✓ அதே நட்சத்திரத்தின் வேறு பாத எழுத்து – பொருந்தும்'],
  none: ['bad', '✗ இந்த நட்சத்திர எழுத்து அல்ல'],
}
const padaName = (i) => `${nakshatras[Math.floor(i / 4) % 27]} ${(i % 4) + 1}`
const padaLetter = (i) => PADA_LETTERS[Math.floor(i / 4) % 27][i % 4]

/** Minutes from the birth to the start / end of the பாதம், from the Moon's speed. */
function padaEdges(moon) {
  const idx = Math.floor(moon.longitude / PADA_SPAN)
  const perMin = (moon.speed || 13.2) / 1440
  return { idx, since: (moon.longitude - idx * PADA_SPAN) / perMin, until: ((idx + 1) * PADA_SPAN - moon.longitude) / perMin }
}

export default function BabyNameTab({ hidden, customers, mainForm, notify }) {
  const [form, setForm] = useState(empty)
  const [res, setRes] = useState(null)
  const [busy, setBusy] = useState(false)
  const [check, setCheck] = useState('')
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const loadCustomer = (id) => {
    const c = customers.find((x) => x.id === id)
    if (!c) return
    const place = c.lat != null && c.lon != null ? placeFromItem({ name: c.birthPlace, lat: c.lat, lon: c.lon, tz: c.tz }) : null
    setForm({ ...empty, name: c.name || '', ...formFieldsFrom(c.dob, c.time), placeText: c.birthPlace || '', place, offset: c.offset || '+05:30' })
  }
  const fromMain = () => {
    const { name, year, month, day, hour, minute, ampm, placeText, place, offset } = mainForm
    setForm({ name, year, month, day, hour, minute, ampm, placeText, place, offset })
  }
  const mainReady = mainForm && birthDateTime(mainForm) && mainForm.place

  const run = async () => {
    const bt = birthDateTime(form)
    if (!bt) return notify('பிறந்த தேதி, நேரத்தை முழுமையாகத் தேர்வு செய்யவும்.', true)
    if (!form.place) return notify('பிறந்த இடத்தைத் தேடி தேர்வு செய்யவும்.', true)
    setBusy(true)
    try {
      const chart = await calculateChart({ ...bt, tz: form.place.tz, offset: form.offset, lat: form.place.lat, lon: form.place.lon })
      const nak = chart.panchang.nakshatra, pada = chart.panchang.pada
      setRes({ name: form.name, nak, pada, rasi: chart.positions.Moon.sign, edges: padaEdges(chart.positions.Moon), when: `${bt.date.split('-').reverse().join('-')} ${chart.birthTime || bt.time}`, place: chart.birthPlace || form.placeText })
      setTimeout(() => document.getElementById('baby-result')?.scrollIntoView({ behavior: 'smooth' }), 50)
    } catch (e) {
      notify(e.message, true)
    } finally {
      setBusy(false)
    }
  }

  const letters = res ? PADA_LETTERS[res.nak] : []
  const main = res ? letters[res.pada] : ''
  const others = res ? letters.map((l, p) => ({ l, p })).filter((x) => x.p !== res.pada && letterForms(x.l).join() !== letterForms(main).join()) : []
  const near = res && (res.edges.since < NEAR_MIN ? { side: 'prev', min: res.edges.since, idx: res.edges.idx - 1 + 108 } : res.edges.until < NEAR_MIN ? { side: 'next', min: res.edges.until, idx: res.edges.idx + 1 } : null)
  const checks = check.split(/[,\n]/).map((s) => s.trim()).filter(Boolean)

  const shareText = () => res && [
    `👶 குழந்தை பெயர் எழுத்து${res.name ? ` – ${res.name}` : ''}`,
    `பிறப்பு: ${res.when}${res.place ? `, ${res.place}` : ''}`,
    `நட்சத்திரம்: ${nakshatras[res.nak]} ${res.pada + 1}-ம் பாதம் • ராசி: ${signs[res.rasi]}`,
    `பெயர் தொடங்க வேண்டிய எழுத்து: ${letterForms(main).join(', ')}`,
    others.length ? `அதே நட்சத்திர மற்ற எழுத்துக்கள்: ${others.map((o) => letterForms(o.l).join('/')).join(', ')}` : '',
  ].filter(Boolean).join('\n')
  const copy = async () => { try { await navigator.clipboard.writeText(shareText()); notify('நகலெடுக்கப்பட்டது') } catch { notify('நகலெடுக்க முடியவில்லை', true) } }

  return (
    <section id="babyname" className={`tab${hidden ? ' hidden' : ''}`}>
      <div className="birth-card person-card baby-card">
        <h2 className="birth-title">👶 குழந்தை பெயர் எழுத்து</h2>
        <p className="hint">பிறந்த தேதி, நேரம், இடம் கொடுத்தால் குழந்தையின் நட்சத்திரம், பாதம் கணக்கிட்டு, பெயர் எந்த எழுத்தில் தொடங்கலாம் என்று காட்டும்.</p>
        <div className="baby-load">
          {mainReady && <button type="button" onClick={fromMain}>ஜாதகம் tab விவரத்தை எடு</button>}
          {customers.length > 0 && (
            <select value="" onChange={(e) => loadCustomer(e.target.value)} aria-label="Baby Customer">
              <option value="">Saved Customer…</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.name} {c.dob ? `(${c.dob})` : ''}</option>)}
            </select>
          )}
        </div>
        <label className="field-label" htmlFor="bn-name">குழந்தை / பெற்றோர் குறிப்பு (விருப்பம்)</label>
        <ClearableInput id="bn-name" value={form.name} onChange={set('name')} onClear={() => setForm((f) => ({ ...f, name: '' }))} placeholder="உதா: ராஜா – ஆண் குழந்தை" />
        <span className="field-label">பிறந்த தேதி</span>
        <DateSelects form={form} setForm={setForm} idPrefix="Baby " />
        <span className="field-label">பிறந்த நேரம்</span>
        <TimeSelects form={form} setForm={setForm} idPrefix="Baby " />
        <span className="field-label">பிறந்த இடம்</span>
        <PlaceField id="bn-place" form={form} setForm={setForm} notify={notify} />
        <div className="generate-row">
          <button type="button" className="generate" onClick={run} disabled={busy}>{busy ? 'கணக்கிடுகிறது…' : 'பெயர் எழுத்து காண்க'}</button>
        </div>
      </div>

      <NameStarCard notify={notify} />

      {res && (
        <article id="baby-result" className="result-card baby-result">
          <h2 className="result-title">பெயர் எழுத்து{res.name ? ` – ${res.name}` : ''}</h2>
          <table className="details-table">
            <tbody>
              <tr><th>பிறப்பு</th><td>{res.when}{res.place ? ` · ${res.place}` : ''}</td></tr>
              <tr><th>நட்சத்திரம்</th><td><b>{nakshatras[res.nak]}</b> – {res.pada + 1}-ம் பாதம் <small>(அதிபதி: {names[STAR_LORDS[res.nak % 9]]})</small></td></tr>
              <tr><th>ராசி</th><td><b>{signs[res.rasi]}</b> <small>(அதிபதி: {names[SIGN_LORDS[res.rasi]]})</small></td></tr>
            </tbody>
          </table>

          <div className="baby-main">
            <span className="baby-label">பெயர் தொடங்க வேண்டிய எழுத்து</span>
            <div className="baby-letters">{letterForms(main).map((l) => <b key={l}>{l}</b>)}</div>
            <small>{nakshatras[res.nak]} {res.pada + 1}-ம் பாதத்தின் எழுத்து “{main}” – இதன் நெடில் / ஒத்த ஒலி எழுத்துக்களும் கொடுக்கப்பட்டுள்ளன.</small>
          </div>

          {others.length > 0 && (
            <div className="baby-others">
              <span className="baby-label">இரண்டாம் தேர்வு – அதே நட்சத்திரத்தின் மற்ற பாத எழுத்துக்கள்</span>
              <div className="ns-chips">
                {others.map((o) => <span key={o.p} className="baby-chip"><b>{letterForms(o.l).join(' / ')}</b><small>{o.p + 1}-ம் பாதம்</small></span>)}
              </div>
            </div>
          )}

          {near && (
            <p className="baby-warn">⚠ பிறந்த நேரம் பாதம் மாறும் நேரத்திலிருந்து சுமார் {Math.max(1, Math.round(near.min))} நிமிடம் மட்டுமே {near.side === 'prev' ? 'பின்னால்' : 'முன்னால்'}. நேரம் சிறிது மாறினால் {padaName(near.idx)} ஆகலாம் – அப்போது எழுத்து “{padaLetter(near.idx)}”. பிறந்த நேரத்தைச் சரியாக உறுதி செய்யவும்.</p>
          )}

          <div className="baby-check">
            <label className="field-label" htmlFor="bn-check">வைக்க நினைக்கும் பெயர்களைச் சரிபார்க்க (கமாவால் பிரிக்கவும், தமிழில்)</label>
            <ClearableInput id="bn-check" value={check} onChange={(e) => setCheck(e.target.value)} onClear={() => setCheck('')} placeholder="உதா: சுதன், லலிதா, சேகர்" />
            {checks.length > 0 && (
              <ul className="baby-fit">
                {checks.map((n) => {
                  const f = nameFits(n, res.nak, res.pada)
                  return <li key={n} className={f ? FIT[f][0] : ''}><b>{n}</b><span>{f ? FIT[f][1] : 'முதல் எழுத்து தமிழில் இருக்க வேண்டும்'}</span></li>
                })}
              </ul>
            )}
          </div>

          <p className="hint">பாத எழுத்தில் தொடங்கும் பெயர் முதல் தேர்வு; கிடைக்காவிட்டால் அதே நட்சத்திரத்தின் மற்ற பாத எழுத்துக்களைப் பயன்படுத்தலாம். எழுத்துக்கள் “பெயரின் முதல் எழுத்து – நட்சத்திரம்” அட்டவணைப்படி; குடும்ப மரபுப்படி பெயர் சூட்டலாம்.</p>
          <div className="actions">
            <button type="button" onClick={copy}>📋 நகல்</button>
            <button type="button" className="rx-wa" onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(shareText())}`, '_blank', 'noopener')}>WhatsApp</button>
          </div>
        </article>
      )}
    </section>
  )
}
