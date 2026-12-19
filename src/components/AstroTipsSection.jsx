import { useMemo } from 'react'
import { nakName, planetName, signName } from '../lib/i18n.js'
import { DNA_NAME, MUHURTHA_WEIGHT, PLANET_FACTS, SIGN_FACTS, TIPS, TIPS_NAME, chandrashtamaStar, karmaPlanet, privateTipsFor, tipsFor } from '../lib/astroTips.js'
import { SIGN_LORDS } from '../lib/tables.js'

const PL = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu']
const NAK = 360 / 27
const EXALT = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 }
const DEBIL = { Sun: 6, Moon: 7, Mars: 3, Mercury: 11, Jupiter: 9, Venus: 5, Saturn: 0 }
const ICON = { good: '✅', mid: '•', bad: '⚠️' }

function SignFacts({ title, s }) {
  const f = SIGN_FACTS[s]
  return (
    <div className="dna-sign">
      <h4>{title}: {signName('ta', s)}</h4>
      <dl>
        <dt>உருவம்</dt><dd>{f.form}</dd><dt>பஞ்ச பூதம்</dt><dd>{f.element}</dd><dt>இயல்பு</dt><dd>{f.nature}</dd>
        <dt>தன்மை</dt><dd>{f.gender}</dd><dt>திசை</dt><dd>{f.dir}</dd><dt>இடம்</dt><dd>{f.place}</dd>
        <dt>செயல்</dt><dd>{f.act}</dd><dt>புருஷார்த்தம்</dt><dd>{f.purush}</dd><dt>உடல் கூறு</dt><dd>{f.body}</dd>
        <dt>தமிழ் மாதம்</dt><dd>{f.month}</dd><dt>அதிபதி</dt><dd>{planetName('ta', SIGN_LORDS[s])}</dd>
      </dl>
    </div>
  )
}

