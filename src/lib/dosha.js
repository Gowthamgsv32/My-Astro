import { EXALTATION, OWN_SIGNS } from './tables.js'

// Dosha checks as commonly used in Tamil jathagam. Definitions and exceptions vary
// between traditions; each result lists the exact reason so an astrologer can judge.

const MARS_HOUSES = [2, 4, 7, 8, 12]
const NODE_HOUSES = [1, 2, 7, 8]
const SEVEN = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']

/** House number of `sign` counted from `fromSign` (1..12). */
const houseFrom = (fromSign, sign) => ((sign - fromSign + 12) % 12) + 1

/** Chevvai (Mars / Kuja) dosham from Lagna, Moon and Venus. */
function chevvai(chart) {
  const mars = chart.positions.Mars.sign
  const refs = [
    ['lagna', chart.ascSign],
    ['moon', chart.positions.Moon.sign],
    ['venus', chart.positions.Venus.sign],
  ]
  const hits = refs
    .map(([ref, sign]) => ({ ref, house: houseFrom(sign, mars) }))
    .filter((h) => MARS_HOUSES.includes(h.house))

  const exceptions = []
  if (OWN_SIGNS.Mars.includes(mars)) exceptions.push('ownSign')
  if (EXALTATION.Mars === mars) exceptions.push('exalted')
  const fromJupiter = houseFrom(chart.positions.Jupiter.sign, mars)
  if (fromJupiter === 1) exceptions.push('withJupiter')
  else if ([5, 7, 9].includes(fromJupiter)) exceptions.push('jupiterAspect')

  return { id: 'chevvai', present: hits.length > 0, hits, exceptions }
}

/** Rahu–Ketu (Sarpa) dosham: a node in 1, 2, 7, 8 from Lagna (also checked from Moon). */
function rahuKetu(chart) {
  const hits = []
  for (const [ref, sign] of [['lagna', chart.ascSign], ['moon', chart.positions.Moon.sign]]) {
    for (const node of ['Rahu', 'Ketu']) {
      const house = houseFrom(sign, chart.positions[node].sign)
      if (NODE_HOUSES.includes(house)) hits.push({ ref, node, house })
    }
  }
  return { id: 'rahuKetu', present: hits.some((h) => h.ref === 'lagna'), hits, exceptions: [] }
}

/** Kala Sarpa: all seven planets within one half of the zodiac bounded by Rahu and Ketu. */
function kalaSarpa(chart) {
  if (chart.method === 'manual') return { id: 'kalaSarpa', present: null, hits: [], exceptions: [] }
  const rahu = chart.positions.Rahu.longitude
  const ahead = (lon) => ((lon - rahu + 360) % 360) < 180 // between Rahu and Ketu, in zodiac order
  const sides = SEVEN.map((p) => ahead(chart.positions[p].longitude))
  const all = sides.every(Boolean) ? 'rahuToKetu' : sides.every((x) => !x) ? 'ketuToRahu' : null
  return { id: 'kalaSarpa', present: !!all, hits: all ? [{ direction: all }] : [], exceptions: [] }
}

export function computeDoshas(chart) {
  if (!chart?.positions) return []
  return [chevvai(chart), rahuKetu(chart), kalaSarpa(chart)]
}
