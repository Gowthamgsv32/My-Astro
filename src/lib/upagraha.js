// அப்ரகாச கிரகங்கள் / உபகிரகங்கள் (Parasara), all from the Sun's sidereal longitude:
//   தூமன் = சூரியன் + 133°20′, வியதிபாதன் = 360° − தூமன், பரிவேடன் = வியதிபாதன் + 180°,
//   இந்திரதனுசு = 360° − பரிவேடன், தூமகேது (உபகேது) = இந்திரதனுசு + 16°40′ (= சூரியன் − 30°).
// மாந்தி is computed with the chart (astro.js) and shown alongside.

const mod = (x) => ((x % 360) + 360) % 360
const NAK = 360 / 27

export const UPAGRAHA_INFO = {
  Dhuma: { ta: 'தூமன்', short: 'தூம', nature: 'செவ்வாய் சாயல் – வேகம், கோபம், உஷ்ணம்; 3, 6, 11-ல் இருந்தால் துணிச்சலும் எதிரி வெற்றியும்.', tone: 'bad' },
  Vyatipata: { ta: 'வியதிபாதன்', short: 'வ்யதி', nature: 'ராகு சாயல் – திடீர் தடை, தடுமாற்றம்; நின்ற பாவ விஷயத்தில் கவனம். 3, 6, 11-ல் கெடுதல் குறையும்.', tone: 'bad' },
  Parivesha: { ta: 'பரிவேடன்', short: 'பரி', nature: 'சந்திரன் சாயல் – கல்வி, நேர்மை, பொறுமை; பொதுவாக மிதமான சுபம்.', tone: 'mid' },
  Indrachapa: { ta: 'இந்திரதனுசு', short: 'இந்தி', nature: 'சுக்கிரன் சாயல் – செல்வம், அறிவு, இன்பம்; பொதுவாக மிதமான சுபம்.', tone: 'good' },
  Upaketu: { ta: 'தூமகேது', short: 'தூகே', nature: 'கேது சாயல் – திறமை, பேச்சு வன்மை; சில நேரம் திடீர் மாற்றம், ஆன்மீக நாட்டம்.', tone: 'mid' },
}

/** The five upagrahas (and மாந்தி if the chart has it): longitude, sign, degree, star, pada, house. */
export function upagrahas(chart) {
  const sun = chart?.positions?.Sun?.longitude
  if (!Number.isFinite(sun)) return []
  const dhuma = mod(sun + 133 + 1 / 3)
  const vyati = mod(360 - dhuma)
  const pari = mod(vyati + 180)
  const indra = mod(360 - pari)
  const upak = mod(indra + 16 + 2 / 3)
  const asc = chart.ascSign
  const row = (id, lon, info) => {
    const sign = Math.floor(lon / 30)
    const nak = Math.floor(lon / NAK) % 27
    return { id, ...info, longitude: lon, sign, degree: lon % 30, nak, pada: Math.floor((lon % NAK) / (NAK / 4)) + 1, house: Number.isInteger(asc) ? ((sign - asc + 12) % 12) + 1 : null }
  }
  const out = [
    row('Dhuma', dhuma, UPAGRAHA_INFO.Dhuma), row('Vyatipata', vyati, UPAGRAHA_INFO.Vyatipata), row('Parivesha', pari, UPAGRAHA_INFO.Parivesha),
    row('Indrachapa', indra, UPAGRAHA_INFO.Indrachapa), row('Upaketu', upak, UPAGRAHA_INFO.Upaketu),
  ]
  if (Number.isFinite(chart.mandhi?.longitude)) out.push(row('Mandhi', chart.mandhi.longitude, { ta: 'மாந்தி', short: 'மா', nature: 'சனியின் உபகிரகம் (குளிகன்) – நின்ற பாவத்தில் தடை, தாமதம்; பரிகாரம் கோவில் வழிகாட்டியில்.', tone: 'bad' }))
  return out
}

// கோச்சார உபகிரகங்கள்: the same five points from today's Sun. They move about 1° a day with the
// Sun – தூமன், இந்திரதனுசு, தூமகேது forward; வியதிபாதன், பரிவேடன் backward (mirror points).
const BACKWARD = { Vyatipata: true, Parivesha: true }
const SUN_DAY = 0.9856
const STAR_LORDS = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury']
export const TARA = [
  ['ஜென்ம', 'mid'], ['சம்பத்து', 'good'], ['விபத்து', 'bad'], ['க்ஷேம', 'good'], ['பிரத்யக்', 'bad'],
  ['சாதக', 'good'], ['வதை', 'bad'], ['மைத்ர', 'good'], ['பரம மைத்ர', 'good'],
]
const PLANETS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu']

/**
 * Today's upagrahas against a birth chart: star, pada, star lord, house from lagna and from the
 * Moon, the தாரை from the birth star, natal planets in the same sign / star, natal planets
 * 7th from it, and roughly when it moves to the next star.
 */
export function upagrahaTransit(chart, transit) {
  const sun = transit?.positions?.Sun?.longitude
  if (!Number.isFinite(sun) || !chart?.positions) return []
  const now = Date.parse(transit.at) || Date.now()
  const moonSign = chart.positions.Moon?.sign
  const moonLon = chart.positions.Moon?.longitude
  const birthNak = Number.isFinite(moonLon) ? Math.floor(moonLon / NAK) % 27 : null
  const nakOf = (p) => (Number.isFinite(chart.positions[p]?.longitude) ? Math.floor(chart.positions[p].longitude / NAK) % 27 : null)
  return upagrahas({ positions: { Sun: { longitude: sun } }, ascSign: chart.ascSign }).map((u) => {
    const back = !!BACKWARD[u.id]
    const inStar = u.longitude % NAK
    const days = (back ? inStar : NAK - inStar) / SUN_DAY
    const n = birthNak == null ? null : ((u.nak - birthNak + 27) % 27) + 1
    return {
      ...u,
      back,
      lord: STAR_LORDS[u.nak % 9],
      fromMoon: Number.isInteger(moonSign) ? ((u.sign - moonSign + 12) % 12) + 1 : null,
      tara: n == null ? null : { n, name: TARA[(n - 1) % 9][0], tone: TARA[(n - 1) % 9][1] },
      withPlanets: PLANETS.filter((p) => chart.positions[p]?.sign === u.sign),
      sameStar: PLANETS.filter((p) => nakOf(p) === u.nak),
      lagnaHere: chart.ascSign === u.sign,
      seventh: PLANETS.filter((p) => chart.positions[p]?.sign === (u.sign + 6) % 12),
      nextStar: { nak: back ? (u.nak + 26) % 27 : (u.nak + 1) % 27, at: new Date(now + days * 86400000).toISOString(), days: Math.round(days) },
    }
  })
}
