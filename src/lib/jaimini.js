// ஜைமினி சர காரகர்கள், ஆரூட பதங்கள், சிறப்பு லக்னங்கள் (இந்து, ஹோரா, கடிகா), புஷ்கர நவாம்சம் / பாகம்,
// பாலாதி & ஜாக்ரதாதி அவஸ்தைகள். Classical rules, checked against MIT-licensed open-source
// libraries (jyotishyamitra, jyotishganit); code and Tamil text written afresh.

const SEVEN = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']
const LORD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter']
const OWN = { Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5], Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10] }
const EXALT = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 }
const FRIEND = { Sun: ['Moon', 'Mars', 'Jupiter'], Moon: ['Sun', 'Mercury'], Mars: ['Sun', 'Moon', 'Jupiter'], Mercury: ['Sun', 'Venus'], Jupiter: ['Sun', 'Moon', 'Mars'], Venus: ['Mercury', 'Saturn'], Saturn: ['Mercury', 'Venus'] }
const ENEMY = { Sun: ['Venus', 'Saturn'], Moon: [], Mars: ['Mercury'], Mercury: ['Moon'], Jupiter: ['Mercury', 'Venus'], Venus: ['Sun', 'Moon'], Saturn: ['Sun', 'Moon', 'Mars'] }
const mod = (x, m = 12) => ((x % m) + m) % m
const lonOf = (p) => p?.longitude ?? p?.lon ?? null

export const KARAKA = [
  ['ஆத்ம காரகன்', 'ஆன்மா, வாழ்க்கையின் நோக்கம், ஜாதகரின் அடிப்படைக் குணம் – இவரின் தசை முக்கியமானது'],
  ['அமாத்ய காரகன்', 'தொழில், பதவி, ஆலோசகர்கள் – ஆத்ம காரகனுக்கு அடுத்த முக்கியம்'],
  ['ப்ராத்ரு காரகன்', 'உடன்பிறப்புகள், தைரியம், குரு / வழிகாட்டி'],
  ['மாத்ரு காரகன்', 'தாய், கல்வி, வீடு, மன அமைதி'],
  ['புத்ர காரகன்', 'குழந்தைகள், அறிவு, படைப்புத் திறன்'],
  ['ஞாதி காரகன்', 'உறவினர் பிணக்கு, போட்டி, கடன், நோய் – இவரின் தசையில் கவனம்'],
  ['தார காரகன்', 'வாழ்க்கைத் துணை, கூட்டாளி, திருமணம்'],
]

/** 7 சர காரகர்: ராசியில் அதிக பாகை பெற்றவர் ஆத்ம காரகன் (ராகு கேது தவிர). */
export function charaKarakas(chart) {
  const pos = chart?.positions
  if (!pos || SEVEN.some((p) => lonOf(pos[p]) == null)) return null
  return [...SEVEN].sort((a, b) => (lonOf(pos[b]) % 30) - (lonOf(pos[a]) % 30)).map((p, i) => ({ planet: p, deg: lonOf(pos[p]) % 30, role: KARAKA[i][0], use: KARAKA[i][1] }))
}

/** ஆரூட பதம் of every bhava: அதிபதி பாவத்திலிருந்து எத்தனையாவது இடமோ, அதிபதியிலிருந்து அத்தனையாவது இடம். */
export function arudhaPadas(chart) {
  const asc = chart?.ascSign, sg = (p) => chart?.positions?.[p]?.sign
  if (!Number.isInteger(asc)) return null
  const out = []
  for (let h = 1; h <= 12; h++) {
    const s = mod(asc + h - 1), ls = sg(LORD[s])
    if (!Number.isInteger(ls)) return null
    let pada = mod(ls + mod(ls - s))
    if (pada === s || pada === mod(s + 6)) pada = mod(pada + 9) // விதிவிலக்கு: அதே ராசி / 7-ல் விழுந்தால் அதற்கு 10-ம் ராசி
    out.push({ house: h, sign: pada, fromAsc: mod(pada - asc) + 1 })
  }
  return out
}

export const PADA_NAME = { 1: 'ஆரூட லக்னம் (AL)', 2: 'தன பதம்', 3: 'விக்ரம பதம்', 4: 'சுக பதம்', 5: 'மந்திர / புத்ர பதம்', 6: 'சத்ரு பதம்', 7: 'தார பதம்', 8: 'மிருத்யு பதம் (8)', 9: 'பாக்ய பதம்', 10: 'ராஜ்ய / கர்ம பதம்', 11: 'லாப பதம்', 12: 'உப பதம் (UL)' }

