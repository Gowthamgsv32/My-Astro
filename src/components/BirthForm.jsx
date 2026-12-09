import { useState } from 'react'

// Sample city-centre places used when the online place search is unavailable.
const locationChoices = [
  { name: 'Kotagiri, Tamil Nadu, India', lat: 11.42, lon: 76.86 },
  { name: 'Ooty (Udhagamandalam), Tamil Nadu, India', lat: 11.4102, lon: 76.695 },
  { name: 'Coimbatore, Tamil Nadu, India', lat: 11.0168, lon: 76.9558 },
  { name: 'Chennai, Tamil Nadu, India', lat: 13.0827, lon: 80.2707 },
  { name: 'Erode, Tamil Nadu, India', lat: 11.341, lon: 77.7172 },
  { name: 'Madurai, Tamil Nadu, India', lat: 9.9252, lon: 78.1198 },
]

export function placeStatusFor(place) {
  return `✓ ${place.name} • ${place.lat.toFixed(5)}°, ${place.lon.toFixed(5)}° (coordinates saved internally)`
}

export default function BirthForm({ form, setForm, onCalculate, onSaveCustomer, notify }) {
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const choosePlace = (item) => {
    const place = { name: item.name, lat: Number(item.lat), lon: Number(item.lon) }
    setResults([])
    setForm((f) => ({ ...f, placeText: place.name, place, placeStatus: placeStatusFor(place) }))
  }

  // Geocoding only happens on an explicit search click; nothing is sent while typing.
  const search = async () => {
    const q = form.placeText.trim()
    if (q.length < 3) return notify('குறைந்தது 3 எழுத்துகள் Type செய்யவும்', true)
    setSearching(true)
    setResults([])
    setForm((f) => ({ ...f, placeStatus: 'Searching places...' }))
    let status
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=6&q=${encodeURIComponent(q)}`, { headers: { Accept: 'application/json' } })
      if (!r.ok) throw Error('Place service unavailable')
      const items = (await r.json()).map((x) => ({ name: x.display_name, lat: x.lat, lon: x.lon }))
      if (items.length) {
        setResults(items)
        status = 'கீழே சரியான ஊரை Click செய்யவும்.'
      } else {
        status = 'இடம் கிடைக்கவில்லை. ஊர் + மாவட்டம் + நாடு சேர்த்து முயற்சிக்கவும்.'
      }
    } catch {
      const matches = locationChoices.filter((x) => x.name.toLowerCase().includes(q.toLowerCase()))
      if (matches.length) {
        setResults(matches)
        status = 'Online search unavailable. கீழே உள்ள sample city-centre இடங்களில் ஒன்றைத் தேர்வு செய்யலாம்.'
      } else {
        status = 'இணையச் சேவை கிடைக்கவில்லை. பிறகு மீண்டும் முயற்சிக்கவும்.'
      }
    } finally {
      setSearching(false)
    }
    setForm((f) => ({ ...f, placeStatus: status }))
  }

  return (
    <article>
      <h2>புதிய ஜாதகம்</h2>
      <label>வாடிக்கையாளர் பெயர்<input value={form.name} onChange={set('name')} placeholder="பெயர்" /></label>
      <label>பிறந்த தேதி<input type="date" value={form.dob} onChange={set('dob')} /></label>
      <label>பிறந்த நேரம்<input type="time" value={form.time} onChange={set('time')} /></label>
      <label>UTC Offset<input value={form.offset} onChange={set('offset')} placeholder="+05:30" /></label>
      <label>பிறந்த இடம் / Birth Place
        <input
          value={form.placeText}
          placeholder="உதா: Kotagiri, Tamil Nadu"
          autoComplete="off"
          onChange={(e) => {
            const placeText = e.target.value
            setResults([])
            setForm((f) => ({ ...f, placeText, place: null, placeStatus: 'Search Place அழுத்தி சரியான ஊரைத் தேர்வு செய்யவும்.' }))
          }}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); search() } }}
        />
      </label>
      <div className="actions"><button type="button" onClick={search} disabled={searching}>🔎 Search Place</button></div>
      <div className="place-results" role="status">
        {results.map((item, i) => <button key={i} type="button" className="place-choice" onClick={() => choosePlace(item)}>{item.name}</button>)}
      </div>
      <p id="placeStatus" className="hint">{form.placeStatus}</p>
      <div className="actions">
        <button className="primary" onClick={onCalculate}>Automatic Calculate</button>
        <button onClick={onSaveCustomer}>Save Customer</button>
      </div>
      <p className="hint">இடத்தைத் தேர்ந்தெடுத்தால் latitude/longitude பின்னணியில் சேமிக்கப்படும். இணையம் தேவை. துல்லியமான Swiss Ephemeris Lahiri கணக்கீட்டிற்கு Python Backend (server.py) இயக்கவும்; இல்லையெனில் browser-ல் தோராயமாகக் கணக்கிடப்படும்.</p>
    </article>
  )
}
