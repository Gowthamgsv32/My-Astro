import { useEffect, useMemo, useState } from 'react'
import { transitAt } from '../lib/astro.js'
import { currentPeriod } from '../lib/dasa.js'
import { customerQuestion } from '../lib/kelvi.js'
import { problemsFor, solveProblem, solveSummary, solveText } from '../lib/problemSolver.js'
import { ym } from '../lib/quickReading.js'

// Jupiter's sign month by month for the next 15 years (same for every chart; computed once).
let jupiterCache = null
export function jupiterMonths() {
  if (!jupiterCache) {
    jupiterCache = (async () => {
      const out = []
      const d = new Date()
      d.setDate(15)
      for (let i = 0; i < 180; i++) {
        const t = new Date(d.getFullYear(), d.getMonth() + i, 15)
        const r = await transitAt(t)
        out.push({ t: +t, sign: r.positions.Jupiter.sign })
      }
      return out
    })().catch(() => { jupiterCache = null; return null })
  }
  return jupiterCache
}

const addDays = (n) => {
  const d = new Date(Date.now() + n * 86400000)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** பிரச்சனை → தீர்வு: pick the customer's problem; get the reason, timing and a three-tier solution. */
export default function ProblemSolverSection({ chart, name, customer, onAddNote }) {
  const list = useMemo(() => problemsFor(chart), [chart])
  // The house the running dasa points at (கேள்வி PDF): problems about that house are marked as likely.
  const likely = useMemo(() => {
    const cp = chart.dasa ? currentPeriod(chart.dasa) : null
    const q = cp && Number.isInteger(chart.ascSign) ? customerQuestion(chart, { dasaLord: cp.dasa, bhuktiLord: cp.bhukti }) : null
    return new Set([q?.main?.house, q?.sub?.house].filter(Boolean))
  }, [chart])
  const [id, setId] = useState(null)
  const [jup, setJup] = useState(null)
  const [copied, setCopied] = useState(false)
  const [follow, setFollow] = useState(() => addDays(21))
  const [saved, setSaved] = useState(false)
  useEffect(() => { setId(null); setSaved(false) }, [chart])
  useEffect(() => {
    if (!id) return undefined
    let live = true
    jupiterMonths().then((m) => live && setJup(m))
    return () => { live = false }
  }, [id])

  const s = useMemo(() => (id ? solveProblem(chart, id, { jupiter: jup }) : null), [chart, id, jup])
  const text = s ? solveText(s, { name }) : ''
  const copy = () => navigator.clipboard?.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000) }).catch(() => {})
  const save = () => {
    if (!s) return
    const ok = onAddNote?.({ problem: s.id, label: `${s.prob.icon} ${s.prob.label}`, text: s.verdict.text, remedy: solveSummary(s), followUp: follow || null })
    if (ok) setSaved(true)
  }
  const pick = (x) => { setId(id === x ? null : x); setSaved(false) }

  return (
    <section id="sec-solve" className="result-block solve">
      <h2 className="result-title">பிரச்சனை → தீர்வு</h2>
      <p className="hint">வாடிக்கையாளர் சொல்லும் பிரச்சனையைத் தேர்வு செய்யவும் – ஜாதகத்தில் காரணம், எப்போது சரியாகும், என்ன செய்ய வேண்டும் என்று வரும்.</p>
      {list.some((p) => likely.has(p.houses[0])) && <p className="q-tip">⭐ = நடப்பு தசைப்படி இந்த ஜாதகர் கேட்க வாய்ப்புள்ள விஷயம்</p>}
      <div className="solve-chips" role="group" aria-label="பிரச்சனை">
        {list.map((p) => (
          <button type="button" key={p.id} className={id === p.id ? 'on' : ''} aria-pressed={id === p.id} onClick={() => pick(p.id)}>
            <span aria-hidden="true">{p.icon}</span> {p.label}{likely.has(p.houses[0]) && <span className="likely" title="நடப்பு தசைப்படி இந்தக் கேள்வி வர வாய்ப்பு அதிகம்"> ⭐</span>}
          </button>
        ))}
      </div>

      {s && (
        <div className="solve-body">
          <div className={`solve-verdict tone-${s.verdict.tone}`}>
            <b>{s.prob.icon} {s.prob.label}</b>
            <span>{s.verdict.text}</span>
          </div>
          <div className="solve-grid">
            <div className="q-card s-why">
              <h3>🔍 ஜாதகத்தில் காரணம்</h3>
              <ul>{s.reasons.map((r) => <li key={r.text} className={`tone-${r.tone}`}>{r.text}</li>)}</ul>
            </div>
            <div className="q-card s-when">
              <h3>📅 எப்போது சரியாகும்?</h3>
              {s.now && <p className={`s-now tone-${s.now.tone}`}>{s.now.text}</p>}
              {s.antaraNow && <p className={`s-antara tone-${s.antaraNow.tone}`}>🗓 {s.antaraNow.text}</p>}
              {s.windows.length > 0 && (
                <ul>
                  {s.windows.map((w) => (
                    <li key={w.start}>
                      <b>{ym(w.from)} – {ym(w.end)}{w.current ? ' (இப்போது)' : ''}:</b> {w.best && <span className="s-best">⭐ சிறந்த காலம்</span>} {w.text}
                      {w.antara && <div className="s-ant">🗓 {w.antara}</div>}
                      {w.guru && <div className="s-guru">🌟 {w.guru}</div>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="q-card s-fix">
              <h3>✅ தீர்வு</h3>
              <h4>1️⃣ செய்ய வேண்டியவை</h4>
              <ul>{s.practical.map((x) => <li key={x}>{x}</li>)}</ul>
              {s.books.length > 0 && (
                <>
                  <h4>2️⃣ எளிய பரிகாரம்</h4>
                  <ul>{s.books.map((b) => <li key={b.title}><b>{b.title}:</b> {b.text} <small className="kp-src">{b.source}</small></li>)}</ul>
                </>
              )}
              <h4>3️⃣ வழிபாடு</h4>
              <ul>{s.worship.map((w) => <li key={w.text}>{w.text}</li>)}</ul>
              {s.caution && <p className="s-caution">⚠️ {s.caution}</p>}
            </div>
          </div>
          <div className="solve-actions">
            <button type="button" onClick={copy}>{copied ? '✓ நகலெடுக்கப்பட்டது' : '📋 Copy'}</button>
            <a className="button wa" href={`https://wa.me/${customer?.phone ? `91${customer.phone.replace(/\D/g, '').slice(-10)}` : ''}?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer">WhatsApp</a>
            <span className="solve-save">
              <label>Follow-up <input type="date" value={follow} onChange={(e) => setFollow(e.target.value)} /></label>
              <button type="button" className="primary" onClick={save} disabled={saved}>{saved ? '✓ பதிவேட்டில் சேர்ந்தது' : '📒 பதிவேட்டில் சேர்'}</button>
            </span>
          </div>
          {customer && <p className="q-tip">பதிவேடு: {customer.name} – {customer.notes?.length || 0} முந்தைய பதிவுகள்</p>}
        </div>
      )}
    </section>
  )
}
