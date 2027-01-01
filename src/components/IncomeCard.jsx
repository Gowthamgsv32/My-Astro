import { useMemo, useState } from 'react'
import { addDays, todayYmd } from '../lib/reminders.js'

// 📊 என் ஆலோசனைக் கணக்கு – from the consultation timer's log (this device): this month's
// consultations, minutes and earnings for the last 30 days against the 30 before, a 30-day bar strip (earnings, or minutes
// when no rate was set) and a month table. One series, one colour, no legend; the table is the text view.
const LOG_KEY = 'astro.sessions.v1'
const MONTH_TA = ['ஜன', 'பிப்', 'மார்', 'ஏப்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆக', 'செப்', 'அக்', 'நவ', 'டிச']
const load = () => { try { return JSON.parse(localStorage.getItem(LOG_KEY)) || [] } catch { return [] } }
const sum = (xs, k) => xs.reduce((a, x) => a + (+x[k] || 0), 0)
const inr = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`

export default function IncomeCard({ customers = [] }) {
  const [log] = useState(load)
  const today = todayYmd()
  const st = useMemo(() => {
    const from = addDays(today, -29), prev = addDays(today, -59)
    const thisM = log.filter((x) => x.date >= from)
    const lastM = log.filter((x) => x.date >= prev && x.date < from)
    const money = log.some((x) => x.earn)
    const days = Array.from({ length: 30 }, (_, i) => addDays(today, i - 29)).map((day) => { const xs = log.filter((x) => x.date === day); return { day, n: xs.length, v: money ? sum(xs, 'earn') : sum(xs, 'mins') } })
    const max = Math.max(1, ...days.map((x) => x.v))
    const months = [...new Set(log.map((x) => x.date.slice(0, 7)))].sort().reverse().slice(0, 6).map((m) => { const xs = log.filter((x) => x.date.startsWith(m)); return { m, n: xs.length, mins: sum(xs, 'mins'), earn: sum(xs, 'earn') } })
    return { thisM, lastM, money, days, max, months }
  }, [log, today])
  const repeat = customers.filter((c) => (c.notes?.length || 0) > 1).length
  const delta = (a, b) => (b ? `${a >= b ? '▲' : '▼'} ${Math.abs(Math.round(((a - b) / b) * 100))}% (அதற்கு முந்தைய 30 நாள் ${st.money ? inr(b) : b})` : '')
  return (
    <div className="ml-card inc">
      <h3>📊 என் ஆலோசனைக் கணக்கு</h3>
      {!log.length ? <p className="muted">“ஆன்லைன் ஆலோசனை” tab-ல் ⏱️ timer-ஐப் பயன்படுத்தி “முடி & பதிவு” அழுத்தினால், தினசரி / மாதாந்திர ஆலோசனைகள், நிமிடங்கள், வருமானம் இங்கே வரும்.</p> : (
        <>
          <div className="inc-tiles">
            <span><b>{st.thisM.length}</b><small>கடந்த 30 நாள் ஆலோசனைகள்</small></span>
            <span><b>{sum(st.thisM, 'mins')}</b><small>நிமிடங்கள்</small></span>
            {st.money && <span><b>{inr(sum(st.thisM, 'earn'))}</b><small>வருமானம்</small></span>}
            <span><b>{repeat}</b><small>மீண்டும் வந்த வாடிக்கையாளர்கள்</small></span>
          </div>
          {st.lastM.length > 0 && <p className="inc-delta">{delta(st.money ? sum(st.thisM, 'earn') : st.thisM.length, st.money ? sum(st.lastM, 'earn') : st.lastM.length)}</p>}
          <p className="inc-cap">கடந்த 30 நாட்கள் – {st.money ? 'வருமானம் (₹)' : 'நிமிடங்கள்'}</p>
          <div className="inc-bars" role="img" aria-label={`கடந்த 30 நாட்களின் ${st.money ? 'வருமானம்' : 'நிமிடங்கள்'}; அதிகபட்சம் ${st.max}`}>
            {st.days.map((x) => (
              <span key={x.day} className="inc-col" title={`${x.day.slice(8)}/${x.day.slice(5, 7)}: ${x.n} ஆலோசனை · ${st.money ? inr(x.v) : `${x.v} நிமி.`}`} tabIndex={x.v ? 0 : -1}>
                <i style={{ height: `${(100 * x.v) / st.max}%` }} />
              </span>
            ))}
          </div>
          <div className="inc-axis"><small>{st.days[0].day.slice(8)}/{st.days[0].day.slice(5, 7)}</small><small>உச்சம்: {st.money ? inr(st.max) : `${st.max} நிமி.`}</small><small>இன்று</small></div>
          <div className="inc-tw"><table className="inc-table"><thead><tr><th>மாதம்</th><th>ஆலோசனை</th><th>நிமிடம்</th>{st.money && <th>வருமானம்</th>}</tr></thead>
            <tbody>{st.months.map((r) => <tr key={r.m}><td>{MONTH_TA[+r.m.slice(5) - 1]} {r.m.slice(0, 4)}</td><td>{r.n}</td><td>{r.mins}</td>{st.money && <td>{inr(r.earn)}</td>}</tr>)}</tbody>
          </table></div>
        </>
      )}
    </div>
  )
}
