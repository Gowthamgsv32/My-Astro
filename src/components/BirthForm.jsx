import { useState } from 'react'
import { LANGS } from '../lib/i18n.js'
import { formatOffset, localToUtc, offsetMinutesAt, timeZoneFor } from '../lib/time.js'

// Sample city-centre places used when the online place search is unavailable.
const locationChoices = [
  { name: 'Kotagiri, Tamil Nadu, India', lat: 11.42, lon: 76.86 },
  { name: 'Ooty (Udhagamandalam), Tamil Nadu, India', lat: 11.4102, lon: 76.695 },
  { name: 'Coimbatore, Tamil Nadu, India', lat: 11.0168, lon: 76.9558 },
  { name: 'Chennai, Tamil Nadu, India', lat: 13.0827, lon: 80.2707 },
  { name: 'Dharmapuri, Tamil Nadu, India', lat: 12.1211, lon: 78.1582 },
  { name: 'Erode, Tamil Nadu, India', lat: 11.341, lon: 77.7172 },
  { name: 'Madurai, Tamil Nadu, India', lat: 9.9252, lon: 78.1198 },
]

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const THIS_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: THIS_YEAR + 10 - 1900 + 1 }, (_, i) => THIS_YEAR + 10 - i)
const pad = (n) => String(n).padStart(2, '0')

export const emptyBirthForm = {
  name: '', gender: 'male', year: '', month: '', day: '', hour: '', minute: '', ampm: 'AM',
  placeText: '', place: null, placeStatus: '', offset: '+05:30', lang: 'ta',
}

/** Form fields → { date: 'YYYY-MM-DD', time: 'HH:MM' }, or null if incomplete. */
export function birthDateTime(f) {
  if (!f.year || !f.month || !f.day || f.hour === '' || f.minute === '') return null
  let h = +f.hour % 12
  if (f.ampm === 'PM') h += 12
  return { date: `${f.year}-${pad(f.month)}-${pad(f.day)}`, time: `${pad(h)}:${pad(f.minute)}` }
}

/** Stored dob / time ('YYYY-MM-DD', 'HH:MM') → form fields. */
export function formFieldsFrom(dob, time) {
  const [y, m, d] = (dob || '').split('-')
  const [hh, mm] = (time || '').split(':')
  const h = hh === undefined || hh === '' ? null : +hh
  return {
    year: y || '', month: m ? String(+m) : '', day: d ? String(+d) : '',
    hour: h == null ? '' : String(h % 12 || 12), minute: mm === undefined ? '' : String(+mm), ampm: h != null && h >= 12 ? 'PM' : 'AM',
  }
}

export function placeFromItem(item) {
  const lat = Number(item.lat), lon = Number(item.lon)
  return { name: item.name, lat, lon, tz: item.tz || timeZoneFor(lat, lon) }
}

function ClearableInput({ value, onChange, onClear, ...rest }) {
  return (
    <div className="clearable">
      <input value={value} onChange={onChange} {...rest} />
      {value && <button type="button" className="clear" aria-label="Clear" onClick={onClear}>×</button>}
    </div>
  )
}

