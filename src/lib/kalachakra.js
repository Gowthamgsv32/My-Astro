// காலச்சக்கர ரகசிய விதிகள் & சூரிய–சந்திர வட்டம் – class notes (the user's PDF), applied to a chart.
// Natural-zodiac (காலச்சக்கரம்) karaka checks, the 6-8-12 relation between pairs of planets, Ketu = தடை,
// Saturn = தாமதம், and the "two lordships" rule: a planet in கும்பம்–கடகம் (சந்திர வட்டம்) gives the
// results of the sign it owns on the Moon's side, in சிம்மம்–மகரம் (சூரிய வட்டம்) those on the Sun's side.

import { DASA_ORDER, SIGN_LORDS } from './tables.js'

const mod = (x, m = 12) => ((x % m) + m) % m
const NAK = 360 / 27
const nakLord = (n) => DASA_ORDER[mod(n, 9)]
export const KC_SOURCE = 'ஜோதிடத்தின் ரகசிய விதிகள் – காலச்சக்கரம் (வகுப்புக் குறிப்பு)'
export const TA = { Sun: 'சூரியன்', Moon: 'சந்திரன்', Mars: 'செவ்வாய்', Mercury: 'புதன்', Jupiter: 'குரு', Venus: 'சுக்கிரன்', Saturn: 'சனி', Rahu: 'ராகு', Ketu: 'கேது' }
const DEBIL = { Sun: 6, Moon: 7, Mars: 3, Mercury: 11, Jupiter: 9, Venus: 5, Saturn: 0 }

/** House of sign b counted from sign a (1..12). */
const from = (a, b) => mod(b - a) + 1
const hidden = (h) => h === 6 || h === 8 || h === 12

/** சந்திர வட்டம் = கும்பம் … கடகம் (10, 11, 0, 1, 2, 3); சூரிய வட்டம் = சிம்மம் … மகரம். */
export const moonHalf = (sign) => [10, 11, 0, 1, 2, 3].includes(sign)

/** Result of each planet by the half it stands in: [சந்திர வட்டம், சூரிய வட்டம்]. */
export const HALF_RESULT = {
  Sun: ['மேஷத் தலைமை – ஆளுமை, கௌரவம், உயர் பதவி', 'சிம்மம் (5-ஆம் இடம்) – அடுத்த தலைமுறை / குழந்தைகளுக்காக உழைப்பு'],
  Mars: ['ஆதிக்கம், ஆளுமை, வீடு / சொத்து முயற்சி', '8-ஆம் இடம் (விருச்சிகம்) செயல்பாடு – போராட்டமும் கடின வாழ்க்கையும்'],
  Mercury: ['தகவல் தொடர்பு, பயணம், IT துறை (3-ஆம் இடம்)', 'அடிமைத் தொழில், அரசு / நிரந்தர வேலை (6-ஆம் இடம்)'],
  Jupiter: ['விரயம் (12-ஆம் இடம்) – வெளிநாடு, ஆன்மீகம், மருத்துவச் செலவு', 'பாக்கியம் (9-ஆம் இடம்) – ஆசீர்வாதம், பிரச்சனையிலிருந்து மீட்சி'],
  Venus: ['பொருளாதாரம் / தனம் (உச்சம் பெற்றாலும் பொருளாதாரமே தரும்)', 'சுகம், இன்பம், லக்சரி வாழ்க்கை'],
  Saturn: ['லாப சனி (11-ஆம் இடம்) – எளிதான வெற்றி, பண வரவு', 'கர்ம சனி (10-ஆம் இடம்) – கடின உழைப்பின் மூலமே உயர்வு'],
}

const KARAKA = { Sun: 'தந்தை / முதல் குழந்தை / கௌரவம்', Moon: 'தாய் / மனம்', Mars: 'பூமி / சகோதரம்', Mercury: 'கல்வி', Jupiter: 'குழந்தை / குரு அருள்', Venus: 'திருமணம் / வீடு / வாகனம்' }

