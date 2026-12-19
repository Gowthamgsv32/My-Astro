import { KARMA_MAKERS, KARMA_TYPES, KT_SOURCE, SUTRA_QA, KA_SOURCE, PS_PRINCIPLES, PS_SOURCE, karmaAxis, karmaBhavaMap, lossRemedies } from '../lib/karmaAxis.js'

const hl = (a) => a.map((h) => `${h}`).join(', ')

/** ராகு–கேது கர்ம அச்சு + பரிகார சூட்சுமம் (chart-tied). */
export default function KarmaAxisCard({ chart }) {
  const k = karmaAxis(chart)
  if (!k) return null
  const map = karmaBhavaMap(chart)
  const loss = lossRemedies(chart)
  return (
    <>
      <div className="palan-card ka-card" id="karma-axis">
        <h3>☊☋ ராகு–கேது கர்ம அச்சு <span className="page">({KA_SOURCE})</span></h3>
        <ul>
          <li><b>கேது {k.kh}-ல் ({k.ke})</b> – கர்மக் கடன் வந்த வழி. கேது நின்ற ராசிநாதன் <b>{k.names.kLord}</b> {k.kLordHouse}-ல் – கடன்களின் மூலம்.</li>
          <li><b>ராகு {k.rh}-ல் ({k.ra})</b> – இந்தப் பிறவியில் நிறைவேற்ற வேண்டிய ஆசை. ராகு நின்ற ராசிநாதன் <b>{k.names.rLord}</b> {k.rLordHouse}-ல் – பலன் விநியோகம்; ராகுவின் திரிகோணங்கள் ({hl(k.rTrines)}) வழியாகப் பரவும்.</li>
          {k.pair && <li><b>{k.ke} – {k.ra} அச்சு:</b> {k.pair}</li>}
          <li><b>முன்வினைக் கடன்கள்:</b> {k.text[0]}</li>
          <li><b>இந்தப் பிறவியில் ({hl(k.dist)}-ம் இடங்கள் வழியாக):</b> {k.text[1]}</li>
          <li className="good"><b>செய்ய வேண்டியது:</b> {k.text[2]}</li>
        </ul>
        <p className="hint">கேது = கடந்த பிறவி அறிவு, பற்றின்மை, ஆன்மிக முன்னேற்றம்; ராகு = பொருள்சார் ஆசை. இவை போக்குகள் மட்டுமே – முழு ஜாதகத்துடன் சேர்த்துச் சொல்லவும்.</p>
      </div>

      <div className="palan-card ps-card" id="parikara-sootchumam">
        <h3>🪔 பரிகார சூட்சுமம் <span className="page">({PS_SOURCE})</span></h3>
        <table className="karma-table">
          <thead><tr><th>பிறவி</th><th>பாவம்</th><th>கர்மம் / பரிகாரம்</th></tr></thead>
          <tbody>{map.map(([n, h, kh, t]) => <tr key={n}><td><b>{n}</b></td><td>{h}-ம் இடம்</td><td>{t} <small className="muted">({kh}-ம் இடம் கர்மம்)</small></td></tr>)}</tbody>
        </table>
        {loss.length > 0 && (
          <>
            <h4>நஷ்ட ஸ்தானங்களில் (2, 7, 8, 12) பாவர் – மூன்று வகைப் பரிகாரம்</h4>
            <table className="karma-table">
              <thead><tr><th>கிரகம்</th><th>தேவதை (யாகம் / பூஜை)</th><th>தலம்</th><th>தானம் – யாருக்கு</th><th>நாமே முன்வந்து</th></tr></thead>
              <tbody>{loss.map((x) => <tr key={x.planet}><td><b>{x.name}</b><br /><small className="muted">{x.where}</small></td><td>{x.deity}</td><td>{x.place}</td><td>{x.gift}</td><td>{x.self}</td></tr>)}</tbody>
            </table>
          </>
        )}
        <details>
          <summary>பரிகாரக் கொள்கைகள்</summary>
          <ul>{PS_PRINCIPLES.map((t) => <li key={t}>{t}</li>)}</ul>
        </details>
        <details>
          <summary>கர்ம வகைகள் – எது மாறும், எது மாறாது</summary>
          <ul>{KARMA_TYPES.map(([h, t]) => <li key={h}><b>{h}:</b> {t}</li>)}</ul>
          <p><b>புதிய ஊழ்வினையை உண்டாக்கும் செயல்கள்:</b> {KARMA_MAKERS.join(' • ')}</p>
        </details>
        <details>
          <summary>ஜோதிட சூட்சும கேள்வி–பதில்</summary>
          <dl className="qa-list">{SUTRA_QA.map(([q, a]) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}</dl>
          <p className="muted">ஆதாரம்: {KT_SOURCE}</p>
        </details>
      </div>
    </>
  )
}
