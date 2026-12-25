import { useMemo, useState } from 'react'
import { nakName, planetName, signName } from '../lib/i18n.js'
import KpEventsCard from './KpEventsCard.jsx'
import KpRulingCard from './KpRulingCard.jsx'
import { KP_NAME, KP_RULES, KP_TABLE_NAME, dms, kpReading, kpTable } from '../lib/kpSub.js'

const STATUS = { exalt: 'உச்சம்', debil: 'நீசம்', own: 'ஆட்சி' }

/** கே.பி. உப நட்சத்திராதிபதி – star / sub / sub-sub lord of every planet and the lagna, with the article's rules. */
export default function KpSection({ chart, lang }) {
  const en = lang === 'en'
  const kp = useMemo(() => (chart.utc ? kpReading(chart) : null), [chart])
  const [all, setAll] = useState(false)
  if (!kp) return null
  const P = (p) => (p === 'Lagna' ? (en ? 'Lagna' : 'லக்னம்') : planetName(lang, p))
  const S = (s) => signName(lang, s)
  const pg = (p) => <span className="page">(பக். {p})</span>
  const rows = kp.lagna ? [kp.lagna, ...kp.rows] : kp.rows
  const subs = new Set(rows.map((r) => `${r.sign}|${r.star}|${r.sub}`))
  const table = all ? kpTable() : null

  return (
    <section id="sec-kp" className="result-block kp">
      <h2 className="result-title">{en ? 'KP Sub lords' : 'உப நட்சத்திராதிபதி (கே.பி.)'}</h2>
      <p className="hint">நட்சத்திராதிபதி – வேலைக்குப் பொறுப்பாளி; <b>உப நட்சத்திராதிபதி – அந்த வேலையைச் செய்பவர்</b>; உப உப – உறுதுணை. ({KP_NAME} பக். 2)</p>
      <KpRulingCard lang={lang} />
      <div className="table-scroll">
        <table className="karma-table kp-table">
          <thead><tr><th>கிரகம்</th><th>ராசி · பாகை</th><th>நட்சத்திரம்</th><th>நட்சத்திராதிபதி</th><th>உப நட்சத்திராதிபதி</th><th>உப உப</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.planet} className={r.planet === 'Lagna' ? 'hi' : ''}>
                <td><b>{P(r.planet)}</b>{r.status && <small className={`kp-st ${r.status}`}> {STATUS[r.status]}</small>}</td>
                <td>{S(r.sign)} {dms(r.deg)}{r.house && r.planet !== 'Lagna' ? <small> · {r.house}-ம் இடம்</small> : null}</td>
                <td>{nakName(lang, r.nak)}</td>
                <td>{P(r.star)}</td>
                <td><b>{P(r.sub)}</b></td>
                <td>{P(r.subSub)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {kp.notes.length > 0 && (
        <div className="palan-card">
          <h3>{en ? 'What the sub lords say' : 'உப நட்சத்திராதிபதி சொல்லும் பலன்'} <span className="page">({KP_NAME})</span></h3>
          <ul className="ts2-checks">
            {kp.notes.map((n) => <li key={n.text} className={n.tone}>{n.tone === 'good' ? '✅' : n.tone === 'bad' ? '⚠️' : '•'} {n.text} {pg(n.page)}</li>)}
          </ul>
        </div>
      )}

      <details className="palan-card sb-rules">
        <summary>{KP_NAME} – விதிகள் ({KP_RULES.length})</summary>
        <ul>{KP_RULES.map(([t, p]) => <li key={t}>{t} {pg(p)}</li>)}</ul>
      </details>

      <details className="palan-card sb-rules" onToggle={(e) => setAll(e.currentTarget.open)}>
        <summary>{KP_TABLE_NAME} – 249 உபப் பிரிவுகள் (இந்த ஜாதகக் கிரகங்கள் உள்ள வரிகள் வண்ணத்தில்)</summary>
        {table && (
          <div className="table-scroll kp-all">
            <table className="karma-table">
              <thead><tr><th>எண்</th><th>ராசி</th><th>நட்சத்திராதிபதி</th><th>உப நட்சத்திராதிபதி</th><th>ஆரம்பம்</th><th>முடிவு</th></tr></thead>
              <tbody>
                {table.map((r) => (
                  <tr key={r.no} className={subs.has(`${r.sign}|${r.star}|${r.sub}`) ? 'hi' : ''}>
                    <td>{r.no}</td><td>{S(r.sign)}</td><td>{P(r.star)}</td><td>{P(r.sub)}</td><td>{dms(r.start)}</td><td>{dms(r.end)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </details>
      {!en && <KpEventsCard chart={chart} lang={lang} />}
      <p className="hint">பாவ முனைகளுக்கு (cusp) உப நட்சத்திராதிபதி இங்கு இல்லை – கிரகங்களுக்கும் லக்னத்துக்கும் மட்டும். திருமணம் போன்ற முடிவுகளுக்கு முழு ஜாதகத்தையும் சேர்த்துப் பார்க்கவும்.</p>
    </section>
  )
}
