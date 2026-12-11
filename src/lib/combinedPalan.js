// ஒருங்கிணைந்த பலன்: each planet read through three karakathuvams at once –
//   கிரக காரகத்துவம் (what the planet signifies),
//   பாவ காரகத்துவம்  (what the house it stands in signifies),
//   நட்சத்திர காரகத்துவம் (the star it stands in, and that star's lord, the சாரநாதன்).
// Strength comes from the house (kendra / kona / 6-8-12), dignity (உச்சம், ஆட்சி, நீச்சம், பகை)
// and where the star lord sits. Remedies are from the கோச்சார ராகு lesson PDFs.

import { names, nakshatras } from './astro.js'
import { currentPeriod } from './dasa.js'
import { BHAVA } from './bhavaLords.js'
import { KARAKA_KEY, KARAKA_PLANETS, SRC_BHAVA, SRC_PLANET, SRC_STAR, bhavaTop, safe, topOf } from './karakathuvam.js'
import {
  HOUSE_EVENTS, HOUSE_HEADLINE, PLANET_EVENTS, PLANET_HEADLINE, POSITION_EVENTS, POSITION_LABEL, SUCCESS_TEXT, housesRuled, rahuGochara,
} from './rahuGochara.js'
import { conditionalRules, extraRules } from './rahuExtra.js'
import { sourceOf as rahuSource } from './rahuPredict.js'
import { DASA_ORDER, OWN_SIGNS, SIGN_LORDS } from './tables.js'

const EXALT = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6, Rahu: 1, Ketu: 7 }
const ENEMIES = {
  Sun: ['Venus', 'Saturn'], Moon: [], Mars: ['Mercury'], Mercury: ['Moon'],
  Jupiter: ['Mercury', 'Venus'], Venus: ['Sun', 'Moon'], Saturn: ['Sun', 'Moon', 'Mars'],
}
const BENEFIC = ['Moon', 'Mercury', 'Jupiter', 'Venus']
const DUSTHANA = [6, 8, 12]

// How each planet acts on the matters of a house, when strong and when weak.
const NATURE = {
  Sun: { good: 'அரசு, அதிகாரம், தந்தை வழி ஆதரவு கிடைக்கும்; மதிப்பு உயரும்', bad: 'அதிகாரிகள் / தந்தை வழியில் மன வருத்தம், ஈகோ பிரச்சனை, அரசு விஷயத்தில் தாமதம்' },
  Moon: { good: 'மன நிம்மதி, தாய் வழி ஆதரவு, பயணத்தால் நன்மை', bad: 'மனக் குழப்பம், அடிக்கடி மாற்றம், தாய் உடல்நலத்தில் கவனம்' },
  Mars: { good: 'தைரியம், நிலம் / சொத்து சேர்க்கை, சகோதர ஆதரவு', bad: 'கோபம், வாக்குவாதம், சகோதர / நில விஷயத்தில் சண்டை, சிறு விபத்தில் கவனம்' },
  Mercury: { good: 'கல்வி, பேச்சு, வியாபாரம், கணக்கு சார்ந்த வெற்றி', bad: 'பேச்சு / எழுத்தில் தவறு, ஒப்பந்தம், ஆவணத்தில் கவனம், நரம்பு சோர்வு' },
  Jupiter: { good: 'குழந்தை, பணம், நல்ல ஆலோசனை, குரு ஆசி – விருத்தி', bad: 'பண விஷயத்தில் தாமதம், குழந்தை / குரு வழியில் கவலை, ஆலோசனை கேட்காமை' },
  Venus: { good: 'வசதி, வாகனம், அழகு, திருமண / குடும்ப சுகம்', bad: 'திருமண வாழ்க்கையில் இடைவெளி, ஆடம்பர செலவு, வாகன / வசதி விஷயத்தில் தாமதம்' },
  Saturn: { good: 'உழைப்பால் நிலையான வளர்ச்சி, வேலையாட்கள் ஆதரவு, நீண்ட கால பலன்', bad: 'தாமதம், உழைப்புக்கேற்ற பலன் வருவது தாமதம், பொறுப்புச் சுமை, கால் / மூட்டு வலி' },
  Rahu: { good: 'வெளிநாடு / வெளியூர் தொடர்பு, புதிய துறை, திடீர் உயர்வு', bad: 'தேவையற்ற பயம், குழப்பம், ஏமாற்றம், திடீர் மாற்றங்களில் கவனம்' },
  Ketu: { good: 'ஆன்மீகம், ஞானம், மருத்துவம் / ஜோதிடம் போன்ற நுண்ணறிவு', bad: 'விலகல், பற்றின்மை, பிரிவு, காரணம் தெரியாத தடை, வழக்கு விஷயத்தில் கவனம்' },
}

const houseLabel = (h) => `${h}-ம் பாவம்`

function dignity(p, sign) {
  if (EXALT[p] === sign) return { key: 'exalt', label: 'உச்சம்', score: 2 }
  if ((EXALT[p] + 6) % 12 === sign) return { key: 'debil', label: 'நீச்சம்', score: -2 }
  if (OWN_SIGNS[p]?.includes(sign)) return { key: 'own', label: 'ஆட்சி', score: 1 }
  if ((ENEMIES[p] || []).includes(SIGN_LORDS[sign])) return { key: 'enemy', label: 'பகை வீடு', score: -1 }
  return null
}

