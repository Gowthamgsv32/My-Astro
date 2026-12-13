// பஞ்சபட்சி – 🗝️ சாதகம்: தன் பட்சியை வலுவாக்கல், சாந்தி, மூலிகை, அட்டகன்மம் and the book's other notes.
// The owner's personal reference; kept apart from the rest of the app.
import { useMemo, useState } from 'react'
import { nakshatras, signs } from '../lib/astro.js'
import { ACT_NAME, BIRDS } from '../lib/pakshi/data.js'
import { dayPlan, locate } from '../lib/pakshi/calc.js'
import {
  ACT_CHASE, ACT_WINS, ALT_FRIENDS_A, ALT_FRIENDS_P, ATTA, HERB, HERB_ACT, HERB_HALF, HERB_RULES, KARMA, KARMA_CODES,
  KARMA_LETTERS, KARMA_PLACES, KARMA_WARN, SADHAKA_NOTES, SADHAKA_RULE, SANTHI, SANTHI_COMMON, SANTHI_NOTE, TITHI_NAME,
  VARNA, VARNA_NOTE, attaFor, sadhakaMantra,
} from '../lib/pakshi/rahasya.js'
import { Act, Bird, WD, pg } from './pakshiUi.jsx'

const ACTS = 'UNATS'.split('')
const PK = { P: 'வளர்பிறை', A: 'தேய்பிறை' }
const HALF = (m) => `${PK[m[0]]} ${m[1] === 'D' ? 'பகல்' : 'இரவு'}`

/** 💪 தன் பட்சியை சாதகமாக்கல் – now: strength vs the other birds, the mantra of this half, friend sub-periods left today. */
export function SadhakaCard({ b, day, plan, T, now }) {
  const at = plan ? locate(plan, now) : null
  const others = useMemo(() => {
    if (!day || !at) return []
    return [0, 1, 2, 3, 4].filter((x) => x !== b).map((x) => {
      const o = locate(dayPlan(day, x), now)
      return o ? { bird: x, act: o.jaamam.main, power: o.sub.power } : null
    }).filter(Boolean).sort((p, q) => q.power - p.power)
  }, [day, at, b, now])
  if (!plan) return null
  const mode = at ? at.half.mode : plan[0].mode
  const m = sadhakaMantra(mode)
  const mine = at ? at.sub.power : null
  const stronger = others.filter((o) => mine != null && o.power > mine)
  const wins = []
  for (const h of plan) for (const jm of h.jaamams) {
    if (!'AU'.includes(jm.main)) continue
    for (const s of jm.subs) if (s.rel === 'friend' && Date.parse(s.end) > now.getTime()) wins.push({ ...s, main: jm.main, half: h.half, j: jm.j })
  }
  return (
    <div className="pp-card pp-sadhaka">
      <h3>💪 தன் பட்சியை சாதகமாக்கல் <small>{pg('222–226')}</small></h3>
      {at && (
        <p className={stronger.length ? 'pp-warn' : 'pp-ok'}>
          இப்போது {BIRDS[b]} <Act a={at.jaamam.main} />ல் <Act a={at.sub.act} /> – நிகர வலு <b>{mine.toFixed(3)}</b>.{' '}
          {stronger.length ? <>உங்களைவிட வலுவானவை: {stronger.map((o) => <span key={o.bird}><Bird b={o.bird} small /> ({o.power.toFixed(3)}) </span>)} – பகைப் பட்சிக்காரர்களுடன் மோதாமல், நட்புப் பட்சிக்காரரைச் சேர்த்துக்கொள்ளவும்.</>
            : <>இப்போது ஐந்து பட்சிகளில் உங்கள் பட்சியே வலுவானது – தைரியமாகக் காரியத்தில் இறங்கலாம்.</>}
        </p>
      )}
      <div className="pp-mantra">
        <div><small>{HALF(mode)} – {SADHAKA_RULE[mode]}</small><b>{m.saiva}</b><span>சைவம் (நமசிவய)</span></div>
        <div><small>அதே முறை</small><b>{m.vaishnava}</b><span>வைணவம் (நாராயணாய)</span></div>
      </div>
      <h4>✨ இன்று இனி: உங்கள் அரசு / ஊண் ஜாமத்தில் நட்புப் பட்சியின் அந்தரம் (முழு வெற்றி) {pg(226)}</h4>
      {wins.length === 0 ? <p className="pp-note">இந்த நாளில் இனி அப்படி நேரம் இல்லை.</p> : (
        <ul className="pp-best">{wins.map((s) => <li key={s.start}><b>{T(s.start)} – {T(s.end)}</b> <Act a={s.main} />ல் <Bird b={s.bird} small /> <Act a={s.act} /></li>)}</ul>
      )}
      <details className="pp-more">
        <summary>📖 நூலின் வழிமுறை</summary>
        <ul className="pp-rules">{SADHAKA_NOTES.map(([p, t]) => <li key={t}>{t} {pg(p)}</li>)}</ul>
      </details>
    </div>
  )
}

