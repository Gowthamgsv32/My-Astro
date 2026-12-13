// பிரச்சனை → தீர்வு: for a problem the customer brings (marriage delay, job, debt …) read the chart's
// house for it, its lord, the karaka, the running dasa / bhukti and Jupiter's transit, and give
//   1. the reason in the chart (plain words), 2. whether the present period helps,
//   3. when it should ease (the next periods that activate the house, with குரு பலம்),
//   4. a three-tier solution: practical steps, simple remedies from the two remedy books
//      (with page numbers) and one worship for the planet that needs strength.
// The wording is always hopeful: a weak placement means delay and effort, never "it will not happen".

import { antaraPalan } from './antaraPalan.js'
import { BHAVA } from './bhavaLords.js'
import { antarasFrom, subPeriods } from './dasa.js'
import { computeDoshas } from './dosha.js'
import { BHUKTI_THEME } from './palan.js'
import { PALICH_REMEDIES, PB_SOURCE } from './palichRemedies.js'
import { PN, WORSHIP, ageOf, ym } from './quickReading.js'
import { SIMPLE_REMEDIES, SR_SOURCE } from './simpleRemedies.js'
import { BHAIRAVA_DAYS, starBhairava, starCareer } from './starCareer.js'
import { EXALTATION, OWN_SIGNS, SIGN_LORDS } from './tables.js'

const DUST = [6, 8, 12]
// Period score thresholds: GOOD = clearly brings the matter, FAIR = supports it with effort.
const GOOD = 3.5
const FAIR = 2
const STRONG = [1, 4, 5, 7, 9, 10]
const MALEFIC = ['Saturn', 'Mars', 'Rahu', 'Ketu', 'Sun']
const spouseKaraka = (g) => (g === 'female' ? ['Jupiter', 'Mars'] : ['Venus'])

