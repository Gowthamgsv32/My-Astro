import { useEffect, useState } from 'react'
import { panchangNow } from '../lib/astro.js'
import { nakName, pick, signName } from '../lib/i18n.js'
import { TAMIL_MONTHS, TAMIL_YEARS, WEEKDAYS, YOGAS } from '../lib/tables.js'
import { karanaLabel, tithiLabel } from './BasicDetails.jsx'
import { fmtTime, fmtWhen } from '../lib/when.js'
import { amirthaWindow } from '../lib/health.js'

const LOC_KEY = 'astro.todayLoc'
const CHENNAI = { lat: 13.0827, lon: 80.2707, timeZone: 'Asia/Kolkata', label: 'சென்னை' }
// Quick choices for today's panchangam.
const TODAY_PLACES = [
  CHENNAI,
  { lat: 12.1211, lon: 78.1582, timeZone: 'Asia/Kolkata', label: 'தர்மபுரி' },
  { lat: 11.353, lon: 76.7959, timeZone: 'Asia/Kolkata', label: 'குன்னூர்' },
  { lat: 11.4102, lon: 76.695, timeZone: 'Asia/Kolkata', label: 'ஊட்டி' },
]
const readLoc = () => { try { return JSON.parse(localStorage.getItem(LOC_KEY)) || CHENNAI } catch { return CHENNAI } }

/** Today's panchangam for a saved location (Chennai by default), refreshed every minute. */
export function useTodayPanchang(on = true) {
  const [loc, setLoc] = useState(readLoc)
  const [p, setP] = useState(null)
  useEffect(() => {
    if (!on) return undefined
    let live = true
    const tick = () => panchangNow(loc).then((r) => live && setP(r)).catch(() => {})
    tick()
    const id = setInterval(tick, 60000)
    return () => { live = false; clearInterval(id) }
  }, [loc, on])
  return { loc, setLoc, p }
}

/** சந்திராஷ்டமம்: people whose birth star is the 17th star back from the Moon's star (Moon in their 8th sign). */
export const ashtamaStar = (moonNak) => (moonNak + 27 - 16) % 27
const ashtamaSign = (nak, pada) => (Math.floor((nak * 4 + pada - 1) / 9) + 12 - 7) % 12

