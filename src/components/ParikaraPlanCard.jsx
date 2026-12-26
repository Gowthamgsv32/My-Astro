import { useEffect, useMemo, useState } from 'react'
import { nakshatras, sunriseDays } from '../lib/astro.js'
import { nextDates, parikaraPlan } from '../lib/parikaraPlan.js'

const CHENNAI = { lat: 13.0827, lon: 80.2707, timeZone: 'Asia/Kolkata' }
const readLoc = () => { try { return JSON.parse(localStorage.getItem('astro.todayLoc')) || CHENNAI } catch { return CHENNAI } }
const dmy = (d) => (d ? d.split('-').reverse().join('-') : '—')
const WD = ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி']

/** பரிகாரத் திட்டம்: ஒவ்வொரு கர்மப் புள்ளிக்கும் கோவில், விளக்கு, அடுத்த சரியான நாள். */
export default function ParikaraPlanCard({ chart }) {
  const items = useMemo(() => parikaraPlan(chart), [chart])
  const [dates, setDates] = useState([])
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    let live = true
    sunriseDays(new Date().toISOString().slice(0, 10), 62, readLoc()).then((d) => live && setDates(nextDates(items, d))).catch(() => {})
    return () => { live = false }
  }, [items])
  const wd = (d) => (d ? WD[new Date(d + 'T12:00:00').getDay()] : '')
  const lines = items.map((x, i) => `${i + 1}. ${x.what}${x.lamp ? ` – ${x.lamp}` : ''}${x.star != null ? ` (${nakshatras[x.star]} நட்சத்திர நாளில்)` : x.when?.label ? ` (${x.when.label})` : ''}${dates[i] ? ` – அடுத்து ${dmy(dates[i])}` : ''}`)
  const copy = async () => { try { await navigator.clipboard.writeText(['பரிகாரத் திட்டம்', ...lines, '', 'வழிபாட்டு முறை: 27 தீபம், கோவிலை வலம் வருதல், அன்னதானம் – நாளில் ஒன்றாவது செய்யவும்.'].join('\n')); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { /* blocked */ } }
  if (!items.length) return null
  return (
    <details id="k-plan" className="nt-card parikara-plan" open>
      <summary><b>🛕 பரிகாரத் திட்டம் – கர்மப் புள்ளி → கோவில் → சரியான நாள்</b> ({items.length})</summary>
      <ol>
        {items.map((x, i) => (
          <li key={x.id}>
            <b>{x.what}</b>{x.star != null && <> – <i>{nakshatras[x.star]}</i></>}
            <br /><small>காரணம்: {x.why}</small>
            {x.lamp && <><br /><small>🪔 {x.lamp}</small></>}
            {x.when && <><br /><small>📅 {x.star != null ? `${nakshatras[x.star]} நட்சத்திர நாள்` : x.when.label}: <b>{dates[i] ? `${dmy(dates[i])} (${wd(dates[i])})` : 'கணக்கிடுகிறது…'}</b></small></>}
          </li>
        ))}
      </ol>
      <p className="hint">முறை: பிறந்த திதிக்கு எதிர் பட்சத்தின் அதே திதியில் திதிக் கோவில்; பிறந்த நாமயோகம் வரும் நாளில் யோக தேவதை; கரண விலங்குக்குரிய தெய்வம்; முடக்கு, சூன்யாதிபதி, வைநாசிகம், அவயோகி, யோகி, மாந்தி – இவை நின்ற நட்சத்திரக் கோவிலில், சந்திரன் அந்த நட்சத்திரத்தில் வரும் நாளில். கோவிலில் 27 தீபம், வலம் வருதல், அன்னதானம் சேர்த்துச் செய்யலாம்.</p>
      <button type="button" className="secondary" onClick={copy}>{copied ? 'Copy ஆனது ✓' : '📋 வாடிக்கையாளருக்கு Copy'}</button>
    </details>
  )
}
