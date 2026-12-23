// பஞ்சாங்க அங்க நுட்பம் & உபகிரக விதிகள் – user-supplied class notes (reworded; no names, no case-study birth data).
//   • பஞ்சாங்க 5 அங்கங்களின் அதிபதிகள் (வாரம் – செவ்வாய், நட்சத்திரம் – குரு, திதி – சுக்கிரன், யோகம் – புதன், கரணம் – சனி)
//     → எந்த அங்கம் வலுவோ அதற்கேற்ற வழிபாடு.
//   • தமிழ் மாதத்தில் பிறந்த கிழமையின் "எத்தனையாவது வாரம்" (கிழமை நாதன் நீசமடையும் வாரம்).
//   • கிரகங்களின் உபகிரக "மகன்கள்", கால வேளை உபகிரகங்கள் (காலன், மிருத்யு, அர்த்த பிரகணன், எமகண்டன்).
//   • புதன் – ராகு தொடர்பு (அர்த்த பிரகணன் சுபம்), காற்று ராசி / ராகு நட்சத்திரங்கள்.
//   • சனி + செவ்வாய் + சந்திரன் முக்கூட்டு, சரியான புனர்பூ தோஷம், ராகு திசை எச்சரிக்கை.
//   • 10-ம் பாவம் / நவாம்சச் சூட்சுமம் (தொழில், எந்த பாவத்துக்கும் நவாம்ச 3/6/8/12 சோதனை).
// Left out on purpose: death "secrets", medical case studies and herbal dosages.
import { DASA_ORDER, EXALTATION, OWN_SIGNS, SIGN_LORDS } from './tables.js'

export const AN_SOURCE = 'பஞ்சாங்க அங்கம் / உபகிரகம் / திதி–யோக–கரண சூட்சுமக் குறிப்புகள் (வகுப்புக் குறிப்புகள்)'
export const TA = { Sun: 'சூரியன்', Moon: 'சந்திரன்', Mars: 'செவ்வாய்', Mercury: 'புதன்', Jupiter: 'குரு', Venus: 'சுக்கிரன்', Saturn: 'சனி', Rahu: 'ராகு', Ketu: 'கேது' }
const mod = (x, m = 12) => ((x % m) + m) % m
const NAK = 360 / 27
const nakLord = (n) => DASA_ORDER[mod(n, 9)]
const WD_LORD = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']
const WD = ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி']
const COMBUST = { Moon: 12, Mars: 17, Mercury: 14, Jupiter: 11, Venus: 10, Saturn: 15 }

/** கிரகத்தின் உபகிரக "மகன்" (நூல் அட்டவணை). */
export const UPA_SON = [
  ['Mars', 'தூமன்', 'தீ / உஷ்ணம் சார்ந்த உபகிரகம்'],
  ['Jupiter', 'எமகண்டன்', 'குருவின் உபகிரகம்'],
  ['Venus', 'இந்திர தனுசு', 'விந்தணுவில் உயிர் / வீரியம் தருபவன் (சந்தான பாக்கியம்)'],
  ['Rahu', 'வியதிபாதன்', 'ராகுவின் உபகிரகம் – திடீர் தடை'],
  ['Ketu', 'தூமகேது', 'கேதுவின் உபகிரகம்'],
  ['Mercury', 'அர்த்த பிரகணன்', 'உடலின் வாயு (காற்று) தத்துவம் – சுவாசம், நரம்பு, பேச்சு, இயக்கம்'],
  ['Saturn', 'மாந்தி (குளிகன்)', 'குளிர்ச்சித் தன்மை, தடை, இயக்கத்தை நிறுத்துபவன்'],
]

