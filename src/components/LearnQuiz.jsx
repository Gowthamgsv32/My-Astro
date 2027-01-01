import { useMemo, useState } from 'react'
import { loadQuiz, quizFor, saveQuiz } from '../lib/quiz.js'
import { addDays, todayYmd } from '../lib/reminders.js'

// 📚 தினம் ஒரு பாடம் – today's 5 questions, the answer and reason after each pick, a score and a streak.
export default function LearnQuiz() {
  const today = todayYmd()
  const qs = useMemo(() => quizFor(today), [today])
  const [log, setLog] = useState(loadQuiz)
  const picks = log[today]?.picks || []
  const done = picks.length >= qs.length
  const score = picks.filter((p, i) => p === qs[i]?.answer).length
  let streak = 0
  for (let d = done ? today : addDays(today, -1); log[d]?.picks?.length >= 5; d = addDays(d, -1)) streak++
  const choose = (i, k) => {
    if (picks[i] != null) return
    const next = [...picks]; next[i] = k
    const v = { ...log, [today]: { picks: next } }
    setLog(v); saveQuiz(v)
  }
  const cur = Math.min(picks.length, qs.length - 1)
  return (
    <div className="ml-card lq">
      <h3>📚 தினம் ஒரு பாடம் <span className="ml-streak">🔥 {streak} நாள்</span></h3>
      {done ? (
        <div className="lq-done">
          <b>இன்றைய மதிப்பெண்: {score} / {qs.length}</b> {score === qs.length ? '🏆 அருமை!' : score >= 3 ? '👍 நல்லது!' : '📖 நாளை இன்னும் சிறப்பாக!'}
          <details><summary>இன்றைய கேள்விகளும் விளக்கமும்</summary>
            <ol>{qs.map((q, i) => <li key={q.q}><b>{q.q}</b><br />✓ {q.options[q.answer]}{picks[i] !== q.answer && <span className="lq-bad"> (நீங்கள்: {q.options[picks[i]]})</span>}<small>{q.why}</small></li>)}</ol>
          </details>
          <p className="muted">நாளை புதிய 5 கேள்விகள் வரும்.</p>
        </div>
      ) : (
        <div className="lq-q">
          <small>கேள்வி {cur + 1} / {qs.length}</small>
          <p><b>{qs[cur].q}</b></p>
          <div className="lq-opts">{qs[cur].options.map((o, k) => <button key={o} type="button" onClick={() => choose(cur, k)}>{o}</button>)}</div>
          {cur > 0 && (() => { const p = qs[cur - 1]; const ok = picks[cur - 1] === p.answer; return <p className={`lq-last ${ok ? 'ok' : 'bad'}`}>{ok ? '✓ சரி!' : `✗ சரியான விடை: ${p.options[p.answer]}`} <small>{p.why}</small></p> })()}
        </div>
      )}
    </div>
  )
}
