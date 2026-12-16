import { useEffect, useMemo, useState } from 'react'
import { names, rahuTransit, signs } from '../lib/astro.js'
import { TONE_LABEL, combinedPalan, rahuLayer } from '../lib/combinedPalan.js'
import { loadKarakaExtra } from '../lib/karakathuvam.js'
import { soonyaBadhaka, soonyaBadhakaSummary } from '../lib/tithiRules.js'
import { remediesForChart } from '../lib/simpleRemedies.js'
import { useSaturnToday } from './SimpleRemediesSection.jsx'
import { palichForChart } from '../lib/palichRemedies.js'
import Go from './Go.jsx'
import { NAK_INFO } from '../lib/nakshatraWorship.js'

const N = (p) => names[p] || p
const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const dmy = (iso) => (iso ? iso.split('-').reverse().join('-') : '')

/** ஒருங்கிணைந்த பலன்: planet + house + star karakas joined into a reading a customer can be told. */
export default function CombinedPalanSection({ chart }) {
  const [extra, setExtra] = useState(null)
  const [copied, setCopied] = useState(false)
  const [open, setOpen] = useState(null)
  useEffect(() => {
    let live = true
    loadKarakaExtra().then((x) => live && setExtra(x)).catch(() => {})
    return () => { live = false }
  }, [])
  const [transit, setTransit] = useState(null)
  useEffect(() => {
    let live = true
    rahuTransit(todayIso()).then((t) => live && setTransit(t)).catch(() => {})
    return () => { live = false }
  }, [])
  const r = useMemo(() => combinedPalan(chart, extra), [chart, extra])
  const rahu = useMemo(() => {
    if (!transit) return null
    const age = chart.utc ? Math.floor((Date.now() - Date.parse(chart.utc)) / (365.2425 * 86400000)) : undefined
    return rahuLayer(chart, transit, { age })
  }, [chart, transit])
  const sb = useMemo(() => soonyaBadhaka(chart), [chart])
  const sbLines = soonyaBadhakaSummary(sb)
  const sat = useSaturnToday()
  const easy = useMemo(() => [...remediesForChart(chart, { saturnSign: sat }).slice(0, 3), ...palichForChart(chart, { saturnSign: sat }).slice(0, 2)], [chart, sat])
  const nak = Number.isInteger(chart.panchang?.nakshatra) ? NAK_INFO[chart.panchang.nakshatra] : null
  if (!r) return null
  const onRahu = rahu ? Object.entries(rahu.byPlanet).filter(([, v]) => v.offset === 0).map(([p]) => p) : []

  const headline = (x) => x.palan[0].text
  const copy = async () => {
    const L = []
    L.push(`${chart.name || 'ஜாதகர்'} – ஜாதக பலன்`)
    if (r.period) L.push(`நடப்பு: ${N(r.period.dasa)} தசை / ${N(r.period.bhukti)} புத்தி${r.period.antara ? ` / ${N(r.period.antara)} அந்தரம்` : ''}`)
    if (r.now.length) { L.push('', 'இப்போது நடப்பது:'); r.now.forEach((x) => L.push(`• ${N(x.planet)}: ${headline(x)}`)) }
    if (r.problems.length) { L.push('', 'கவனிக்க வேண்டியவை:'); r.problems.forEach((x) => x.problems.slice(0, 2).forEach((t) => L.push(`• ${t}`))) }
    if (r.goods.length) { L.push('', 'சாதகமான அம்சங்கள்:'); r.goods.slice(0, 4).forEach((x) => L.push(`• ${N(x.planet)}: ${headline(x)}`)) }
    if (rahu) {
      L.push('', `கோச்சார ராகு (${signs[rahu.transit.sign]} – ${rahu.house.house}-ம் இடம்): ${rahu.house.headline}`)
      rahu.house.items.slice(0, 4).forEach((l) => L.push(`• ${l.text}`))
      onRahu.forEach((p) => { const v = rahu.byPlanet[p]; L.push(`• ${N(p)} மேல் ராகு – ${v.headline}; ${v.lines.slice(0, 3).map((l) => l.text).join(' ')}`) })
    }
    if (sb) {
      L.push('', `திதி சூன்யம் & பாதகம் (பாதகாதிபதி ${N(sb.badhaka.lord)}, சூன்யாதிபதி ${sb.lords.map((l) => N(l.lord)).join(', ')}):`)
      sbLines.forEach((l) => L.push(`• ${l.planet ? N(l.planet) + ': ' : ''}${l.text}`))
    }
    if (r.remedyFor.length) { L.push('', 'பரிகாரம்:'); r.remedyFor.forEach((x) => L.push(`• ${N(x.planet)}: ${x.remedies.map((m) => m.text).join(', ')}`)) }
    if (easy.length) { L.push('', 'எளிய பரிகாரங்கள்:'); easy.forEach((x) => L.push(`• ${x.title} (${x.why}): ${x.text}`)) }
    if (nak) L.push('', `ஜென்ம நட்சத்திர வழிபாடு: அதிதேவதை ${nak.deity}; விருட்சம் ${nak.tree || '—'}${nak.temple ? '; கோவில்: ' + nak.temple : ''}${nak.shrine ? '; சிறப்புத் தலம்: ' + nak.shrine : ''}`)
    onRahu.forEach((p) => { const m = rahu.byPlanet[p].remedies; if (m.length) L.push(`• ${N(p)} மேல் ராகு: ${m.map((x) => x.text).join(', ')}`) })
    try { await navigator.clipboard.writeText(L.join('\n')); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* clipboard blocked */ }
  }

  return (
    <section id="sec-combined" className="result-block combined">
      <div className="combined-head">
        <div>
          <h2 className="result-title">ஒருங்கிணைந்த பலன்</h2>
          <p className="hint">கிரக காரகத்துவம் + பாவ காரகத்துவம் + நட்சத்திர காரகத்துவம் – மூன்றையும் இணைத்து, ஒவ்வொரு கிரகமும் இந்த ஜாதகத்தில் என்ன தரும் என்பது.</p>
        </div>
        <button type="button" className="primary" onClick={copy}>{copied ? 'Copy ஆனது ✓' : '📋 வாடிக்கையாளருக்கு Copy'}</button>
      </div>

      <div className="cp-summary">
        <div className="cp-box now">
          <h3>இப்போது நடப்பது</h3>
          {r.period && <p className="cp-sub">{N(r.period.dasa)} தசை · {N(r.period.bhukti)} புத்தி{r.period.antara && <> · {N(r.period.antara)} அந்தரம்</>}</p>}
          {r.now.length ? r.now.map((x) => <p key={x.planet}><b>{N(x.planet)}:</b> {headline(x)}</p>) : <p className="muted">தசா விவரம் இல்லை.</p>}
        </div>
        <div className="cp-box bad">
          <h3>முக்கிய பிரச்சனை</h3>
          {r.problems.length ? r.problems.slice(0, 3).map((x) => <p key={x.planet}><b>{N(x.planet)}:</b> {x.problems[0]}</p>) : <p>பெரிய பாதிப்பு தரும் கிரக நிலை இல்லை.</p>}
        </div>
        <div className="cp-box good">
          <h3>சாதகமான அம்சம்</h3>
          {r.goods.length ? r.goods.slice(0, 3).map((x) => <p key={x.planet}><b>{N(x.planet)}:</b> {headline(x)}</p>) : <p className="muted">பெரும்பாலான கிரகங்கள் கலவையான நிலையில்.</p>}
        </div>
        <div className="cp-box remedy">
          <h3>பரிகாரம்</h3>
          {r.remedyFor.length ? r.remedyFor.map((x) => <p key={x.planet}><b>{N(x.planet)}:</b> {x.remedies.slice(0, 3).map((m) => m.text).join(', ')}</p>) : !onRahu.length && <p>தனி பரிகாரம் தேவையில்லை – குலதெய்வ வழிபாடு போதும்.</p>}
          {easy.length > 0 && <p><b>எளிய பரிகாரம்:</b> {easy.map((x) => `${x.no}. ${x.title}`).join(' · ')} <Go sec="sec-remedy">மேலும் ›</Go></p>}
          {nak && <p><b>ஜென்ம நட்சத்திர வழிபாடு:</b> அதிதேவதை {nak.deity}{nak.tree ? `; விருட்சம் ${nak.tree}` : ''}{nak.temple ? `; ${nak.temple}` : ''} <Go sec="sec-nakw">தாரை நாட்கள் ›</Go></p>}
          {onRahu.filter((p) => rahu.byPlanet[p].remedies.length).map((p) => <p key={'r' + p}><b>{N(p)} மேல் ராகு:</b> {rahu.byPlanet[p].remedies.slice(0, 3).map((m) => m.text).join(', ')}</p>)}
        </div>
        {rahu && (
          <div className="cp-box rahu">
            <h3>கோச்சார ராகு – இப்போது</h3>
            <p className="cp-sub">{signs[rahu.transit.sign]} · லக்னத்திலிருந்து {rahu.house.house}-ம் இடம் · {dmy(rahu.transit.leaves)} வரை</p>
            <p><b>{rahu.house.headline}</b></p>
            <ul>{rahu.house.items.slice(0, 5).map((l) => <li key={l.text}>{l.text}</li>)}</ul>
            {Object.keys(rahu.byPlanet).length > 0 && <p><b>ராகு இயக்கும் கிரகங்கள்:</b> {Object.entries(rahu.byPlanet).map(([p, v]) => `${N(p)} (${v.offset === 0 ? 'ராகு மேல்' : `ராகுவுக்கு ${v.offset + 1}`})`).join(', ')}</p>}
          </div>
        )}
        {sb && (
          <div className="cp-box sb">
            <h3>திதி சூன்யம் & பாதகாதிபதி</h3>
            <p className="cp-sub">சூன்ய ராசி {sb.signs.map((x) => signs[x]).join(', ')} · பாதகாதிபதி {N(sb.badhaka.lord)} ({sb.badhaka.house}-ம் இடத்து அதிபதி)</p>
            {sbLines.length ? <ul>{sbLines.map((l) => <li key={l.text}>{l.planet && <b>{N(l.planet)}: </b>}{l.text}</li>)}</ul>
              : <p>சூன்யாதிபதிகளுக்குப் பாதகாதிபதி தொடர்பு இல்லை அல்லது விதிவிலக்கு உண்டு – பாதிப்பு குறைவு.</p>}
            <p><Go sec="sec-tithi">முழு விவரம் ›</Go></p>
          </div>
        )}
      </div>

      <div className="cp-list">
        {r.planets.map((x) => {
          const isOpen = open === x.planet || (open == null && r.now[0]?.planet === x.planet)
          return (
            <article key={x.planet} className={`cp-card ${x.tone}${isOpen ? ' open' : ''}`}>
              <button type="button" className="cp-card-head" onClick={() => setOpen(isOpen ? '' : x.planet)} aria-expanded={isOpen}>
                <span className="cp-planet">{N(x.planet)}</span>
                <span className="cp-meta">
                  <span>{signs[x.sign]}</span><span>{x.house}-ம் பாவம்</span><span>{x.nakshatra}</span>
                  {x.starLord && <span>சாரம்: {N(x.starLord)}</span>}
                  {x.dignity && <span className={`dig ${x.dignity.key}`}>{x.dignity.label}</span>}
                  {r.now.some((n) => n.planet === x.planet) && <span className="dig now">நடப்பு தசா / புத்தி</span>}
                  {sb?.lords.some((l) => l.lord === x.planet) && <span className="dig sb">திதி சூன்யாதிபதி</span>}
                  {sb?.badhaka.lord === x.planet && <span className="dig sb">பாதகாதிபதி</span>}
                  {rahu?.byPlanet[x.planet] && <span className="dig rahu">கோச்சார ராகு: {rahu.byPlanet[x.planet].offset === 0 ? 'மேல்' : `${rahu.byPlanet[x.planet].offset + 1}-ம் இடம்`}</span>}
                </span>
                <span className={`cp-tone ${x.tone}`}>{TONE_LABEL[x.tone]}</span>
              </button>
              {isOpen && (
                <div className="cp-body">
                  <div className="cp-col">
                    <h4>பலன்</h4>
                    <ul>{x.palan.map((l, i) => <li key={i}>{l.text}<small>{l.source}</small></li>)}</ul>
                  </div>
                  <div className="cp-col">
                    {x.problems.length > 0 && (
                      <>
                        <h4>கவனிக்க வேண்டியது</h4>
                        <ul className="cp-warn">{x.problems.map((t, i) => <li key={i}>{t}</li>)}</ul>
                      </>
                    )}
                    <h4>பரிகாரம்</h4>
                    <ul className="cp-rem">{x.remedies.map((m, i) => <li key={i}>{m.text}<small>{m.source}</small></li>)}</ul>
                  </div>
                  {rahu?.byPlanet[x.planet] && <RahuBlock planet={x.planet} v={{ ...rahu.byPlanet[x.planet], remedies: rahu.byPlanet[x.planet].remedies.filter((m) => !x.remedies.some((y) => y.text === m.text)) }} />}
                </div>
              )}
            </article>
          )
        })}
      </div>
      <p className="muted cp-foot">ஆதாரம்: கிரக / பாவ / 27 நட்சத்திர காரகத்துவ PDF-கள், கோச்சார ராகு PDF-கள் (இன்றைய ராகு நிலை, விதிகள், பரிகாரம்). பலம் கணக்கு – பாவம் (கேந்திரம் / திரிகோணம் / 6-8-12), உச்சம் / ஆட்சி / நீச்சம் / பகை, சாரநாதன் நிலை – பொது விதி. ஜோதிடரின் இறுதி முடிவுக்கு உதவும் குறிப்பு மட்டுமே.</p>
    </section>
  )
}

function RahuBlock({ planet, v }) {
  return (
    <div className="cp-rahu">
      <h4>கோச்சார ராகு – {N(planet)} {v.label}</h4>
      <p className="cp-rahu-head">{v.headline}{v.success && <> · <b>வெற்றி பெறுமா?</b> {v.success}</>}</p>
      <ul>{v.lines.map((l) => <li key={l.text}>{l.text}<small>{l.cond ? `நிபந்தனை: ${l.cond} • ` : ''}{l.source}</small></li>)}</ul>
      {v.more > 0 && <p className="muted">மேலும் {v.more} PDF விதிகள் – கோச்சார ராகு பகுதியில்.</p>}
      {v.remedies.length > 0 && (
        <>
          <h4>ராகு பரிகாரம்</h4>
          <ul className="cp-rem">{v.remedies.map((m) => <li key={m.text}>{m.text}<small>{m.source}</small></li>)}</ul>
        </>
      )}
    </div>
  )
}
