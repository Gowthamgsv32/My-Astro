import { useState } from 'react'
import { signs } from '../lib/astro.js'
import { PRASHNA_TOPICS, VERDICT, judgePrashna, numberLagna, prashnaSky } from '../lib/prashna.js'

// 🔢 ப்ரஸ்னம் – for a client with no birth time: a number 1–108 or the question moment.
const readLoc = () => { try { return JSON.parse(localStorage.getItem('astro.todayLoc')) || undefined } catch { return undefined } }

export default function PrashnaCard({ notify }) {
  const [mode, setMode] = useState('num')
  const [num, setNum] = useState('')
  const [topic, setTopic] = useState('marry')
  const [res, setRes] = useState(null)
  const [busy, setBusy] = useState(false)
  const n = +num
  const ok = mode === 'time' || (Number.isInteger(n) && n >= 1 && n <= 108)
  const run = async () => {
    setBusy(true)
    try {
      const sky = await prashnaSky(new Date(), readLoc())
      const lagna = mode === 'num' ? numberLagna(n).sign : sky.ascSign
      setRes({ ...judgePrashna(sky, lagna, topic), at: sky.at, n: mode === 'num' ? n : null, topic })
    } catch { notify?.('கணிக்க முடியவில்லை', true) }
    setBusy(false)
  }
  const t = res && PRASHNA_TOPICS.find((x) => x[0] === res.topic)
  const text = res ? [`🔢 ப்ரஸ்னம் – ${t[1].replace(/^\S+\s/, '')}`, `${res.at.toLocaleString('ta-IN', { dateStyle: 'medium', timeStyle: 'short' })}${res.n ? ` · எண் ${res.n}` : ''} · ${signs[res.lagna]} லக்னம்`, VERDICT[res.verdict][0], `காலம்: ${res.speed}`].join('\n') : ''
  return (
    <div className="pr">
      <p className="hint">பிறந்த நேரம் தெரியாதவர்களுக்கு: அவரிடம் 1 முதல் 108 வரை மனதில் தோன்றும் ஒரு எண்ணைச் சொல்லச் சொல்லுங்கள் (அல்லது கேள்வி கேட்ட இந்த நேரத்தையே எடுக்கலாம்). அந்த லக்னத்தையும் இப்போதைய கிரக நிலையையும் வைத்து காரியம் சாதகமா என்று காட்டும்.</p>
      <div className="pr-mode" role="radiogroup" aria-label="ப்ரஸ்ன முறை">
        <label><input type="radio" checked={mode === 'num'} onChange={() => setMode('num')} /> எண் (1–108)</label>
        <label><input type="radio" checked={mode === 'time'} onChange={() => setMode('time')} /> கேள்வி கேட்ட நேரம்</label>
      </div>
      <div className="pr-row">
        {mode === 'num' && <input type="number" inputMode="numeric" min="1" max="108" value={num} onChange={(e) => setNum(e.target.value)} placeholder="எண்" aria-label="எண் 1 முதல் 108" />}
        <select value={topic} onChange={(e) => setTopic(e.target.value)} aria-label="கேள்வியின் விஷயம்">{PRASHNA_TOPICS.map(([id, l]) => <option key={id} value={id}>{l}</option>)}</select>
        <button type="button" className="primary" disabled={!ok || busy} onClick={run}>{busy ? 'கணிக்கிறது…' : '🔢 பதில் பார்'}</button>
      </div>
      {res && (
        <div className={`pr-res ${VERDICT[res.verdict][1]}`}>
          <b className="pr-v">{VERDICT[res.verdict][0]}</b>
          <p className="pr-meta">{res.n ? `எண் ${res.n} → ` : 'கேள்வி நேர '}{signs[res.lagna]} லக்னம் · {res.house}-ம் பாவம் (அதிபதி வழியாக) · {res.kind}</p>
          <p className="pr-meta">⏱ காலம்: {res.speed}</p>
          <ul>{res.points.map((p) => <li key={p.text} className={p.ok ? 'ok' : 'no'}>{p.ok ? '✓' : '✗'} {p.text}</li>)}</ul>
          <button type="button" onClick={() => navigator.clipboard?.writeText(text).then(() => notify?.('நகலெடுக்கப்பட்டது'))}>📋 நகலெடு</button>
          <p className="muted">ப்ரஸ்னம் ஒரு கேள்விக்கு ஒரு முறை மட்டும் பார்க்க வேண்டும் – பதில் பிடிக்கவில்லை என்று மீண்டும் மீண்டும் பார்க்க வேண்டாம். பிறந்த ஜாதகம் கிடைத்தால் அதனுடன் சேர்த்துச் சொல்லுங்கள்.</p>
        </div>
      )}
    </div>
  )
}
