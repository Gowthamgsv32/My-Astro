import { useEffect, useRef, useState } from 'react'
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
  { name: 'Puducherry (Pondicherry), India', lat: 11.9416, lon: 79.8083 },
  { name: 'Karaikal, Puducherry, India', lat: 10.9254, lon: 79.838 },
  { name: 'Salem, Tamil Nadu, India', lat: 11.6643, lon: 78.146 },
  { name: 'Tiruchirappalli (Trichy), Tamil Nadu, India', lat: 10.7905, lon: 78.7047 },
  { name: 'Thanjavur, Tamil Nadu, India', lat: 10.787, lon: 79.1378 },
  { name: 'Kumbakonam, Tamil Nadu, India', lat: 10.9617, lon: 79.3881 },
  { name: 'Tirunelveli, Tamil Nadu, India', lat: 8.7139, lon: 77.7567 },
  { name: 'Vellore, Tamil Nadu, India', lat: 12.9165, lon: 79.1325 },
  { name: 'Kanchipuram, Tamil Nadu, India', lat: 12.8342, lon: 79.7036 },
  { name: 'Krishnagiri, Tamil Nadu, India', lat: 12.5266, lon: 78.2141 },
  { name: 'Hosur, Tamil Nadu, India', lat: 12.7409, lon: 77.8253 },
  { name: 'Bengaluru, Karnataka, India', lat: 12.9716, lon: 77.5946 },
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

// Place suggestions while typing: Photon (OpenStreetMap data, made for type-ahead), biased to Tamil Nadu.
// If it is unreachable, one Nominatim search is made instead; the built-in list matches instantly.
const uniq = (a) => a.filter((x, i) => x && a.indexOf(x) === i)
async function suggestPlaces(q, signal) {
  try {
    const r = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=7&lat=11.5&lon=78.5`, { signal })
    if (!r.ok) throw Error('photon')
    return (await r.json()).features.map(({ properties: p, geometry: g }) => ({
      name: uniq([p.name, p.city, p.district, p.county, p.state, p.country]).join(', '),
      lat: g.coordinates[1], lon: g.coordinates[0],
    }))
  } catch (e) {
    if (e.name === 'AbortError') throw e
    const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&q=${encodeURIComponent(q)}`, { signal, headers: { Accept: 'application/json' } })
    if (!r.ok) throw Error('Place service unavailable')
    return (await r.json()).map((x) => ({ name: x.display_name, lat: x.lat, lon: x.lon }))
  }
}

/** Birthplace input: matching places drop down below it while typing; pick one with a tap or the arrow keys + Enter. */
export function PlaceField({ form, setForm, id }) {
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [status, setStatus] = useState('')
  const [hi, setHi] = useState(0)
  const typed = useRef(false)

  const choose = (item) => {
    const place = placeFromItem(item)
    typed.current = false
    setResults([])
    setStatus('')
    setForm((f) => ({ ...f, placeText: place.name, place }))
  }

  const q = form.placeText.trim()
  useEffect(() => {
    if (!typed.current || form.place || q.length < 3) { setResults([]); setSearching(false); return undefined }
    const local = locationChoices.filter((x) => x.name.toLowerCase().includes(q.toLowerCase()))
    setResults(local); setHi(0); setStatus('')
    const ctl = new AbortController()
    const t = setTimeout(async () => {
      setSearching(true)
      try {
        const online = await suggestPlaces(q, ctl.signal)
        const names = new Set(local.map((x) => x.name))
        const all = [...local, ...online.filter((x) => !names.has(x.name))]
        setResults(all)
        if (!all.length) setStatus('இடம் கிடைக்கவில்லை. ஊர் + மாவட்டம் சேர்த்து முயற்சிக்கவும்.')
      } catch (e) {
        if (e.name === 'AbortError') return
        if (!local.length) setStatus('இணையச் சேவை கிடைக்கவில்லை. பிறகு மீண்டும் முயற்சிக்கவும்.')
      } finally {
        if (!ctl.signal.aborted) setSearching(false)
      }
    }, 400)
    return () => { clearTimeout(t); ctl.abort() }
  }, [q, form.place])

  const onKeyDown = (e) => {
    if (!results.length) { if (e.key === 'Enter') e.preventDefault(); return }
    if (e.key === 'ArrowDown') { e.preventDefault(); setHi((h) => (h + 1) % results.length) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => (h - 1 + results.length) % results.length) }
    else if (e.key === 'Enter') { e.preventDefault(); choose(results[hi] || results[0]) }
    else if (e.key === 'Escape') setResults([])
  }

  const bt = birthDateTime(form)
  let tzLine = ''
  if (form.place?.tz) {
    const at = bt ? localToUtc(bt.date, bt.time, form.place.tz) : new Date()
    tzLine = `${form.place.tz} · UTC${formatOffset(offsetMinutesAt(form.place.tz, at))}${bt ? '' : ' (இன்று)'}`
  }

  return (
    <>
      <div className="place-row place-ac">
        <ClearableInput
          id={id}
          value={form.placeText}
          placeholder="ஊர் பெயரை type செய்யுங்கள் (உதா: Dharmapuri)"
          autoComplete="off"
          role="combobox"
          aria-expanded={results.length > 0}
          aria-autocomplete="list"
          onChange={(e) => {
            const placeText = e.target.value
            typed.current = true
            setStatus('')
            setForm((f) => ({ ...f, placeText, place: null }))
          }}
          onClear={() => { typed.current = false; setResults([]); setStatus(''); setForm((f) => ({ ...f, placeText: '', place: null })) }}
          onKeyDown={onKeyDown}
          onBlur={() => setTimeout(() => setResults([]), 200)}
        />
        {searching && <span className="place-spin" aria-label="தேடுகிறது" />}
        {results.length > 0 && (
          <div className="place-results place-drop" role="listbox">
            {results.map((item, i) => (
              <button key={i} type="button" role="option" aria-selected={i === hi} className={`place-choice${i === hi ? ' hi' : ''}`}
                onMouseDown={(e) => e.preventDefault()} onClick={() => choose(item)}>{item.name}</button>
            ))}
          </div>
        )}
      </div>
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
