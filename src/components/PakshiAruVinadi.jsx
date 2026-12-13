// ஆரூடம் – வினாடிப் பலன் (போகர், பக். 395–419) and ஆரூடக் குறிப்புகள் (பக். 423–434). Kept apart from the rest of the app.
import { useState } from 'react'
import { BIRDS } from '../lib/pakshi/data.js'
import { dayPlan, momentFor } from '../lib/pakshi/calc.js'
import {
  ANGA, ARU_VINADI, ARU_VINADI_NOTE, COUNT, FINGER, SILLARAI, TOUCH_PARTS, WEAPON, WOUND_DOC, WOUND_KIND, WOUND_PART, touchBird,
} from '../lib/pakshi/aruVinadi.js'
import { Act, Bird, pg } from './pakshiUi.jsx'

const ACTS = 'UNATS'.split('')
const FOUND = { good: '✅ கிடைக்கும்', mid: '⚖️ பகுதி / சந்தேகம்', bad: '⛔ கிடைப்பது கடினம்' }
const PK = { P: 'வளர்பிறை', A: 'தேய்பிறை' }
const PAGES = { P: '395–407', A: '407–419' }
/** The book lists the five antharams of each activity starting with that activity itself. */
const order = (main) => { const i = ACTS.indexOf(main); return [...ACTS.slice(i), ...ACTS.slice(0, i)] }

/** Palan for the question moment's main activity × its antharam. */
export function AruVinadiCard({ pk, main, sub }) {
  const [grade, text] = ARU_VINADI[pk][main][sub]
  return (
    <div className="pp-card">
      <h3>🔍 வினாடிப் பலன் – <Act a={main} /> · அந்தரம் <Act a={sub} /> {pg(PAGES[pk])}</h3>
      <p>{text}</p>
      <p className={`pp-verdict v-${grade}`}>{FOUND[grade]}</p>
      <p className="pp-note">{ARU_VINADI_NOTE}</p>
      <details className="pp-more">
        <summary>📖 {PK[pk]} – 25 வினாடிப் பலன்களும்</summary>
        {ACTS.map((m) => (
          <div key={m}>
            <h4><Act a={m} /></h4>
            <ul className="pp-acts">
              {order(m).map((s, i) => <li key={s} className={`v-${ARU_VINADI[pk][m][s][0]}`}><b>{i + 1}ம் வினாடி · <Act a={s} /></b> – {ARU_VINADI[pk][m][s][1]}</li>)}
            </ul>
          </div>
        ))}
      </details>
    </div>
  )
}

/** காயம், ஆயுதம், தொகை, அங்கம், தொடுகுறி and சில்லறை விஷயங்கள் for the ஆரூடப் பட்சி. */
export function AruKurippuCard({ b, pk, main, vowel, day, when }) {
  const [part, setPart] = useState(null)
  const tb = part == null ? null : touchBird(vowel, part)
  const tm = tb != null && day ? momentFor(dayPlan(day, tb), day.weekday, when) : null
  return (
    <details className="pp-card pp-more">
      <summary>🩹 ஆரூடக் குறிப்புகள் – காயம், ஆயுதம், தொகை, அங்கம், தொடுகுறி</summary>
      <div className="pp-facts">
        <div><span>காயம் படும் இடம் (பக். 423)</span><b>{WOUND_PART[main]}</b></div>
        <div><span>மோதலில் காயத்தின் தன்மை – {PK[pk]} (பக். 424)</span><b>{WOUND_KIND[pk][main]}</b></div>
        <div><span>ஆயுதம் – {BIRDS[b]} (பக். 425)</span><b>{WEAPON[b]}</b></div>
        <div><span>தொகை / எண்ணிக்கை – {BIRDS[b]} (பக். 426)</span><b>{COUNT[b]}</b></div>
        <div><span>அங்கம் – {BIRDS[b]}, {PK[pk]} (பக். 428–431)</span><b>{ANGA[pk].map((r) => r[b]).join(', ')}</b></div>
        <div><span>விரல் – {BIRDS[b]}</span><b>{FINGER[pk][b]}</b></div>
      </div>
      <p className="pp-note">{WOUND_DOC}</p>

      <h4>👆 தொடுகுறி – கேட்பவர் எந்த இடத்தைத் தொடுகிறார்? {pg('432–433')}</h4>
      <p className="pp-note">கேட்பவரின் முதல் எழுத்தும் (மேலே கொடுத்த சொல்), கேட்கும் போது அவர் தொடும் உறுப்பும் சேர்ந்து ஒரு பட்சியைக் காட்டும்; அந்தப் பட்சியின் இப்போதைய தொழிலால் பதில்.</p>
      <div className="pp-seg pp-purpose" role="group" aria-label="தொடும் இடம்">
        {TOUCH_PARTS.map((l, i) => <button key={l} type="button" className={part === i ? 'on' : ''} onClick={() => setPart(part === i ? null : i)}>{l}</button>)}
      </div>
      {tm && (
        <p>தொடுகுறிப் பட்சி: <Bird b={tb} small /> – இப்போது <Act a={tm.main} /> (அந்தரம் <Act a={tm.sub.act} />) –{' '}
          {tm.main === 'U' || tm.main === 'A' ? 'சாதகமான பதில்.' : tm.main === 'N' ? 'தாமதம் / நடுநிலை.' : 'பாதகமான பதில்.'}
        </p>
      )}

      <h4>📌 அங்கப் பட்சி அட்டவணை – {PK[pk]}</h4>
      <table className="pp-tbl">
        <tbody>{[0, 1, 2, 3, 4].map((x) => <tr key={x}><td><Bird b={x} small /></td><td>{ANGA[pk].map((r) => r[x]).join(', ')} · {FINGER[pk][x]}</td></tr>)}</tbody>
      </table>

      <h4>🧾 சில்லறை விஷயங்கள் {pg('433–434')}</h4>
      <ul className="pp-rules">{SILLARAI.map((t) => <li key={t}>{t}</li>)}</ul>
    </details>
  )
}