// id, icon, label, houses (first = main), karakas, remedy-book categories, minimum age,
// whether a 6/8/12 placement of the main lord is good (debt, enemies), Jupiter transit matters,
// practical steps and a caution line.
export const PROBLEMS = [
  {
    id: 'marriage', icon: '💍', label: 'திருமணத் தாமதம்', houses: [7, 2, 11], karaka: spouseKaraka, cats: ['marriage'], minAge: 18, guru: true,
    practical: [
      'வரன் தேடலை ஒரே வழியில் இல்லாமல் உறவினர், தகவல் மையம், இணையம் என்று பல வழிகளில் விரிவுபடுத்துங்கள்.',
      'எதிர்பார்ப்புகளை (வேலை, ஊர், சம்பளம்) ஒருமுறை பட்டியலிட்டு, அவசியமில்லாதவற்றைத் தளர்த்துங்கள்.',
      'வரன் வந்தவுடன் பொருத்தம் பார்த்து, கீழே உள்ள நல்ல காலத்தில் முடிவெடுக்கத் தயாராக இருங்கள்.',
    ],
  },
  {
    id: 'couple', icon: '👫', label: 'கணவன்–மனைவி ஒற்றுமை', houses: [7, 2, 4], karaka: spouseKaraka, cats: ['couple'], minAge: 18,
    practical: [
      'தினமும் 15 நிமிடம் குறை சொல்லாமல், கைபேசி இல்லாமல் இருவரும் பேசும் நேரம் ஒதுக்குங்கள்.',
      'பண விஷயங்களை மறைக்காமல் இருவரும் சேர்ந்து திட்டமிடுங்கள்.',
      'பிரச்சனை நீண்டால் குடும்பப் பெரியவர் அல்லது ஆலோசகர் உதவியை நாடுங்கள்.',
    ],
  },
  {
    id: 'job', icon: '💼', label: 'வேலை / பதவி உயர்வு', houses: [10, 6, 11], karaka: () => ['Saturn', 'Sun'], cats: ['job'], minAge: 17,
    practical: [
      'தினமும் குறைந்தது 3 இடங்களுக்கு விண்ணப்பம் / தொடர்பு என்று இலக்கு வையுங்கள்.',
      'தேவைப்படும் ஒரு திறமையை (கணினி, ஆங்கிலம், சான்றிதழ் படிப்பு) இந்த மாதமே கற்கத் தொடங்குங்கள்.',
      'இப்போதைய வேலையில் இருந்தால், புது வேலை உறுதியாகும் வரை அதை விட வேண்டாம்.',
    ],
  },
  {
    id: 'business', icon: '🏪', label: 'தொழில் / வியாபாரம்', houses: [10, 7, 11], karaka: () => ['Mercury', 'Saturn'], cats: ['business'], minAge: 18,
    practical: [
      'வரவு–செலவு கணக்கை தினமும் எழுதுங்கள்; பணம் எங்கே போகிறது என்று தெளிவாகத் தெரியும்.',
      'கடன் வாங்கி விரிவாக்கம் செய்வதை கீழே உள்ள நல்ல காலம் வரும் வரை தள்ளி வையுங்கள்.',
      'பழைய வாடிக்கையாளர்களைத் தொடர்பு கொண்டு மீண்டும் வியாபாரம் கேளுங்கள்.',
    ],
  },
  {
    id: 'debt', icon: '💰', label: 'கடன் / பணப் பிரச்சனை', houses: [6, 2, 11], karaka: () => ['Jupiter'], cats: ['debt', 'wealth'], minAge: 18, hiddenGood: true,
    practical: [
      'எல்லாக் கடன்களையும் வட்டி விகிதத்துடன் ஒரு பட்டியலாக எழுதுங்கள்; அதிக வட்டிக் கடனை முதலில் அடையுங்கள்.',
      'புதிய கடன் வாங்கி பழைய கடனை அடைப்பதைத் தவிருங்கள்.',
      'செவ்வாய்க்கிழமை கடனின் ஒரு சிறு பகுதியையாவது திருப்பிச் செலுத்துவது மரபு.',
    ],
  },
  {
    id: 'child', icon: '👶', label: 'குழந்தை பாக்கியம்', houses: [5, 9], karaka: () => ['Jupiter'], cats: ['child'], minAge: 20, guru: true,
    practical: [
      'கணவன் மனைவி இருவரும் மருத்துவப் பரிசோதனை செய்து, மருத்துவர் ஆலோசனையை முழுமையாகப் பின்பற்றுங்கள்.',
      'மன அழுத்தம் குறைய இருவரும் சேர்ந்து கோவில், நடைப்பயிற்சிக்கு நேரம் ஒதுக்குங்கள்.',
    ],
    caution: 'மருத்துவ சிகிச்சையுடன் சேர்த்தே வழிபாடு செய்யவும்.',
  },
  {
    id: 'study', icon: '📚', label: 'கல்வி / தேர்வு', houses: [4, 5, 9], karaka: () => ['Mercury', 'Jupiter'], cats: ['study'], minAge: 0,
    practical: [
      'தினமும் ஒரே நேரத்தில் படிக்கும் பழக்கம்; அதிகாலை நேரம் சிறந்தது.',
      'படிக்கும்போது கைபேசியை அறைக்கு வெளியே வையுங்கள்.',
      'கடினமான பாடத்துக்கு ஆசிரியர் அல்லது நண்பர் உதவியைத் தயங்காமல் கேளுங்கள்.',
    ],
  },
  {
    id: 'health', icon: '🩺', label: 'உடல்நலம்', houses: [1, 6, 8], karaka: () => ['Sun', 'Moon'], cats: ['health'], minAge: 0,
    practical: [
      'மருத்துவர் சொன்ன சிகிச்சையையும் மருந்தையும் தவறாமல் தொடருங்கள்.',
      'தூக்கம், உணவு நேரம், நடைப்பயிற்சி – இந்த மூன்றையும் ஒழுங்குபடுத்துங்கள்.',
    ],
    caution: 'ஜோதிடம் மருத்துவத்துக்கு மாற்று அல்ல; மருத்துவர் ஆலோசனையே முதன்மை.',
  },
  {
    id: 'property', icon: '🏠', label: 'வீடு / நிலம் / வாகனம்', houses: [4, 11], karaka: () => ['Mars', 'Venus'], cats: ['property'], minAge: 20,
    practical: [
      'ஆவணங்களை வழக்கறிஞர் மூலம் முழுமையாகச் சரிபார்த்த பிறகே முன்பணம் கொடுங்கள்.',
      'மாதத் தவணை வருமானத்தில் 40%-க்கு மேல் போகாமல் திட்டமிடுங்கள்.',
      'பத்திரப் பதிவு, கிரகப்பிரவேசத்துக்கு முகூர்த்தம் பாருங்கள் (பஞ்சாங்கம் & முகூர்த்தம் பகுதி).',
    ],
  },
  {
    id: 'enemy', icon: '⚖️', label: 'வழக்கு / எதிரி தொல்லை', houses: [6], karaka: () => ['Mars', 'Saturn'], cats: ['enemy'], minAge: 18, hiddenGood: true,
    practical: [
      'எல்லா ஆவணங்களையும் பேச்சுகளையும் எழுத்துப்பூர்வமாக வைத்துக்கொள்ளுங்கள்.',
      'கோபத்தில் பேசுவதையும் புதிய மோதல்களையும் தவிருங்கள்.',
      'நடுநிலையான ஒருவர் மூலம் சமரசம் சாத்தியமா என்று முயற்சி செய்யுங்கள்.',
    ],
    caution: 'சட்ட விஷயங்களில் வழக்கறிஞர் ஆலோசனையே முதன்மை.',
  },
  {
    id: 'abroad', icon: '✈️', label: 'வெளிநாடு / இடமாற்றம்', houses: [12, 9, 3], karaka: () => ['Rahu', 'Moon'], cats: ['wish'], minAge: 17, hiddenGood: true,
    practical: [
      'பாஸ்போர்ட், சான்றிதழ்கள், மொழித் தேர்வுகளை இப்போதே தயார் செய்யுங்கள்.',
      'ஏஜென்ட் மூலம் சென்றால் அவரின் உரிமம், முந்தைய அனுபவங்களைச் சரிபாருங்கள்; முழுப் பணத்தையும் முன்பே கொடுக்க வேண்டாம்.',
    ],
  },
  {
    id: 'peace', icon: '🕊️', label: 'மன அமைதி / குழப்பம்', houses: [4, 1], karaka: () => ['Moon'], cats: ['wish', 'evil', 'merit'], minAge: 0,
    practical: [
      'தினமும் காலை 10 நிமிடம் அமைதியாக அமர்ந்து மூச்சுப் பயிற்சி / தியானம் செய்யுங்கள்.',
      'கவலைகளை ஒரு காகிதத்தில் எழுதி, ஒவ்வொன்றுக்கும் ஒரு சிறு செயலை முடிவு செய்யுங்கள்.',
      'தொடர்ந்து மனச்சோர்வு இருந்தால் மருத்துவர் / மனநல ஆலோசகரை அணுகுவது பலவீனம் அல்ல.',
    ],
  },
]