export default function BirthForm({ form, setForm, onGenerate, busy, notify }) {
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const daysInMonth = form.year && form.month ? new Date(Date.UTC(+form.year, +form.month, 0)).getUTCDate() : 31

  const choosePlace = (item) => {
    const place = placeFromItem(item)
    setResults([])
    setForm((f) => ({ ...f, placeText: place.name, place, placeStatus: '' }))
  }

  // Geocoding only happens on an explicit search (button or Enter); nothing is sent while typing.
  const search = async () => {
    const q = form.placeText.trim()
    if (q.length < 3) return notify('குறைந்தது 3 எழுத்துகள் Type செய்யவும்', true)
    setSearching(true)
    setResults([])
    let status = ''
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&q=${encodeURIComponent(q)}`, { headers: { Accept: 'application/json' } })
      if (!r.ok) throw Error('Place service unavailable')
      const items = (await r.json()).map((x) => ({ name: x.display_name, lat: x.lat, lon: x.lon }))
      if (items.length) setResults(items)
      else status = 'இடம் கிடைக்கவில்லை. ஊர் + மாவட்டம் + நாடு சேர்த்து முயற்சிக்கவும்.'
    } catch {
      const matches = locationChoices.filter((x) => x.name.toLowerCase().includes(q.toLowerCase()))
      if (matches.length) {
        setResults(matches)
        status = 'Online search unavailable. கீழே உள்ள இடங்களில் ஒன்றைத் தேர்வு செய்யலாம்.'
      } else {
        status = 'இணையச் சேவை கிடைக்கவில்லை. பிறகு மீண்டும் முயற்சிக்கவும்.'
      }
    } finally {
      setSearching(false)
    }
    setForm((f) => ({ ...f, placeStatus: status }))
  }

  // Time zone line under the place: zone name and the offset in force at the birth time.
  const bt = birthDateTime(form)
  let tzLine = ''
  if (form.place?.tz) {
    const at = bt ? localToUtc(bt.date, bt.time, form.place.tz) : new Date()
    tzLine = `${form.place.tz} · UTC${formatOffset(offsetMinutesAt(form.place.tz, at))}${bt ? '' : ' (இன்று)'}`
  }

  const submit = (e) => {
    e.preventDefault()
    onGenerate()
  }

  return (
    <form className="birth-card" onSubmit={submit}>
      <h2 className="birth-title"><span aria-hidden="true">☼</span> பிறப்பு விவரங்கள்</h2>

      <label className="field-label" htmlFor="bf-name">பெயர்</label>
      <ClearableInput id="bf-name" value={form.name} onChange={set('name')} onClear={() => setForm((f) => ({ ...f, name: '' }))} placeholder="பெயர்" />

      <span className="field-label">பாலினம்</span>
      <div className="radios" role="radiogroup" aria-label="பாலினம்">
        <label><input type="radio" name="gender" value="male" checked={form.gender === 'male'} onChange={set('gender')} /> ஆண்</label>
        <label><input type="radio" name="gender" value="female" checked={form.gender === 'female'} onChange={set('gender')} /> பெண்</label>
      </div>

      <span className="field-label">பிறந்த தேதி</span>
      <div className="triple">
        <select aria-label="Year" value={form.year} onChange={set('year')}>
          <option value="">ஆண்டு</option>
          {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
        <select aria-label="Month" value={form.month} onChange={set('month')}>
          <option value="">மாதம்</option>
          {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
        </select>
        <select aria-label="Day" value={form.day} onChange={set('day')}>
          <option value="">நாள்</option>
          {Array.from({ length: daysInMonth }, (_, i) => <option key={i} value={i + 1}>{pad(i + 1)}</option>)}
        </select>
      </div>

      <span className="field-label">பிறந்த நேரம்</span>
      <div className="triple">
        <select aria-label="Hour" value={form.hour} onChange={set('hour')}>
          <option value="">மணி</option>
          {Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{pad(i + 1)}</option>)}
        </select>
        <select aria-label="Minute" value={form.minute} onChange={set('minute')}>
          <option value="">நிமிடம்</option>
          {Array.from({ length: 60 }, (_, i) => <option key={i} value={i}>{pad(i)}</option>)}
        </select>
        <select aria-label="AM / PM" value={form.ampm} onChange={set('ampm')}>
          <option value="AM">AM</option>
          <option value="PM">PM</option>
        </select>
      </div>

      <label className="field-label" htmlFor="bf-place">பிறந்த இடம்</label>
      <div className="place-row">
        <ClearableInput
          id="bf-place"
          value={form.placeText}
          placeholder="ஊர், மாவட்டம் (உதா: Dharmapuri, Tamil Nadu)"
          autoComplete="off"
          onChange={(e) => {
            const placeText = e.target.value
            setResults([])
            setForm((f) => ({ ...f, placeText, place: null, placeStatus: '' }))
          }}
          onClear={() => { setResults([]); setForm((f) => ({ ...f, placeText: '', place: null, placeStatus: '' })) }}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); search() } }}
        />
        <button type="button" className="search-btn" onClick={search} disabled={searching}>{searching ? '…' : '🔎 தேடு'}</button>
      </div>
      {results.length > 0 && (
        <div className="place-results" role="listbox">
          {results.map((item, i) => <button key={i} type="button" className="place-choice" onClick={() => choosePlace(item)}>{item.name}</button>)}
        </div>
      )}
      {form.placeStatus && <p className="hint">{form.placeStatus}</p>}
      {form.place && (
        <p className="hint place-ok">
          ✓ {form.place.lat.toFixed(4)}°, {form.place.lon.toFixed(4)}° {tzLine && <>• நேர மண்டலம்: {tzLine}</>}
        </p>
      )}
      {form.place && !form.place.tz && (
        <label className="field-label">UTC Offset<input value={form.offset} onChange={set('offset')} placeholder="+05:30" /></label>
      )}

      <label className="field-label" htmlFor="bf-lang">மொழி</label>
      <select id="bf-lang" value={form.lang} onChange={set('lang')}>
        {LANGS.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
      </select>

      <div className="generate-row">
        <button type="submit" className="generate" disabled={busy}>{busy ? 'கணக்கிடுகிறது…' : 'ஜாதகத்தை உருவாக்குங்கள்'}</button>
      </div>
    </form>
  )
}
