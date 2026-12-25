import { useCallback, useEffect, useState } from 'react'
import { calculateChart } from '../lib/astro.js'
import { kpLords } from '../lib/kpSub.js'
import { planetName, signName } from '../lib/i18n.js'
import { SIGN_LORDS } from '../lib/tables.js'

const DAY_LORD = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']
const CHENNAI = { lat: 13.0827, lon: 80.2707, timeZone: 'Asia/Kolkata', label: 'சென்னை' }
const readLoc = () => { try { return JSON.parse(localStorage.getItem('astro.todayLoc')) || CHENNAI } catch { return CHENNAI } }

function local(d, tz) {
  const o = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map((x) => [x.type, x.value]))
  return { date: `${o.year}-${o.month}-${o.day}`, time: `${o.hour}:${o.minute}` }
}

/** கே.பி. ஆளும் கிரகங்கள் (Ruling Planets) – இந்த நிமிடம், சேமித்த ஊரில். */
export default function KpRulingCard({ lang }) {
  const [r, setR] = useState(null)
  const [err, setErr] = useState('')
  const run = useCallback(() => {
    const loc = readLoc(), tz = loc.timeZone || 'Asia/Kolkata', at = new Date()
    calculateChart({ ...local(at, tz), tz, lat: loc.lat, lon: loc.lon }).then((c) => {
      const L = kpLords(c.asc), M = kpLords(c.positions.Moon.longitude)
      const rows = [
        ['லக்ன நட்சத்திர அதிபதி', L.star], ['லக்ன ராசி அதிபதி', SIGN_LORDS[c.ascSign]], ['லக்ன உப அதிபதி', L.sub],
        ['சந்திர நட்சத்திர அதிபதி', M.star], ['சந்திர ராசி அதிபதி', SIGN_LORDS[c.positions.Moon.sign]], ['சந்திர உப அதிபதி', M.sub],
        ['கிழமை அதிபதி', DAY_LORD[c.panchang.weekday]],
      ]
      const count = {}
      rows.forEach(([, p]) => { count[p] = (count[p] || 0) + 1 })
      // ராகு / கேது: ஆளும் கிரகத்தின் ராசியில் இருந்தால் அதன் முகவராக
      const agents = ['Rahu', 'Ketu'].filter((n) => count[SIGN_LORDS[c.positions[n].sign]])
      const order = Object.keys(count).sort((a, b) => count[b] - count[a])
      setR({ at, loc, asc: c.ascSign, moon: c.positions.Moon.sign, rows, order, count, agents, retro: Object.keys(count).filter((p) => p !== 'Rahu' && p !== 'Ketu' && c.positions[p]?.speed < 0) })
      setErr('')
    }).catch((e) => setErr(e.message))
  }, [])
  useEffect(() => { run() }, [run])
  const P = (p) => planetName(lang, p)
  return (
    <details id="kp-ruling" className="nt-card" open>
      <summary><b>🕰️ ஆளும் கிரகங்கள் (Ruling Planets) – இந்த நிமிடம்</b>{r ? ` – ${r.order.slice(0, 4).map(P).join(', ')}` : ''}</summary>
      {err && <p className="error">{err}</p>}
      {r && <>
        <p className="hint">{r.at.toLocaleString('ta-IN', { timeZone: r.loc.timeZone || 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })} · {r.loc.label || 'சேமித்த ஊர்'} · லக்னம் {signName(lang, r.asc)}, சந்திரன் {signName(lang, r.moon)}</p>
        <table className="mini-table"><tbody>
          {r.rows.map(([k, p]) => <tr key={k}><td>{k}</td><td><b>{P(p)}</b>{r.retro.includes(p) && <small> (வக்ரம்)</small>}</td></tr>)}
        </tbody></table>
        <p><b>வலிமை வரிசை:</b> {r.order.map((p) => `${P(p)}${r.count[p] > 1 ? ` ×${r.count[p]}` : ''}`).join(' › ')}
          {r.agents.length > 0 && <> · <b>முகவர்:</b> {r.agents.map(P).join(', ')} (ஆளும் கிரக ராசியில்)</>}</p>
        <p className="hint">பிரசன்னம் / பிறப்பு நேரத் திருத்தம்: கேள்வி கேட்ட நிமிடத்தின் ஆளும் கிரகங்கள், சம்பந்தப்பட்ட பாவ உப அதிபதியின் நட்சத்திர / உப அதிபதியாக இருந்தால் காரியம் நடக்கும். வக்ர கிரகம் உள்ள ஆளும் கிரகத்தை நீக்கிப் பார்ப்பது வழக்கம்.</p>
        <button type="button" className="ghost" onClick={run}>↻ இப்போது மீண்டும்</button>
      </>}
    </details>
  )
}
