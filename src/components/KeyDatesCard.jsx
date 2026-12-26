import { useEffect, useMemo, useState } from 'react'
import { CHENNAI, KINDS, dmy, keyDates, readLoc } from '../lib/keyDates.js'

/** இந்த ஜாதகரின் முக்கியத் தேதிகள் – எல்லாப் பகுதிகளிலிருந்தும் ஒரே காலவரிசையில் (3 ஆண்டு). */
export default function KeyDatesCard({ chart }) {
  const [ev, setEv] = useState(null)
  const [kind, setKind] = useState('')
  const [copied, setCopied] = useState(false)
  const loc = useMemo(() => readLoc() || CHENNAI, [])
  useEffect(() => {
    let live = true
    keyDates(chart, loc).then((r) => live && setEv(r))
    return () => { live = false }
  }, [chart, loc])

  const list = (ev || []).filter((e) => !kind || e.kind === kind)
  const shown = list.slice(0, kind ? 60 : 25)
  const copy = async () => {
    try { await navigator.clipboard.writeText(['முக்கியத் தேதிகள்:', ...list.filter((e) => e.kind !== 'karma').slice(0, 20).map((e) => `${dmy(e.date)} – ${e.text.replace(/[⚠✓]/g, '').trim()}`)].join('\n')); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { /* blocked */ }
  }
  return (
    <details id="key-dates" className="nt-card key-dates" open>
      <summary><b>📅 இந்த ஜாதகரின் முக்கியத் தேதிகள் – அடுத்த 3 ஆண்டு</b>{ev ? ` (${ev.length})` : ' – கணக்கிடுகிறது…'}</summary>
      <div className="kd-filter">{KINDS.map(([k2, l]) => <button key={k2 || 'all'} type="button" className={`${kind === k2 ? 'on' : ''}${k2 === 'karma' ? ' kd-karma' : ''}`} onClick={() => setKind(k2)}>{l}</button>)}</div>
      <ul className="kd-list">
        {shown.map((e, i) => <li key={i} className={`t-${e.tone}${e.kind === 'karma' ? ' kd-karma' : ''}`}><b>{dmy(e.date)}</b><span>{e.text}</span></li>)}
      </ul>
      {list.length > shown.length && <p className="hint">மேலும் {list.length - shown.length} – மேலே வகையைத் தேர்ந்தெடுக்கவும்.</p>}
      <button type="button" className="secondary" onClick={copy}>{copied ? 'Copy ஆனது ✓' : '📋 வாடிக்கையாளருக்கு Copy'}</button>
      <p className="hint">பச்சை = சாதகம், ஆரஞ்சு = கவனம். புத்தி, கோச்சாரம், ராகு, கிரகணம், யோகி புள்ளி, பிறந்தநாள் – எல்லாப் பகுதிகளின் தேதிகளும் இங்கே ஒன்றாக. (யோகி / அவயோகி தேதிகள் copy-ல் வராது.)</p>
    </details>
  )
}
