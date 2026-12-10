import { FIXED_KARANAS, FULL_MOON, MOVABLE_KARANAS, NAKSHATRA_INFO, NEW_MOON, PADA_WORDS, PAKSHA, SIGN_LORDS, TAMIL_MONTHS, TAMIL_YEARS, TITHIS, WEEKDAYS, YOGAS, DASA_ORDER } from '../lib/tables.js'
import { nakName, pick, planetName, signName, t } from '../lib/i18n.js'

export function tithiLabel(lang, tithi) {
  const name = tithi === 14 ? FULL_MOON : tithi === 29 ? NEW_MOON : TITHIS[tithi % 15]
  return `${pick(lang, name)} (${pick(lang, PAKSHA[tithi < 15 ? 0 : 1])})`
}

export function karanaLabel(lang, k) {
  const pair = k === 0 ? FIXED_KARANAS.first : k >= 57 ? FIXED_KARANAS[k] : MOVABLE_KARANAS[(k - 1) % 7]
  return pick(lang, pair)
}

/** "அடிப்படை விவரங்கள்" table, like a Tamil jathagam's basic details. */
export default function BasicDetails({ chart, lang }) {
  const P = chart.panchang
  if (!P) return null
  const info = NAKSHATRA_INFO[P.nakshatra]
  const moonSign = chart.positions.Moon.sign
  const padaText = lang === 'en' ? `${PADA_WORDS[P.pada][1]} pada` : `${PADA_WORDS[P.pada][0]} பாதம்`

  const rows = [
    ['tamilDate', `${pick(lang, TAMIL_MONTHS[P.tamilMonth])} ${P.tamilDay}, ${pick(lang, TAMIL_YEARS[P.tamilYear])}`],
    ['nakshatra', `${nakName(lang, P.nakshatra)} ${padaText}`, true],
    ['weekday', pick(lang, WEEKDAYS[P.weekday])],
    ['tithi', tithiLabel(lang, P.tithi)],
    ['yoga', pick(lang, YOGAS[P.yoga])],
    ['karana', karanaLabel(lang, P.karana)],
    ['nakLord', planetName(lang, DASA_ORDER[P.nakshatra % 9])],
    ['nakDeity', pick(lang, info.deity)],
    ['animal', pick(lang, info.animal)],
    ['rasi', signName(lang, moonSign)],
    ['rasiLord', planetName(lang, SIGN_LORDS[moonSign])],
    ['lagna', signName(lang, chart.ascSign)],
    ['lagnaLord', planetName(lang, SIGN_LORDS[chart.ascSign])],
    ['tree', pick(lang, info.tree)],
    ['gana', pick(lang, info.gana)],
    ['bird', pick(lang, info.bird)],
  ]

  return (
    <section id="sec-basic" className="result-block">
      <h2 className="result-title">{t(lang, 'basicDetails')}</h2>
      <table className="details-table">
        <tbody>
          {rows.map(([key, value, highlight]) => (
            <tr key={key} className={highlight ? 'highlight' : ''}>
              <th>{t(lang, key)}</th>
              <td>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