export const KALA_VELA_INFO = {
  Kala: ['காலன்', 'சூரியனின் கால வேளை உபகிரகம் – நின்ற பாவ விஷயத்தில் தாமதம்'],
  Mrityu: ['மிருத்யு', 'செவ்வாயின் கால வேளை உபகிரகம் – நின்ற பாவ விஷயத்தில் போராட்டம், காயம் கவனம்'],
  ArthaPrahara: ['அர்த்த பிரகணன்', 'புதனின் உபகிரகம் – சுபமானால் கலை, இலக்கியம், இசை, ஜோதிடம், மருத்துவம், சமஸ்கிருதம், விமானம் / விண்வெளி, இணையம் / தகவல் தொடர்பில் சிறப்பு; அசுபமானால் நரம்பு, பேச்சு, காது–மூக்கு–தொண்டை, மன அழுத்தம் கவனம்'],
  Yamaghantaka: ['எமகண்டன்', 'குருவின் உபகிரகம் – நின்ற பாவத்தில் குரு அருள் குறைவு; வழிபாட்டால் சமன்'],
}

/** தமிழ் மாதத்தில் கிழமை நாதன் நீசமடையும் வாரம் (1 = முதல், -1 = கடைசி). */
const BAD_WEEK = { 0: 3, 1: 4, 2: 2, 3: -1, 4: 3, 5: 2, 6: 1 }
const BAD_WEEK_WHY = {
  0: '1-உச்சம், 2-ஆட்சி, 3-நீசம், 4-திக்பலம்', 1: '1-உச்சம், 2-மூலத்திரிகோணம், 3-ஆட்சி, 4-நீசம்', 2: '1-ஆட்சி, 2-நீசம்',
  3: 'மாதத்தின் இறுதிப் புதன்கிழமை', 4: 'மகர நீச நிலை (கடைசிக்கு முதல் வாரமாகவும் பார்க்கலாம்)', 5: 'இரண்டாவது வெள்ளிக்கிழமை மட்டும்', 6: 'முதல் சனிக்கிழமை',
}

const YOGA_RAHU_BAD = [7, 16, 25] // திருதி, வியதிபாதம், மகேந்திரம் (nama yoga index from 0)