function houseScore(p, h) {
  const benefic = BENEFIC.includes(p)
  if (DUSTHANA.includes(h)) return benefic ? -2 : h === 6 ? 1 : -1
  if ([3, 11].includes(h)) return benefic ? 0 : 1
  if ([1, 5, 9].includes(h)) return benefic ? 2 : -1
  if ([4, 7, 10].includes(h)) return benefic ? 2 : -1
  return benefic ? 1 : 0 // 2nd house
}

const starLordOf = (nakIdx) => DASA_ORDER[nakIdx % 9]

/** One planet read through planet, house and star karakas. */
function readPlanet(chart, p, extra) {
  const pos = chart.positions
  const at = pos[p]
  if (!at || !Number.isInteger(at.house)) return null
  const h = at.house
  const nakIdx = nakshatras.indexOf(at.nakshatra)
  const sl = nakIdx >= 0 ? starLordOf(nakIdx) : null
  const slHouse = sl ? pos[sl]?.house : null
  const dig = dignity(p, at.sign)
  const ruled = housesRuled(chart, p)

  let score = houseScore(p, h) + (dig?.score || 0)
  if (slHouse && DUSTHANA.includes(slHouse)) score -= 1
  else if (slHouse && [1, 5, 9, 10, 11].includes(slHouse)) score += 1
  const tone = score >= 1 ? 'good' : score <= -2 ? 'bad' : 'mixed'
  const nature = NATURE[p][tone === 'good' ? 'good' : 'bad']

  const hItems = bhavaTop(h, 20).filter((x) => !/ஸ்தானம்|காரக/.test(x))
  const key = KARAKA_KEY[p]
  const short = (cat, n, fb = []) => { const l = topOf(p, cat, 12).filter((x) => x.length <= 18).slice(0, n); return l.length ? l : fb }
  const rel = short('relation', 2, KARAKA_KEY[p].slice(0, 2))
  const jobs = short('job', 3)
  const disease = topOf(p, 'disease', 2)
  const starItems = nakIdx >= 0 && extra ? safe(extra.stars[nakIdx].items).filter((x) => x.length <= 24).slice(0, 5) : []

  const palan = []
  palan.push({
    text: `${houseLabel(h)} (${BHAVA[h]}) – ${tone === 'mixed' ? 'கலவையான பலன்: ' : ''}${tone === 'good' ? nature : tone === 'bad' ? nature : `${NATURE[p].good}; ஆனால் ${NATURE[p].bad}`}.`,
    source: `${SRC_PLANET} + ${SRC_BHAVA}`,
  })
  if (rel.length && hItems.length) {
    palan.push({
      text: `${rel.join(' / ')} மூலம் ${hItems.slice(0, 3).join(', ')} விஷயத்தில் ${tone === 'bad' ? 'சிக்கல் / தாமதம்' : tone === 'good' ? 'ஆதாயம், ஆதரவு' : 'ஈடுபாடு, மாற்றம்'}.`,
      source: `${SRC_PLANET} + ${SRC_BHAVA}`,
    })
  }
  if (jobs.length) palan.push({ text: `தொழில் / வேலை: ${jobs.join(', ')} – ${BHAVA[h]} சார்ந்த வழியில்.`, source: SRC_PLANET })
  if (ruled.length) {
    palan.push({
      text: `${ruled.map((x) => x + '-ம்').join(', ')} அதிபதி – ${ruled.map((x) => BHAVA[x]).join('; ')} விஷயங்கள் ${houseLabel(h)} வழியாக நடக்கும்.`,
      source: 'பொது விதி (பாவாதிபதி)',
    })
  }
  if (sl) {
    palan.push({
      text: `${at.nakshatra} நட்சத்திரம் – சாரநாதன் ${sl === p ? 'தானே' : names[sl]}${slHouse ? ` ${slHouse}-ம் பாவத்தில்` : ''}: இந்த பலன் ${slHouse ? BHAVA[slHouse] : '—'} வழியாக நடக்கும்${slHouse && DUSTHANA.includes(slHouse) ? ' (சாரநாதன் மறைவு ஸ்தானத்தில் – தாமதம் / செலவுக்குப் பின்)' : ''}.`,
      source: 'நட்சத்திர சாரம் (பொது விதி)',
      starLord: sl,
    })
  }
  if (starItems.length) palan.push({ text: `${at.nakshatra} நட்சத்திர காரகம் – தொடர்புடைய பொருள் / இடம்: ${starItems.join(', ')}.`, source: `${SRC_STAR} • பக்கம் ${extra.stars[nakIdx].page}` })

  const problems = []
  if (tone !== 'good') {
    problems.push(`${h}-ம் பாவம் (${BHAVA[h]}) – ${NATURE[p].bad}.`)
    if (disease.length) problems.push(`உடல்நலத்தில் கவனம்: ${disease.join(', ')}.`)
    if (dig?.key === 'debil') problems.push(`நீச்சம் – இந்த கிரகத்தின் காரக விஷயங்களில் (${key.slice(0, 3).join(', ')}) பலம் குறைவு.`)
  }

  const ev = PLANET_EVENTS[p]
  const remedies = (ev?.remedy || []).slice(0, 4).map((t) => ({ text: t, source: rahuSource('P' + p, t) }))

  return {
    planet: p, house: h, sign: at.sign, nakshatra: at.nakshatra, starLord: sl, starLordHouse: slHouse,
    dignity: dig, ruled, score, tone, key: key.slice(0, 5), palan, problems, remedies,
  }
}