const KALA = { Sun: 30, Moon: 16, Mars: 6, Mercury: 8, Jupiter: 10, Venus: 12, Saturn: 1 }

/**
 * சிறப்பு லக்னங்கள்:
 *  இந்து லக்னம் – லக்னத்துக்கும் சந்திரனுக்கும் 9-ம் அதிபதிகளின் கலைகளின் கூட்டு ÷ 12 மீதி, சந்திர ராசியிலிருந்து எண்ணவும்.
 *  ஹோரா லக்னம் – உதய சூரியன் முதல் ஒவ்வொரு மணிக்கும் (2½ நாழிகை) ஒரு ராசி.
 *  கடிகா லக்னம் – உதய சூரியன் முதல் ஒவ்வொரு நாழிகைக்கும் ஒரு ராசி.
 */
export function specialLagnas(chart) {
  const pos = chart?.positions, asc = chart?.ascSign
  const moon = pos?.Moon?.sign
  if (!Number.isInteger(asc) || !Number.isInteger(moon)) return null
  const k = KALA[LORD[mod(asc + 8)]] + KALA[LORD[mod(moon + 8)]]
  const r = k % 12 || 12
  const out = { indu: mod(moon + r - 1) }
  const dj = chart.panchang?.dayJd, sun = lonOf(pos.Sun)
  if (dj?.rise != null && dj.birth != null && sun != null) {
    const days = dj.birth - dj.rise
    const sunRise = sun - (pos.Sun.speed || 0.9856) * days
    out.hora = Math.floor((((sunRise + days * 24 * 30) % 360) + 360) % 360 / 30)
    out.ghati = Math.floor((((sunRise + days * 60 * 30) % 360) + 360) % 360 / 30)
  }
  return out
}

/**
 * Per planet: புஷ்கர நவாம்சம் (நெருப்பு ராசியில் 7, 9-ம் அம்சம்; நிலம் 3, 5; காற்று 6, 8; நீர் 1, 3),
 * புஷ்கர பாகம் (நெருப்பு 21°, நிலம் 14°, காற்று 24°, நீர் 7° – ±1° பொறுதி),
 * பாலாதி அவஸ்தை (6° பகுதிகள்; இரட்டை ராசியில் தலைகீழ்) and ஜாக்ரதாதி அவஸ்தை (ஆட்சி / உச்சம், நட்பு / சமம், பகை / நீசம்).
 */
export function planetStates(chart) {
  const pos = chart?.positions
  if (!pos) return []
  const PN = { 0: [7, 9], 1: [3, 5], 2: [6, 8], 3: [1, 3] } // element = sign % 4
  const PB = { 0: 21, 1: 14, 2: 24, 3: 7 }
  const BAL = ['பால (குழந்தை) – கால் பலன்', 'குமார – அரை பலன்', 'யுவ – முழு பலன்', 'விருத்த – மிகக் குறைந்த பலன்', 'மிருத (பலனற்ற) – பலன் தாமதம்']
  return [...SEVEN, 'Rahu', 'Ketu'].map((p) => {
    const L = lonOf(pos[p])
    if (L == null) return null
    const s = Math.floor(L / 30), d = L % 30
    const part = Math.floor(d / (30 / 9)) + 1
    const pushNav = PN[s % 4].includes(part)
    const pushBhaga = Math.abs(d - PB[s % 4]) <= 1
    let bal = Math.min(4, Math.floor(d / 6))
    if (s % 2 === 1) bal = 4 - bal
    let jag = null
    if (SEVEN.includes(p)) {
      const lord = LORD[s]
      if (OWN[p].includes(s) || EXALT[p] === s) jag = ['ஜாக்ரத் (விழிப்பு)', 'முழு பலன்', 'good']
      else if (mod(EXALT[p] + 6) === s || ENEMY[p].includes(lord)) jag = ['சுஷுப்தி (உறக்கம்)', 'பலன் குறைவு', 'bad']
      else jag = ['ஸ்வப்ன (கனவு)', FRIEND[p].includes(lord) ? 'நடுத்தர பலன் (நட்பு வீடு)' : 'நடுத்தர பலன்', '']
    }
    return { planet: p, pushNav, pushBhaga, baladi: BAL[bal], balIdx: bal, jag }
  }).filter(Boolean)
}