/** Card: today's panchangam with ராகு காலம், எமகண்டம், குளிகை, live every minute. */
export default function TodayPanchang({ lang = 'ta', today, onMore }) {
  const own = useTodayPanchang(!today)
  const { loc, setLoc, p } = today || own
  const [msg, setMsg] = useState('')

  const useMine = () => {
    if (!navigator.geolocation) { setMsg('இந்த browser-ல் இடம் கண்டறிய முடியாது'); return }
    setMsg('இடம் கண்டறிகிறது…')
    navigator.geolocation.getCurrentPosition((g) => {
      const l = { lat: +g.coords.latitude.toFixed(4), lon: +g.coords.longitude.toFixed(4), label: 'என் இடம்' }
      localStorage.setItem(LOC_KEY, JSON.stringify(l)); setLoc(l); setMsg('')
    }, () => setMsg('இட அனுமதி கிடைக்கவில்லை – சென்னை நேரம் காட்டப்படுகிறது'), { timeout: 10000 })
  }
  const pickPlace = (label) => {
    const l = TODAY_PLACES.find((x) => x.label === label)
    if (!l) return
    if (l === CHENNAI) localStorage.removeItem(LOC_KEY); else localStorage.setItem(LOC_KEY, JSON.stringify(l))
    setLoc(l); setMsg('')
  }

  const T = (iso) => fmtTime(iso, p?.zone)
  const until = (iso) => (iso ? `${fmtWhen(iso, p?.zone)} வரை` : '')
  // "start முதல் end வரை" for the running tithi / star / yoga / karana.
  const span = (k) => <>{p.starts?.[k] && <>{fmtWhen(p.starts[k], p.zone)} முதல்<br /></>}{until(p.ends[k])}</>
  const kalams = p ? [['ராகு காலம்', p.rahu, 'rahu'], ['எமகண்டம்', p.yama, 'yama'], ['குளிகை', p.kuligai, 'kuli'], ...(p.durmuhurtham || []).map((k, i) => [`துர்முகூர்த்தம்${p.durmuhurtham.length > 1 ? ' ' + (i + 1) : ''}`, k, 'durm'])] : []
  const nowBad = kalams.find(([, k]) => k[2])

  return (
    <section className="today-card" aria-label="இன்றைய பஞ்சாங்கம்">
      <div className="today-head">
        <div>
          <p className="today-eyebrow"><i className="live-dot" /> இன்றைய பஞ்சாங்கம் ·{' '}
            <select className="today-place" aria-label="இடம்" value={loc.label} onChange={(e) => pickPlace(e.target.value)}>
              {TODAY_PLACES.map((x) => <option key={x.label} value={x.label}>{x.label}</option>)}
              {!TODAY_PLACES.some((x) => x.label === loc.label) && <option value={loc.label}>{loc.label}</option>}
            </select>
          </p>
          <h3>{p ? <>{pick(lang, WEEKDAYS[p.weekday])} <span>· {pick(lang, TAMIL_MONTHS[p.tamilMonth])} {p.tamilDay}, {pick(lang, TAMIL_YEARS[p.tamilYear])}</span></> : 'கணிக்கிறது…'}</h3>
        </div>
        <div className="today-loc">
          <button type="button" onClick={useMine}>📍 என் இடம்</button>
        </div>
      </div>
      {msg && <p className="today-msg">{msg}</p>}
      {p && (
        <>
          {nowBad && <div className="today-now">⏳ இப்போது <b>{nowBad[0]}</b> – {T(nowBad[1][1])} வரை. சுப காரியங்களைத் தள்ளி வைக்கவும்.</div>}
          <div className="today-grid">
            <div><span>திதி</span><b>{tithiLabel(lang, p.tithi)}</b><small>{span('tithi')}</small></div>
            <div><span>நட்சத்திரம்</span><b>{nakName(lang, p.nakshatra)}</b><small>{span('nakshatra')}</small></div>
            <div><span>யோகம்</span><b>{pick(lang, YOGAS[p.yoga])}</b><small>{span('yoga')}</small></div>
            <div><span>கரணம்</span><b>{karanaLabel(lang, p.karana)}</b><small>{span('karana')}</small></div>
            <div className="sun"><span>🌅 சூரிய உதயம்</span><b>{T(p.sunrise)}</b></div>
            <div className="sun"><span>🌇 அஸ்தமனம்</span><b>{T(p.sunset)}</b></div>
            <div className="ashtama"><span>சந்திராஷ்டமம்</span><b>{nakName(lang, ashtamaStar(p.nakshatra))}</b><small>{until(p.ends.nakshatra)}{p.ends.nakshatra ? ` · பின்பு ${nakName(lang, ashtamaStar((p.nakshatra + 1) % 27))}` : ''} · {signName(lang, ashtamaSign(p.nakshatra, p.pada))} ராசி</small></div>
          </div>
          <div className="today-kalam">
            {kalams.map(([name, k, cls]) => (
              <div key={name} className={`${cls}${k[2] ? ' on' : ''}`}><span>{name}</span><b>{T(k[0])} – {T(k[1])}</b></div>
            ))}
            {(() => { const a = amirthaWindow(p.nakshatra, p.sunrise); if (!a) return null; const on = Date.now() >= +a.from && Date.now() < +a.to; return <div className={`abhi${on ? ' on' : ''}`} title={`${nakName(lang, p.nakshatra)}: உதயத்திலிருந்து ${a.n[0]}–${a.n[1]} நாழிகை`}><span>💊 அமிர்த நாழிகை (மருந்து)</span><b>{T(a.from.toISOString())} – {T(a.to.toISOString())}</b></div> })()}
            {p.abhijit && <div className={`abhi${p.abhijit[2] ? ' on' : ''}`}><span>✨ அபிஜித் முகூர்த்தம்</span><b>{T(p.abhijit[0])} – {T(p.abhijit[1])}</b></div>}
          </div>
          {onMore && <button type="button" className="today-more" onClick={onMore}>⏱ இன்றைய ஓரை · 🪔 முகூர்த்த நாள் தேடல் →</button>}
        </>
      )}
    </section>
  )
}
