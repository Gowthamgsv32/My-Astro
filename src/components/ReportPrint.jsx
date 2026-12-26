import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { names, nakshatras, planets, signs, transitAt } from '../lib/astro.js'
import { TONE_LABEL, combinedPalan } from '../lib/combinedPalan.js'
import { currentPeriod } from '../lib/dasa.js'
import { gocharaReport } from '../lib/gochara.js'
import { loadKarakaExtra } from '../lib/karakathuvam.js'
import { karmaAnalysis } from '../lib/karma.js'
import { dmy as dmyK, keyDates } from '../lib/keyDates.js'
import { getDoctor, signerName, useRx } from '../lib/rx.js'
import { TAMIL_MONTHS, TAMIL_YEARS, WEEKDAYS, YOGAS } from '../lib/tables.js'
import { fmtDate, pick } from '../lib/i18n.js'
import { karanaLabel, tithiLabel } from './BasicDetails.jsx'
import SouthIndianChart from './SouthIndianChart.jsx'

const dms = (d) => (d == null ? '—' : `${Math.floor(d)}°${String(Math.floor((d % 1) * 60)).padStart(2, '0')}′`)
const dmy = (iso) => (iso ? iso.slice(0, 10).split('-').reverse().join('-') : '—')
const logo = `${import.meta.env.BASE_URL}agathiyar-logo.jpg`

/**
 * ஜாதக அறிக்கை: a print-only report (save as PDF from the print dialog) with the
 * birth details, charts, planets, dasa, combined palan, today's gochara and remedies.
 */