export function angaNutpam(chart) {
  const pos = chart.positions || {}
  const asc = chart.ascSign
  const P = chart.panchang
  if (!Number.isInteger(asc) || !P || !pos.Sun) return null
  const sign = (p) => pos[p]?.sign
  const house = (p) => mod(sign(p) - asc) + 1
  const lordOf = (h) => SIGN_LORDS[mod(asc + h - 1)]
  const own = (p) => !!OWN_SIGNS[p]?.includes(sign(p))
  const exa = (p) => EXALTATION[p] === sign(p)
  const deb = (p) => EXALTATION[p] != null && mod(EXALTATION[p] + 6) === sign(p)
  const combust = (p) => {
    if (!COMBUST[p]) return false
    const d = Math.abs(mod(pos[p].longitude - pos.Sun.longitude + 180, 360) - 180)
    return d < COMBUST[p]
  }
  const strength = (p) => {
    if (!pos[p]) return 0
    let s = 0
    if (own(p) || exa(p)) s += 2
    if ([1, 4, 7, 10, 5, 9].includes(house(p))) s += 1
    if (deb(p)) s -= 2
    if (combust(p)) s -= 1
    if ([6, 8, 12].includes(house(p))) s -= 1
    return s
  }
  const grade = (s) => (s >= 2 ? 'strong' : s <= -1 ? 'weak' : 'mid')
  const nakIdx = (p) => Math.floor(pos[p].longitude / NAK) % 27

  // 1. பஞ்சாங்க அங்கங்கள்
  const wdLord = WD_LORD[P.weekday]
  const starLord = nakLord(nakIdx('Moon'))
  const yogiPoint = mod(pos.Sun.longitude + pos.Moon.longitude + 93 + 1 / 3, 360)
  const yogi = nakLord(Math.floor(yogiPoint / NAK))
  const angas = [
    { anga: 'வாரம் (கிழமை)', lord: 'Mars', helper: wdLord, how: `செவ்வாயும் பிறந்த கிழமை நாதன் ${TA[wdLord]}-ம் வலுவானால் கிழமை வழிபாடு (${WD[P.weekday]}).` },
    { anga: 'நட்சத்திரம்', lord: 'Jupiter', helper: starLord, how: `குருவும் ஜென்ம நட்சத்திர அதிபதி ${TA[starLord]}-ம் வலுவானால் நட்சத்திர வழிபாடு.` },
    { anga: 'திதி', lord: 'Venus', helper: null, how: 'சுக்கிரன் ஆட்சி / உச்சம் பெற்றால் திதி சூன்யம் வேலை செய்யாது; திதி வழிபாடு பலன் தரும்.' },
    { anga: 'யோகம்', lord: 'Mercury', helper: yogi, how: `புதனும் யோகி ${TA[yogi]}-ம் வலுவானால் மட்டுமே யோகி தசை முழு நன்மை தரும்.` },
    { anga: 'கரணம்', lord: 'Saturn', helper: null, how: '"கரணம் தப்பினால் மரணம்" – மற்ற 4 அங்கங்கள் பலவீனமாகி சனி வலுவானால் கரண வழிபாடு / கரணப்படி செயல்.' },
  ].map((a) => {
    const s = strength(a.lord) + (a.helper ? strength(a.helper) : 0) / 2
    return { ...a, score: s, grade: grade(s) }
  })
  const top = [...angas].sort((a, b) => b.score - a.score)[0]
  const venusStrong = own('Venus') || exa('Venus')
  const karanaOnly = angas.slice(0, 4).every((a) => a.grade === 'weak') && grade(strength('Saturn')) === 'strong'

  // 2. தமிழ் மாதத்தில் கிழமையின் வாரம்
  const nth = Number.isInteger(P.tamilDay) ? Math.floor((P.tamilDay - 1) / 7) + 1 : null
  const sunSpeed = pos.Sun.speed || 0.985
  const daysLeft = (30 - (pos.Sun.longitude % 30)) / sunSpeed
  const isLast = daysLeft < 7
  const bw = BAD_WEEK[P.weekday]
  const weekHit = nth != null && (bw === -1 ? isLast : nth === bw)
  const week = { nth, isLast, weekday: WD[P.weekday], bad: bw === -1 ? 'கடைசி வாரம்' : `${bw}-ஆவது வாரம்`, why: BAD_WEEK_WHY[P.weekday], hit: weekHit }

  // 3. கிரக / உபகிரக நுட்பங்கள்
  const notes = []
  const add = (t, tone = 'mid', astro = false) => notes.push({ t, tone, astro })
  const sameSign = (a, b) => sign(a) === sign(b)
  // புதன் – ராகு: சேர்க்கை, அல்லது ராகுவின் பின்னோக்கிய 3-ம் பார்வை (ராகுவிலிருந்து பின்னோக்கி 3-ம் ராசி)
  const rahuBack3 = mod(sign('Rahu') - 2) === sign('Mercury')
  const mercRahu = sameSign('Mercury', 'Rahu') || rahuBack3
  if (mercRahu) {
    const bad = deb('Mercury') || combust('Mercury') || [6, 8, 12].includes(house('Mercury'))
    add(bad
      ? `புதன் – ராகு தொடர்பு (${sameSign('Mercury', 'Rahu') ? 'சேர்க்கை' : 'ராகுவின் பின்னோக்கு 3-ம் பார்வை'}), ஆனால் புதன் பலவீனம் – அர்த்த பிரகணன் அசுபம்: நரம்பு, பேச்சு, காது–மூக்கு–தொண்டை கவனம்; குழந்தைகளின் பேச்சு வளர்ச்சியில் கவனம்.`
      : `புதன் – ராகு தொடர்பு (${sameSign('Mercury', 'Rahu') ? 'சேர்க்கை' : 'ராகுவின் பின்னோக்கு 3-ம் பார்வை'}) – அர்த்த பிரகணன் சுபம்: பிரபஞ்ச ஞானம், படைப்பாற்றல்; தகவல்தொடர்பு, கணினி, ஜோதிடம், கலைத் துறையில் முன்னேற்றம்.`, bad ? 'bad' : 'good', bad)
  }
  // காற்று ராசி / ராகு நட்சத்திரங்கள்
  const rahuNak = nakIdx('Rahu')
  if (rahuNak === 5) add('ராகு திருவாதிரையில் (மிதுனம் – தூய தென்றல், பிராண வாயு) – காற்று தத்துவத் தகவல்தொடர்பு (communication line), ஆற்றல், செயல்பாடுகளில் முன்னேற்றம்.', 'good')
  if (rahuNak === 14) add('ராகு சுவாதியில் (துலாம் – அழுத்தக் காற்று) – அழுத்தம் கொடுத்து வேலை வாங்கும் திறன்; இயந்திரம் / அழுத்தக் கருவிகள் சார்ந்த தொழில் ஏற்றது.', 'mid')
  if (rahuNak === 23) add('ராகு சதயத்தில் (கும்பம் – வேகக் காற்று) – திடீர் வேகம், சூறாவளி போன்ற மாற்றங்கள்; ஆரோக்கியத்தில் கழிவு நீக்கம் சீராக இருக்க கவனம்.', 'mid')
  if (nakIdx('Mars') === 23) add('செவ்வாய் சதயத்தில் – சிவப்பு விளக்கு வாகனம் / அதிகார யோகம் (அரசு, காவல், நிர்வாகப் பதவி).', 'good')
  // சனி + செவ்வாய் (+ சந்திரன்)
  if (sameSign('Saturn', 'Mars')) {
    const moonToo = sameSign('Moon', 'Mars')
    if (moonToo && [3, 7, 9].includes(sign('Mars'))) add(`சந்திரன் + சனி + செவ்வாய் முக்கூட்டு ${['', '', '', 'கடகத்தில்', '', '', '', 'விருச்சிகத்தில்', '', 'மகரத்தில்'][sign('Mars')]} – மிகப் பெரிய விபரீத ராஜயோகம்.`, 'good')
    else add('சனி + செவ்வாய் சேர்க்கை – "முன்ஜென்ம தோஷம்" என்று மட்டும் சொல்லித் திருமணத்தைத் தடுக்கக் கூடாது; செவ்வாயின் வீரமும் சனியின் விவேகமும் சேர்ந்து பெரிய காரியவாதியாக்கும்.', 'good')
  }
  // சரியான புனர்பூ தோஷம்
  const L7 = lordOf(7)
  if (L7 === 'Moon' || L7 === 'Saturn') {
    const d = mod(sign('Saturn') - sign('Moon')) + 1, e = mod(sign('Moon') - sign('Saturn')) + 1
    if (d === 8 || e === 8) add(`புனர்பூ தோஷம் (சரியான விளக்கம்): 7-ம் அதிபதி ${TA[L7]}, ${d === 8 ? 'சந்திரனுக்கு 8-ல் சனி' : 'சனிக்கு 8-ல் சந்திரன்'} – திருமண ஏற்பாட்டில் தாமதம் / மாற்றம்; முன்கூட்டியே உறுதிசெய்து நடத்துவது நல்லது.`, 'bad', true)
  }
  if (sameSign('Saturn', 'Moon') && !(L7 === 'Moon' || L7 === 'Saturn')) add('சனி – சந்திரன் சேர்க்கை மட்டுமே புனர்பூ தோஷம் அல்ல (7-ம் அதிபதியாக இருவரில் ஒருவர் வந்து 8-ம் தொடர்பு வேண்டும்).', 'mid', true)
  // ராகு திசை எச்சரிக்கை
  const rahuHouse = house('Rahu')
  const yogaIdx = P.yoga
  if (([3, 4].includes(asc) || YOGA_RAHU_BAD.includes(yogaIdx)) && [2, 4, 7, 8, 10].includes(rahuHouse)) {
    add(`ராகு ${rahuHouse}-ல் + ${[3, 4].includes(asc) ? `${asc === 3 ? 'கடக' : 'சிம்ம'} லக்னம்` : 'திருதி / வியதிபாதம் / மகேந்திரம் யோகப் பிறப்பு'} – ராகு திசையில் முதலில் கொடுத்தது போலக் கொடுத்துப் பின் கடும் நெருக்கடி தரலாம்; ராகு திசையில் சேமிப்பும் எச்சரிக்கையும் அவசியம்.`, 'bad', true)
  }
  // இந்திர தனுசு சனி நட்சத்திரங்களில்
  const indra = mod(360 - mod(mod(360 - mod(pos.Sun.longitude + 133 + 1 / 3, 360), 360) + 180, 360), 360)
  const indraNak = Math.floor(indra / NAK) % 27
  if ([7, 16, 25].includes(indraNak)) add('இந்திர தனுசு சனி நட்சத்திரத்தில் (பூசம் / அனுஷம் / உத்திரட்டாதி) – திருமணம், குடும்பம், மன அமைதி விஷயங்களைக் கவனமாக ஆராய வேண்டும்.', 'bad', true)
  // மாந்தி தனுசில்
  if (chart.mandhi?.sign === 8) add('குளிகன் (மாந்தி) தனுசு ராசியில் – வீட்டில் விஷ ஜந்துக்கள் (பூச்சி, பாம்பு) கவனம்; வீட்டைச் சுத்தமாக வைக்கவும்.', 'bad', true)
  // சனி நட்சத்திரப் பிறப்பு
  if ([7, 16, 25].includes(nakIdx('Moon'))) add('சனி நட்சத்திரப் பிறப்பு (பூசம் / அனுஷம் / உத்திரட்டாதி) – மாந்தியின் குளிர்ச்சித் தொடர்பால் வெப்பம் தாங்குவது சிரமம்; குளிர்ந்த காற்றோட்டம் தேவைப்படும்.', 'mid')

  // 4. 10-ம் பாவம் & நவாம்சம்
  const female = chart.gender === 'female'
  const keyHouse = female ? 9 : 10
  const kl = lordOf(keyHouse)
  const keyWeak = deb(kl) || [6, 8, 12].includes(house(kl)) || combust(kl)
  const tenthPlanets = Object.keys(TA).filter((p) => house(p) === 10)
  const careerFrom = tenthPlanets.length ? tenthPlanets : [lordOf(10)]
  const career = careerFrom.map((p) => {
    const nav = pos[p].navamsaSign
    return { p, navSign: nav, navLord: Number.isInteger(nav) ? SIGN_LORDS[nav] : null, star: nakLord(nakIdx(p)) }
  })
  const NODE_MEAN = { Ketu: 'குழப்பம்', Rahu: 'வறுமை / பிணி', Saturn: 'பிரச்சனை / தாமதம்' }
  const navCheck = [2, 4, 5, 7, 10].map((h) => {
    const l = lordOf(h)
    const nl = pos[l]?.navamsaSign
    if (!Number.isInteger(nl)) return null
    const hits = []
    for (const p of ['Ketu', 'Rahu', 'Saturn']) {
      const ns = pos[p]?.navamsaSign
      const r = Number.isInteger(ns) ? mod(ns - nl) + 1 : null
      if ([3, 6, 8, 12].includes(r) && p !== l) hits.push(`${TA[p]} ${r}-ல் (${NODE_MEAN[p]})`)
    }
    const sr = mod(pos.Sun.navamsaSign - nl) + 1
    if (pos.Sun.navamsaSign === pos.Rahu.navamsaSign && [3, 6, 8, 12].includes(sr)) hits.push(`சூரியன்–ராகு ${sr}-ல் (கோர்ட் / வழக்கு)`)
    return { h, lord: l, hits }
  }).filter(Boolean)

  // 5. கால வேளை உபகிரகங்கள்
  const kv = Object.entries(chart.kalaVela || {}).map(([id, x]) => ({ id, name: KALA_VELA_INFO[id][0], note: KALA_VELA_INFO[id][1], sign: x.sign, house: x.house, nak: Math.floor(x.longitude / NAK) % 27 }))

  return { angas, top, venusStrong, karanaOnly, week, notes, keyHouse, kl, keyWeak, career, navCheck, kv, yogi }
}
