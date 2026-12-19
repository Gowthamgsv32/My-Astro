import { useEffect, useMemo, useState } from 'react'
import { nakName, planetName, signName } from '../lib/i18n.js'
import { panchangNow } from '../lib/astro.js'
import { ATRA_STARS, ENEMY_BHUKTI, PBKV, PBKV_NAMES, VAARA_SOONYA, VAARA_SPECIAL, VV_SOURCE, atraOf, nityaDasa, vaaraCautions, vidhiNotes } from '../lib/vidhiVilakkam.js'
import { WEEKDAYS } from '../lib/tables.js'

const N = (p) => planetName('ta', p)
const S = (s) => signName('ta', s)
const K = (n) => nakName('ta', n)
const W = (w) => WEEKDAYS[w]?.[0]

/** விதி விளக்கம் (1934) – வேதை, தசா உறவு, நித்ய தசை, வார சூன்யம். */
export default function VidhiSection({ chart }) {
  const v = useMemo(() => vidhiNotes(chart), [chart])
  const [today, setToday] = useState(null)
  useEffect(() => {
    let live = true
    panchangNow({ lat: chart.lat, lon: chart.lon, timeZone: chart.timeZone }).then((p) => live && setToday(p)).catch(() => {})
    return () => { live = false }
  }, [chart])
  if (!v) return null
  const nd = today ? nityaDasa(chart, today) : null
  const tc = today ? vaaraCautions(today.weekday, today.nakshatra) : []
  const atra = today ? atraOf(today.nakshatra) : null
  const d = v.dasa
  return (
    <section id="sec-vidhi" className="result-block golden vidhi">
      <h2 className="result-title">விதி விளக்கம் – வேதை, தசா உறவு, நாள் விதி</h2>

      {d && (
        <div id="vv-dasa" className="gp-box">
          <h3>நடப்பு தசை {N(d.dasa)} / புக்தி {N(d.bhukti)}</h3>
          <ul className="vg-list">
            {d.enemy && <li className="bad">பகை புக்தி: {N(d.dasa)} தசையில் {N(d.bhukti)} புக்தி – நூல்படி இடையூறு, வீண் விரோதம்; பெரிய முடிவுகளை நிதானமாக.</li>}
            {!d.enemy && <li>இந்த தசா-புக்தி நூலின் பகை புக்திப் பட்டியலில் இல்லை.</li>}
            {d.rel.map((r) => <li key={r.kind} className={r.here ? (r.kind.startsWith('பாசக') || r.kind.startsWith('வேதக') ? 'bad' : 'good') : 'muted'}>{r.kind}: {N(r.q)} ({N(d.dasa)}-க்கு {r.h}-ல்) {r.here ? '– இந்த ஜாதகத்தில் அப்படியே உள்ளது ✓' : '– இல்லை'}</li>)}
            {!d.rel.length && <li className="muted">ராகு / கேது தசைக்கு நூல் பாசக அட்டவணை தரவில்லை.</li>}
          </ul>
        </div>
      )}

      <div id="vv-today" className="gp-box">
        <h3>இன்று – நித்ய தசை & நாள் விதி</h3>
        {!today && <p className="muted">கணக்கிடுகிறது…</p>}
        {today && (
          <ul className="vg-list">
            {nd && <li className={nd.tone}>நித்ய தசை (இன்றைய நாள் அதிபதி): <b>{N(nd.planet)}</b> (மீதி {nd.rem}) – {nd.tone === 'good' ? 'நல்ல நாள்' : nd.tone === 'bad' ? 'நிதானம் தேவை' : 'சாதாரணம்'}.</li>}
            <li className={tc.length ? 'bad' : 'good'}>{W(today.weekday)} + {K(today.nakshatra)}: {tc.length ? `${tc.join(', ')} – புதிய காரியம் தொடங்க வேண்டாம்` : 'வார சூன்யம் இல்லை'}.</li>
            {atra && <li className="bad">{atra} நட்சத்திரம் – கருத்தரிப்பு, கிரகப்பிரவேசம், பயணம் தொடங்க ஆகாது.</li>}
            {v.avoidStars.includes(today.nakshatra) && <li className="bad">இன்றைய நட்சத்திரம் ஜன்ம நட்சத்திரத்திலிருந்து 16–18-வது – ஜாதகருக்கு ஆகாத நாள்.</li>}
          </ul>
        )}
        {v.avoidStars.length > 0 && <small className="muted">ஜாதகருக்கு ஆகாத நட்சத்திரங்கள் (ஜன்மத்திலிருந்து 16, 17, 18): {v.avoidStars.map(K).join(', ')}.</small>}
      </div>

      <div id="vv-chart" className="gp-box">
        <h3>ஜாதக அமைப்பு (நூல் விதி)</h3>
        <ul className="vg-list">
          {v.moon.map(([t, x]) => <li key={x} className={t}>{x}</li>)}
          {v.strong.map(([t, p, x]) => <li key={p + x} className={t}><b>{N(p)}</b> {x}</li>)}
          <li className={v.rasi.mal.length ? 'bad' : ''}>லக்ன வேதை ராசிகள்: {v.rasi.signs.map(S).join(', ')}{v.rasi.mal.length ? ` – இவற்றில் பாவர் ${v.rasi.mal.map(N).join(', ')}: லக்ன பலம் குறையும்` : ' – பாவர் இல்லை'}.</li>
          {v.karaka && <li>{v.karaka}</li>}
          {v.lagnaDasa != null && <li>லக்ன தசை (நூல் முறை): லக்ன ராசியில் மீதி {v.lagnaDasa.toFixed(1)}° = சுமார் {Math.round(v.lagnaDasa)} வருடம்.</li>}
        </ul>
      </div>

      {v.vedhai.length > 0 && (
        <details id="vv-vedhai" className="gp-box astro-only">
          <summary>🔒 நட்சத்திர வேதை – ஜோதிடருக்கு ({v.vedhai.length})</summary>
          <ul className="vg-list">{v.vedhai.map(([p, hit]) => <li key={p} className="mid"><b>{N(p)}</b> வேதை செய்யும் கிரகம்: {hit.map(N).join(', ')} – அவற்றின் காரகத்துவத்தில் தடை / தாமதம்.</li>)}</ul>
          <small className="muted">நூல்: சூரியன், செவ்வாய் 7, 10, 15, 21; புதன் 8, 18, 24; குரு, சுக்கிரன் 7, 9; சனி 5, 6, 10, 11, 20; ராகு / கேது 7-வது நட்சத்திரம்.</small>
        </details>
      )}

      <details className="gp-box">
        <summary>குறிப்பு அட்டவணை: வார சூன்யம், பாசக-வேதகம், பகை புக்தி</summary>
        <table className="hl-table">
          <tbody>{VAARA_SOONYA.map((s, w) => <tr key={w}><th>{W(w)}</th><td>{s.map(K).join(', ')}</td><td>தனி: {K(VAARA_SPECIAL[w])}</td></tr>)}</tbody>
        </table>
        <p>{ATRA_STARS.map((a) => `${a[3]}: ${a.slice(0, 3).map(K).join(', ')}`).join(' · ')}</p>
        <table className="hl-table">
          <thead><tr><th>தசை</th>{PBKV_NAMES.map((x) => <th key={x}>{x.split(' ')[0]}</th>)}</tr></thead>
          <tbody>{Object.entries(PBKV).map(([p, r]) => <tr key={p}><th>{N(p)}</th>{r.map(([q, h]) => <td key={q + h}>{N(q)} {h}</td>)}</tr>)}</tbody>
        </table>
        <p>பகை புக்தி: {Object.entries(ENEMY_BHUKTI).map(([a, b]) => `${N(a)}–${N(b)}`).join(' · ')}</p>
      </details>
      <small className="muted">ஆதாரம்: {VV_SOURCE}.</small>
    </section>
  )
}