/** All the class rules for one chart. Lines: { id, title, tone: good|mid|bad, text }. */
export function kalachakra(chart) {
  const pos = chart?.positions
  const asc = chart?.ascSign
  if (!pos?.Sun || !pos?.Moon || !Number.isInteger(asc)) return null
  const s = (p) => pos[p].sign
  const hL = (p) => from(asc, s(p)) // house from lagna
  const rel = (a, b) => from(s(a), s(b)) // b counted from a
  const mutual68 = (a, b) => [6, 8].includes(rel(a, b))
  const lines = []
  const add = (id, title, tone, text) => lines.push({ id, title, tone, text })

  // 1. சூரியன் பாதிப்பு → 5-ஆம் பாவம்
  const badhakaHouse = [0, 3, 6, 9].includes(asc) ? 11 : [1, 4, 7, 10].includes(asc) ? 9 : 7
  const lord8 = SIGN_LORDS[mod(asc + 7)]
  const sunNakLord = nakLord(Math.floor(pos.Sun.longitude / NAK))
  const sunWhy = [
    hidden(hL('Sun')) && `${hL('Sun')}-ல் மறைவு`,
    s('Sun') === DEBIL.Sun && 'நீசம்',
    ['Rahu', 'Ketu'].some((n) => pos[n] && s(n) === s('Sun')) && 'ராகு / கேது நெருக்கம்',
    hL('Sun') === badhakaHouse && `பாதக ஸ்தானம் (${badhakaHouse}-ம் இடம்)`,
    sunNakLord === lord8 && lord8 !== 'Sun' && `அஷ்டமாதிபதி ${TA[lord8]} சாரம்`,
  ].filter(Boolean)
  if (sunWhy.length) add('sun', 'சூரியன் பாதிப்பு – முதல் குழந்தை & பூர்வபுண்ணியம்', 'bad', `சூரியன் ${sunWhy.join(', ')} – 5-ஆம் பாவம் (பூர்வபுண்ணியம், முதல் குழந்தை) பாதிக்கப்படலாம்; தலை, வயிறு, கண் சார்ந்த பிரச்சனைகளில் ஏதேனும் ஒன்று வரலாம்.`)
  else add('sun', 'சூரியன் – முதல் குழந்தை & பூர்வபுண்ணியம்', 'good', 'சூரியன் மறைவு, நீசம், ராகு–கேது, பாதகம், அஷ்டமாதிபதி சாரம் எதுவும் இல்லை – 5-ஆம் பாவம் பாதுகாப்பானது.')

  // 2. ஆண் வாரிசு யோகம்
  const sunStarN = Math.floor(pos.Sun.longitude / NAK) % 27
  const sunNavDebil = pos.Sun.navamsaSign === DEBIL.Sun
  const sunSatStar = [7, 16, 25].includes(sunStarN)
  const fifthFromSun = SIGN_LORDS[mod(s('Sun') + 4)]
  const l5 = pos[fifthFromSun]
  const l5ok = l5 && !hidden(hL(fifthFromSun)) && l5.sign !== DEBIL[fifthFromSun]
  const l5male = l5 && ['Sun', 'Mars', 'Jupiter'].some((m) => m !== fifthFromSun && pos[m] && s(m) === l5.sign)
  if (sunNavDebil || sunSatStar) add('heir', 'ஆண் வாரிசு யோகம்', 'mid', `${sunNavDebil ? 'நவாம்சத்தில் சூரியன் நீசம்' : 'சூரியன் சனியின் நட்சத்திரத்தில்'} – ஆண் வாரிசு தாமதம் அல்லது கடினம்.`)
  else if (l5ok && l5male) add('heir', 'ஆண் வாரிசு யோகம்', 'good', `சூரியனிலிருந்து 5-ஆம் அதிபதி ${TA[fifthFromSun]} கெடாமல் ஆண் கிரகத் தொடர்புடன் – ஆண் வாரிசு உறுதி.`)
  else add('heir', 'ஆண் வாரிசு யோகம்', 'mid', `சூரியனிலிருந்து 5-ஆம் அதிபதி ${TA[fifthFromSun]}${l5ok ? ' கெடவில்லை; ஆண் கிரகத் தொடர்பு இல்லை' : ' பலவீனம்'} – விதி முழுமையாகப் பொருந்தவில்லை; மற்ற அம்சங்களுடன் பார்க்கவும்.`)

  // 3–4. பூமி யோகம், வீடு யோகம்
  const mm = rel('Mars', 'Moon')
  if (!hidden(mm)) add('land', 'பூமி யோகம் (செவ்வாய் + சந்திரன்)', 'good', `செவ்வாய்க்கு ${mm}-ல் சந்திரன் (6, 8, 12 இல்லை) – பூமி / நிலம் வாங்கும் யோகம் உண்டு.`)
  else add('land', 'பூமி யோகம் (செவ்வாய் + சந்திரன்)', mm === 12 ? 'bad' : 'mid', mm === 6 ? 'செவ்வாய்க்கு 6-ல் சந்திரன் – கடன் வாங்கி நிலம் வாங்கலாம்.' : mm === 8 ? 'செவ்வாய்க்கு 8-ல் சந்திரன் – வாங்கி விற்கலாம் (நிலைத்து நிற்பது குறைவு).' : 'செவ்வாய்க்கு 12-ல் சந்திரன் – பூமி யோகம் பாதிப்பு; மனைவி அல்லது குழந்தைகள் பெயரில் வாங்குவது சிறப்பு.')
  const vm = rel('Venus', 'Moon')
  add('house', 'வீடு யோகம் (சுக்கிரன் + சந்திரன்)', hidden(vm) ? 'mid' : 'good', hidden(vm) ? `சுக்கிரனுக்கு ${vm}-ல் சந்திரன் – சொந்த வீடு அமைவதில் தாமதம் / முயற்சி தேவை.` : `சுக்கிரனுக்கு ${vm}-ல் சந்திரன் (6, 8, 12 இல்லை) – அற்புதமான ராஜயோக வீடு அமையும்.`)

  // 5. வருமானம் (காலச்சக்கர 2-ஆம் இடம்: சுக்கிரன், சந்திரன்)
  const weak = (p) => s(p) === DEBIL[p] || hidden(hL(p))
  const inc = ['Venus', 'Moon'].filter(weak)
  add('income', 'வருமானம் (காலச்சக்கர 2-ஆம் இடம்)', inc.length ? 'mid' : 'good', inc.length ? `${inc.map((p) => TA[p]).join(', ')} பலவீனம் (நீசம் / மறைவு) – வருமானத்தில் ஏற்ற இறக்கம்; வீட்டில் தாய், மனைவி / மருமகள் மகிழ்ச்சியைக் கவனியுங்கள்.` : 'சுக்கிரன் (2-ஆம் அதிபதி), சந்திரன் (அங்கு உச்சம்) இரண்டும் நன்று – வருமானத்துக்குக் குறையில்லை. அறிகுறி: வீட்டில் தாயும் மனைவி / மருமகளும் மகிழ்ச்சி.')

  // 6. கல்வி, 7. திருமணம்
  add('edu', 'கல்வி (புதன் + சந்திரன்)', mutual68('Mercury', 'Moon') ? 'mid' : 'good', mutual68('Mercury', 'Moon') ? 'புதனும் சந்திரனும் பரஸ்பரம் 6 / 8 – கல்வியில் தடை, இடைவெளி வரலாம்; 2 (ஆரம்பம்), 4 (உயர்), 5 (முதுகலை), 9 (ஆராய்ச்சி) பாவங்களைப் பாருங்கள்.' : 'புதனும் சந்திரனும் பரஸ்பரம் 6 / 8 இல்லை – கல்வி தடையின்றி அமையும்.')
  const l7 = SIGN_LORDS[mod(asc + 6)]
  if (l7 !== 'Venus') add('marriage', 'திருமணம் (சுக்கிரன் + 7-ஆம் அதிபதி)', mutual68('Venus', l7) ? 'mid' : 'good', mutual68('Venus', l7) ? `சுக்கிரன், 7-ஆம் அதிபதி ${TA[l7]} இருவரும் பரஸ்பரம் 6 / 8 – திருமணம் தாமதமாகலாம்.` : `சுக்கிரன், 7-ஆம் அதிபதி ${TA[l7]} இருவரும் பரஸ்பரம் 6 / 8 இல்லை – திருமணம் விரைவில் நடக்கும்.`)

  // 8. கேது = தடை, சனி = தாமதம்
  const satAspects = (p) => [1, 3, 7, 10].includes(rel('Saturn', p))
  const ketu = Object.keys(KARAKA).filter((p) => pos.Ketu && s(p) === s('Ketu'))
  const sat = Object.keys(KARAKA).filter((p) => p !== 'Saturn' && satAspects(p))
  if (ketu.length) add('ketu', 'கேது தொடர்பு = தடை', 'bad', ketu.map((p) => `${TA[p]} (${KARAKA[p]})`).join(', ') + ' – கேது சேர்க்கை: இந்த விஷயங்களில் தடை, ஆனால் தடைபட்டுப் பின் கிடைக்கும்.')
  if (sat.length) add('saturn', 'சனி தொடர்பு = தாமதம்', 'mid', sat.map((p) => `${TA[p]} (${KARAKA[p]})`).join(', ') + ' – சனி சேர்க்கை / பார்வை: காலம் கடந்து கிடைக்கும்; பொறுமை தேவை.')

  // மோட்ச வீட்டில் உச்சம்
  const moksha = [s('Jupiter') === 3 && 'குரு கடகத்தில் உச்சம்', s('Venus') === 11 && 'சுக்கிரன் மீனத்தில் உச்சம்'].filter(Boolean)
  if (moksha.length) add('moksha', 'மோட்ச வீட்டில் உச்சம்', 'mid', `${moksha.join(', ')} – மோட்ச வீடு என்பதால் அவற்றின் பலனை ஜாதகர் முழுமையாக அனுபவிக்காமல் பிறருக்காகவும் குடும்பத்துக்காகவும் உழைக்க நேரிடும்.`)

  const halves = Object.keys(HALF_RESULT).map((p) => {
    const lunar = moonHalf(s(p))
    return { p, sign: s(p), lunar, text: HALF_RESULT[p][lunar ? 0 : 1] }
  })
  return { lines, halves }
}

export const KC_TIPS = [
  'பணத்தை ஈர்க்கும் முதன்மைக் கிரகம் சந்திரன். வளர்பிறையில் சந்திரன் சூரியனைவிட 24° தாண்டிய நிலையில் வரும் மூன்றாம் பிறையைத் தரிசனம் செய்வது தன யோகத்துக்கும் பொருளாதார வளர்ச்சிக்கும் நல்லது.',
  'எந்த லக்னமாக இருந்தாலும் காலச்சக்கரத்தின்படி (மேஷம் = 1) காரக கிரகங்களைப் பார்த்தே விரைவாகப் பலன் சொல்லலாம்.',
]
