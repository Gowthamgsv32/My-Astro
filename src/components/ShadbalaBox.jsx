import { useEffect, useMemo, useState } from 'react'
import { strengthInputs } from '../lib/astro.js'
import { planetName } from '../lib/i18n.js'
import { SEVEN, shadbala } from '../lib/shadbala.js'

const N = (p) => planetName('ta', p)
const f1 = (x) => (Math.round(x * 10) / 10).toFixed(1)
const f0 = (x) => Math.round(x)
const COLS = [
  ['sthana', 'ஸ்தான'], ['dik', 'திக்'], ['kaala', 'கால'], ['cheshta', 'சேஷ்டா'], ['naisargika', 'நைசர்க்கிக'], ['drik', 'திருக்'],
]
const PART_HELP = [
  ['ஸ்தான பலம்', 'உச்சம், சப்த வர்க்கம் (D1, D2, D3, D7, D9, D12, D30), ஒற்றை / இரட்டை ராசி, கேந்திரம் / பணபரம் / ஆபோக்லிமம், திரேக்காணம்'],
  ['திக் பலம்', 'புதன், குரு – லக்னம் (கிழக்கு); சூரியன், செவ்வாய் – 10 (தெற்கு); சனி – 7 (மேற்கு); சந்திரன், சுக்கிரன் – 4 (வடக்கு)'],
  ['கால பலம்', 'நத-உன்னதம் (இரவு / பகல்), பட்சம், திரிபாகம், வருட-மாத-வார-ஓரை அதிபதி, அயனம், கிரக யுத்தம்'],
  ['சேஷ்டா பலம்', 'கிரகத்தின் நகர்வு – வக்கிரத்தில் அதிக பலம்; சூரியனுக்கு அயன பலம், சந்திரனுக்கு பட்ச பலம்'],
  ['நைசர்க்கிக பலம்', 'இயற்கை வலிமை – எல்லா ஜாதகத்திலும் மாறாது: சூரியன் > சந்திரன் > சுக்கிரன் > குரு > புதன் > செவ்வாய் > சனி'],
  ['திருக் பலம்', 'பார்வை வலிமை – சுபர் பார்வை கூட்டி, பாபர் பார்வை கழித்து; சனி 3, 10, செவ்வாய் 4, 8, குரு 5, 9 சிறப்புப் பார்வை'],
]

