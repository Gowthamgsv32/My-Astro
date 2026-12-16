import { signName } from '../lib/i18n.js'
import { RK_INTRO, RK_SOURCE, RK_TOPICS, natalRahuKetu, rahuKetuTopics } from '../lib/rahuKetuDialogue.js'

const S = (s) => signName('ta', s)

function Pair({ title, r, rahuSign, ketuSign }) {
  return (
    <div className="rk-pair">
      <h4>{title}</h4>
      <div className="rk-cols">
        <div className="rk-col rahu">
          <p className="rk-head">ராகு – {S(rahuSign)}, {r.rahuHouse}-ம் பாவம் · <i>ஆசை / தேடல்</i></p>
          <ul>{r.rahu.map((t) => <li key={t.n}><b>{t.title}:</b> {t.rahu}</li>)}</ul>
        </div>
        <div className="rk-col ketu">
          <p className="rk-head">கேது – {S(ketuSign)}, {r.ketuHouse}-ம் பாவம் · <i>பற்றின்மை / ஞானம்</i></p>
          <ul>{r.ketu.map((t) => <li key={t.n}><b>{t.title}:</b> {t.ketu}</li>)}</ul>
        </div>
      </div>
    </div>
  )
}

/** ராகு – கேது உரையாடல் applied to the chart: natal (and transit, when given). */
export default function RahuKetuDialogue({ chart, transit }) {
  const natal = natalRahuKetu(chart)
  if (!natal) return null
  const tr = transit ? rahuKetuTopics(transit.sign, transit.ketuSign, chart.ascSign) : null
  return (
    <div id="rk-dialogue" className="rk-box">
      <h3>ராகு – கேது உரையாடல்: ஆசை எங்கே, பற்றின்மை எங்கே?</h3>
      <p className="muted">{RK_INTRO.rule}</p>
      <Pair title="ஜனன ஜாதகம் (வாழ்நாள் முழுவதும்)" r={natal} rahuSign={chart.positions.Rahu.sign} ketuSign={chart.positions.Ketu.sign} />
      {tr && <Pair title="கோச்சாரம் (இப்போது நடப்பது)" r={tr} rahuSign={transit.sign} ketuSign={transit.ketuSign} />}
      <details className="rk-all">
        <summary>30 தலைப்புகளும் – ராகு / கேது (பாவத்துடன்)</summary>
        <p className="muted">{RK_INTRO.rahu}<br />{RK_INTRO.ketu}</p>
        <div className="rk-scroll"><table className="rk-table">
          <thead><tr><th>#</th><th>தலைப்பு</th><th>பாவம்</th><th>ராகு</th><th>கேது</th></tr></thead>
          <tbody>
            {RK_TOPICS.map((t) => (
              <tr key={t.n} className={t.houses.includes(natal.rahuHouse) || t.houses.includes(natal.ketuHouse) ? 'hi' : ''}>
                <td>{t.n}</td><td>{t.title}</td><td>{t.houses.join(', ')}</td><td>{t.rahu}</td><td>{t.ketu}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
        <p className="muted">தலைப்பு → பாவம் இணைப்பு பாவ காரகத்துவப்படி. மஞ்சள் வரி = இந்த ஜாதகத்தில் ராகு / கேது நிற்கும் பாவம்.</p>
      </details>
      <small className="muted">ஆதாரம்: {RK_SOURCE}</small>
    </div>
  )
}