/** ஜோதிடம் 100 டிப்ஸ் (checked on the chart) + DNA அடிப்படைத் தகவல்கள் for the chart. */
export default function AstroTipsSection({ chart }) {
  const tips = useMemo(() => tipsFor(chart), [chart])
  const ptips = useMemo(() => privateTipsFor(chart), [chart])
  if (!chart?.positions || !Number.isInteger(chart.ascSign)) return null
  const P = (p) => planetName('ta', p)
  const pos = chart.positions
  const real = chart.method !== 'manual'
  const birth = chart.panchang?.nakshatra ?? (real ? Math.floor(pos.Moon.longitude / NAK) % 27 : null)
  const rel = (p) => {
    const L = SIGN_LORDS[pos[p].sign]
    if (EXALT[p] === pos[p].sign) return ['உச்சம்', 'good']
    if (DEBIL[p] === pos[p].sign) return ['நீசம்', 'bad']
    if (L === p) return ['ஆட்சி', 'good']
    const f = PLANET_FACTS[p]
    return f.friends.includes(L) ? ['நட்பு வீடு', 'good'] : f.enemies.includes(L) ? ['பகை வீடு', 'bad'] : ['சம வீடு', 'mid']
  }

  return (
    <section id="sec-tips" className="result-block tips">
      <h2 className="result-title">ஜோதிட டிப்ஸ் & அடிப்படை</h2>

      <div className="palan-card">
        <h3>💡 இந்த ஜாதகத்தில் பொருந்தும் டிப்ஸ் <span className="page">({TIPS_NAME})</span></h3>
        <ul className="ts2-checks tips-list">
          {tips.map((t, i) => <li key={i} className={t.tone}>{ICON[t.tone]} {t.text} <span className="page">(டிப் {t.n})</span></li>)}
        </ul>
        <p className="hint">"சரிபார்க்கவும்" என்பவை ஜாதகரிடம் கேட்டு உறுதி செய்யக்கூடியவை – சரியாக வந்தால் நம்பிக்கை கூடும்.</p>
        {ptips.length > 0 && (
          <details className="astro-only">
            <summary>🔒 அந்தரங்க டிப்ஸ் – ஜோதிடருக்கு மட்டும் ({ptips.length})</summary>
            <ul className="ts2-checks tips-list">{ptips.map((t, i) => <li key={i} className="mid">{t.text} <span className="page">(டிப் {t.n})</span></li>)}</ul>
            <small className="muted">ஜாதகரிடம் நேரடியாகச் சொல்ல வேண்டாம்; உறுதியான முடிவாகக் கொள்ள வேண்டாம். அச்சில் வராது.</small>
          </details>
        )}
      </div>

      <div className="palan-card">
        <h3>🧬 ஜாதக அடிப்படைத் தகவல்கள் <span className="page">({DNA_NAME})</span></h3>
        <div className="dna-signs">
          <SignFacts title="லக்னம்" s={chart.ascSign} />
          {Number.isInteger(pos.Moon?.sign) && <SignFacts title="ராசி" s={pos.Moon.sign} />}
        </div>
        {Number.isInteger(birth) && (
          <ul className="dna-star">
            <li>ஜென்ம நட்சத்திரம் <b>{nakName('ta', birth)}</b> – கர்மபதிவு கொண்ட கிரகம்: <b>{P(karmaPlanet(birth))}</b> (இந்தக் கிரகத்தின் வழியே பூர்வ கர்ம பலன் வரும்)</li>
            <li>சந்திராஷ்டம நட்சத்திரம்: <b>{nakName('ta', chandrashtamaStar(birth))}</b> – அந்த நட்சத்திர நாட்களில் புதிய முயற்சி, பயணம், வாக்குவாதம் தவிர்க்கவும்.</li>
          </ul>
        )}
        <div className="table-scroll">
          <table className="karma-table dna-table">
            <thead><tr><th>கிரகம்</th><th>நிற்கும் வீடு</th><th>நிறம்</th><th>பாலினம்</th><th>பார்வை</th><th>திக்கு</th><th>அதிதேவதை</th><th>எண் · கிழமை</th><th>பிறந்த நட்சத்திரம்</th></tr></thead>
            <tbody>
              {PL.map((p) => {
                const f = PLANET_FACTS[p]
                const [r, tone] = rel(p)
                const own = real && Number.isFinite(pos[p].longitude) && nakName('ta', Math.floor(pos[p].longitude / NAK) % 27) === f.star
                return (
                  <tr key={p}>
                    <td><b>{P(p)}</b></td>
                    <td>{signName('ta', pos[p].sign)} <small className={`tara-${tone}`}>{r}</small></td>
                    <td>{f.color}</td><td>{f.gender}</td><td>{f.aspect}</td><td>{f.dir}</td><td>{f.deity}</td>
                    <td>{f.num} · {f.day}</td>
                    <td>{f.star}{own && <span className="pill uttamam">அதிலேயே உள்ளார்</span>}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <details>
          <summary>நட்பு / பகை / சமம் அட்டவணை</summary>
          <table className="karma-table dna-table">
            <thead><tr><th>கிரகம்</th><th>நட்பு</th><th>பகை</th><th>சமம்</th></tr></thead>
            <tbody>{PL.map((p) => <tr key={p}><td><b>{P(p)}</b></td><td>{PLANET_FACTS[p].friends.map(P).join(', ')}</td><td>{PLANET_FACTS[p].enemies.map(P).join(', ')}</td><td>{PLANET_FACTS[p].neutral.map(P).join(', ')}</td></tr>)}</tbody>
          </table>
        </details>
        <details>
          <summary>முகூர்த்த பலம் (பங்கு குணம்)</summary>
          <p>{MUHURTHA_WEIGHT.map(([k, v]) => `${k} ${v}`).join(' · ')} – இவை எல்லாம் நல்லவையாக, கிரகங்களும் நல்ல இடங்களில் இருக்கும் சுப முகூர்த்தம் 16,000 பங்கு குணம்.</p>
        </details>
      </div>

      <details className="palan-card sb-rules">
        <summary>{TIPS_NAME} – எல்லா டிப்ஸ் (தலைப்பு வாரியாக)</summary>
        {TIPS.map(([group, list]) => (
          <div key={group} className="tips-group">
            <h4>{group}</h4>
            <ul>{list.map(([n, t]) => <li key={n}><span className="tip-no">{n}</span> {t}</li>)}</ul>
          </div>
        ))}
      </details>
    </section>
  )
}
