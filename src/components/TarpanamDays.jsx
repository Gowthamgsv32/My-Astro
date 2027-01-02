import { useEffect, useState } from 'react'
import { tarpanamDays } from '../lib/astro.js'
import { TAMIL_MONTHS } from '../lib/tables.js'

// The next monthly tarpanam days (அமாவாசை, தமிழ் மாதப் பிறப்பு, வியதீபாதம், வைதிருதி) with dates and times.
const ZONE = 'Asia/Kolkata'
const LABEL = { amavasai: 'அமாவாசை', vyatipata: 'வியதீபாத யோகம்', vaidhriti: 'வைதிருதி யோகம்' }
const DAY = new Intl.DateTimeFormat('ta-IN', { timeZone: ZONE, day: 'numeric', month: 'short', weekday: 'short' })
const TIME = new Intl.DateTimeFormat('ta-IN', { timeZone: ZONE, hour: 'numeric', minute: '2-digit', hour12: true })
const day = (iso) => DAY.format(new Date(iso))
const time = (iso) => TIME.format(new Date(iso))
const sameDay = (a, b) => day(a) === day(b)

export default function TarpanamDays({ days = 45 }) {
  const [list, setList] = useState(null)
  useEffect(() => {
    let live = true
    tarpanamDays(new Date(), days).then((l) => live && setList(l)).catch(() => live && setList([]))
    return () => { live = false }
  }, [days])
  if (!list) return <div className="tarpanam muted">தர்ப்பண நாட்கள் கணக்கிடுகிறது…</div>
  if (!list.length) return null
  return (
    <div className="tarpanam">
      <small>அடுத்த {days} நாட்களில் தர்ப்பண நாட்கள் (இந்திய நேரம்):</small>
      <ul>
        {list.map((e) => (
          <li key={e.kind + e.start} className={`tp-${e.kind}`}>
            <span>{e.kind === 'month' ? `${TAMIL_MONTHS[e.sign][0]} மாதப் பிறப்பு` : e.kind === 'vyatipata' && e.sign === 8 ? '🔱 மகா வியதீபாதம்' : LABEL[e.kind]}</span>
            <b>{day(e.start)}</b>
            <small>{e.kind === 'month' ? `${time(e.start)} முதல்` : `${time(e.start)} – ${sameDay(e.start, e.end) ? '' : day(e.end) + ' '}${time(e.end)}`}</small>
          </li>
        ))}
      </ul>
    </div>
  )
}
