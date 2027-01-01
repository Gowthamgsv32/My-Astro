import { useEffect, useState } from 'react'
import { sankalpaPanchang } from '../lib/astro.js'
import { PREFACE, YAMA_NAMES, buildSankalpam } from '../lib/sankalpam.js'
import { dayLabel } from '../lib/reminders.js'

// 📜 The sankalpam for a tarpanam day, computed from that day's panchangam at the place saved in
// "இன்றைய பஞ்சாங்கம்" (else Chennai), with copy / WhatsApp, a short செய்முறை and, for யம /
// பீஷ்ம தர்ப்பணம், their own mantras.
const readLoc = () => { try { return JSON.parse(localStorage.getItem('astro.todayLoc')) || {} } catch { return {} } }

export default function SankalpamPanel({ item, onClose, notify }) {
  const [text, setText] = useState(null)
  const [err, setErr] = useState(false)
  useEffect(() => {
    let live = true
    setText(null); setErr(false)
    sankalpaPanchang(item.date, readLoc()).then((p) => live && setText(buildSankalpam(p, item))).catch(() => live && setErr(true))
    return () => { live = false }
  }, [item])
  const full = text ? `${item.title} · ${dayLabel(item.date)}\n\n${text}` : ''
  const copy = () => navigator.clipboard?.writeText(full).then(() => notify?.('📋 சங்கல்பம் copy ஆனது'), () => {})
  const wa = () => window.open('https://wa.me/?text=' + encodeURIComponent(full), '_blank', 'noopener')
  const k = item.kind
  return (
    <div className="skp" role="region" aria-label="சங்கல்பம்">
      <div className="skp-head">
        <b>📜 சங்கல்பம் – {item.title.replace(' – தர்ப்பணம்', '')}</b>
        <small>{dayLabel(item.date)}</small>
        <button type="button" className="skp-x" onClick={onClose} aria-label="மூடு">✕</button>
      </div>
      {err ? <p className="muted">கணக்கிட முடியவில்லை.</p> : !text ? <p className="muted">கணக்கிடுகிறது…</p> : (
        <>
          <details className="skp-pre"><summary>முன்பகுதி (ஆசமனம் … ஸம்வத்ஸராணாம் மத்யே)</summary><p>{PREFACE}</p></details>
          <p className="skp-text">{text}</p>
          {k !== 'yama' && k !== 'bhishma' && <p className="skp-tip">🐟 அன்றைய தர்மம்: கோவில் குளம் / ஏரி மீன்களுக்குப் பொரி தூவலாம் – பித்ரு சாபம், பல ஜென்மப் பாவம் குறைய (சித்தர் பரிகாரம் S21).</p>}
          <div className="actions">
            <button type="button" onClick={copy}>📋 Copy</button>
            <button type="button" onClick={wa}>WhatsApp</button>
          </div>
        </>
      )}
      {k === 'yama' && (
        <details className="skp-more" open>
          <summary>யம தர்ப்பண மந்த்ரம் (ஒவ்வொன்றும் 3 முறை)</summary>
          <ol className="skp-yama">{YAMA_NAMES.map(([a, b]) => <li key={a}>{a} நம: – {b} தர்ப்பயாமி</li>)}</ol>
          <p>அனேன யம தர்ப்பணேன ஸபரிவார: யம: ப்ரீயதாம். பிறகு 10 முறை ஜபம்: <i>யமோ நிஹந்தா பித்ரு தர்மராஜோ வைவஸ்வதோ தண்டதரஸ்ச கால: | ப்ரேதாதிபோ தத்தக்ருதானுஸாரீ க்ருதாந்த: ஏதத் தஸக்ருஜ்ஜபந்தி ||</i></p>
          <p>நமஸ்காரம்: <i>நீலபர்வதஸங்காஸோ ருத்ரகோபஸமுத்பவ: | காலோதண்டதரோ தேவோ வைவஸ்வத நமோஸ்துதே ||</i></p>
          <p className="muted">தகப்பனார் உள்ளவர்களும் யம தர்ப்பணம் செய்யலாம்.</p>
        </details>
      )}
      {k === 'bhishma' && (
        <details className="skp-more" open>
          <summary>பீஷ்ம தர்ப்பணம் / அர்க்யம்</summary>
          <p><i>வையாக்ரபாத கோத்ராய ஸாங்க்ருத்ய ப்ரவராய ச | கங்காபுத்ராய பீஷ்மாய ப்ரதாஸ்யேஹம் திலோதகம் || அபுத்ராய ததாம்யேதத் ஸலிலம் பீஷ்மவர்மணே ||</i></p>
          <p>பிறகு 3 முறை அர்க்யம்: <i>பீஷ்மாய நம: இதமர்க்யம்</i>.</p>
          <p className="muted">எல்லோரும் செய்யலாம். பித்ரு தர்ப்பணம் செய்பவர்கள் பூணூல் இடமாக எள் கலந்த ஜலத்தால்; தகப்பனார் உள்ளவர்கள் பூணூலை இடது மணிக்கட்டு வரை மாற்றி, வெறும் ஜலத்தால்.</p>
        </details>
      )}
      <details className="skp-more">
        <summary>தர்ப்பணச் செய்முறை – சுருக்கம்</summary>
        <ol>
          <li>குளித்து, நெற்றிக்கு இட்டு, தெற்கு நோக்கி அமர்ந்து, தர்ப்பைப் பவித்ரம் அணிந்து ஆசமனம், ப்ராணாயாமம்.</li>
          <li>மேலே உள்ள சங்கல்பம் (பூணூல் வலமாக).</li>
          <li>பூணூல் இடமாக (ப்ராசீனாவீதம்) – கூர்ச்சத்தில் பித்ருக்களை ஆவாஹனம் செய்து ஆஸனம் அளித்தல்.</li>
          <li>எள்ளும் ஜலமும் கலந்து, கட்டைவிரல்–ஆள்காட்டி விரல் இடை (பித்ரு தீர்த்தம்) வழியாக: தந்தை வழி 3 தலைமுறை (பிதா, பிதாமஹர், ப்ரபிதாமஹர்), தாய் / பாட்டிகள், தாய் வழி (மாதாமஹர்) வர்க்கம் – ஒவ்வொருவருக்கும் கோத்ரம், பெயர் சொல்லி 3 முறை.</li>
          <li>பெயர் தெரியாத உறவினர்கள், காருண்ய பித்ருக்களுக்கும் தர்ப்பணம்; பிறகு உத்வாஸனம் (விடை கொடுத்தல்).</li>
          <li>பூணூல் வலமாக – ப்ரதக்ஷிண நமஸ்காரம்; "காயேன வாசா…" சொல்லி பலனை இறைவனுக்கு அர்ப்பணம்; ஆசமனம்.</li>
        </ol>
        <p className="muted">தகப்பனார் உள்ளவர்கள் பித்ரு தர்ப்பணம் செய்வதில்லை (யம, பீஷ்ம தர்ப்பணம் விதிவிலக்கு). உங்கள் குடும்ப வழக்கம் / ஸம்ப்ரதாயப்படி வாத்யாரிடம் சரிபார்த்துக் கொள்ளவும்.</p>
      </details>
    </div>
  )
}
