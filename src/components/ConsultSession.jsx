import { useEffect, useRef, useState } from 'react'
import { chartLine } from '../lib/consult.js'
import { solveSummary } from '../lib/problemSolver.js'

// ⏱️ ஆலோசனை நேரம்: a timer for AstroTalk / Astrolocal calls and chats – per-minute rate, earnings,
// a planned length that turns the clock amber a minute before and red after, quick notes, and a
// one-message summary (questions, answers, remedies) to copy or send on WhatsApp at the end.
// Finished sessions go to a small log on this device (today's minutes and earnings).
const LOG_KEY = 'astro.sessions.v1'
const RATE_KEY = 'astro.session.rate'
const loadLog = () => { try { return JSON.parse(localStorage.getItem(LOG_KEY)) || [] } catch { return [] } }
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const todayIso = () => new Date().toLocaleDateString('en-CA')

export function sessionSummary({ name, chart, history, notes, secs }) {
  const lines = [`🙏 வணக்கம்${name ? ` ${name}` : ''}, இன்றைய ஆலோசனையின் சுருக்கம்:`]
  if (chart) lines.push(chartLine(chart))
  history.slice().reverse().forEach((h, i) => {
    lines.push('', `❓ ${i + 1}. ${h.q || h.items.map((s) => s.prob.label).join(', ')}`)
    h.items.forEach((s) => lines.push(`${s.prob.icon} ${s.prob.label}: ${s.verdict.text}`, `✅ பரிகாரம்: ${solveSummary(s)}`))
  })
  if (notes.trim()) lines.push('', `📝 குறிப்பு: ${notes.trim()}`)
  if (secs) lines.push('', `⏱️ ஆலோசனை நேரம்: ${Math.max(1, Math.round(secs / 60))} நிமிடம்`)
  lines.push('', 'நம்பிக்கையுடன் இருங்கள் – இறையருள் துணை நிற்கும் 🙏')
  return lines.join('\n')
}

export default function ConsultSession({ name, chart, history, notify }) {
  const [run, setRun] = useState(false)
  const [secs, setSecs] = useState(0)
  const [plan, setPlan] = useState(10)
  const [rate, setRate] = useState(() => localStorage.getItem(RATE_KEY) || '')
  const [notes, setNotes] = useState('')
  const [log, setLog] = useState(loadLog)
  const [open, setOpen] = useState(false)
  const warned = useRef(false)
  useEffect(() => {
    if (!run) return undefined
    const t0 = Date.now() - secs * 1000
    const id = setInterval(() => setSecs(Math.floor((Date.now() - t0) / 1000)), 500)
    return () => clearInterval(id)
  }, [run]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (run && plan && secs >= plan * 60 - 60 && !warned.current) {
      warned.current = true
      navigator.vibrate?.([200, 100, 200])
      notify?.(`⏱️ திட்டமிட்ட ${plan} நிமிடத்துக்கு இன்னும் 1 நிமிடம் – முடிக்கத் தயாராகுங்கள்`)
    }
  }, [secs, run, plan, notify])
  const mins = secs / 60
  const earn = rate ? Math.round(Math.ceil(mins) * +rate) : null
  const state = plan && secs >= plan * 60 ? 'over' : plan && secs >= plan * 60 - 60 ? 'near' : ''
  const today = log.filter((x) => x.date === todayIso())
  const text = sessionSummary({ name, chart, history, notes, secs })

  const finish = () => {
    if (secs < 10) { setRun(false); setSecs(0); return }
    const entry = { date: todayIso(), name: name || 'வாடிக்கையாளர்', mins: Math.max(1, Math.ceil(mins)), earn: earn || 0, q: history.length }
    const next = [entry, ...log].slice(0, 500)
    try { localStorage.setItem(LOG_KEY, JSON.stringify(next)) } catch { /* full */ }
    setLog(next); setRun(false); setSecs(0); warned.current = false
    notify?.(`✓ ஆலோசனை பதிவானது – ${entry.mins} நிமிடம்${entry.earn ? ` · ₹${entry.earn}` : ''}`)
  }
  const copy = () => navigator.clipboard?.writeText(text).then(() => notify?.('📋 சுருக்கம் நகலெடுக்கப்பட்டது')).catch(() => {})

  return (
    <div className={`cs-bar${run ? ' run' : ''}${state ? ` ${state}` : ''}`}>
      <div className="cs-top">
        <span className="cs-clock" aria-live="off">⏱️ {mmss(secs)}</span>
        {earn != null && <span className="cs-earn">₹{earn}</span>}
        <span className="cs-btns">
          <button type="button" className="primary" onClick={() => setRun(!run)}>{run ? '⏸ நிறுத்து' : secs ? '▶ தொடர்' : '▶ ஆலோசனை தொடங்கு'}</button>
          {secs > 0 && <button type="button" onClick={finish}>⏹ முடி & பதிவு</button>}
          <button type="button" className="ghost" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? '▲' : '📝 சுருக்கம்'}</button>
        </span>
      </div>
      {open && (
        <div className="cs-body">
          <div className="cs-set">
            <label>திட்டம் <select value={plan} onChange={(e) => { setPlan(+e.target.value); warned.current = false }}>{[0, 5, 10, 15, 20, 30, 45, 60].map((m) => <option key={m} value={m}>{m ? `${m} நிமி.` : 'இல்லை'}</option>)}</select></label>
            <label>₹ / நிமிடம் <input type="number" inputMode="decimal" min="0" value={rate} onChange={(e) => { setRate(e.target.value); localStorage.setItem(RATE_KEY, e.target.value) }} placeholder="எ.கா. 20" /></label>
            {today.length > 0 && <span className="cs-today">இன்று: {today.length} ஆலோசனை · {today.reduce((n, x) => n + x.mins, 0)} நிமி.{today.some((x) => x.earn) ? ` · ₹${today.reduce((n, x) => n + x.earn, 0)}` : ''}</span>}
          </div>
          <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="பேசும்போது குறிப்புகள் – பெயர்கள், தேதிகள், கூடுதல் கேள்விகள்…" />
          <textarea className="cs-sum" readOnly rows={7} value={text} />
          <div className="cs-act">
            <button type="button" onClick={copy}>📋 சுருக்கம் Copy</button>
            <a className="button wa" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer">WhatsApp</a>
          </div>
        </div>
      )}
    </div>
  )
}
