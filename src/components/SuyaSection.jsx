import { useMemo } from 'react'
import { planetName, signName } from '../lib/i18n.js'
import { SUYA_NOTE, SUYA_REMEDY, SUYA_SOURCE, suyaPalan } from '../lib/suyaPalan.js'
import { PARIKARA_NOTE, PARIKARA_SOURCE, parikaraGuide } from '../lib/parikaraGuide.js'
import { useLiveTransit } from './SouthIndianChart.jsx'

const N = (p) => planetName('ta', p)
const TONE = { g: 'good', b: 'bad', m: 'mid' }
const TONE_WORD = { g: 'நன்மை', b: 'கவனம்', m: 'மத்திமம்' }
const HOUSE = ['லக்னம்', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']

/** சுய பலன் (dasa–bhukti, natal houses, transit from Moon, lagna) + பரிகார வழிகாட்டி. */
export default function SuyaSection({ chart }) {
  const transit = useLiveTransit(true)
  const sp = useMemo(() => suyaPalan(chart, transit), [chart, transit])
  const moonTr = useMemo(() => {
    const m = chart.positions?.Moon?.sign
    if (!transit?.positions || !Number.isInteger(m)) return null
    return Object.fromEntries(Object.entries(transit.positions).map(([p, x]) => [p, ((x.sign - m + 12) % 12) + 1]))
  }, [chart, transit])
  const guide = useMemo(() => parikaraGuide(chart, moonTr), [chart, moonTr])
  if (!sp) return null
  const [nature, ages, karaka] = sp.lagna
  const ageNow = chart.utc ? Math.floor((Date.now() - new Date(chart.utc)) / 31557600000) : null
  const marriageCauses = SUYA_REMEDY.filter(([p]) => {
    const h = ((chart.positions[p]?.sign - chart.ascSign + 12) % 12) + 1
    return p === 'Sun' ? [4, 7, 12].includes(h) : [1, 2, 4, 7, 8, 12].includes(h)
  })
  return (
    <section id="sec-suya" className="result-block golden suya">
      <h2 className="result-title">சுய பலன் & பரிகார வழிகாட்டி</h2>

      {sp.db && (
        <div id="suya-db" className="gp-box">
          <h3>நடப்பு: {N(sp.db.dasa)} தசை – {N(sp.db.bhukti)} புக்தி</h3>
          {sp.db.palan && <p className={'suya-line ' + TONE[sp.db.palan[0]]}><b>{TONE_WORD[sp.db.palan[0]]}:</b> {sp.db.palan[1]}</p>}
          <small className="muted">ஜாதகத்தில் தசா நாதன், புக்தி நாதன் நிற்கும் இடம், பலம் பார்த்து இதைக் கூட்டிக் குறைக்கவும்.</small>
        </div>
      )}

      <div id="suya-gochara" className="gp-box">
        <h3>கோசாரம் – ராசிக்கு ({signName('ta', chart.positions.Moon?.sign)}) இப்போது</h3>
        {!transit && <p className="muted">கோச்சார நிலை கணக்கிடப்படுகிறது…</p>}
        <ul className="vg-list">
          {sp.gochara.map((g) => (
            <li key={g.p} className={TONE[g.tone]}><b>{N(g.p)} {g.h}-ல்</b> – {g.text}</li>
          ))}
        </ul>
        <small className="muted">குரு, சனி, ராகு, கேது நீண்ட காலம் ஒரு ராசியில் இருப்பதால் அவற்றின் பலனே முக்கியம்; சூரியன், புதன், சுக்கிரன், செவ்வாய் சில வாரங்கள்; சந்திரன் இரண்டரை நாள்.</small>
      </div>

      <div id="suya-natal" className="gp-box">
        <h3>ஜனன கிரகங்கள் – லக்னத்திலிருந்து பாவ பலன்</h3>
        <ul className="suya-natal">
          {sp.natal.map((x) => <li key={x.p}><b>{N(x.p)} – {HOUSE[x.h - 1]}{x.h > 1 ? '-ம் வீடு' : ''}:</b> {x.text}</li>)}
        </ul>
      </div>

      <div id="suya-lagna" className="gp-box">
        <h3>{signName('ta', chart.ascSign)} லக்னம்</h3>
        <p>{nature}</p>
        <p><b>யோக / பாதக கிரகங்கள்:</b> {karaka}</p>
        <p><b>கவனிக்க வேண்டிய வயதுகள்:</b>{' '}
          {ages.map((a, i) => <span key={a} className={'suya-age' + (ageNow === a ? ' now' : ageNow > a ? ' past' : '')}>{a}{i < ages.length - 1 ? ', ' : ''}</span>)}
          {ageNow != null && <span className="muted"> (இப்போது {ageNow} வயது)</span>}
        </p>
        <small className="muted">இந்த வயதுகளில் உடல்நலம், பயணம், வருமானத்தில் சற்று கவனம் – பயமுறுத்த அல்ல, முன்னெச்சரிக்கைக்கு.</small>
      </div>

      <div id="suya-parikara" className="gp-box">
        <h3>பரிகார வழிகாட்டி – இந்த ஜாதகத்துக்குப் பொருந்துபவை ({guide.length})</h3>
        <div className="gp-cats">
          {guide.map((g, i) => (
            <details key={g.id} className="gp-cat" open={i < 2}>
              <summary><h4>{g.title}</h4></summary>
              <p className="muted suya-why">ஏன்: {g.why}</p>
              <ul>{g.list.map((t) => <li key={t}>{t}</li>)}</ul>
            </details>
          ))}
        </div>
        {(marriageCauses.length > 0 || sp.starRemedy) && (
          <details>
            <summary>திருமணத் தடை – கிரகம் / நட்சத்திர வழி பரிகாரம்</summary>
            <ul>
              {marriageCauses.map(([p, t, r]) => <li key={p}><b>{t}:</b> {r}</li>)}
              {sp.starRemedy && <li><b>{sp.starRemedy[1]} நட்சத்திரம்:</b> {sp.starRemedy[2]}</li>}
            </ul>
            <small className="muted">{SUYA_NOTE}</small>
          </details>
        )}
        <small className="muted">{PARIKARA_NOTE}</small>
      </div>
      <small className="muted">ஆதாரம்: {SUYA_SOURCE}; {PARIKARA_SOURCE}.</small>
    </section>
  )
}
