import { PLANET_RELATIVES, PLANET_REL_SOURCE } from '../lib/relations.js'
import { EXALTATION, OWN_SIGNS } from '../lib/tables.js'

const TA = { Sun: 'சூரியன்', Moon: 'சந்திரன்', Mars: 'செவ்வாய்', Mercury: 'புதன்', Jupiter: 'குரு', Venus: 'சுக்கிரன்', Saturn: 'சனி', Rahu: 'ராகு', Ketu: 'கேது' }
const mod = (x) => ((x % 12) + 12) % 12

/** கிரகம் வாரியான உறவுகள் + இந்த ஜாதகத்தில் அந்தக் கிரக நிலை → எந்த உறவால் ஆதரவு / கவலை. */
export default function PlanetRelationsCard({ chart }) {
  const pos = chart.positions
  const female = chart.gender === 'female' || chart.female
  const state = (p) => {
    const s = pos[p]?.sign
    if (!Number.isInteger(s)) return null
    const h = mod(s - chart.ascSign) + 1
    if (EXALTATION[p] === s) return { h, t: 'g', w: 'உச்சம் – இந்த உறவுகளால் ஆதரவு, பெருமை' }
    if (OWN_SIGNS[p]?.includes(s)) return { h, t: 'g', w: 'ஆட்சி – நல்ல உறவு, உதவி' }
    if (EXALTATION[p] != null && mod(EXALTATION[p] + 6) === s) return { h, t: 'b', w: 'நீசம் – இந்த உறவுகளால் / இவர்களுக்காகக் கவலை' }
    if ([6, 8, 12].includes(h)) return { h, t: 'b', w: 'மறைவு ஸ்தானம் – தொடர்பு குறைவு, தூரம் அல்லது மனக்கசப்பு' }
    if (p === 'Rahu' || p === 'Ketu') return { h, t: 'n', w: 'நிழல் கிரகம் – பாவ பலனுடன் சேர்த்துப் பார்க்கவும்' }
    if ([1, 4, 5, 7, 9, 10].includes(h)) return { h, t: 'g', w: 'கேந்திர / திரிகோணம் – நெருக்கம், ஆதரவு' }
    return { h, t: 'n', w: 'சாதாரணம்' }
  }
  return (
    <details id="bh-planet-rel" className="nt-card" open>
      <summary><b>👨‍👩‍👧 கிரகங்கள் குறிக்கும் உறவுகள் – இந்த ஜாதகத்தில்</b></summary>
      <table className="mini-table pr-table"><tbody>
        {Object.keys(PLANET_RELATIVES).map((p) => {
          const st = state(p)
          const rel = p === 'Mars' ? (female ? 'கணவன்; ஒரே குலதெய்வ பங்காளிகள்' : 'சகோதரன்; ஒரே குலதெய்வ பங்காளிகள்') : PLANET_RELATIVES[p]
          return (
            <tr key={p}>
              <td><b>{TA[p]}</b>{st && <small> ({st.h}-ம் இடம்)</small>}</td>
              <td>{rel}{st && <><br /><small className={`t-${st.t}`}>{st.w}</small></>}</td>
            </tr>
          )
        })}
      </tbody></table>
      <p className="hint">பாவ வாரியான உறவுகள் கீழே ஒவ்வொரு பாவத்திலும் உள்ளன; கிரக காரகமும் பாவமும் சேர்த்துப் பார்த்தால் பலன் உறுதி. ({PLANET_REL_SOURCE})</p>
    </details>
  )
}