/** ஷட்பலம் – the six strengths of the seven grahas, in ரூபம். */
export default function ShadbalaBox({ chart }) {
  const [inp, setInp] = useState(null)
  useEffect(() => {
    let live = true
    strengthInputs(chart).then((x) => live && setInp(x)).catch(() => live && setInp(null))
    return () => { live = false }
  }, [chart])
  const sb = useMemo(() => (inp ? shadbala(chart, inp) : null), [chart, inp])
  if (!sb) return null
  const R = sb.rows
  const max = Math.max(...SEVEN.map((p) => R[p].rupa))
  const strong = sb.order.filter((p) => R[p].ratio >= 1)
  const weak = sb.order.filter((p) => R[p].ratio < 1)
  const ten = SEVEN.filter((p) => R[p].rupa >= 10)
  return (
    <div id="jg-shadbala" className="gp-box">
      <h3>ஷட்பலம் – கிரகங்களின் ஆறு வித வலிமை</h3>
      <div className="sb-bars">
        {sb.order.map((p, i) => (
          <div key={p} className={`sb-bar ${R[p].ratio >= 1.2 ? 'hi' : R[p].ratio < 1 ? 'lo' : ''}`}>
            <span className="sb-name">{i + 1}. {N(p)}</span>
            <span className="sb-track" aria-hidden="true">
              <i style={{ width: `${(R[p].rupa / max) * 100}%` }} />
              <em style={{ left: `${(R[p].need / max) * 100}%` }} title="தேவையான அளவு" />
            </span>
            <span className="sb-val"><b>{f1(R[p].rupa)}</b> / {R[p].need} ரூ · {Math.round(R[p].ratio * 100)}%</span>
          </div>
        ))}
      </div>
      <p className="hint">கோட்டில் உள்ள சிறு குறி = அந்தக் கிரகத்துக்குக் குறைந்தபட்சம் தேவையான ரூபம். 100%-க்கு மேல் = பலம்.</p>
      <ul className="vg-list">
        {strong.length > 0 && <li className="good">பலம் பெற்றவை: {strong.map((p) => `${N(p)} (${Math.round(R[p].ratio * 100)}%)`).join(', ')} – இவற்றின் தசா-புக்தியிலும் காரகத்துவத்திலும் நல்ல பலன் எளிதாக நடக்கும்.</li>}
        {weak.length > 0 && <li className="bad">பலம் குறைந்தவை: {weak.map((p) => `${N(p)} (${Math.round(R[p].ratio * 100)}%)`).join(', ')} – இவற்றின் காரகத்துவங்களில் முயற்சி அதிகம் தேவை; உரிய வழிபாடு / பரிகாரம் நல்லது.</li>}
        <li>மிகவும் வலிமையானவர்: <b>{N(sb.order[0])}</b> · மிகவும் பலவீனமானவர்: <b>{N(sb.order[6])}</b></li>
        {ten.length > 0 && <li className="good">10 ரூபத்துக்கு மேல்: {ten.map(N).join(', ')} – ஆரோகண கதியில் இருந்தால் மிகுந்த சுகம் தரும் என்பது நூல் கருத்து.</li>}
        {sb.war.map(([w, l]) => <li key={w + l}>கிரக யுத்தம்: {N(w)} – {N(l)} 1 பாகைக்குள்; வென்றவர் {N(w)} (தோற்றவரின் ஆதிபத்தியத்தையும் சேர்த்துச் செய்வார்).</li>)}
      </ul>
      <details className="jg-table">
        <summary>முழு அட்டவணை (ஷஷ்டியாம்சம்; 60 = 1 ரூபம்)</summary>
        <div className="scroll">
          <table>
            <thead><tr><th>கிரகம்</th>{COLS.map(([k, t]) => <th key={k}>{t}</th>)}<th>மொத்தம்</th><th>ரூபம்</th><th>இஷ்ட</th><th>கஷ்ட</th></tr></thead>
            <tbody>
              {SEVEN.map((p) => (
                <tr key={p}>
                  <th>{N(p)}</th>
                  {COLS.map(([k]) => <td key={k}>{f0(R[p][k])}</td>)}
                  <td><b>{f0(R[p].total)}</b></td>
                  <td className={R[p].ratio >= 1 ? 'av-hi' : 'av-lo'}><b>{f1(R[p].rupa)}</b></td>
                  <td>{f0(R[p].ishta)}</td>
                  <td>{f0(R[p].kashta)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="hint">
          பிறப்பு {sb.dayBirth ? 'பகலில்' : 'இரவில்'} · வருட அதிபதி {N(sb.lords.varsha)} · மாத அதிபதி {N(sb.lords.maasa)} · வார அதிபதி {N(sb.lords.vaara)} · ஓரை அதிபதி {N(sb.lords.hora)} · திரிபாக அதிபதி {N(sb.lords.tribhaga)}.
          இஷ்ட பலம் அதிகம் = தசையில் நன்மை அதிகம்; கஷ்ட பலம் அதிகம் = சிரமம் அதிகம்.
        </p>
      </details>
      <details className="jg-table">
        <summary>ஆறு பலங்கள் என்றால் என்ன?</summary>
        <ul className="vg-list">
          {PART_HELP.map(([t, d]) => <li key={t}><b>{t}</b> – {d}</li>)}
        </ul>
        <p className="hint">ராகு, கேது நிழல் கிரகங்கள் என்பதால் ஷட்பலத்தில் இடம் இல்லை. உச்சம், ஆட்சி, வக்கிரம் போன்ற ஒரு நிலையை மட்டும் வைத்து பலம் முடிவு செய்யக்கூடாது – ஆறு பலத்தையும் சேர்த்துப் பார்க்க வேண்டும்.</p>
      </details>
    </div>
  )
}
