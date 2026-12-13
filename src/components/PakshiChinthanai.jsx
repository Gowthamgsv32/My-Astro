// பஞ்சபட்சி phase 5: சிந்தனைப் படலம், அமுத நிலை, ஜாதகப்பட்சி பொருத்தம். Kept apart from the rest of the app.
import { useEffect, useMemo, useState } from 'react'
import { nakshatras, pakshiDay, signs } from '../lib/astro.js'
import { fmtTime } from '../lib/when.js'
import { ACT_NAME, BIRDS, PADU, RASI_BIRD, TITHI_BIRD } from '../lib/pakshi/data.js'
import { dayPlan, locate, mainAct, momentFor, starBird } from '../lib/pakshi/calc.js'
import { LAGNA_BIRD } from '../lib/pakshi/karaka.js'
import {
  AMUDHA, AMUDHA_DOC, AMUDHA_NOTES, AMUDHA_TITHI, CHINTHANAI, CHINTHANAI_COND, CHINTHANAI_METHOD, KALAI, PORUTHAM_RULE,
  amudhaRow,
} from '../lib/pakshi/amudha.js'
import { Act, Bird, Rel, WD, pg } from './pakshiUi.jsx'

const z = (n) => String(n).padStart(2, '0')
const toInput = (d) => `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`
const PK = { P: 'வளர்பிறை', A: 'தேய்பிறை' }
const SCORE = { A: 2, U: 1, N: 0, T: -1, S: -2 }

/** The book's worked rule (பக். 473–474) as a rough score: own activity, then the ஊண் / அரசு birds as friend (+1) or enemy (−1). */
export function chinthanaiVerdict(act, unRel, arRel, padu) {
  let s = SCORE[act]
  for (const r of [unRel, arRel]) if (r === 'friend') s += 1; else if (r === 'enemy') s -= 1
  if (padu) s -= 1
  if (act === 'S') s = Math.min(s, -2)
  return s >= 2 ? ['good', '✅ சாதகம் – வெற்றி / லாபம்'] : s >= 0 ? ['mid', '⚖️ சமநிலை – லாபமும் இல்லை நஷ்டமும் இல்லை']
    : s === -1 ? ['warn', '⚠️ சாதாரண நஷ்டம் / தாமதம்'] : ['bad', '⛔ பெருநஷ்டம் – காரியம் கூடாது']
}

/* ───────────────────────── சிந்தனை ───────────────────────── */

