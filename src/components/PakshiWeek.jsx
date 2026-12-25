import { useEffect, useState } from 'react'
import { pakshiDay } from '../lib/astro.js'
import { fmtTime } from '../lib/when.js'
import { dayPlan, goodTimes } from '../lib/pakshi/calc.js'
import { ACT_NAME, BIRDS, BIRD_ICON } from '../lib/pakshi/data.js'
import { WD } from './pakshiUi.jsx'

// ராகு காலம் / எமகண்டம்: பகலின் 8 பகுதிகளில் கிழமைக்குரியது (ஞாயிறு முதல்)
const KALAM = { rahu: [8, 2, 7, 5, 6, 4, 3], yama: [5, 4, 3, 2, 1, 7, 6] }
const TIER_NAME = ['அரசில் அரசு', 'ஊணில் அரசு', 'அரசில் ஊண்', 'ஊணில் ஊண்']
const addDays = (d, n) => new Date(d.getTime() + n * 86400000)
const ymd = (d) => d.toLocaleDateString('en-CA')

function kalams(day) {
  const r = Date.parse(day.sunrise), p = (Date.parse(day.sunset) - r) / 8
  const k = (n) => [r + (n - 1) * p, r + n * p]
  return { rahu: k(KALAM.rahu[day.weekday]), yama: k(KALAM.yama[day.weekday]) }
}
const overlap = (s, e, [a, b]) => s < b && e > a

/** 7 நாள் திட்டம்: ஒவ்வொரு நாளின் உத்தம நேரங்கள், படுபட்சி நாள், ராகு காலம் / எமகண்டம் மோதல். */
export default function WeekView({ b, loc, name }) {
  const [days, setDays] = useState(null)
  const [maxTier, setMaxTier] = useState(1)
  useEffect(() => {
    if (b == null) return undefined
    let live = true
    const base = new Date()
    Promise.all(Array.from({ length: 7 }, (_, i) => pakshiDay(loc, new Date(`${ymd(addDays(base, i))}T12:00:00`))))
      .then((ds) => live && setDays(ds.map((day) => {
        const plan = dayPlan(day, b), kl = kalams(day)
        const wins = goodTimes(plan, Date.now()).filter((w) => w.tier <= 3).map((w) => {
          const s = Date.parse(w.start), e = Date.parse(w.end)
          return { ...w, clash: overlap(s, e, kl.rahu) ? 'ராகு காலம்' : overlap(s, e, kl.yama) ? 'எமகண்டம்' : null }
        })
        return { day, plan, kl, wins, padu: plan.filter((h) => h.padu === b).map((h) => h.half) }
      }))).catch(() => live && setDays([]))
    return () => { live = false }
  }, [b, loc])
  if (b == null) return <div className="pp-card"><p>மேலே உங்கள் நட்சத்திரம் / பெயரைக் கொடுத்தால் 7 நாள் திட்டம் வரும்.</p></div>
  if (!days) return <div className="pp-card"><p>கணக்கிடுகிறது…</p></div>
  const T = (iso, z) => fmtTime(iso, z)
  const ics = () => {
    const st = (ms) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')
    const ev = days.flatMap(({ wins }) => wins.filter((w) => w.tier <= maxTier && !w.clash).map((w, i) => [
      'BEGIN:VEVENT', `UID:pp-${Date.parse(w.start)}-${i}@my-astro`, `DTSTAMP:${st(Date.now())}`,
      `DTSTART:${st(Date.parse(w.start))}`, `DTEND:${st(Date.parse(w.end))}`,
      `SUMMARY:${BIRDS[b]} – ${TIER_NAME[w.tier]} (உத்தம நேரம்)`,
      'BEGIN:VALARM', 'TRIGGER:-PT10M', 'ACTION:DISPLAY', 'DESCRIPTION:பஞ்சபட்சி உத்தம நேரம்', 'END:VALARM', 'END:VEVENT']))
    const txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//My Astro//Pancha Pakshi//TA', 'CALSCALE:GREGORIAN', ...ev.flat(), 'END:VCALENDAR'].join('\r\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([txt], { type: 'text/calendar;charset=utf-8' }))
    a.download = `pancha-pakshi-${ymd(new Date())}.ics`
    document.body.appendChild(a); a.click(); a.remove()
    setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  }
  return (
    <div className="pp-card pp-week">
      <h3>🗓️ 7 நாள் திட்டம் – {BIRD_ICON[b]} {BIRDS[b]}{name ? ` (${name})` : ''}</h3>
      <div className="pp-week-tools">
        <label>காட்ட: <select value={maxTier} onChange={(e) => setMaxTier(+e.target.value)}>
          <option value={0}>அரசில் அரசு மட்டும்</option><option value={1}>+ ஊணில் அரசு</option>
          <option value={3}>அனைத்து உத்தம நேரங்களும்</option></select></label>
        <button type="button" className="ghost" onClick={ics}>📥 காலண்டரில் சேர் (.ics)</button>
      </div>
      <p className="hint">ராகு காலம் / எமகண்டத்துடன் மோதும் நேரங்கள் ⚠ குறியுடன் – அவை காலண்டர் கோப்பில் சேராது. படுபட்சி நாளில் முக்கியக் காரியம் தவிர்க்கவும்.</p>
      {days.map(({ day, kl, wins, padu }) => {
        const shown = wins.filter((w) => w.tier <= maxTier)
        return (
          <details key={day.hinduDate} className={`pp-week-day${padu.length ? ' padu' : ''}`} open={day === days[0].day}>
            <summary>
              <b>{day.hinduDate.split('-').reverse().slice(0, 2).join('/')} {WD[day.weekday]}</b>
              <span>{shown.length ? `${shown.length} நேரம்` : 'நல்ல நேரம் இல்லை'}</span>
              {padu.length > 0 && <span className="pp-week-padu">⚠ படுபட்சி ({padu.map((h) => (h === 'day' ? 'பகல்' : 'இரவு')).join(', ')})</span>}
            </summary>
            <p className="hint">ராகு காலம் {T(new Date(kl.rahu[0]).toISOString(), day.zone)}–{T(new Date(kl.rahu[1]).toISOString(), day.zone)} · எமகண்டம் {T(new Date(kl.yama[0]).toISOString(), day.zone)}–{T(new Date(kl.yama[1]).toISOString(), day.zone)}</p>
            <ul className="pp-week-list">
              {shown.map((w) => (
                <li key={w.start} className={`t${w.tier}${w.clash ? ' clash' : ''}`}>
                  <b>{T(w.start, day.zone)} – {T(w.end, day.zone)}</b> {w.half === 'day' ? '☀️' : '🌙'} {TIER_NAME[w.tier]} <small>({w.j}-ம் ஜாமம் {ACT_NAME[w.main]})</small>
                  {w.clash && <span className="pp-week-clash"> ⚠ {w.clash}</span>}
                </li>
              ))}
            </ul>
          </details>
        )
      })}
    </div>
  )
}
