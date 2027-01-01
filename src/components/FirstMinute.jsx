import { useEffect, useMemo, useState } from 'react'
import { transitAt } from '../lib/astro.js'
import { firstMinute } from '../lib/firstMinute.js'

// ⚡ முதல் நிமிடக் குறிப்பு – appears as soon as the client's chart is ready in the consult tab.
let skyCache = null
const sky = () => (skyCache ||= transitAt(new Date()).catch(() => { skyCache = null; return null }))

export default function FirstMinute({ chart, jup, name }) {
  const [transit, setTransit] = useState(null)
  const [ok, setOk] = useState(false)
  useEffect(() => { let live = true; sky().then((t) => live && setTransit(t)); return () => { live = false } }, [])
  const fm = useMemo(() => (chart ? firstMinute(chart, { transit, jup }) : null), [chart, transit, jup])
  if (!fm?.lines.length) return null
  const text = `வணக்கம்${name ? ` ${name}` : ''} 🙏 உங்கள் ஜாதகத்தைப் பார்த்தேன்:\n${fm.opening}`
  const copy = () => navigator.clipboard?.writeText(text).then(() => { setOk(true); setTimeout(() => setOk(false), 1800) }).catch(() => {})
  return (
    <div className="fm" aria-label="முதல் நிமிடக் குறிப்பு">
      <div className="fm-head"><b>⚡ முதல் நிமிடக் குறிப்பு</b><small>முதலில் இவற்றைச் சொல்லுங்கள் – வாடிக்கையாளர் “ஆமாம்” என்றால் நம்பிக்கை வரும்</small></div>
      <ol className="fm-list">{fm.lines.map((l) => (
        <li key={l.head}><span className="fm-ic" aria-hidden="true">{l.icon}</span><div><b>{l.head}</b><p>{l.text}{l.ask && <em> {l.ask}</em>}</p>{l.note && <small>{l.note}</small>}</div></li>
      ))}</ol>
      <button type="button" onClick={copy}>{ok ? '✓ நகலெடுக்கப்பட்டது' : '📋 chat-க்கு நகலெடு'}</button>
    </div>
  )
}
