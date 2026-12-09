import { useState } from 'react'
import { formatOffset, localToUtc, offsetMinutesAt, timeZoneFor } from '../lib/time.js'

// Shared birth-detail inputs used by the horoscope form and the porutham page.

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

export function ClearableInput({ value, onChange, onClear, ...rest }) {
  return (
    <div className="clearable">
      <input value={value} onChange={onChange} {...rest} />
      {value && <button type="button" className="clear" aria-label="Clear" onClick={onClear}>×</button>}
    </div>
  )
}

export function DateSelects({ form, setForm, idPrefix = '' }) {
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const daysInMonth = form.year && form.month ? new Date(Date.UTC(+form.year, +form.month, 0)).getUTCDate() : 31
  return (
    <div className="triple">
      <select aria-label={`${idPrefix}Year`} value={form.year} onChange={set('year')}>
        <option value="">ஆண்டு</option>
        {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
      </select>
      <select aria-label={`${idPrefix}Month`} value={form.month} onChange={set('month')}>
        <option value="">மாதம்</option>
        {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
      </select>
      <select aria-label={`${idPrefix}Day`} value={form.day} onChange={set('day')}>
        <option value="">நாள்</option>
        {Array.from({ length: daysInMonth }, (_, i) => <option key={i} value={i + 1}>{pad(i + 1)}</option>)}
      </select>
    </div>
  )
}

export function TimeSelects({ form, setForm, idPrefix = '' }) {
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  return (
    <div className="triple">
      <select aria-label={`${idPrefix}Hour`} value={form.hour} onChange={set('hour')}>
        <option value="">மணி</option>
        {Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{pad(i + 1)}</option>)}
      </select>
      <select aria-label={`${idPrefix}Minute`} value={form.minute} onChange={set('minute')}>
        <option value="">நிமிடம்</option>
        {Array.from({ length: 60 }, (_, i) => <option key={i} value={i}>{pad(i)}</option>)}
      </select>
      <select aria-label={`${idPrefix}AM / PM`} value={form.ampm} onChange={set('ampm')}>
        <option value="AM">AM</option>
        <option value="PM">PM</option>
      </select>
    </div>
  )
}

/** Birthplace input with explicit search (button or Enter), result list and time-zone line. */
export function PlaceField({ form, setForm, notify, id }) {
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [status, setStatus] = useState('')

  const choose = (item) => {
    const place = placeFromItem(item)
    setResults([])
    setStatus('')
    setForm((f) => ({ ...f, placeText: place.name, place }))
  }

  // Geocoding only happens on an explicit search; nothing is sent while typing.
  const search = async () => {
    const q = form.placeText.trim()
    if (q.length < 3) return notify('குறைந்தது 3 எழுத்துகள் Type செய்யவும்', true)
    setSearching(true)
    setResults([])
    setStatus('')
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&q=${encodeURIComponent(q)}`, { headers: { Accept: 'application/json' } })
      if (!r.ok) throw Error('Place service unavailable')
      const items = (await r.json()).map((x) => ({ name: x.display_name, lat: x.lat, lon: x.lon }))
      if (items.length) setResults(items)
      else setStatus('இடம் கிடைக்கவில்லை. ஊர் + மாவட்டம் + நாடு சேர்த்து முயற்சிக்கவும்.')
    } catch {
      const matches = locationChoices.filter((x) => x.name.toLowerCase().includes(q.toLowerCase()))
      if (matches.length) {
        setResults(matches)
        setStatus('Online search unavailable. கீழே உள்ள இடங்களில் ஒன்றைத் தேர்வு செய்யலாம்.')
      } else {
        setStatus('இணையச் சேவை கிடைக்கவில்லை. பிறகு மீண்டும் முயற்சிக்கவும்.')
      }
    } finally {
      setSearching(false)
    }
  }

  const bt = birthDateTime(form)
  let tzLine = ''
  if (form.place?.tz) {
    const at = bt ? localToUtc(bt.date, bt.time, form.place.tz) : new Date()
    tzLine = `${form.place.tz} · UTC${formatOffset(offsetMinutesAt(form.place.tz, at))}${bt ? '' : ' (இன்று)'}`
  }

  return (
    <>
      <div className="place-row">
        <ClearableInput
          id={id}
          value={form.placeText}
          placeholder="ஊர், மாவட்டம் (உதா: Dharmapuri, Tamil Nadu)"
          autoComplete="off"
          onChange={(e) => {
            const placeText = e.target.value
            setResults([])
            setStatus('')
            setForm((f) => ({ ...f, placeText, place: null }))
          }}
          onClear={() => { setResults([]); setStatus(''); setForm((f) => ({ ...f, placeText: '', place: null })) }}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); search() } }}
        />
        <button type="button" className="search-btn" onClick={search} disabled={searching}>{searching ? '…' : '🔎 தேடு'}</button>
      </div>
      {results.length > 0 && (
        <div className="place-results" role="listbox">
          {results.map((item, i) => <button key={i} type="button" className="place-choice" onClick={() => choose(item)}>{item.name}</button>)}
        </div>
      )}
      {status && <p className="hint">{status}</p>}
      {form.place && (
        <p className="hint place-ok">✓ {form.place.lat.toFixed(4)}°, {form.place.lon.toFixed(4)}° {tzLine && <>• நேர மண்டலம்: {tzLine}</>}</p>
      )}
      {form.place && !form.place.tz && (
        <label className="field-label">UTC Offset<input value={form.offset || '+05:30'} onChange={(e) => setForm((f) => ({ ...f, offset: e.target.value }))} placeholder="+05:30" /></label>
      )}
    </>
  )
}
