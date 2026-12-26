import { planetName, signName } from '../lib/i18n.js'
import { BHAVA_KARAKA, KARAKA_PLANETS, SRC_BHAVA, bhavaSource, bhavaTop } from '../lib/karakathuvam.js'
import { SIGN_LORDS } from '../lib/tables.js'
import { BHAVA, lordPalan } from '../lib/bhavaLords.js'
import { LAGNA_BHAVA, LB_SOURCE } from '../lib/lagnaBhava.js'
import PlanetRelationsCard from './PlanetRelationsCard.jsx'
import { HOUSE_RELATIVES, HOUSE_WHY, MARRIAGE_NOTE, MARRIAGE_SOURCE, REL_SOURCE, seventhLordMarriage } from '../lib/relations.js'

/** பாவ காரகத்துவம்: the 12 houses of this chart – sign, lord, planets in it, and what the house signifies. */
export default function BhavaSection({ chart, lang }) {
  if (!Number.isInteger(chart.ascSign)) return null
  const pos = chart.positions
  const houses = Array.from({ length: 12 }, (_, i) => {
    const h = i + 1
    const sign = (chart.ascSign + i) % 12
    const lord = SIGN_LORDS[sign]
    return {
      h, sign, lord,
      lordHouse: pos[lord]?.house,
      planets: KARAKA_PLANETS.filter((p) => pos[p]?.house === h),
    }
  })
  const mar = seventhLordMarriage(chart)
  return (
    <section id="sec-bhava" className="result-block bhava">
      <h2 className="result-title">பாவ காரகத்துவம் – 12 பாவங்கள் எதைக் குறிக்கும்?</h2>
      <PlanetRelationsCard chart={chart} />
      <p className="hint">லக்னத்திலிருந்து ஒவ்வொரு பாவமும், அதன் ராசி, அதிபதி, அதில் உள்ள கிரகங்கள், அந்த பாவத்தின் காரகங்கள். கிரகம் உள்ள பாவங்களின் விஷயங்கள் இந்த ஜாதகத்தில் அதிகம் பேசப்படும்.</p>
      <div className="bhava-grid">
        {houses.map(({ h, sign, lord, lordHouse, planets }) => (
          <div key={h} id={`bh-${h}`} className={`bhava-card${planets.length ? ' has' : ''}`}>
            <div className="bhava-head">
              <span className="bhava-no">{h}</span>
              <div>
                <b>{signName(lang, sign)}</b>
                <small>அதிபதி: {planetName(lang, lord)}{lordHouse ? ` (${lordHouse}-ம் பாவத்தில்)` : ''}</small>
              </div>
            </div>
            <p className="bhava-mean">{BHAVA[h]}</p>
            <div className="bh-rel">
              <b>👪 உறவுகள்:</b> {HOUSE_RELATIVES[h].join(' · ')}
              <small className="muted"> ({HOUSE_WHY[h]})</small>
            </div>
            {h === 7 && mar && (
              <div id="bh-marriage" className="bh-marriage">
                <b>💍 திருமணம் உறவிலா, அந்நியத்திலா?</b> 7-ம் அதிபதி {planetName(lang, mar.lord)} {mar.house}-ம் பாவத்தில் – <b>{mar.text}</b>
                <small className="muted"> {MARRIAGE_NOTE} ({MARRIAGE_SOURCE})</small>
              </div>
            )}
            {LAGNA_BHAVA[chart.ascSign].h[h]?.length > 0 && (
              <details className="lb-box" open={h === 1}>
                <summary>{signName(lang, chart.ascSign)} லக்ன பலன் – {h}-ம் பாவம் ({LAGNA_BHAVA[chart.ascSign].h[h].length})</summary>
                <ul>{LAGNA_BHAVA[chart.ascSign].h[h].map((t) => <li key={t}>{t}</li>)}</ul>
              </details>
            )}
            {planets.length > 0 && <p className="bhava-planets">கிரகங்கள்: <b>{planets.map((p) => planetName(lang, p)).join(', ')}</b></p>}
            <div className="karaka-chips">{bhavaTop(h, 10).map((x) => <span key={x}>{x}</span>)}</div>
            {lordHouse && (
              <div className="lord-palan">
                <h5>{h}-ம் அதிபதி {planetName(lang, lord)} {lordHouse}-ம் இடத்தில் – பலன்</h5>
                <ul>
                  {lordPalan(h, lordHouse, KARAKA_PLANETS.filter((p) => p !== lord && pos[p]?.house === lordHouse)).map((r, i) => (
                    <li key={i} className={r.source.startsWith('பொது') ? 'general' : ''}>{r.text} <small>({r.source})</small></li>
                  ))}
                </ul>
              </div>
            )}
            <details>
              <summary>முழு பாவ காரகம் ({BHAVA_KARAKA[h - 1].items.length})</summary>
              <p className="karaka-list">{BHAVA_KARAKA[h - 1].items.join(' • ')}</p>
              <small className="muted">{bhavaSource(h)}</small>
            </details>
          </div>
        ))}
      </div>
      {LAGNA_BHAVA[chart.ascSign].extra && (
        <div id="lb-extra" className="lb-extra">
          <b>{signName(lang, chart.ascSign)} லக்னம் – பெயர்கள், அதிர்ஷ்ட நிறம் / எண் / கிழமை / மாதம்:</b>
          <p>{LAGNA_BHAVA[chart.ascSign].extra}</p>
        </div>
      )}
      <p className="muted">ஆதாரம்: {SRC_BHAVA}; லக்ன பாவ பலன்: {LB_SOURCE}; உறவுகள்: {REL_SOURCE}. PDF-ஐ OCR மூலம் படித்ததால் சில சொற்களில் சிறு பிழை இருக்கலாம்.</p>
    </section>
  )
}