/**
 * Combined palan for a chart. `extra` is the loaded karaka_extra.json (star karakas); without it
 * the star-karaka line is left out. Returns { planets, now, problems, goods, remedies }.
 */
export function combinedPalan(chart, extra) {
  if (!chart?.positions || !Number.isInteger(chart.ascSign)) return null
  const planets = KARAKA_PLANETS.map((p) => readPlanet(chart, p, extra)).filter(Boolean)
  const by = Object.fromEntries(planets.map((x) => [x.planet, x]))
  const period = chart.dasa ? currentPeriod(chart.dasa) : null
  const now = period ? [...new Set([period.dasa, period.bhukti])].map((p) => by[p]).filter(Boolean) : []
  const bad = planets.filter((x) => x.tone === 'bad').sort((a, b) => a.score - b.score)
  const good = planets.filter((x) => x.tone === 'good').sort((a, b) => b.score - a.score)
  // Remedies: planets giving trouble, and the running dasa / bhukti lords when they are not strong.
  const needs = [...new Set([...now.filter((x) => x.tone !== 'good'), ...bad].map((x) => x.planet))].slice(0, 4)
  return { planets, now, period, problems: bad, goods: good, remedyFor: needs.map((p) => by[p]) }
}

const isRemedy = (t) => t.startsWith('பரிகாரம்')
const stripRemedy = (t) => t.replace(/^பரிகாரம்\s*:?\s*/, '')

/**
 * The transit-Rahu layer of the combined reading: what Rahu (in `transit.sign` today) is
 * switching on for this chart – its house from Lagna and, per natal planet it touches
 * (same sign, or 5th / 7th / 9th from it), the curated lines, the chart-conditional rules
 * and the further PDF lines (rahuExtra.js), with remedies.
 * Returns { transit, house, byPlanet: { [planet]: {...} } } or null.
 */
export function rahuLayer(chart, transit, { age } = {}) {
  const g = rahuGochara(chart, transit, { age })
  if (!g) return null
  const src = (ctx, t) => rahuSource(ctx, t)
  const hMore = extraRules('H' + g.house, chart, { age })
  const house = {
    house: g.house, headline: HOUSE_HEADLINE[g.house][0],
    items: [...HOUSE_EVENTS[g.house].slice(0, 5).map((t) => ({ text: t, source: src('H' + g.house, t) })), ...hMore.filter((l) => !isRemedy(l.text)).slice(0, 4)],
  }
  const byPlanet = {}
  for (const x of g.planets) {
    const lines = [], remedies = []
    let more = 0
    if (x.offset === 0) {
      const ev = PLANET_EVENTS[x.planet]
      ev.items.filter((t) => chart.gender === 'female' || !t.startsWith('பெண்')).slice(0, 5).forEach((t) => lines.push({ text: t, source: src('P' + x.planet, t) }))
      conditionalRules(chart, x.planet).forEach((c) => lines.push({ text: c.text, source: c.source, cond: c.why }))
      for (const h of x.rules.filter((h) => h !== g.house)) {
        HOUSE_EVENTS[h].slice(0, 2).forEach((t) => lines.push({ text: `${h}-ம் அதிபதி: ${t}`, source: src('H' + h, t) }))
      }
      const ex = extraRules(x.planet, chart, { age })
      const exLines = ex.filter((l) => !isRemedy(l.text))
      exLines.slice(0, 6).forEach((l) => lines.push(l))
      more = Math.max(0, exLines.length - 6)
      ev.remedy.slice(0, 3).forEach((t) => remedies.push({ text: t, source: src('P' + x.planet, t) }))
      ex.filter((l) => isRemedy(l.text)).slice(0, 3).forEach((l) => remedies.push({ text: stripRemedy(l.text), source: l.source }))
    } else {
      (POSITION_EVENTS[x.planet]?.[x.offset] || []).slice(0, 4).forEach((t) => lines.push({ text: t, source: src(x.planet + x.offset, t) }))
    }
    byPlanet[x.planet] = {
      offset: x.offset, label: POSITION_LABEL[x.offset][0], headline: PLANET_HEADLINE[x.planet][0],
      success: x.offset === 0 ? SUCCESS_TEXT[x.success.kind][0] : null, lines, remedies, more,
    }
  }
  return { transit, house, byPlanet }
}

export const TONE_LABEL = { good: 'சாதகம்', mixed: 'கலவை', bad: 'கவனம் தேவை' }
