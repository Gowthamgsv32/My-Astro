import { useEffect, useMemo, useState } from 'react'
import { nakshatras, pakshiDay } from '../lib/astro.js'
import { fmtTime } from '../lib/when.js'
import { TN_DISTRICTS } from '../lib/districts.js'
import { birthPakshi, dayPlan, goodTimes, pakshaOf, starBird } from '../lib/pakshi/calc.js'
import { ACT_ICON, ACT_NAME, BIRDS, BIRD_ICON } from '../lib/pakshi/data.js'
import { COLOUR_PA, goodDirs } from '../lib/pakshi/karaka.js'
import { JATAKA } from '../lib/pakshi/palan.js'

const KEY = 'lt-district'
const TZ = 'Asia/Kolkata'
const TIER = ['👑 அரசில் அரசு', 'ஊணில் அரசு', 'அரசில் ஊண்', 'ஊணில் ஊண்', 'உத்தமம்', 'உத்தமம்']
const hourIST = (iso) => +new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', hourCycle: 'h23' }).format(new Date(iso))
const atIST = (d, h) => new Date(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T${String(h).padStart(2, '0')}:00:00+05:30`)

/** லாட்டரி அட்டைக்கான பஞ்சபட்சி: ஜாதகரின் நட்சத்திரப் பட்சி, பிறப்புப் பலன், மாவட்டப்படி உத்தம நேரம். */
export default function LottoPakshi({ chart, days, draws = [], hourLabel }) {
  const hasChart = Number.isFinite(chart?.lat) && Number.isFinite(chart?.lon)
  const [dist, setDistRaw] = useState(() => { try { return localStorage.getItem(KEY) || (hasChart ? 'chart' : 'சென்னை') } catch { return 'சென்னை' } })
  const setDist = (v) => { setDistRaw(v); try { localStorage.setItem(KEY, v) } catch { /* ignore */ } }
  const loc = useMemo(() => {
    if (dist === 'chart' && hasChart) return { lat: chart.lat, lon: chart.lon, timeZone: TZ, label: 'ஜாதக ஊர்' }
    const d = TN_DISTRICTS.find((x) => x[0] === dist) || TN_DISTRICTS.find((x) => x[0] === 'சென்னை')
    return { lat: d[1], lon: d[2], timeZone: TZ, label: d[0] }
  }, [dist, hasChart, chart?.lat, chart?.lon])

  const p = chart?.panchang
  const pk = p && Number.isInteger(p.tithi) ? pakshaOf(p.tithi) : null
  const bird = pk && Number.isInteger(p.nakshatra) ? starBird(p.nakshatra, pk) : null
  const bp = useMemo(() => { try { return chart ? birthPakshi(chart) : null } catch { return null } }, [chart])

  const dayKey = days.map((d) => d.toDateString()).join('|')
  const [plans, setPlans] = useState(null)
  useEffect(() => {
    if (bird == null) return undefined
    let live = true
    Promise.all(days.map((d) => pakshiDay(loc, atIST(d, 12)).then((day) => ({ d, day })).catch(() => null)))
      .then((rs) => live && setPlans(rs.filter(Boolean)))
    return () => { live = false }
  }, [bird, loc, dayKey]) // eslint-disable-line react-hooks/exhaustive-deps

  if (bird == null) return null
  const now = Date.now()
  const rows = (plans || []).map(({ d, day }) => {
    const plan = dayPlan(day, bird)
    const all = goodTimes(plan).filter((s) => { const h = hourIST(s.start); return h >= 6 && h < 22 && Date.parse(s.end) > now })
    const best = [...all].sort((a, b) => a.tier - b.tier || Date.parse(a.start) - Date.parse(b.start)).slice(0, 4).sort((a, b) => Date.parse(a.start) - Date.parse(b.start))
    const hit = draws.filter((h) => { const t = atIST(d, h).getTime(); return all.some((s) => t >= Date.parse(s.start) && t < Date.parse(s.end)) })
    const dpk = pakshaOf(day.tithiRise)
    return { d, best, hit, dirs: goodDirs(dpk, bird).filter(Boolean) }
  })

  return (
    <div className="lt-pakshi">
      <h4>{BIRD_ICON[bird]} பஞ்சபட்சி – வாங்க உத்தம நேரம்</h4>
      <div className="lt-pk-who">
        <span className="lt-pk-bird"><i>{BIRD_ICON[bird]}</i><b>{BIRDS[bird]}</b><small>{nakshatras[p.nakshatra]} · {pk === 'P' ? 'வளர்பிறை' : 'தேய்பிறை'} பிறப்பு</small></span>
        <label className="lt-pk-dist">மாவட்டம்
          <select value={dist} onChange={(e) => setDist(e.target.value)} aria-label="மாவட்டம்">
            {hasChart && <option value="chart">ஜாதக ஊர் (பிறந்த இடம்)</option>}
            {TN_DISTRICTS.map(([n]) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
      </div>
      {bp && JATAKA[bp.act] && <p className="lt-pk-palan"><b>பிறப்புப் பட்சி பலன்</b> – {ACT_ICON[bp.act]} {ACT_NAME[bp.act]} {bp.vinadi}ம் வினாடிப் பிறப்பு: {JATAKA[bp.act][bp.vinadi - 1]}</p>}
      <p className="hint">பட்சி நிறம்: {COLOUR_PA[pk]?.[bird]} · நூல் (வெற்றி தோல்வி): தன் பட்சி ஓங்கியிருக்கும் நேரத்தில், நட்புப் பட்சி திசையில் காரியம் செய்ய வெற்றி.</p>
      {!plans ? <p className="hint">⏳ {loc.label} – பட்சி நேரம் கணக்கிடப்படுகிறது…</p> : (
        <div className="lt-pk-days">{rows.map((r) => (
          <div key={r.d.toDateString()} className={`lt-pk-day${r.hit.length ? ' hit' : ''}`}>
            <b>{r.d.getDate()}/{r.d.getMonth() + 1} {['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி'][r.d.getDay()]}{r.d.toDateString() === new Date().toDateString() ? ' (இன்று)' : ''}</b>
            {r.best.length ? <ul>{r.best.map((s) => <li key={s.start} className={s.tier === 0 ? 'top' : ''}>{fmtTime(s.start, TZ)}–{fmtTime(s.end, TZ)} <small>{s.tier < 4 ? TIER[s.tier] : `${ACT_NAME[s.main]}ல் ${ACT_NAME[s.act]}`}</small></li>)}</ul> : <p className="hint">பகலில் (6–10 மணி) உத்தம நேரம் இல்லை / கடந்துவிட்டது</p>}
            {r.hit.length > 0 && <em>🎯 {r.hit.map(hourLabel).join(', ')} குலுக்கல் உத்தம நேரத்தில்</em>}
            {r.dirs.length > 0 && <small>🧭 நல்ல திசை: {r.dirs.join(', ')}</small>}
          </div>))}</div>
      )}
      <p className="hint">{loc.label} உதய / அஸ்தமனப்படி, ஆப்பின் பஞ்சபட்சித் தாவல் முறையிலேயே. நம் சோதனையில் (281 குலுக்கல்) பட்சி உத்தம நேரக் குலுக்கல்களிலும் உகந்த எண் 47% தான் (தற்செயல் 44%) – நம்பிக்கை அளவில் மட்டும்.</p>
    </div>
  )
}