export const problemById = (id) => PROBLEMS.find((p) => p.id === id)
export const problemsFor = (chart) => {
  const age = ageOf(chart)
  return PROBLEMS.filter((p) => age === undefined || age >= p.minAge)
}

const houseFrom = (chart, h) => (chart.ascSign + h - 1) % 12
export const lordOf = (chart, h) => SIGN_LORDS[houseFrom(chart, h)]
const dignity = (p, sign) => {
  if (EXALTATION[p] === sign) return 'exalted'
  if (OWN_SIGNS[p]?.includes(sign)) return 'own'
  if (EXALTATION[p] !== undefined && (EXALTATION[p] + 6) % 12 === sign) return 'debilitated'
  return null
}
const DIG_TA = { exalted: 'உச்சம்', own: 'ஆட்சி', debilitated: 'நீசம்' }
// Houses a planet aspects from house h (7th for all; special aspects of Mars, Jupiter, Saturn).
const ASPECTS = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10] }
const aspectsHouse = (from, p, h) => (ASPECTS[p] || [7]).some((x) => ((from + x - 2) % 12) + 1 === h)
const MALEFIC_IN = {
  Saturn: 'தாமதம், ஆனால் கிடைப்பது நிலைத்து நிற்கும்', Mars: 'அவசரம், வாக்குவாதம் – பொறுமை தேவை', Rahu: 'குழப்பம், எதிர்பாராத திருப்பம்',
  Ketu: 'பற்றின்மை, தடை – ஆன்மீக வழிபாடு உதவும்', Sun: 'அகங்கார மோதல் – விட்டுக்கொடுத்தல் தேவை',
}
const head = (h) => BHAVA[h].split(',')[0].trim()

