import { useEffect, useState } from 'react'
import { nakName } from '../lib/i18n.js'
import { DASA_ORDER, DASA_YEARS } from '../lib/tables.js'
import { planetTa } from '../lib/questionBank.js'

// 🧭 நட்சத்திர வாழ்நாள் வழிகாட்டி – family, career, health, day-work and temples for a birth star,
// plus its dasa order and its ரஜ்ஜு group (from the star number, not the book).
const load = () => import('../lib/starGuide.data.js').then((m) => m.default)
const RAJJU = [['பாத', [0, 8, 9, 17, 18, 26]], ['கடி (இடுப்பு)', [1, 7, 10, 16, 19, 25]], ['நாபி', [2, 6, 11, 15, 20, 24]], ['கண்ட', [3, 5, 12, 14, 21, 23]], ['சிரசு', [4, 13, 22]]]
const DASA_NOTE = { 3: 'முயற்சி அதிகம் தேவை (எதிர்நீச்சல்)', 5: 'உடல்நலம், செலவில் கவனம்', 7: 'பொறுமை – பெரிய முடிவுகளில் ஆலோசனை' }

export default function StarGuideCard({ chart }) {
  const birth = chart.panchang?.nakshatra
  const [data, setData] = useState(null)
  const [nak, setNak] = useState(birth)
  useEffect(() => { let live = true; load().then((d) => live && setData(d)).catch(() => {}); return () => { live = false } }, [])
  useEffect(() => { setNak(birth) }, [birth])
  if (!Number.isInteger(birth)) return null
  const g = data?.[nak]
  const rj = RAJJU.find(([, s]) => s.includes(nak))
  const lord = DASA_ORDER[nak % 9]
  const seq = Array.from({ length: 9 }, (_, i) => DASA_ORDER[(nak + i) % 9])
  return (
    <div className="palan-card sgd" id="star-guide">
      <h3>🧭 நட்சத்திர வாழ்நாள் வழிகாட்டி <span className="page">(குடும்பம், தொழில், ஆரோக்கியம், நல்ல நாள், தலங்கள்)</span></h3>
      <div className="spz-pick">
        <select value={nak} onChange={(e) => setNak(Number(e.target.value))} aria-label="நட்சத்திரம்">
          {Array.from({ length: 27 }, (_, i) => <option key={i} value={i}>{nakName('ta', i)}{i === birth ? ' ★' : ''}</option>)}
        </select>
        {nak !== birth && <button type="button" className="link" onClick={() => setNak(birth)}>↺ ஜென்ம நட்சத்திரம்</button>}
      </div>
      {!data ? <p className="muted">ஏற்றுகிறது…</p> : (
        <>
          {g ? (
            <>
              {g.body && <p><b>ஆளும் உடல் பாகம்:</b> {g.body}</p>}
              <h4>🏠 குடும்பம்</h4>
              <ul>{g.family.map((t) => <li key={t}>{t}</li>)}</ul>
              <h4>💼 தொழில்</h4>
              <ul>{g.career.map((t) => <li key={t}>{t}</li>)}</ul>
              <div className="sc-chips">{g.fields.split(', ').map((j) => <span key={j}>{j}</span>)}</div>
              <h4>🩺 ஆரோக்கியக் கவனம்</h4>
              <p>{g.health}</p>
              {g.doDay && <><h4>📅 {nakName('ta', nak)} நட்சத்திர நாளில் தொடங்கத் தகுந்தவை</h4><div className="sc-chips sgd-do">{g.doDay.split(', ').map((j) => <span key={j}>{j}</span>)}</div></>}
              {g.temples.length > 0 && <><h4>🛕 வழிபாட்டுத் தலங்கள்</h4><ul>{g.temples.map((t) => <li key={t}>{t}</li>)}</ul><p className="hint">ஜென்ம நட்சத்திர நாளில் அர்ச்சனை / அபிஷேகம் செய்வது சிறப்பு.{g.god ? ` தினசரி ஜபம்: ${g.god}.` : ''}</p></>}
            </>
          ) : <p className="muted">இந்த நட்சத்திரத்துக்கான அத்தியாயம் நூல் பிரதியில் இல்லை – கீழே உள்ள தசை வரிசை, ரஜ்ஜு விவரம் மட்டும்.</p>}
          <h4>⏳ தசை வரிசை (பிறப்பு முதல்)</h4>
          <ol className="sgd-dasa">
            {seq.map((p, i) => <li key={p}><b>{planetTa(p)}</b> {DASA_YEARS[p]} ஆண்டு{i === 0 ? ' (பிறப்பில் மீதி மட்டும்)' : ''}{DASA_NOTE[i + 1] ? <small> – {DASA_NOTE[i + 1]}</small> : null}</li>)}
          </ol>
          <p className="hint">நட்சத்திர அதிபதி {planetTa(lord)}. ஒவ்வொரு தசையும் அந்தக் கிரகம் ஜாதகத்தில் கேந்திர / திரிகோணம், ஆட்சி / உச்சம், சுபர் பார்வையுடன் இருந்தால் நல்ல பலன்; பலம் குறைந்தால் போராட்டம்.</p>
          {rj && <p className="sgd-rj"><b>💍 ரஜ்ஜு:</b> {rj[0]} ரஜ்ஜு. அதே ரஜ்ஜு நட்சத்திரங்கள் – {rj[1].filter((s) => s !== nak).map((s) => nakName('ta', s)).join(', ')} – பொதுவாகத் திருமணத்துக்குத் தவிர்ப்பர்; முழு ஜாதகப் பொருத்தம் பார்த்து முடிவு செய்யவும்.</p>}
        </>
      )}
    </div>
  )
}