/** 🗝️ சாதகம் view. */
export function RahasyaView({ b, pk, day, T }) {
  const [now] = useState(() => new Date())
  const plan = useMemo(() => (day && b != null ? dayPlan(day, b) : null), [day, b])
  const [wd, setWd] = useState(null)
  const [act, setAct] = useState('U')
  if (b == null) return <div className="pp-card pp-empty">பட்சி கண்டறிய மேலே ஜாதகம் / நட்சத்திரம் / பெயர் கொடுக்கவும்.</div>
  if (!day) return <div className="pp-card pp-empty">கணிக்கிறது…</div>
  const today = attaFor(day.weekday, day.nakshatraNow, day.tithiNow)
  const showWd = wd ?? day.weekday
  const S = SANTHI[act]
  return (
    <>
      <SadhakaCard b={b} day={day} plan={plan} T={T} now={now} />

      <div className="pp-card">
        <h3>🕉️ அட்டகன்மம் – இன்றைய அட்டவணை {pg('329–356')}</h3>
        {today && (
          <div className={`pp-palan ${today.good ? 'a-A' : 'a-S'}`}>
            <p><b>{WD[day.weekday]} + {nakshatras[day.nakshatraNow]}</b> → <b>{today.name}</b> ({today.mean}) – நூல் சொல்லும் திதி <b>{TITHI_NAME[today.tithi]}</b>, லக்னம் <b>{signs[today.rasi]}</b>.
              {today.match ? ' இன்றைய திதியும் பொருந்துகிறது.' : ` இன்றைய திதி ${TITHI_NAME[day.tithiNow === 29 ? 30 : (day.tithiNow % 15) + 1]} – பொருந்தவில்லை.`}</p>
            <p className="pp-note">செய்யும் தொழில் காலம்: {today.act} · திசை: {today.dir} · பட்சம்: {today.half}</p>
            {!today.good && <p className="pp-warn">⚠️ இது பிறருக்குக் கேடு தரும் கன்மம் – நூலே இதைச் செய்யாதிருத்தலே அறம் என்கிறது {pg(349)}.</p>}
          </div>
        )}
        <div className="pp-row">
          <label>கிழமை
            <select value={showWd} onChange={(e) => setWd(+e.target.value)}>{WD.map((w, i) => <option key={w} value={i}>{w}</option>)}</select>
          </label>
        </div>
        <div className="pp-scroll">
          <table className="pp-tbl">
            <thead><tr><th>நட்சத்திரம்</th><th>திதி</th><th>லக்னம்</th><th>கன்மம்</th></tr></thead>
            <tbody>
              {ATTA[showWd].map((r, i) => (
                <tr key={nakshatras[i]} className={showWd === day.weekday && i === day.nakshatraNow ? 'cur' : ''}>
                  <th>{nakshatras[i]}</th><td>{TITHI_NAME[r.tithi]}</td><td>{signs[r.rasi]}</td><td className={KARMA[r.karma].good ? 'g-U' : 'g-A'}>{KARMA[r.karma].name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h4>எட்டுக் கன்மங்கள் – நேரம், திசை {pg('330')} {pg('324')} {pg('349')}</h4>
        <ul className="pp-acts">{KARMA_CODES.split('').map((k) => <li key={k}><b>{KARMA[k].name}</b> – {KARMA[k].mean}. {KARMA[k].act} · {KARMA[k].dir} · {KARMA[k].half}</li>)}</ul>
        <h4>பஞ்சாட்சர மாற்றம் – பத்துக் கன்மங்கள் {pg(330)}</h4>
        <ul className="pp-chips">{KARMA_LETTERS.map(([l, k]) => <li key={l}><b>{l}</b> – {k}</li>)}</ul>
        <ul className="pp-rules">{KARMA_PLACES.map(([p, t]) => <li key={t}>{t} {pg(p)}</li>)}</ul>
        <ul className="pp-rules pp-warnlist">{KARMA_WARN.map(([p, t]) => <li key={t}>⚠️ {t} {pg(p)}</li>)}</ul>
        <p className="pp-note">எட்டு சக்கரங்களின் எழுத்து-எண் கட்டங்கள் நூலின் பக். 345–348-ல் படமாக உள்ளன. பிறரைக் குறிவைக்கும் பொம்மை / புதைத்தல் போன்ற செய்முறைகள் இங்கே எழுதப்படவில்லை.</p>
      </div>

      <div className="pp-card">
        <h3>🌿 மூலிகைப் படலம் {pg('322–329')}</h3>
        <div className="pp-facts">
          <div><span>உங்கள் மூலிகை – வளர்பிறை</span><b>{HERB.P[b]}</b></div>
          <div><span>உங்கள் மூலிகை – தேய்பிறை</span><b>{HERB.A[b]}</b></div>
          <div><span>உங்கள் பிறப்பு பட்சம்</span><b>{PK[pk]}</b></div>
        </div>
        <ul className="pp-acts">{ACTS.map((a) => <li key={a} className={`v-${HERB_ACT[a][0]}`}><Act a={a} /> {HERB_ACT[a][1]}</li>)}</ul>
        <p className="pp-note">வேர் எடுக்கும் பொழுது: {Object.entries(HERB_HALF).map(([m, t]) => `${HALF(m)} – ${t}`).join(' · ')} {pg(324)}</p>
        <ul className="pp-rules">{HERB_RULES.map(([p, t]) => <li key={t}>{t} {pg(p)}</li>)}</ul>
        <details className="pp-more">
          <summary>எல்லாப் பட்சிகளின் மூலிகை</summary>
          <div className="pp-scroll"><table className="pp-tbl"><thead><tr><th>பட்சி</th><th>வளர்பிறை</th><th>தேய்பிறை</th></tr></thead>
            <tbody>{BIRDS.map((n, i) => <tr key={n}><th><Bird b={i} small /></th><td>{HERB.P[i]}</td><td>{HERB.A[i]}</td></tr>)}</tbody></table></div>
        </details>
      </div>

      <div className="pp-card">
        <h3>🙏 பீடை சாந்தி – முழு முறை {pg('309–322')}</h3>
        <p><b>பொது:</b> {SANTHI_COMMON.text}</p>
        <p className="pp-mantra-line">“{SANTHI_COMMON.mantra}” – {SANTHI_COMMON.count} {pg(SANTHI_COMMON.page)}</p>
        <div className="pp-seg pp-purpose" role="group" aria-label="பிணி தொடங்கிய தொழில்">
          {ACTS.map((a) => <button key={a} type="button" className={act === a ? 'on' : ''} onClick={() => setAct(a)}>{ACT_NAME[a]} காலம்</button>)}
        </div>
        <ol className="pp-steps">{S.steps.map((t) => <li key={t}>{t}</li>)}</ol>
        {S.mantra && <p className="pp-mantra-line">மந்திரம்: “{S.mantra}”</p>}
        <p className="pp-src">{pg(S.page)}</p>
        <p className="pp-warn">🩺 {SANTHI_NOTE}</p>
      </div>

      <div className="pp-card">
        <h3>📜 நூலின் பிற பகுதிகள்</h3>
        <h4>வர்ணப் பட்சி {pg(197)}</h4>
        <div className="pp-scroll"><table className="pp-tbl"><thead><tr><th>பட்சி</th><th>வளர்பிறை</th><th>தேய்பிறை</th></tr></thead>
          <tbody>{BIRDS.map((n, i) => <tr key={n}><th><Bird b={i} small /></th><td>{VARNA.P[i]}</td><td>{VARNA.A[i]}</td></tr>)}</tbody></table></div>
        <p className="pp-note">{VARNA_NOTE}</p>
        <h4>தொழில் வெல்லும் வகை {pg('202–203')}</h4>
        <div className="pp-two">
          <div><b>வளர்பிறை</b><ul className="pp-rules">{ACT_WINS.P.map((t) => <li key={t}>{t}</li>)}</ul></div>
          <div><b>தேய்பிறை</b><ul className="pp-rules">{ACT_WINS.A.map((t) => <li key={t}>{t}</li>)}</ul></div>
        </div>
        <h4>எத்தொழில் எதை ஓட்டும் {pg(204)}</h4>
        <ul className="pp-rules"><li>{ACT_CHASE.poem}</li><li>{ACT_CHASE.commentary}</li><li>{ACT_CHASE.use}</li></ul>
        <h4>மாற்று நட்பு-பகை (கிரக அடிப்படை) {pg(202)}</h4>
        <div className="pp-scroll"><table className="pp-tbl"><thead><tr><th>தேய்பிறை</th><th>பகை</th><th>நட்பு</th></tr></thead>
          <tbody>{ALT_FRIENDS_A.map(([x, e, f]) => <tr key={x}><th>{x}</th><td>{e}</td><td>{f}</td></tr>)}</tbody></table></div>
        <p className="pp-note">{ALT_FRIENDS_P} முக்கியக் கணக்குகள் நூலின் முதன்மை நட்பு அட்டவணையையே (பக். 61–62, 137–138) பயன்படுத்துகின்றன.</p>
      </div>
    </>
  )
}