/** How strongly a planet's period activates this problem (higher = more). */
function relevance(chart, prob, p, depth = 0) {
  const [main, ...rest] = prob.houses
  const pos = chart.positions
  const kar = prob.karaka(chart.gender)
  const L = lordOf(chart, main)
  const ph = pos[p]?.house
  let s = 0
  if (L === p) s += 3
  rest.forEach((h) => { if (lordOf(chart, h) === p) s += 1 })
  if (ph === main) s += 2
  else if (rest.includes(ph)) s += 0.5
  if (kar.includes(p)) s += 2
  if (p !== L && ph && pos[L]?.house === ph) s += 1 // with the house lord
  if (ph && ph !== main && aspectsHouse(ph, p, main)) s += p === 'Jupiter' ? 1.5 : MALEFIC.includes(p) ? 0.5 : 1
  // Rahu / Ketu give the results of the lord of the sign they stand in.
  if (['Rahu', 'Ketu'].includes(p) && depth === 0) s += 0.5 * relevance(chart, prob, SIGN_LORDS[pos[p].sign], 1)
  if (!prob.hiddenGood && DUST.includes(ph) && !prob.houses.includes(ph)) s -= 1
  return s
}

/**
 * Read the chart for one problem. `jupiter` (optional) = [{ t: ms, sign }] monthly Jupiter signs ahead,
 * used for குரு பலம் in the good periods.
 */