export function ChinthanaiView({ loc }) {
  const [dt, setDt] = useState(() => toInput(new Date()))
  const [day, setDay] = useState(null)
  const when = useMemo(() => new Date(dt), [dt])
  useEffect(() => {
    if (Number.isNaN(when.getTime())) return undefined
    let live = true
    pakshiDay(loc, when).then((d) => live && setDay(d)).catch(() => live && setDay(null))
    return () => { live = false }
  }, [loc, when])
  const at0 = day ? locate(dayPlan(day, 0), when) : null
  const pk = at0 ? at0.half.mode[0] : null
  const star = day?.nakshatraNow
  const sb = pk && star != null ? starBird(star, pk) : null
  const m = useMemo(() => (sb != null && day ? momentFor(dayPlan(day, sb), day.weekday, when) : null), [sb, day, when])
  const T = (iso) => fmtTime(iso, day?.zone)

  let res = null
  if (m) {
    const un = m.others.find((o) => o.act === 'U'), ar = m.others.find((o) => o.act === 'A')
    const cond = un?.rel === 'enemy' && ar?.rel === 'enemy' ? 'B' : un?.rel === 'enemy' ? 'U' : ar?.rel === 'enemy' ? 'A' : 'N'
    const padu = PADU[pk][day.weekday] === sb
    const [cls, text] = chinthanaiVerdict(m.main, un?.rel, ar?.rel, padu)
    const C = CHINTHANAI[star]
    res = (
      <div className="pp-card pp-aru-res">
        <h3>💭 {nakshatras[star]} உதயம் – கேட்பவர் மனதில் இருப்பது</h3>
        <div className="pp-now-main">
          <div><small>நட்சத்திரப் பட்சி</small><Bird b={sb} /><span className="pp-sub">{PK[pk]} · {WD[day.weekday]}</span></div>
          <div><small>தொழில் · அந்தரம்</small><span><Act a={m.main} /> · {m.vinadi}ம் வினாடி</span><span className="pp-sub">அந்தரம்: {ACT_NAME[m.sub.act]}</span></div>
          <div><small>ஊண் · அரசு பட்சிகள்</small>
            <span>{un ? <><Bird b={un.bird} small /> <Rel r={un.rel} /></> : 'தானே ஊணில்'}</span>
            <span>{ar ? <><Bird b={ar.bird} small /> <Rel r={ar.rel} /></> : 'தானே அரசில்'}</span>
          </div>
          <div><small>நேரம்</small><span>{T(m.at.jaamam.start)} – {T(m.at.jaamam.end)}</span></div>
        </div>
        <p className="pp-big">🎨 நினைத்த பொருள்: <b>{C.c}</b></p>
        <p><b>பொதுப் பலன்:</b> {C.base}{C.d && <> (சுமார் {C.d} நாளுக்குள்)</>}</p>
        <p><b>{CHINTHANAI_COND[cond]}:</b> {C[cond]}</p>
        {padu && <p className="pp-warn">இன்று {BIRDS[sb]}க்குப் படுபட்சி நாள் – காரியம் ஓங்காது என்கிறது நூல்.</p>}
        <div className={`pp-verdict v-${cls}`}>{text}</div>
        <p className="pp-src">{pg('449–472')} {pg('473–474')} – தீர்ப்பு நூலின் உதாரண விதிப்படி கணித்த தோராயம்; சூழ்நிலை அறிந்து சொல்லவும்.</p>
      </div>
    )
  }

  return (
    <>
      <div className="pp-card">
        <h3>💭 சிந்தனைப் படலம் – கேட்பவர் என்ன நினைத்து வந்தார்?</h3>
        <p className="pp-note">ஒருவர் கேள்வி கேட்க வரும் நேரத்தின் நட்சத்திரம், அதன் பட்சி, அதன் தொழில், மற்ற பட்சிகளின் நட்பு / பகை கொண்டு அவர் மனதில் உள்ள பொருளும் காரியம் கூடுமா என்பதும் {pg(449)}.</p>
        <div className="pp-row">
          <label>கேட்ட நேரம்
            <input type="datetime-local" value={dt} onChange={(e) => e.target.value && setDt(e.target.value)} />
          </label>
        </div>
        <p><button type="button" className="pp-link" onClick={() => setDt(toInput(new Date()))}>⏱️ இப்போதைய நேரத்துக்கு மாற்று</button></p>
      </div>
      {res || <div className="pp-card pp-empty">கணிக்கிறது…</div>}
      <div className="pp-card">
        <h3>📖 பலன் சொல்லும் முறை {pg('473–474')}</h3>
        <ol className="pp-rules">{CHINTHANAI_METHOD.map((x) => <li key={x}>{x}</li>)}</ol>
        <details className="pp-more">
          <summary>27 நட்சத்திரங்களின் பொருள் – முழு அட்டவணை</summary>
          <div className="pp-scroll">
            <table className="pp-tbl pp-chin">
              <thead><tr><th>நட்சத்திரம்</th><th>நினைத்த பொருள்</th><th>பொதுப் பலன்</th><th>பகையில்லாவிட்டால்</th></tr></thead>
              <tbody>{CHINTHANAI.map((c, i) => <tr key={nakshatras[i]} className={i === star ? 'cur' : ''}><th>{nakshatras[i]}</th><td>{c.c}</td><td>{c.base}</td><td>{c.N}</td></tr>)}</tbody>
            </table>
          </div>
        </details>
      </div>
    </>
  )
}

/* ───────────────────────── அமுத நிலை ───────────────────────── */

/** The bird's ஊண் / அரசு jaamams of the day, as short time ranges. */
function strongTimes(day, b, T) {
  const out = []
  for (const h of dayPlan(day, b)) for (const jm of h.jaamams) if (jm.main === 'A' || jm.main === 'U') out.push(`${jm.main === 'A' ? '👑' : '🍚'} ${T(jm.start)}–${T(jm.end)}`)
  return out
}

