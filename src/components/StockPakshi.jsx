import { useEffect, useMemo, useState } from 'react'
import { nakshatras, pakshiDay } from '../lib/astro.js'
import { planetName } from '../lib/i18n.js'
import { fmtTime } from '../lib/when.js'
import { dayPlan, pakshaOf, starBird } from '../lib/pakshi/calc.js'
import { ACT_ICON, ACT_NAME, BIRDS, BIRD_ICON, GRADE_NAME } from '../lib/pakshi/data.js'

const TZ = 'Asia/Kolkata'
const KEY = 'sm.pakshi'
const CHENNAI = { lat: 13.0827, lon: 80.2707, timeZone: TZ }
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { src: 'chart', star: 0, paksha: 'P' } } catch { return { src: 'chart', star: 0, paksha: 'P' } } }
const VERDICT = {
  best: ['⭐ சிறந்த நேரம்', 'up'], good: ['✓ சாதகம்', 'up'], plain: ['● சாதாரணம்', 'flat'], avoid: ['⛔ தவிர்க்க', 'down'],
}

/** பங்குச் சந்தை நேரத்தில் (9:15–15:30) ஜாதகரின் பஞ்சபட்சி நிலை + ஹோரை போக்கு இணைப்பு. */
export default function StockPakshi({ date, hs, kp = [], kalams = [], open, close, chart }) {
  const [inp, setInpRaw] = useState(read)
  const setInp = (p) => setInpRaw((o) => { const n = { ...o, ...p }; try { localStorage.setItem(KEY, JSON.stringify(n)) } catch { /* private */ } return n })
  const hasChart = Number.isInteger(chart?.panchang?.nakshatra) && Number.isInteger(chart?.panchang?.tithi)
  const useChart = inp.src === 'chart' && hasChart
  const star = useChart ? chart.panchang.nakshatra : +inp.star
  const paksha = useChart ? pakshaOf(chart.panchang.tithi) : inp.paksha
  const bird = starBird(star, paksha)
  const loc = useChart && Number.isFinite(chart.lat) && Number.isFinite(chart.lon) ? { lat: chart.lat, lon: chart.lon, timeZone: TZ, label: 'ஜாதகரின் ஊர்' } : { ...CHENNAI, label: 'சென்னை' }

  const [day, setDay] = useState(null)
  useEffect(() => {
    let live = true
    setDay(null)
    pakshiDay(loc, new Date(open + 3 * 3600000)).then((d) => live && setDay(d)).catch(() => live && setDay(false))
    return () => { live = false }
  }, [date, loc.lat, loc.lon]) // eslint-disable-line react-hooks/exhaustive-deps

  const rows = useMemo(() => {
    if (!day) return []
    const subs = dayPlan(day, bird).flatMap((h) => h.jaamams.flatMap((jm) => jm.subs.map((s) => ({ ...s, main: jm.main }))))
    const cuts = new Set([open, close])
    const kal = kalams.filter(Boolean).map(([a, b]) => ({ start: a, end: b }))
    for (const x of [...hs, ...subs, ...kal]) for (const t of [Date.parse(x.start), Date.parse(x.end)]) if (t > open && t < close) cuts.add(t)
    const ts = [...cuts].sort((a, b) => a - b)
    const out = []
    for (let i = 0; i < ts.length - 1; i++) {
      const a = ts[i], b = ts[i + 1], mid = (a + b) / 2
      const h = hs.find((x) => mid >= Date.parse(x.start) && mid < Date.parse(x.end))
      const s = subs.find((x) => mid >= Date.parse(x.start) && mid < Date.parse(x.end))
      if (!h || !s) continue
      let score = h.tone === 'buy' ? 1 : h.tone === 'sell' ? -1 : 0
      score += s.grade === 'U' ? 1 : s.grade === 'A' ? -1 : 0
      score += ['A', 'U'].includes(s.main) ? 1 : ['T', 'S'].includes(s.main) ? -1 : 0
      if (s.act === 'S') score -= 1
      let kb = 0, ks = 0
      for (const g of kp) { const o = Math.min(b, g.end) - Math.max(a, g.start); if (o > 0) { if (g.tone === 'buy') kb += o; else if (g.tone === 'sell') ks += o } }
      const kt = kb > (b - a) / 2 ? 'buy' : ks > (b - a) / 2 ? 'sell' : 'neutral'
      score += kt === 'buy' ? 1 : kt === 'sell' ? -1 : 0
      const inKal = kal.some((k) => mid >= Date.parse(k.start) && mid < Date.parse(k.end))
      const v = inKal ? 'avoid' : score >= 3 ? 'best' : score >= 1 ? 'good' : score <= -1 ? 'avoid' : 'plain'
      const prev = out[out.length - 1]
      if (prev && prev.h === h && prev.s === s && prev.inKal === inKal && prev.v === v) { prev.end = b; continue }
      out.push({ start: a, end: b, h, s, v, kt, inKal })
    }
    return out
  }, [day, bird, hs, open, close])

  const best = rows.filter((r) => r.v === 'best')
  return (
    <article className="sm-pakshi">
      <h3>{BIRD_ICON[bird]} பஞ்சபட்சி + ஹோரை + KP – சந்தை நேரம்</h3>
      <div className="sm-pk-who">
        <span><b>{BIRD_ICON[bird]} {BIRDS[bird]}</b> <small>{nakshatras[star]} · {paksha === 'P' ? 'வளர்பிறை' : 'தேய்பிறை'} பிறப்பு</small></span>
        <select value={useChart ? 'chart' : 'star'} onChange={(e) => setInp({ src: e.target.value })} aria-label="பட்சி எதிலிருந்து">
          {hasChart && <option value="chart">தற்போதைய ஜாதகம்{chart.name ? ` (${chart.name})` : ''}</option>}
          <option value="star">நட்சத்திரம் தேர்வு</option>
        </select>
        {!useChart && (
          <>
            <select value={inp.star} onChange={(e) => setInp({ star: +e.target.value })} aria-label="நட்சத்திரம்">{nakshatras.map((n, i) => <option key={n} value={i}>{n}</option>)}</select>
            <select value={inp.paksha} onChange={(e) => setInp({ paksha: e.target.value })} aria-label="பிறந்த பட்சம்"><option value="P">வளர்பிறை</option><option value="A">தேய்பிறை</option></select>
          </>
        )}
      </div>
      {day === null && <p className="hint">⏳ பட்சி நேரம் கணக்கிடப்படுகிறது…</p>}
      {day === false && <p className="hint">பட்சி நேரம் கணக்கிட முடியவில்லை.</p>}
      {day && (
        <>
          <p className="sm-big">{best.length
            ? <>⭐ சிறந்த நேரம்: {best.map((r) => `${fmtTime(new Date(r.start).toISOString(), TZ)}–${fmtTime(new Date(r.end).toISOString(), TZ)}`).join(', ')}</>
            : 'இன்று ஹோரையும் பட்சியும் ஒன்றாகச் சாதகமான நேரம் இல்லை – சாதக (✓) நேரங்களை மட்டும் பயன்படுத்தவும்.'}</p>
          <table className="sm-table">
            <thead><tr><th>நேரம்</th><th>ஹோரை</th><th>பட்சி நிலை</th><th>KP</th><th>முடிவு</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.start} className={`sm-pk-${r.v}`}>
                <td>{fmtTime(new Date(r.start).toISOString(), TZ)}–{fmtTime(new Date(r.end).toISOString(), TZ)}</td>
                <td>{planetName('ta', r.h.lord)} <small>{r.h.tone === 'buy' ? '▲' : r.h.tone === 'sell' ? '▼' : r.h.tone === 'mixed' ? '↕' : '●'}</small></td>
                <td>{ACT_ICON[r.s.main]} {ACT_NAME[r.s.main]} ஜாமம் · உப {ACT_ICON[r.s.act]} {ACT_NAME[r.s.act]} <small>({GRADE_NAME[r.s.grade]})</small></td>
                <td>{r.kt === 'buy' ? '▲' : r.kt === 'sell' ? '▼' : '●'}</td>
                <td><span className={`sm-tone ${VERDICT[r.v][1]}`}>{VERDICT[r.v][0]}</span>{r.inKal && <small> ராகு காலம் / எமகண்டம்</small>}</td>
              </tr>
            ))}</tbody>
          </table>
          <p className="hint">முறை: ஹோரை போக்கு (▲ +1 / ▼ −1) + பட்சியின் ஜாமத் தொழில் (அரசு / ஊண் +1, துயில் / சாவு −1) + உப நேரத் தரம் (உத்தமம் +1, அதமம் −1); உப நேரம் சாவு என்றால் −1 + KP லக்ன உப அதிபதி (▲ +1 / ▼ −1). 3 அல்லது மேல் = ⭐, 1–2 = ✓, −1 அல்லது குறைவு = ⛔; ராகு காலம் / எமகண்டம் எப்போதும் ⛔. பட்சி நேரம் {loc.label} சூரிய உதயப்படி, பஞ்சபட்சி டேபின் அதே முறையில். நுழைவு (வாங்குதல்) ⭐ / ✓ நேரத்தில்; ⛔ நேரத்தில் புதிய வர்த்தகம் வேண்டாம்.</p>
        </>
      )}
    </article>
  )
}
