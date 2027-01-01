import { useState } from 'react'
import { nakshatras, signs } from '../lib/astro.js'
import { EVENTS, rectify, windows } from '../lib/rectify.js'

// ⏰ பிறந்த நேரச் சரிபார்ப்பு – the customer's known life events → the birth time (within ±range)
// whose dasa periods fit them best, with the lagna and star of each candidate.
const PN = { Sun: 'சூரியன்', Moon: 'சந்திரன்', Mars: 'செவ்வாய்', Mercury: 'புதன்', Jupiter: 'குரு', Venus: 'சுக்கிரன்', Saturn: 'சனி', Rahu: 'ராகு', Ketu: 'கேது' }
const t12 = (hm) => { const [h, m] = hm.split(':').map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}` }
const star = (c) => `${c.positions.Moon.nakshatra} ${c.positions.Moon.pada}`

export default function RectifyCard({ chart }) {
  const [events, setEvents] = useState([{ id: 'whenmarry', date: '' }, { id: 'getjob', date: '' }])
  const [range, setRange] = useState(60)
  const [res, setRes] = useState(null)
  const [prog, setProg] = useState(null)
  const ok = events.filter((e) => /^\d{4}-\d{2}-\d{2}$/.test(e.date))
  const birthYmd = chart.utc?.slice(0, 10)
  const run = async () => {
    setRes(null); setProg(0)
    try { setRes(await rectify(chart, ok, { range, step: range > 60 ? 4 : 2, onProgress: setProg })) } catch { setRes([]) }
    setProg(null)
  }
  const set = (i, k, v) => setEvents(events.map((e, j) => (j === i ? { ...e, [k]: v } : e)))
  const ws = res?.length ? windows(res, range) : []
  const best = ws[0]
  const givenW = ws.find((w) => w.given)
  const top = ws.slice(0, 4)
  const sameLagna = top.every((w) => w.lagna === chart.ascSign)
  const span = (w) => (w.from === w.to ? t12(w.mid.local) : `${t12(w.items[0].local)} – ${t12(w.items[w.items.length - 1].local)}`)
  const shift = (w) => (w.given ? 'கொடுத்த நேரம் உள்ளே' : `${w.from > 0 ? '+' : ''}${w.from}${w.to !== w.from ? ` … ${w.to > 0 ? '+' : ''}${w.to}` : ''} நிமி.`)
  const givenOk = givenW && givenW.pct >= 95
  return (
    <div className="rect">
      <p className="hint">பிறந்த நேரம் சந்தேகமாக இருந்தால், வாடிக்கையாளர் வாழ்க்கையில் நடந்த நிகழ்வுகளின் தேதிகளைக் கொடுங்கள் (குறைந்தது 2, அதிகமானால் துல்லியம் கூடும்). கொடுத்த நேரத்துக்கு ±{range} நிமிடத்துக்குள் ஒவ்வொரு சில நிமிடத்துக்கும் ஜாதகம் கணித்து, எந்த நேரத்தின் தசா-புத்தி இந்த நிகழ்வுகளுடன் அதிகம் பொருந்துகிறது என்று காட்டும்.</p>
      {events.map((e, i) => (
        <div key={i} className="rect-ev">
          <select value={e.id} onChange={(x) => set(i, 'id', x.target.value)} aria-label="நிகழ்வு">{EVENTS.map(([id, l]) => <option key={id} value={id}>{l}</option>)}</select>
          <input type="date" value={e.date} min={birthYmd} max={new Date().toLocaleDateString('en-CA')} onChange={(x) => set(i, 'date', x.target.value)} aria-label="தேதி" />
          <button type="button" className="x" aria-label="நீக்கு" onClick={() => setEvents(events.filter((_, j) => j !== i))}>×</button>
        </div>
      ))}
      <div className="rect-row">
        <button type="button" onClick={() => setEvents([...events, { id: 'childyoga', date: '' }])}>+ நிகழ்வு</button>
        <label>வரம்பு <select value={range} onChange={(e) => setRange(+e.target.value)}><option value={30}>±30 நிமி.</option><option value={60}>±1 மணி</option><option value={120}>±2 மணி</option></select></label>
        <button type="button" className="primary" disabled={ok.length < 2 || prog != null} onClick={run}>{prog != null ? `கணக்கிடுகிறது… ${Math.round(prog * 100)}%` : '⏰ நேரத்தைச் சரிபார்'}</button>
      </div>
      {ok.length < 2 && <p className="muted">குறைந்தது 2 நிகழ்வுகளுக்குத் தேதி கொடுங்கள்.</p>}
      {best && (
        <div className="rect-res">
          <div className={`rect-verdict ${givenOk ? 'good' : 'mid'}`}>
            {givenOk
              ? <>✓ கொடுத்த நேரம் நிகழ்வுகளுடன் நன்றாகப் பொருந்துகிறது (பொருத்தம் {givenW.pct}%). பிறந்த நேரம் சரியாக இருக்க வாய்ப்பு அதிகம்.</>
              : <>அதிகம் பொருந்தும் நேர வரம்பு: <b>{span(best)}</b> ({shift(best)}) · கொடுத்த நேரத்தின் பொருத்தம் {givenW?.pct ?? 0}%</>}
            {!givenOk && best.edge && <small>⚠️ இந்த வரம்பு தேடலின் ஓரத்தில் உள்ளது – பெரிய வரம்பில் (±2 மணி) மீண்டும் பாருங்கள் அல்லது இன்னும் நிகழ்வுகளைச் சேருங்கள்.</small>}
            <small>{sameLagna ? `முதல் வரம்புகள் எல்லாவற்றிலும் லக்னம் ${signs[chart.ascSign]} – லக்னம் உறுதி.` : 'முதல் வரம்புகளில் லக்னம் மாறுகிறது – வாடிக்கையாளரின் தோற்றம், குணத்துடன் ஒப்பிட்டு லக்னத்தை முடிவு செய்யுங்கள்.'}</small>
          </div>
          <ol className="rect-list">{top.map((w) => (
            <li key={w.from} className={w.given ? 'given' : ''}>
              <b>{span(w)}</b><span>{shift(w)}</span>
              <span>{signs[w.lagna]} லக்னம் · {star(w.mid.chart)}</span>
              <i><em style={{ width: `${w.pct}%` }} /></i>
            </li>
          ))}</ol>
          {givenW && !top.includes(givenW) && <p className="muted">கொடுத்த நேரத்தின் வரம்பு: {span(givenW)} · பொருத்தம் {givenW.pct}%</p>}
          <details className="rect-why"><summary>ஏன் {span(best)}? – நிகழ்வு வாரியாக</summary>
            <ul>{best.mid.fits.map((f) => (
              <li key={f.id + f.date}><b>{EVENTS.find((e) => e[0] === f.id)[1]} ({f.date.split('-').reverse().join('-')})</b>: {PN[f.dasa]} தசை – {PN[f.bhukti]} புத்தி – {PN[f.antara]} அந்தரம்{f.sook ? ` – ${PN[f.sook]} சூட்சுமம்` : ''}{f.why?.length ? ` · ${f.why.join(', ')}` : ''}</li>
            ))}</ul>
          </details>
          <p className="hint">இது உதவிக் கணக்கு மட்டுமே; இறுதி முடிவு உங்களுடையது. சரியான நேரம் என்று முடிவு செய்தால், ஜாதகப் படிவத்தில் பிறந்த நேரத்தை மாற்றி மீண்டும் கணியுங்கள். {nakshatras.indexOf(best.mid.chart.positions.Moon.nakshatra) !== chart.panchang?.nakshatra && '⚠️ இந்த நேரத்தில் நட்சத்திரம் மாறுகிறது!'}</p>
        </div>
      )}
    </div>
  )
}
