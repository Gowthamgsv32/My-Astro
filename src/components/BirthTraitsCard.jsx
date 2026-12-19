import { TAMIL_MONTHS, TAMIL_YEARS } from '../lib/tables.js'
import { BT_DATE_COLOUR, BT_DAY, BT_GARBHA, BT_GARBHA_NOTES, BT_LAGNA_AVOID, BT_MONTH, BT_NOTE, BT_RASI_COLOUR, BT_SAMUDRIKA, BT_SOURCE, BT_YEAR } from '../lib/birthTraits.js'

const DAYS = ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி']
const SIGNS = ['மேஷம்', 'ரிஷபம்', 'மிதுனம்', 'கடகம்', 'சிம்மம்', 'கன்னி', 'துலாம்', 'விருச்சிகம்', 'தனுசு', 'மகரம்', 'கும்பம்', 'மீனம்']

/** Day of month at the birth place, from the UTC time and its offset ("+05:30"). */
function localDay(chart) {
  const m = /^([+-])(\d{1,2}):?(\d{2})?/.exec(chart.utcOffset || '')
  if (!chart.utc || !m) return 0
  const min = (m[1] === '-' ? -1 : 1) * (+m[2] * 60 + +(m[3] || 0))
  return new Date(Date.parse(chart.utc) + min * 60000).getUTCDate()
}

/** பிறப்பு குணம் – Tamil year, month and weekday of birth, colours, garbha month lords, samudrika notes. */
export default function BirthTraitsCard({ chart }) {
  const p = chart.panchang
  if (!p) return null
  const y = p.tamilYear, m = p.tamilMonth, d = p.weekday
  const day = BT_DAY[d]
  const moon = chart.positions?.Moon?.sign
  const asc = chart.ascSign
  const date = localDay(chart)

  return (
    <details id="birth-traits" className="palan-card astro-only bt-card">
      <summary>🔒 பிறப்பு குணம் – வருடம், மாதம், கிழமை (ஜோதிடருக்கு மட்டும்)</summary>
      <p className="muted gp-hint">வாடிக்கையாளரிடம் நேரடியாகப் படித்துக் காட்ட வேண்டாம்; பொருந்துவதை மட்டும் மென்மையாகச் சொல்லவும். இது அச்சில் / PDF அறிக்கையில் வராது.</p>
      <div className="bt-grid">
        {Number.isInteger(y) && BT_YEAR[y] && (
          <div className="bt-box"><h4>{TAMIL_YEARS[y][0]} வருடம்</h4><p>{BT_YEAR[y]}</p></div>
        )}
        {Number.isInteger(m) && BT_MONTH[m] && (
          <div className="bt-box">
            <h4>{TAMIL_MONTHS[m][0]} மாதம்</h4>
            <p>{BT_MONTH[m][0]}</p>
            <p><b>பெண்களுக்கு:</b> {BT_MONTH[m][1]}</p>
            <p><b>ஆலோசனை:</b> {BT_MONTH[m][2]}</p>
          </div>
        )}
        {day && (
          <div className="bt-box">
            <h4>{DAYS[d]}க்கிழமை பிறப்பு</h4>
            <p>{day[0]}</p>
            <p><b>பெண்களுக்கு:</b> {day[1]}</p>
            <p className="bt-ages">திருப்புமுனை வயதுகள்: {day[2].join(', ')}</p>
          </div>
        )}
      </div>

      <details className="palan-card sb-rules">
        <summary>ராசியான வர்ணங்கள்</summary>
        <ul>
          {Number.isInteger(asc) && <li><b>{SIGNS[asc]} லக்னம் – தவிர்க்க வேண்டியவை:</b> {BT_LAGNA_AVOID[asc]}</li>}
          {Number.isInteger(moon) && <li><b>{SIGNS[moon]} ராசி – ஏற்ற நிறங்கள்:</b> {BT_RASI_COLOUR[moon]}</li>}
          {date > 0 && <li><b>{date}-ம் தேதி பிறப்பு – முக்கிய நிகழ்ச்சிகளுக்கு:</b> {BT_DATE_COLOUR[(date - 1) % 9]}</li>}
        </ul>
      </details>

      <details className="palan-card sb-rules">
        <summary>கர்ப்ப மாத அதிபதிகள் & சுகப்பிரசவம்</summary>
        <ol>{BT_GARBHA.map((g, i) => <li key={i}>{i + 1}-ம் மாதம் – {g}</li>)}</ol>
        <ul>{BT_GARBHA_NOTES.map((t) => <li key={t}>{t}</li>)}</ul>
        <p className="hint">கர்ப்ப காலத்தில் மருத்துவர் ஆலோசனையே முதன்மை; இவை ஜோதிடக் குறிப்புகள் மட்டும்.</p>
      </details>

      <details className="palan-card sb-rules">
        <summary>சாமுத்ரிகா குறிப்புகள் – கைரேகை, மச்சம்</summary>
        {BT_SAMUDRIKA.map(([h, list]) => (
          <div key={h}><h4>{h}</h4><ul>{list.map((t) => <li key={t}>{t}</li>)}</ul></div>
        ))}
      </details>
      <p className="hint">{BT_NOTE} <span className="page">({BT_SOURCE})</span></p>
    </details>
  )
}
