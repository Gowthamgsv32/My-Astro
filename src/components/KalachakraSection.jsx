import { useMemo } from 'react'
import { signs } from '../lib/astro.js'
import { KC_SOURCE, KC_TIPS, TA, kalachakra } from '../lib/kalachakra.js'
import { RxAdd } from './RxSection.jsx'

/** காலச்சக்கர ரகசிய விதிகள்: quick karaka rules and the சூரிய / சந்திர வட்டம் result of each planet. */
export default function KalachakraSection({ chart }) {
  const k = useMemo(() => kalachakra(chart), [chart])
  if (!k) return null
  const good = k.lines.filter((x) => x.tone === 'good')
  const rest = k.lines.filter((x) => x.tone !== 'good')
  return (
    <section id="sec-kala" className="result-block nutpam">
      <h2 className="result-title">🌗 காலச்சக்கர ரகசிய விதிகள்</h2>
      <p className="hint">ஜாதகத்தைப் பார்த்தவுடன் சொல்லக்கூடியவை: காரக கிரகங்களுக்கு இடையே 6 / 8 / 12 உறவு, கேது = தடை, சனி = தாமதம்; இரட்டை ஆதிபத்தியக் கிரகம் சூரிய / சந்திர வட்டத்தில் எங்கே உள்ளது என்பதைப் பொறுத்து பலன்.</p>

      <div className="kc-grid">
        {[['✅ பலமானவை – முதலில் சொல்லுங்கள்', good, 'good'], ['⚠️ கவனிக்க வேண்டியவை', rest, 'bad']].map(([h, list, t]) => list.length > 0 && (
          <div key={t} className={`kc-col kc-${t}`}>
            <h3>{h}</h3>
            <ul className="nt-list">
              {list.map((x) => <li key={x.id} className={`nt-${x.tone}`}><b>{x.title}:</b> {x.text}</li>)}
            </ul>
          </div>
        ))}
      </div>

      <details className="nt-card" open>
        <summary><b>சூரிய வட்டம் vs சந்திர வட்டம்</b> – இரட்டை ஆதிபத்தியப் பலன்</summary>
        <p className="muted">கும்பம் → கடகம் = சந்திர வட்டம்; சிம்மம் → மகரம் = சூரிய வட்டம். கிரகம் நிற்கும் வட்டத்தின் பக்கமுள்ள தன் வீட்டின் பலனையே முதன்மையாகத் தரும்.</p>
        <table className="sm-table">
          <thead><tr><th>கிரகம்</th><th>நிற்கும் ராசி</th><th>வட்டம்</th><th>தரும் பலன்</th></tr></thead>
          <tbody>{k.halves.map((x) => (
            <tr key={x.p}><td>{TA[x.p]}</td><td>{signs[x.sign]}</td><td>{x.lunar ? '🌙 சந்திர' : '☀️ சூரிய'}</td><td><small>{x.text}</small></td></tr>
          ))}</tbody>
        </table>
      </details>

      <details className="nt-card">
        <summary><b>நடைமுறைக் குறிப்புகள்</b></summary>
        <ul className="nt-list">{KC_TIPS.map((t) => <li key={t}>{t}</li>)}</ul>
        <RxAdd chart={chart} item={{ id: 'kc:pirai', title: 'மூன்றாம் பிறை தரிசனம்', text: KC_TIPS[0], src: KC_SOURCE }} />
      </details>
      <p className="source-text">மூலம்: {KC_SOURCE}. மருத்துவ, சட்ட, நிதி முடிவுகளுக்கு இவற்றை அடிப்படையாகக் கொள்ள வேண்டாம்.</p>
    </section>
  )
}