export function AmudhaView({ day, T }) {
  const [show, setShow] = useState(false)
  if (!day) return <div className="pp-card pp-empty">கணிக்கிறது…</div>
  const t = day.tithiNow
  const r = amudhaRow(t)
  const wax = t <= 14
  const tname = wax ? AMUDHA_TITHI[r][0] : AMUDHA_TITHI[r][1]
  const [main, pts] = AMUDHA[r]
  return (
    <>
      <div className="pp-card">
        <h3>🌙 அமுத நிலை – இன்று {wax ? 'வளர்பிறை' : 'தேய்பிறை'} {tname}</h3>
        <div className="pp-facts">
          <div><span>அமுத நிலை</span><b>{main}</b></div>
          <div><span>அமுதக் கலை</span><b>{KALAI[r][0]}</b></div>
          <div><span>நச்சுக் கலை (தவிர்க்க)</span><b>{KALAI[r][1]}</b></div>
          <div><span>பக்கம்</span><b>பெண் – {wax ? 'இடது' : 'வலது'} · ஆண் – {wax ? 'வலது' : 'இடது'}</b></div>
        </div>
        <h4>பட்சி வாரியாக இடமும் இன்றைய வலுவான நேரமும்</h4>
        <ul className="pp-amudha">
          {pts.map((p, b) => <li key={BIRDS[b]}><Bird b={b} small /> <b>{p}</b><span className="pp-sub">{strongTimes(day, b, T).join(' · ')}</span></li>)}
        </ul>
        <p className="pp-warn">🩺 {AMUDHA_DOC}</p>
        <p className="pp-src">{pg('438–446')} {pg(447)} பதகம் 70 · {pg(448)} பதகம் 71</p>
      </div>
      <div className="pp-card">
        <h3>📖 நூல் சொல்லும் விதிகள்</h3>
        <ul className="pp-rules">{AMUDHA_NOTES.map((x) => <li key={x}>{x}</li>)}</ul>
        <button type="button" className="pp-link" onClick={() => setShow((s) => !s)}>{show ? '▲ அட்டவணையை மறை' : '▼ முழு அட்டவணை (பதகம் 70, 71)'}</button>
        {show && (
          <div className="pp-scroll">
            <table className="pp-tbl pp-amudha-tbl">
              <thead><tr><th>வளர்பிறை / தேய்பிறை</th><th>அமுத நிலை</th>{BIRDS.map((b) => <th key={b}>{b}</th>)}<th>அமுதக் கலை</th><th>நச்சுக் கலை</th></tr></thead>
              <tbody>{AMUDHA.map(([mn, ps], i) => (
                <tr key={AMUDHA_TITHI[i][0]} className={i === r ? 'cur' : ''}>
                  <th>{AMUDHA_TITHI[i][0]} / {AMUDHA_TITHI[i][1]}</th><td>{mn}</td>{ps.map((p, b) => <td key={BIRDS[b]}>{p}</td>)}<td>{KALAI[i][0]}</td><td>{KALAI[i][1]}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}

/* ───────────────────────── ஜாதகப்பட்சி பொருத்தம் ───────────────────────── */

export function PoruthamCard({ chart, bp }) {
  const p = chart.panchang
  const moonSign = chart.positions?.Moon?.sign
  const rows = [
    ['நட்சத்திரப் பட்சி', bp.starBird, `${nakshatras[p.nakshatra]}`],
    ['ஜனனப் பட்சி', bp.bird, 'பிறந்த நேரம்'],
    ['ராசிப் பட்சி', Number.isInteger(moonSign) ? RASI_BIRD[bp.paksha][moonSign] : null, Number.isInteger(moonSign) ? signs[moonSign] : ''],
    ['லக்னப் பட்சி', Number.isInteger(chart.ascSign) ? LAGNA_BIRD[chart.ascSign] : null, Number.isInteger(chart.ascSign) ? signs[chart.ascSign] : ''],
    ['திதிப் பட்சி', TITHI_BIRD[bp.paksha][(p.tithi % 15) % 5], `${PK[bp.paksha]} ${(p.tithi % 15) + 1}ம் திதி`],
  ].filter((x) => x[1] != null).map(([k, b, why]) => [k, b, why, b === bp.bird ? bp.act : b === bp.starBird ? bp.starAct : mainAct(bp.mode, bp.weekday, bp.j, b)])
  const count = {}
  rows.forEach(([, b]) => { count[b] = (count[b] || 0) + 1 })
  const top = Math.max(...Object.values(count))
  const lead = +Object.keys(count).find((b) => count[b] === top)
  const low = rows.filter((x) => x[3] === 'S' || x[3] === 'T')
  const high = rows.filter((x) => x[3] === 'A' || x[3] === 'U')
  const best = bp.starAct === 'A' && bp.starSub === 'A'
  const cls = best || (high.length >= 3 && !low.length) ? 'good' : low.length >= 2 ? 'bad' : 'mid'
  return (
    <div className="pp-card pp-porutham">
      <h3>🪢 ஜாதகப்பட்சி பொருத்தம்</h3>
      <div className="pp-scroll">
        <table className="pp-tbl">
          <thead><tr><th>அம்சம்</th><th>பட்சி</th><th>அடிப்படை</th><th>பிறப்பில் தொழில்</th></tr></thead>
          <tbody>{rows.map(([k, b, why, a]) => <tr key={k}><th>{k}</th><td><Bird b={b} small /></td><td>{why}</td><td><Act a={a} /></td></tr>)}</tbody>
        </table>
      </div>
      <p>ஐந்தில் <b>{top}</b> அம்சங்கள் <b>{BIRDS[lead]}</b> பட்சிக்கு. ஓங்கிய தொழிலில் (ஊண் / அரசு): <b>{high.length}</b> · தாழ்ந்த தொழிலில் (துயில் / சாவு): <b>{low.length}</b>.
        {' '}நட்சத்திரப் பட்சி பிறப்பில் <Act a={bp.starAct} />ல் <Act a={bp.starSub} /> அந்தரம்{best && ' – அரசில் அரசு: மிக உயர்ந்த அம்சம்'}.</p>
      <div className={`pp-verdict v-${cls}`}>{cls === 'good' ? '✅ வலுவான பட்சி அமைப்பு' : cls === 'bad' ? '⚠️ பல அம்சங்கள் தாழ்ந்த தொழிலில் – கிரக பலத்துடன் சேர்த்துப் பார்க்கவும்' : '⚖️ மத்திமமான அமைப்பு'}</div>
      <p className="pp-note">{PORUTHAM_RULE}</p>
      <p className="pp-src">{pg('474–476')} – ராசிப் பட்சி சந்திர ராசியிலிருந்து, திதிப் பட்சி பிறந்த திதியிலிருந்து; ஜனனப் பட்சி / நட்சத்திரப் பட்சி தவிர மற்றவற்றின் தொழில் பிறந்த ஜாமத்தின் முக்கியத் தொழில்.</p>
    </div>
  )
}
