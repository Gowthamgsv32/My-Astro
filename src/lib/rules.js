import { names } from './astro.js'
import { currentPeriod } from './dasa.js'

export const predictionCategories = ['திருமணம்', 'தொழில்', 'பணம்', 'குடும்பம்', 'ஆரோக்கியம்', 'கல்வி', 'பயணம்', 'பொதுப்பலன்']
export const ruleCategories = ['திருமணம்', 'தொழில்', 'கல்வி', 'பணம்', 'குடும்பம்', 'ஆரோக்கியம்', 'பொதுப்பலன்']
export const reviewCategories = ['பொதுப்பலன்', 'திருமணம்', 'தொழில்', 'பணம்', 'குடும்பம்', 'ஆரோக்கியம்', 'கல்வி', 'பயணம்']

const isSet = (v) => v !== undefined && v !== '' && v != null

function advancedMatch(r, c, transitSign) {
  if (isSet(r.transitSign) && (transitSign === '' || Number(r.transitSign) !== Number(transitSign))) return false
  if (isSet(r.lagnaSign) && c.ascSign !== Number(r.lagnaSign)) return false
  if (isSet(r.moonSign) && c.positions.Moon?.sign !== Number(r.moonSign)) return false
  if (r.dasaLord || r.bhuktiLord) {
    const now = currentPeriod(c.dasa)
    if (!now) return false
    if (r.dasaLord && now.dasa !== r.dasaLord) return false
    if (r.bhuktiLord && now.bhukti !== r.bhuktiLord) return false
  }
  if (r.extraPlanet) {
    const p = c.positions[r.extraPlanet]
    if (!p) return false
    if (isSet(r.extraSign) && p.sign !== Number(r.extraSign)) return false
    if (r.extraHouse && p.house !== Number(r.extraHouse)) return false
  }
  return true
}

export function matchRule(r, c, transitSign) {
  if (!advancedMatch(r, c, transitSign)) return false
  if (r.ruleType === 'transit_planet')
    return transitSign !== '' && !!r.planet && c.positions[r.planet]?.sign === Number(transitSign) && (!r.house || c.positions[r.planet]?.house === Number(r.house))
  if (r.ruleType === 'transit_house')
    return transitSign !== '' && Number(r.house) === ((Number(transitSign) - c.ascSign + 12) % 12 + 1)
  if (!r.planet) return true
  const p = c.positions[r.planet]
  return !!p && (!r.house || p.house === Number(r.house)) && (r.sign === '' || r.sign == null || p.sign === Number(r.sign))
}

/** Rules from the bundled reviewed transit-Rahu list that apply to this chart. */
export function reviewedTransitMatches(reviewed, chart, transitSign) {
  if (transitSign === '') return []
  return reviewed
    .filter((r) => {
      const k = Object.keys(names).find((x) => names[x] === r.natalPlanet)
      return k && chart.positions[k]?.sign === Number(transitSign)
    })
    .map((r) => ({ ...r, title: 'கோச்சார ராகு – ' + r.natalPlanet, source: r.source + ' • பக்கம் ' + r.page }))
}

export function groupByCategory(items) {
  return items.reduce((a, r) => {
    ;(a[r.category || 'பொதுப்பலன்'] ??= []).push(r)
    return a
  }, {})
}

/** Validation for the "new rule" form. Returns an error message, null, or false (user cancelled). */
export function validateNewRule(v) {
  if ((v.extraSign || v.extraHouse) && !v.extraPlanet) return 'கூடுதல் கிரகம் தேர்வு செய்யவும்'
  if (v.ruleType === 'transit_planet' && !v.planet) return 'ஜனன கிரகம் தேர்வு செய்யவும்'
  if (v.ruleType === 'transit_house' && !v.house) return 'பாவகம் தேர்வு செய்யவும்'
  if (v.ruleType === 'natal' && !v.planet && (v.house || v.sign)) return 'பாவகம் அல்லது ராசி condition பயன்படுத்த கிரகம் தேர்வு செய்யவும்.'
  if (v.ruleType === 'natal' && !v.planet && !v.house && !v.sign && !confirm('இந்த Rule எல்லா ஜாதகங்களுக்கும் பொருந்தும். தொடரவா?')) return false
  return null
}

/** Validation for approving a PDF knowledge block as a rule. */
export function validateReviewedRule(v) {
  if (v.ruleType === 'transit_planet' && !v.planet) return 'ஜனன கிரகம் தேர்வு செய்யவும்'
  if (v.ruleType === 'transit_house' && !v.house) return 'Transit House தேர்வு செய்யவும்'
  if (v.ruleType === 'natal' && !v.planet) return 'ஜனன கிரகம் தேர்வு செய்யவும்'
  if ((v.extraSign !== '' || v.extraHouse !== '') && !v.extraPlanet) return 'கூடுதல் கிரகம் தேர்வு செய்யவும்'
  if (v.conditionNotes?.trim() && !confirm('குறிப்புகளில் உள்ள கூடுதல் நிபந்தனைகள் தானாகச் சரிபார்க்கப்படாது. இந்த Rule-ஐ Approve செய்யவா?')) return 'Approval cancelled'
  return null
}
