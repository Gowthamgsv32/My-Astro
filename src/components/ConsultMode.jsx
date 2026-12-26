import { useEffect, useState } from 'react'

// ஆலோசனை முறை: வாடிக்கையாளர் முன் 4 படிகள் மட்டும்; 🔒 / மூலக் குறிப்புகள் மறையும்.
export const CONSULT_STEPS = [
  ['1', '👤', 'குணம்', 'ஜாதகரின் இயல்பு, உறவுகள், இப்போது நடப்பது – முதலில் இதைச் சொல்லுங்கள்.'],
  ['2', '⏳', 'காலம்', 'அடுத்த 3 ஆண்டின் முக்கியத் தேதிகள் மற்றும் தசா புத்தி.'],
  ['3', '❓', 'கேள்வி', 'வாடிக்கையாளரின் பிரச்சனையைத் தேர்ந்தெடுத்து காரணமும் தீர்வும்.'],
  ['4', '🙏', 'பரிகாரம்', 'பரிகாரச் சீட்டு – இங்கிருந்தே அச்சிடலாம் / அனுப்பலாம்.'],
]

/** ஆலோசனை முறைக்கான பட்டன் + கீழே நிலையான படி-பட்டை. */
export default function ConsultMode() {
  const [on, setOn] = useState(false)
  const [step, setStep] = useState('1')
  useEffect(() => {
    const b = document.body
    b.classList.toggle('consult', on)
    b.classList.toggle('customer-view', on || localStorage.getItem('astro.customerView') === '1')
    if (on) b.dataset.step = step; else delete b.dataset.step
    return () => { b.classList.remove('consult'); delete b.dataset.step }
  }, [on, step])
  useEffect(() => {
    if (!on) return undefined
    const onKey = (e) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)) return
      if (e.key === 'ArrowRight') setStep((s) => String(Math.min(4, +s + 1)))
      else if (e.key === 'ArrowLeft') setStep((s) => String(Math.max(1, +s - 1)))
      else if (e.key === 'Escape') setOn(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [on])
  const cur = CONSULT_STEPS.find((x) => x[0] === step)
  return (
    <>
      {!on && <button type="button" className="consult-start" onClick={() => { setStep('1'); setOn(true); setTimeout(() => document.getElementById('results')?.scrollIntoView({ block: 'start' }), 30) }}>🎙️ ஆலோசனை முறை – வாடிக்கையாளர் முன் 4 படிகள்</button>}
      {on && (
        <>
          <div className="consult-head"><b>{cur[1]} படி {step}/4 – {cur[2]}</b><span>{cur[3]}</span></div>
          <nav className="consult-bar" aria-label="ஆலோசனைப் படிகள்">
            {CONSULT_STEPS.map(([id, icon, label]) => (
              <button key={id} type="button" className={id === step ? 'on' : ''} onClick={() => { setStep(id); setTimeout(() => document.querySelector('.consult-head')?.scrollIntoView({ block: 'start' }), 30) }} aria-current={id === step}>
                <span>{icon}</span>{label}
              </button>
            ))}
            <button type="button" className="consult-exit" onClick={() => setOn(false)} aria-label="ஆலோசனை முறையிலிருந்து வெளியேறு">✕</button>
          </nav>
        </>
      )}
    </>
  )
}
