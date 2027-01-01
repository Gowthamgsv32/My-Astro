import { useEffect, useRef, useState } from 'react'

// 🎤 Voice input with the browser's own speech recognition (Chrome / Android / Safari).
// Tamil by default; English words spoken in between usually come through as well.
const SR = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null
export const canListen = !!SR

export default function MicButton({ onText, lang = 'ta-IN', label = 'குரலில் சொல்லுங்கள்', notify }) {
  const [on, setOn] = useState(false)
  const rec = useRef(null)
  useEffect(() => () => rec.current?.abort(), [])
  if (!SR) return null
  const start = () => {
    if (on) { rec.current?.stop(); return }
    const r = new SR()
    r.lang = lang
    r.interimResults = false
    r.maxAlternatives = 1
    r.onresult = (e) => { const t = e.results[0]?.[0]?.transcript?.trim(); if (t) onText(t) }
    r.onerror = (e) => { if (e.error !== 'aborted' && e.error !== 'no-speech') notify?.(e.error === 'not-allowed' ? 'Mic அனுமதி கொடுக்கவும் (browser settings)' : 'குரலைப் புரிந்துகொள்ள முடியவில்லை – மீண்டும் முயற்சிக்கவும்', true) }
    r.onend = () => setOn(false)
    rec.current = r
    try { r.start(); setOn(true) } catch { setOn(false) }
  }
  return <button type="button" className={`mic-btn${on ? ' on' : ''}`} onClick={start} aria-label={label} title={label}>{on ? '🔴' : '🎤'}</button>
}