export function solveProblem(chart, id, { now = new Date(), jupiter = null } = {}) {
  const prob = problemById(id)
  if (!prob || !chart?.positions || !Number.isInteger(chart.ascSign)) return null
  const pos = chart.positions
  const [main] = prob.houses
  const L = lordOf(chart, main)
  const Lh = pos[L]?.house
  const kar = prob.karaka(chart.gender)
  const reasons = []
  const say = (tone, text) => reasons.push({ tone, text })

  // 1. The house lord.
  const Ld = dignity(L, pos[L]?.sign)
  if (prob.hiddenGood && main !== 12) {
    if (DUST.includes(Lh)) say('good', `${main}-ம் அதிபதி ${PN[L]} ${Lh}-ல் மறைவு – ${head(main)} பிரச்சனை தானாகக் குறைந்து விலகும் அமைப்பு (விபரீத ராஜ யோகம்).`)
    else if (STRONG.includes(Lh)) say('bad', `${main}-ம் அதிபதி ${PN[L]} ${Lh}-ம் இடத்தில் பலமாக – ${head(main)} விஷயம் அவ்வப்போது தலைதூக்கும்; திட்டமிட்ட முயற்சியால் சமாளிக்கலாம்.`)
    else say('info', `${main}-ம் அதிபதி ${PN[L]} ${Lh}-ம் இடத்தில் – கவனமான முயற்சியால் சரியாகும்.`)
  } else if (Lh === main) say('good', `${main}-ம் அதிபதி ${PN[L]} தன் சொந்த வீட்டிலேயே – ${head(main)} விஷயம் பலமாக உள்ளது; காலம் வரும்போது தானே கைகூடும்.`)
  else if (DUST.includes(Lh) && !(main === 12)) say('bad', `${main}-ம் அதிபதி ${PN[L]} ${Lh}-ம் இடத்தில் மறைவு – ${head(main)} விஷயத்தில் தடை, தாமதம்; முயற்சியும் பரிகாரமும் நிச்சயம் பலன் தரும்.`)
  else if (STRONG.includes(Lh)) say('good', `${main}-ம் அதிபதி ${PN[L]} ${Lh}-ம் இடத்தில் (கேந்திர / திரிகோணம்) – பலமான அமைப்பு; பலன் உறுதியாகக் கிடைக்கும்.`)
  else say('info', `${main}-ம் அதிபதி ${PN[L]} ${Lh}-ம் இடத்தில் – முயற்சிக்கு ஏற்ற பலன் படிப்படியாக வரும்.`)
  if (Ld === 'debilitated') say('bad', `${PN[L]} நீசம் – பலம் குறைவு; ${PN[L]} வழிபாடு பலம் தரும்.`)
  else if (Ld) say('good', `${PN[L]} ${DIG_TA[Ld]} – அதிபதி பலம் பெற்றுள்ளார்.`)

  // 2. Planets in the house, and aspects of Jupiter / Saturn on it.
  const inside = Object.keys(PN).filter((p) => pos[p]?.house === main)
  inside.forEach((p) => {
    if (p === L) return
    if (MALEFIC.includes(p)) {
      if (prob.hiddenGood && main === 6) say('good', `${PN[p]} ${main}-ல் – எதிரி / கடனை வெல்லும் சக்தி உண்டு.`)
      else say('bad', `${PN[p]} ${main}-ம் இடத்தில் – ${MALEFIC_IN[p]}.`)
    } else say('good', `சுப கிரகம் ${PN[p]} ${main}-ம் இடத்தில் – இந்த விஷயத்துக்கு இயற்கையான பாதுகாப்பு.`)
  })
  const Jh = pos.Jupiter?.house
  if (Jh && Jh !== main && aspectsHouse(Jh, 'Jupiter', main)) say('good', `குரு பார்வை ${main}-ம் இடத்தில் – எந்தத் தடையும் இறுதியில் விலகும்; பெரியோர் ஆசியால் கைகூடும்.`)
  const Sh = pos.Saturn?.house
  if (Sh && Sh !== main && aspectsHouse(Sh, 'Saturn', main) && !(prob.hiddenGood && main === 6)) say('bad', `சனி பார்வை ${main}-ம் இடத்தில் – தாமதம் உண்டு; பொறுமையாக இருந்தால் நிலையான பலன்.`)

  // 3. Karakas.
  kar.forEach((p) => {
    if (p === L) return
    const h = pos[p]?.house
    const d = dignity(p, pos[p]?.sign)
    if (d === 'debilitated') say('bad', `காரக கிரகம் ${PN[p]} நீசம் – ${PN[p]} வழிபாடு அவசியம்.`)
    else if (d) say('good', `காரக கிரகம் ${PN[p]} ${DIG_TA[d]} – நல்ல பலம்.`)
    else if (DUST.includes(h) && !prob.hiddenGood) say('bad', `காரக கிரகம் ${PN[p]} ${h}-ம் இடத்தில் மறைவு – சிறு தடை; ${PN[p]} வழிபாடு உதவும்.`)
    else if (STRONG.includes(h)) say('good', `காரக கிரகம் ${PN[p]} ${h}-ம் இடத்தில் – நல்ல ஆதரவு.`)
  })

  // 4. Doshas for marriage.
  if (['marriage', 'couple'].includes(id)) {
    const ds = computeDoshas(chart)
    const ch = ds.find((x) => x.id === 'chevvai')
    if (ch?.present) say('info', `செவ்வாய் தோஷம் உண்டு${ch.exceptions.length ? ' (விதிவிலக்கும் உண்டு)' : ''} – இதே தோஷமுள்ள ஜாதகத்துடன் பொருத்தம் பார்ப்பது நல்லது.`)
    if (ds.find((x) => x.id === 'rahuKetu')?.present) say('info', 'ராகு–கேது தோஷம் உண்டு – பொருத்தத்தில் இதையும் கவனிக்கவும்.')
  }

  const good = reasons.filter((r) => r.tone === 'good').length
  const bad = reasons.filter((r) => r.tone === 'bad').length
  const verdict = good - bad >= 1
    ? { tone: 'good', text: 'நல்ல அமைப்பு – சரியான காலத்தில் நிச்சயம் கைகூடும்.' }
    : good - bad >= -1
      ? { tone: 'mixed', text: 'கலவையான அமைப்பு – முயற்சியும் பரிகாரமும் சேர்ந்தால் நல்ல பலன்.' }
      : { tone: 'hard', text: 'தாமதம் காட்டும் அமைப்பு – பொறுமையும் தொடர் பரிகாரமும் இருந்தால் கீழே உள்ள காலத்தில் மாற்றம் வரும்.' }

  // 5. Present period and the coming good periods.
  const t0 = +now
  const rel = (p) => relevance(chart, prob, p)
  const periods = []
  for (const d of chart.dasa?.dasas || []) {
    for (const b of d.bhuktis) {
      const end = Date.parse(b.end)
      if (end <= t0) continue
      periods.push({ dasa: d.lord, bhukti: b.lord, start: b.start, end: b.end, score: rel(b.lord) + rel(d.lord) / 2 })
    }
  }
  const cur = periods.find((x) => Date.parse(x.start) <= t0)
  let nowLine = null
  if (cur) {
    const base = `இப்போது ${PN[cur.dasa]} தசை – ${PN[cur.bhukti]} புத்தி (${ym(cur.end)} வரை)`
    nowLine = cur.score >= GOOD
      ? { tone: 'good', text: `${base}: இந்த விஷயத்துக்கு உகந்த காலம் – இப்போதே முயற்சியைத் தீவிரப்படுத்தலாம்.` }
      : cur.score >= FAIR
        ? { tone: 'mixed', text: `${base}: ஓரளவு ஆதரவு; முயற்சி செய்தால் பலன் உண்டு.` }
        : { tone: 'hard', text: `${base}: இந்த விஷயத்துக்கு நேரடி ஆதரவு குறைவு – அதனால்தான் தாமதம். இது உங்கள் தவறு அல்ல, காலத்தின் நிலை.` }
    Object.assign(nowLine, { dasa: cur.dasa, bhukti: cur.bhukti, end: cur.end })
  }
  const horizon = t0 + 10 * 31557600000
  const moonSign = pos.Moon?.sign
  const guruIn = (a, b) => {
    if (!jupiter?.length || !Number.isInteger(moonSign)) return null
    const good = jupiter.filter((m) => m.t >= a && m.t < b && [2, 5, 7, 9, 11].includes(((m.sign - moonSign + 12) % 12) + 1))
    return good.length ? [good[0].t, good[good.length - 1].t] : null
  }
  // குரு பலம் (Jupiter in 2, 5, 7, 9, 11 from the Moon) for much of a period helps marriage / children.
  if (prob.guru && jupiter?.length && Number.isInteger(moonSign)) {
    for (const x of periods) {
      const a = Math.max(Date.parse(x.start), t0), b = Date.parse(x.end)
      const months = jupiter.filter((m) => m.t >= a && m.t < b)
      const good = months.filter((m) => [2, 5, 7, 9, 11].includes(((m.sign - moonSign + 12) % 12) + 1)).length
      if (months.length && good / months.length >= 0.4) x.score += 1
    }
  }
  // The coming periods that support the matter, nearest first (the present one included);
  // a period with less than a month left is skipped.
  const ahead = periods.filter((x) => Date.parse(x.start) < horizon && Date.parse(x.end) - t0 > 30 * 86400000)
  let windows = ahead.filter((x) => x.score >= FAIR)
  if (!windows.length) windows = periods.filter((x) => Date.parse(x.start) < t0 + 15 * 31557600000).sort((a, b) => b.score - a.score).slice(0, 1)
  const best = windows.reduce((m, x) => (x.score > (m?.score ?? -99) ? x : m), null)
  const shown = windows.slice(0, 2)
  if (best && !shown.includes(best)) shown.push(best)
  // Inside a bhukti, the antarams whose lord also activates the matter (and is not against the bhukti lord).
  const keyAntaras = (x, from) => subPeriods(x.bhukti, x.start, x.end)
    .filter((y) => Date.parse(y.end) > from)
    .map((y) => ({ ...y, r: rel(y.lord), ap: antaraPalan(chart, x.bhukti, y.lord) }))
    .filter((y) => y.r >= FAIR && y.ap.tone !== 'bad')
    .sort((p, q) => q.r - p.r)
    .slice(0, 2)
    .sort((p, q) => Date.parse(p.start) - Date.parse(q.start))
  const antaraText = (ys) => ys.map((y) => `${PN[y.lord]} அந்தரம் (${ym(Math.max(Date.parse(y.start), t0))} – ${ym(y.end)})`).join(', ')
  windows = shown.map((x) => {
    const a = Math.max(Date.parse(x.start), t0)
    const g = prob.guru ? guruIn(a, Date.parse(x.end)) : null
    const ka = keyAntaras(x, a)
    return {
      antara: ka.length ? `குறிப்பாக: ${antaraText(ka)}` : null,
      ...x, from: new Date(a).toISOString(), current: x === cur, best: x === best && shown.length > 1, strong: x.score >= GOOD,
      text: `${PN[x.dasa]} தசை – ${PN[x.bhukti]} புத்தி: ${BHUKTI_THEME[x.bhukti][0]}`,
      guru: g && `குரு பலமும் சேரும் காலம்: ${ym(g[0])} – ${ym(g[1] + 2592000000)}`,
    }
  })

  // 6. Remedies: books (category match, planets of the house lord / karakas first), then one worship.
  const focus = [L, ...kar]
  const pick = (list, src) => list
    .filter((r) => r.cats.some((c) => prob.cats.includes(c)))
    .map((r) => ({ ...r, src, rank: r.planets.some((p) => focus.includes(p)) ? 0 : r.planets.length ? 2 : 1 }))
  const books = [...pick(SIMPLE_REMEDIES, SR_SOURCE), ...pick(PALICH_REMEDIES, PB_SOURCE)]
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 3)
    .map(({ title, text, page, src }) => ({ title, text, source: `${src} • பக்கம் ${page}` }))
  const weak = [L, ...kar].find((p) => dignity(p, pos[p]?.sign) === 'debilitated' || (!prob.hiddenGood && DUST.includes(pos[p]?.house))) || L
  const worship = [{ planet: weak, text: `${PN[weak]} பலம் பெற (${weak === L ? `${main}-ம் அதிபதி` : 'காரக கிரகம்'}): ${WORSHIP[weak]}` }]
  if (cur && cur.score < FAIR && cur.bhukti !== weak) worship.push({ planet: cur.bhukti, text: `நடப்பு புத்தி நாதன் ${PN[cur.bhukti]} சாந்தி: ${WORSHIP[cur.bhukti]}` })

  // The running antaram, or the next supportive one within a year.
  let antaraNow = null
  const ants = antarasFrom(chart.dasa, now, 14)
  const ca = ants[0]
  if (ca) {
    const r = rel(ca.lord)
    const ap = antaraPalan(chart, ca.bhukti, ca.lord)
    if (r >= FAIR && ap.tone !== 'bad') antaraNow = { tone: 'good', text: `இப்போது ${PN[ca.lord]} அந்தரம் (${ym(ca.end)} வரை) இந்த விஷயத்தைத் தூண்டுகிறது – இந்த மாதங்களில் முயற்சி செய்வது நல்லது.` }
    else {
      const nx = ants.slice(1).find((y) => Date.parse(y.start) < t0 + 31557600000 && rel(y.lord) >= FAIR && antaraPalan(chart, y.bhukti, y.lord).tone !== 'bad')
      antaraNow = nx
        ? { tone: 'mid', text: `அருகில் உகந்த சிறு காலம்: ${PN[nx.lord]} அந்தரம் (${ym(nx.start)} – ${ym(nx.end)}) – அப்போது முயற்சியைத் தீவிரப்படுத்தலாம்.` }
        : { tone: ap.tone === 'bad' ? 'hard' : 'mid', text: `இப்போது ${PN[ca.lord]} அந்தரம் (${ym(ca.end)} வரை): ${ap.parts[1] || ap.theme}.` }
    }
  }

  // 27 நட்சத்திர தொழில் & பைரவ வழிபாடு PDF: jobs of the birth star, and பைரவர் worship.
  const nak = chart.panchang?.nakshatra
  const practical = [...prob.practical]
  const sc = (id === 'job' || id === 'business') && starCareer(nak)
  const TIP = {
    job: ['கருப்பு உடை அணிந்து வேலை கேட்கச் சென்றால் விரைவில் வேலை கிடைக்கும் (100 டிப்ஸ் – 63)', 'வேலைக் கேள்விக்கு சனி–சந்திரன் தொடர்பு உள்ள காலம் பார்க்கவும் (100 டிப்ஸ் – 43)'],
    debt: ['கடனை குளிகை காலத்தில் திருப்பிக் கொடுத்தால் விரைவில் அடையும் (100 டிப்ஸ் – 64)', 'புதன் காலத்தில் தவணை, ராகு காலத்தில் அடமானம் வர வாய்ப்பு – புதிய கடன் தவிர்க்கவும் (100 டிப்ஸ் – 53–55)'],
    health: ['குளிகை நேரத்திலும் பௌர்ணமி அன்றும் ஆபரேஷன் தேதி வைக்க வேண்டாம் (100 டிப்ஸ் – 64)'],
    property: ['நிலம் வாங்க: பிறந்த செவ்வாய்க்கு கோச்சார செவ்வாய் 2-12, 6-8 ஆக இல்லாத நாள் பார்க்கவும் (100 டிப்ஸ் – 18)'],
    marriage: ['திருமண நாள் ஜாதகருக்கு 5, 12-ம் கிழமை / நட்சத்திரமாக வரக்கூடாது (100 டிப்ஸ் – 9)'],
  }
  if (TIP[id]) practical.push(...TIP[id])
  if (sc) practical.push(`ஜென்ம நட்சத்திரப்படி பொருந்தும் துறைகள்: ${sc.jobs.slice(0, 8).join(', ')} (27 நட்சத்திர தொழில் PDF பக். ${sc.page})`)
  const bh = starBhairava(nak)
  if (bh && ['job', 'business', 'debt', 'enemy', 'peace'].includes(id)) worship.push({ planet: 'Bhairava', text: `ஜென்ம நட்சத்திர பைரவர்: ${bh.name}${bh.place ? ` – ${bh.place}` : ''}; ராகு காலத்தில் பைரவர் வழிபாடு (பைரவ வழிபாடு PDF பக். ${bh.page})` })
  if (id === 'debt') worship.push({ planet: 'Bhairava', text: 'ராகு காலத்தில் சொர்ணாகர்ஷண பைரவர் மூல மந்திரம் ஜெபித்தால் கடன் தொல்லை நீங்கும் (பைரவ வழிபாடு PDF பக். 40)' })
  if (id === 'marriage') worship.push({ planet: 'Bhairava', text: `வெள்ளிக்கிழமை ராகு காலத்தில் பைரவருக்கு ${BHAIRAVA_DAYS[5][0]} – ${BHAIRAVA_DAYS[5][1]} (பைரவ வழிபாடு PDF பக். ${BHAIRAVA_DAYS[5][2]})` })
  if (id === 'study') worship.push({ planet: 'Bhairava', text: `புதன்கிழமை ராகு காலத்தில் பைரவருக்கு ${BHAIRAVA_DAYS[3][0]} – ${BHAIRAVA_DAYS[3][1]} (பைரவ வழிபாடு PDF பக். ${BHAIRAVA_DAYS[3][2]})` })

  return { id, prob, house: main, lord: L, verdict, reasons, now: nowLine, antaraNow, windows, practical, books, worship, caution: prob.caution }
}

