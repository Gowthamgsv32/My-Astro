import { nakName, planetName, signName } from '../lib/i18n.js'
import { upagrahaTransit } from '../lib/upagraha.js'
import SouthIndianChart, { useLiveTransit } from './SouthIndianChart.jsx'

const dms = (d) => `${Math.floor(d)}°${String(Math.floor((d % 1) * 60)).padStart(2, '0')}′`
const day = (iso) => new Date(iso).toLocaleDateString('ta-IN', { day: 'numeric', month: 'short' })
const NAK = 360 / 27

/** உபகிரக கோச்சாரம்: birth planets + today's upagrahas inside the boxes, today's Saturn and Jupiter outside; star cards on the side. */
export default function UpagrahaGochara({ chart, lang }) {
  const transit = useLiveTransit(!!chart && chart.method !== 'manual')
  if (!chart || chart.method === 'manual') return null
  const en = lang === 'en'
  const P = (p) => planetName(lang, p)
  const rows = transit ? upagrahaTransit(chart, transit) : []
  const big = transit ? { at: transit.at, positions: { Saturn: transit.positions.Saturn, Jupiter: transit.positions.Jupiter } } : null
  const extras = rows.map((u) => ({ sign: u.sign, short: u.short, title: `கோச்சாரம்: ${u.ta} ${dms(u.degree)} · ${nakName('ta', u.nak)} ${u.pada}` }))
  const moonSign = chart.positions.Moon?.sign
  const gs = transit ? ['Jupiter', 'Saturn'].map((p) => {
    const x = transit.positions[p]
    return { p, x, nak: Math.floor(x.longitude / NAK) % 27, fromMoon: Number.isInteger(moonSign) ? ((x.sign - moonSign + 12) % 12) + 1 : null }
  }) : []

  return (
    <div className="upg-wrap">
      <h3 className="upg-title">🌑 {en ? 'Upagraha transit (today)' : 'உபகிரக கோச்சாரம் – இன்று'}</h3>
      {!transit ? <p className="hint">{en ? 'Calculating…' : 'கணிக்கிறது…'}</p> : (
        <div className="upg-grid">
          <div className="chart-panel upg-chart">
            <SouthIndianChart chart={chart} kind="d1" transit={big} extras={extras} center={['உபகிரக', 'கோச்சாரம்']} extraSize={12.5} />
            <p className="upg-key">
              <span><b className="k-natal">கருப்பு</b> = ஜனன கிரகங்கள்</span>
              <span><b className="k-upa">ஊதா</b> = இன்றைய உபகிரகங்கள் (உள்ளே)</span>
              <span><b className="k-tr">பச்சை</b> = இன்றைய குரு, சனி (வெளியே)</span>
            </p>
          </div>
          <div className="upg-side">
            {rows.map((u) => (
              <div key={u.id} className={`upg-card tone-${u.tone}`}>
                <div className="upg-head">
                  <b>{u.ta}</b> <span className="upg-short">{u.short}</span>
                  <span className="upg-move">{u.back ? '↺ பின்னோக்கி' : '↻ நேர்'}</span>
                </div>
                <div className="upg-star">
                  <span className="upg-nak">{nakName(lang, u.nak)} <small>{u.pada}-ம் பாதம்</small></span>
                  <span>{signName(lang, u.sign)} {dms(u.degree)}</span>
                </div>
                <ul>
                  <li>நட்சத்திராதிபதி <b>{P(u.lord)}</b></li>
                  <li>லக்னத்திலிருந்து <b>{u.house}</b>-ம் இடம் · ராசியிலிருந்து <b>{u.fromMoon}</b>-ம் இடம்</li>
                  {u.tara && <li>ஜென்ம நட்சத்திரத்திலிருந்து {u.tara.n}-வது – <b className={`tara-${u.tara.tone}`}>{u.tara.name} தாரை</b></li>}
                  {(u.withPlanets.length > 0 || u.lagnaHere) && <li>சேர்க்கை: <b>{[u.lagnaHere ? 'லக்னம்' : null, ...u.withPlanets.map(P)].filter(Boolean).join(', ')}</b>{u.sameStar.length > 0 && <> · அதே நட்சத்திரம்: <b>{u.sameStar.map(P).join(', ')}</b></>}</li>}
                  {u.withPlanets.length === 0 && u.sameStar.length > 0 && <li>அதே நட்சத்திரத்தில் ஜனன <b>{u.sameStar.map(P).join(', ')}</b></li>}
                  {u.seventh.length > 0 && <li className="muted">7-ம் இடத்தில் (எதிரில்): {u.seventh.map(P).join(', ')}</li>}
                  <li className="muted">அடுத்த நட்சத்திரம் {nakName(lang, u.nextStar.nak)} – சுமார் {day(u.nextStar.at)} ({u.nextStar.days} நாள்)</li>
                </ul>
              </div>
            ))}
            <div className="upg-card upg-gs">
              <div className="upg-head"><b>இன்றைய குரு, சனி</b></div>
              <ul>
                {gs.map(({ p, x, nak, fromMoon }) => (
                  <li key={p}><b>{P(p)}</b>{x.retro ? ' (வ)' : ''} – {signName(lang, x.sign)} {dms(x.degree)} · {nakName(lang, nak)} · ராசியிலிருந்து {fromMoon}-ம் இடம்</li>
                ))}
              </ul>
            </div>
            <p className="hint upg-note">உபகிரகங்கள் சூரியனிலிருந்து கணிக்கப்படுவதால் தினமும் சுமார் 1° நகரும் (ஒரு நட்சத்திரத்தில் சுமார் 13–14 நாள்). பாரம்பரிய நூல்களில் உபகிரகங்களுக்குத் தனிப் பார்வை சொல்லப்படவில்லை – சேர்க்கை, நின்ற பாவம், நட்சத்திரம் மட்டுமே பார்க்கப்படும்; 7-ம் இடம் தகவலுக்காக மட்டும்.</p>
          </div>
        </div>
      )}
    </div>
  )
}