export default function ReportPrint({ chart, name, onDone }) {
  const [extra, setExtra] = useState(undefined)
  const [transit, setTransit] = useState(undefined)
  const [dates, setDates] = useState(undefined)
  const rx = useRx(chart)
  useEffect(() => {
    loadKarakaExtra().then(setExtra).catch(() => setExtra(null))
    transitAt(new Date()).then(setTransit).catch(() => setTransit(null))
    if (chart.utc && chart.dasa) keyDates(chart).then(setDates).catch(() => setDates(null)); else setDates(null)
  }, [chart])
  const ready = extra !== undefined && transit !== undefined && dates !== undefined
  useEffect(() => {
    if (!ready) return undefined
    document.body.classList.add('print-report')
    const done = () => { document.body.classList.remove('print-report'); window.removeEventListener('afterprint', done); onDone() }
    window.addEventListener('afterprint', done)
    const id = setTimeout(() => window.print(), 350)
    return () => { clearTimeout(id); window.removeEventListener('afterprint', done); document.body.classList.remove('print-report') }
  }, [ready, onDone])

  const cp = useMemo(() => (extra === undefined ? null : combinedPalan(chart, extra || undefined)), [chart, extra])
  const go = useMemo(() => (transit ? gocharaReport(chart, transit, { age: chart.utc ? Math.floor((Date.now() - Date.parse(chart.utc)) / 31557600000) : null }) : null), [chart, transit])
  const P = chart.panchang
  const k = karmaAnalysis(chart)
  const now = chart.dasa ? currentPeriod(chart.dasa) : null
  const curDasa = chart.dasa?.dasas.find((d) => Date.parse(d.start) <= Date.now() && Date.now() < Date.parse(d.end))
  const doc = getDoctor()
  const dig = (p) => cp?.planets.find((x) => x.planet === p)?.dignity?.label || ''

  const facts = [
    ['ராசி', signs[chart.positions.Moon?.sign] || '—'],
    ['நட்சத்திரம்', P ? `${nakshatras[P.nakshatra]} – ${P.pada + 1}ம் பாதம்` : '—'],
    ['லக்னம்', Number.isInteger(chart.ascSign) ? signs[chart.ascSign] : '—'],
    ['தமிழ் தேதி', P ? `${pick('ta', TAMIL_MONTHS[P.tamilMonth])} ${P.tamilDay}, ${pick('ta', TAMIL_YEARS[P.tamilYear])}` : '—'],
    ['கிழமை', P ? pick('ta', WEEKDAYS[P.weekday]) : '—'],
    ['திதி', P ? tithiLabel('ta', P.tithi) : '—'],
    ['யோகம்', P ? pick('ta', YOGAS[P.yoga]) : '—'],
    ['கரணம்', P ? karanaLabel('ta', P.karana) : '—'],
    ['நடப்பு தசை / புத்தி / அந்தரம்', now ? `${names[now.dasa]} / ${names[now.bhukti] || '—'}${now.antara ? ` / ${names[now.antara]}` : ''}` : '—'],
    ...(k ? [['யோகி / அவயோகி', `${names[k.yogi.yogi]} / ${names[k.yogi.avayogi]}`], ['முடக்கு ராசி', `${signs[k.mudakku.sign]} (${k.mudakku.house}ம் பாவம்)`]] : []),
  ]

  return createPortal(
    <div id="report-root" className="report">
      <div className="rp-cover">
        <img src={logo} alt="" />
        <div>
          <p className="rp-eyebrow">{doc.name || 'My Astrology AI'}{doc.phone ? ` · ${doc.phone}` : ''}</p>
          <h1>ஜாதக அறிக்கை</h1>
          <h2>{name || 'ஜாதகர்'}</h2>
          <p>{chart.method === 'automatic' ? `${fmtDate(chart.utc, chart)} · ${chart.birthTime} · ${chart.birthPlace}` : 'Manual Entry'}</p>
        </div>
        <div className="rp-date">அறிக்கை தேதி<b>{dmy(new Date().toISOString())}</b></div>
      </div>

      <section className="rp-sec">
        <h3>அடிப்படை விவரங்கள்</h3>
        <dl className="rp-facts">{facts.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
      </section>

      <section className="rp-sec rp-charts">
        <div><h4>ராசி கட்டம்</h4><SouthIndianChart chart={chart} kind="d1" /></div>
        <div><h4>நவாம்ச கட்டம்</h4><SouthIndianChart chart={chart} kind="d9" /></div>
      </section>

      <section className="rp-sec">
        <h3>கிரக நிலை</h3>
        <table className="rp-table">
          <thead><tr><th>கிரகம்</th><th>ராசி</th><th>பாகை</th><th>நட்சத்திரம் – பாதம்</th><th>பாவம்</th><th>நிலை</th></tr></thead>
          <tbody>
            {planets.map((p) => {
              const x = chart.positions[p] || {}
              return <tr key={p}><td><b>{names[p]}</b>{x.speed < 0 && p !== 'Rahu' && p !== 'Ketu' ? ' (வ)' : ''}</td><td>{signs[x.sign]}</td><td>{dms(x.degreeInSign)}</td><td>{x.nakshatra ? `${x.nakshatra} ${x.pada || ''}` : '—'}</td><td>{x.house ?? '—'}</td><td>{dig(p)}</td></tr>
            })}
          </tbody>
        </table>
      </section>

      {chart.dasa && (
        <section className="rp-sec rp-break">
          <h3>விம்சோத்தரி தசா</h3>
          <table className="rp-table">
            <thead><tr><th>தசை</th><th>தொடக்கம்</th><th>முடிவு</th></tr></thead>
            <tbody>{chart.dasa.dasas.map((d) => <tr key={d.start} className={d === curDasa ? 'cur' : ''}><td><b>{names[d.lord]}</b>{d === curDasa ? ' ← நடப்பு' : ''}</td><td>{dmy(d.start)}</td><td>{dmy(d.end)}</td></tr>)}</tbody>
          </table>
          {curDasa && (
            <>
              <h4>{names[curDasa.lord]} தசையில் புத்திகள்</h4>
              <div className="rp-bhukti">{curDasa.bhuktis.map((b) => <span key={b.start} className={now?.bhukti === b.lord && Date.parse(b.start) <= Date.now() && Date.now() < Date.parse(b.end) ? 'cur' : ''}><b>{names[b.lord]}</b> {dmy(b.start)} – {dmy(b.end)}</span>)}</div>
            </>
          )}
        </section>
      )}

      {cp && (
        <section className="rp-sec">
          <h3>ஒருங்கிணைந்த பலன்</h3>
          {cp.planets.map((x) => (
            <div key={x.planet} className={`rp-planet ${x.tone}`}>
              <h5>{names[x.planet]} · {x.house}ம் பாவம் · <span>{TONE_LABEL[x.tone]}</span></h5>
              <ul>{x.palan.slice(0, 2).map((l, i) => <li key={i}>{l.text}</li>)}{x.problems.slice(0, 1).map((l, i) => <li key={'p' + i} className="bad">{l}</li>)}</ul>
            </div>
          ))}
        </section>
      )}

      {go && (
        <section className="rp-sec rp-break">
          <h3>இன்றைய கோச்சாரம் ({dmy(transit.at)}) – ஜென்ம ராசியிலிருந்து</h3>
          <p className="rp-alerts">{go.alerts.map((a) => a.text).join(' · ')} · சாதகம் {go.score}/9</p>
          <table className="rp-table">
            <thead><tr><th>கிரகம்</th><th>கோச்சார ராசி</th><th>ராசிக்கு</th><th>பலன்</th></tr></thead>
            <tbody>{go.rows.map((r) => <tr key={r.planet}><td><b>{names[r.planet]}</b></td><td>{signs[r.sign]} {dms(r.degree)}</td><td>{r.house}</td><td className={r.good ? 'good' : 'bad'}>{r.good ? 'சாதகம் – ' : 'கவனம் – '}{r.note}</td></tr>)}</tbody>
          </table>
        </section>
      )}

      {dates && dates.length > 0 && (
        <section className="rp-sec">
          <h3>முக்கியத் தேதிகள் – அடுத்த 3 ஆண்டு</h3>
          <table className="rp-table"><tbody>
            {dates.filter((e) => e.kind !== 'karma').slice(0, 18).map((e, i) => <tr key={i}><td><b>{dmyK(e.date)}</b></td><td className={e.tone === 'g' ? 'good' : e.tone === 'b' ? 'bad' : ''}>{e.text.replace(/[⚠✓]/g, '').trim()}</td></tr>)}
          </tbody></table>
        </section>
      )}

      <section className="rp-sec">
        <h3>பரிகாரங்கள்</h3>
        {rx.list.length ? (
          <ol className="rp-rx">{rx.list.map((x) => <li key={x.id}><b>{x.title}</b> – {x.text} <em>({[x.day, x.freq, x.time].filter(Boolean).join(' · ')})</em>{x.note ? ` 📝 ${x.note}` : ''}</li>)}</ol>
        ) : cp?.remedyFor?.length ? (
          <ol className="rp-rx">{cp.remedyFor.map((x) => <li key={x.planet}><b>{names[x.planet]}</b> – {x.remedies.slice(0, 2).map((r) => r.text).join('; ')}</li>)}</ol>
        ) : <p>—</p>}
      </section>

      <div className="rp-foot">
        <span>நம்பிக்கை சார்ந்த ஜோதிடக் குறிப்புகள்; மருத்துவ / சட்ட / நிதி ஆலோசனைக்கு மாற்று அல்ல.</span>
        <span className="rp-sign"><b>{signerName(doc)}</b> – ஜோதிடர் கையொப்பம்</span>
      </div>
    </div>,
    document.body,
  )
}