/** Plain text of one solution, for Copy / WhatsApp / the customer register. */
export function solveText(s, { name } = {}) {
  if (!s) return ''
  const L = [`🔱 ${name ? `${name} – ` : ''}${s.prob.icon} ${s.prob.label}`, '', `📌 ${s.verdict.text}`, '', '🔍 ஜாதகத்தில் காரணம்', ...s.reasons.map((r) => `• ${r.text}`)]
  if (s.now) L.push('', `⏳ ${s.now.text}`)
  if (s.antaraNow) L.push(`• ${s.antaraNow.text}`)
  if (s.windows.length) L.push('', '📅 நல்ல காலம்', ...s.windows.map((w) => `• ${ym(w.from)} – ${ym(w.end)}${w.best ? ' ⭐ சிறந்த காலம்' : ''}: ${w.text}${w.antara ? ` – ${w.antara}` : ''}${w.guru ? ` (${w.guru})` : ''}`))
  L.push('', '✅ தீர்வு', '1️⃣ செய்ய வேண்டியவை', ...s.practical.map((x) => `• ${x}`))
  if (s.books.length) L.push('2️⃣ எளிய பரிகாரம்', ...s.books.map((b) => `• ${b.title}: ${b.text}`))
  L.push('3️⃣ வழிபாடு', ...s.worship.map((w) => `• ${w.text}`))
  if (s.caution) L.push('', `⚠️ ${s.caution}`)
  return L.join('\n')
}

/** Short one-line summary of the remedies given, stored in the customer register. */
export const solveSummary = (s) => [s.worship[0]?.text, ...s.books.map((b) => b.title)].filter(Boolean).join(' • ')
