// அந்தர பலன்: what an antaram (pratyantar) brings inside a bhukti, read from the chart.
//   1. the antara lord's general theme, 2. the house it stands in (from Lagna),
//   3. its place counted from the bhukti lord (the classical rule: 6 / 8 / 12 from the
//      bhukti lord = friction, delays; kendra / trikona / 2 / 11 = support), 4. its dignity,
//   5. houses it rules when they are 6, 8 or 12 (expense, sudden change, health care).
// Short and mild: an antaram lasts weeks to months and colours the bhukti, it does not override it.

import { BHAVA } from './bhavaLords.js'
import { BHUKTI_THEME, dignity } from './palan.js'
import { SIGN_LORDS } from './tables.js'

const PN = { Sun: 'சூரியன்', Moon: 'சந்திரன்', Mars: 'செவ்வாய்', Mercury: 'புதன்', Jupiter: 'குரு', Venus: 'சுக்கிரன்', Saturn: 'சனி', Rahu: 'ராகு', Ketu: 'கேது' }
const head = (h) => BHAVA[h].split(',').slice(0, 2).join(',').trim()

const FROM_BHUKTI = {
  1: ['good', 'புத்தி நாதனுடன் சேர்ந்து – புத்தியின் பலன் முழுமையாக வெளிப்படும்'],
  2: ['good', 'புத்தி நாதனுக்கு 2-ம் இடம் – பண வரவு, குடும்ப சுபம்'],
  3: ['mid', 'புத்தி நாதனுக்கு 3-ம் இடம் – முயற்சி, பயணம்; உழைப்புக்கு வெற்றி'],
  4: ['good', 'புத்தி நாதனுக்கு 4-ம் இடம் (கேந்திரம்) – சுகம், வீடு, மன நிறைவு'],
  5: ['good', 'புத்தி நாதனுக்கு 5-ம் இடம் (திரிகோணம்) – சுப காரியம், நல்ல யோசனைகள்'],
  6: ['bad', 'புத்தி நாதனுக்கு 6-ம் இடம் – போட்டி, மனக்கசப்பு, சிறு உடல் உபாதை; கவனம்'],
  7: ['good', 'புத்தி நாதனுக்கு 7-ம் இடம் (கேந்திரம்) – கூட்டு, ஒப்பந்தம், பயணத்தில் பலன்'],
  8: ['bad', 'புத்தி நாதனுக்கு 8-ம் இடம் – எதிர்பாராத தடை, அலைச்சல்; அவசர முடிவு வேண்டாம்'],
  9: ['good', 'புத்தி நாதனுக்கு 9-ம் இடம் (திரிகோணம்) – பாக்கியம், பெரியோர் ஆசி, காரிய சித்தி'],
  10: ['good', 'புத்தி நாதனுக்கு 10-ம் இடம் (கேந்திரம்) – தொழிலில் முன்னேற்றம், செயல்பாடு'],
  11: ['good', 'புத்தி நாதனுக்கு 11-ம் இடம் – லாபம், ஆசைகள் நிறைவேறுதல்'],
  12: ['bad', 'புத்தி நாதனுக்கு 12-ம் இடம் – செலவு, தூக்கக் குறைவு, தூர பயணம்; சேமிப்பில் கவனம்'],
}
const RULES_DUSTHANA = {
  6: '6-ம் அதிபதி – கடன் / போட்டி விஷயங்களில் கவனம்',
  8: '8-ம் அதிபதி – திடீர் மாற்றம்; உடல்நலம், பயணத்தில் கவனம்',
  12: '12-ம் அதிபதி – செலவு அதிகம்; சுப செலவாக மாற்றுவது நல்லது',
}

/** Houses (1..12 from Lagna) ruled by a planet. */
const housesRuled = (chart, p) => [...Array(12).keys()].map((i) => i + 1).filter((h) => SIGN_LORDS[(chart.ascSign + h - 1) % 12] === p)

/**
 * Palan of antara lord `a` inside the bhukti of `b`. Returns { tone: good | mid | bad, short, parts[] }:
 * `short` fits a table cell; `parts` are the separate reasons.
 */
export function antaraPalan(chart, b, a) {
  const pos = chart?.positions || {}
  const theme = BHUKTI_THEME[a][0]
  const parts = []
  let score = 0
  const h = pos[a]?.house
  if (h) parts.push(`${PN[a]} ஜாதகத்தில் ${h}-ம் பாவம் – ${head(h)} விஷயங்கள் தூண்டப்படும்`)
  if (Number.isInteger(pos[a]?.sign) && Number.isInteger(pos[b]?.sign)) {
    const n = ((pos[a].sign - pos[b].sign + 12) % 12) + 1
    const [tone, text] = FROM_BHUKTI[n]
    score += tone === 'good' ? 1 : tone === 'bad' ? -1 : 0
    if (a !== b) parts.push(text)
  }
  const dg = Number.isInteger(pos[a]?.sign) ? dignity(a, pos[a].sign) : null
  if (dg === 'exalted' || dg === 'own') { score += 1; parts.push(`${PN[a]} ${dg === 'exalted' ? 'உச்சம்' : 'ஆட்சி'} – பலன் வலுவாக இருக்கும்`) }
  if (dg === 'debilitated') { score -= 1; parts.push(`${PN[a]} நீசம் – பலன் குறைவு; ${PN[a]} வழிபாடு உதவும்`) }
  if (Number.isInteger(chart?.ascSign) && !['Rahu', 'Ketu'].includes(a)) {
    const bad = housesRuled(chart, a).filter((x) => RULES_DUSTHANA[x])
    const good = housesRuled(chart, a).filter((x) => [1, 5, 9].includes(x))
    if (good.length) { score += 1; parts.push(`${good.join(', ')}-ம் அதிபதி – அதிர்ஷ்டமும் ஆதரவும் உண்டு`) }
    else if (bad.length) { score -= 0.5; parts.push(RULES_DUSTHANA[bad[0]]) }
  }
  const tone = score >= 1 ? 'good' : score <= -1 ? 'bad' : 'mid'
  const word = tone === 'good' ? 'சாதகம்' : tone === 'bad' ? 'கவனம்' : 'கலவை'
  return { tone, word, theme, parts, short: `${theme}${h ? ` • ${h}-ம் பாவம் (${head(h)})` : ''} • ${word}` }
}

/** One plain sentence for an antaram, used in summaries. */
export const antaraLine = (chart, x) => {
  const p = antaraPalan(chart, x.bhukti, x.lord)
  return { tone: p.tone, text: `${PN[x.lord]} அந்தரம் – ${p.theme}; ${p.parts.slice(0, 2).join('; ')}.` }
}
