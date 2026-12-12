// கே.பி. உப நட்சத்திராதிபதி (KP sub lord). Every star (13°20′) is cut into 9 parts in the
// Vimshottari proportion, starting from the star's own lord; each part is cut again the same way
// for the உப உப (sub-sub) lord. Split also at sign boundaries this gives the classic table of
// 249 rows – the user's "கே.பி.யின் உபநட்சத்திராதிபதி அட்டவணை" (5 pages), which the computed
// table matches. The reading rules come from the user's article on sub lords (8 pages; the
// example charts of well-known people in it are not reproduced).

import { planetName } from './i18n.js'
import { DASA_ORDER, DASA_YEARS, EXALTATION, OWN_SIGNS, SIGN_LORDS } from './tables.js'

export const KP_NAME = 'உப நட்சத்திராதிபதி கட்டுரை'
export const KP_TABLE_NAME = 'கே.பி. உப நட்சத்திர அட்டவணை'
const STAR = 48000 // arc-seconds in one star (13°20′)
const SIGN = 108000 // arc-seconds in one sign
const DEBIL = { Sun: 6, Moon: 7, Mars: 3, Mercury: 11, Jupiter: 9, Venus: 5, Saturn: 0 }
const PLANETS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu']
const KARAKA = {
  Sun: 'தலைமை, அரசு, அதிகாரம்', Moon: 'மக்கள் தொடர்பு, மனம், பயணம்', Mars: 'நிலம், தைரியம், தொழில்நுட்பம், காவல்', Mercury: 'கல்வி, வியாபாரம், கணக்கு, பேச்சு',
  Jupiter: 'ஆசிரியர், ஆலோசனை, நிதி, ஆன்மிகம்', Venus: 'கலை, அழகு, வாகனம், சுகம்', Saturn: 'உழைப்பு, சேவை, நீண்ட முயற்சி, இரும்பு / எண்ணெய்', Rahu: 'வெளிநாடு, புதுமை, தொழில்நுட்பம்', Ketu: 'ஆன்மிகம், ஆராய்ச்சி, மருத்துவம்',
}
const T = (p) => planetName('ta', p)
const mod = (n, m) => ((n % m) + m) % m

/** The 9 lords of a span starting at `first` (Vimshottari order), with their lengths. */
function parts(first, length) {
  const i0 = DASA_ORDER.indexOf(first)
  return DASA_ORDER.map((_, k) => DASA_ORDER[(i0 + k) % 9]).map((lord) => [lord, (length * DASA_YEARS[lord]) / 120])
}

/** Star lord, sub lord and sub-sub lord of a sidereal longitude (degrees). */
export function kpLords(longitude) {
  const sec = mod(longitude, 360) * 3600
  const n = Math.floor(sec / STAR)
  const star = DASA_ORDER[n % 9]
  let at = n * STAR
  for (const [sub, len] of parts(star, STAR)) {
    if (sec < at + len - 1e-6) {
      let a2 = at
      for (const [subSub, l2] of parts(sub, len)) {
        if (sec < a2 + l2 - 1e-6) return { nak: n, star, sub, subSub, subStart: at / 3600, subEnd: (at + len) / 3600 }
        a2 += l2
      }
      return { nak: n, star, sub, subSub: sub, subStart: at / 3600, subEnd: (at + len) / 3600 }
    }
    at += len
  }
  return { nak: n, star, sub: star, subSub: star }
}

/** The 249-row table: [no, sign, star lord, sub lord, start, end] (start / end in degrees within the sign). */
export function kpTable() {
  const rows = []
  for (let n = 0; n < 27; n++) {
    const star = DASA_ORDER[n % 9]
    let at = n * STAR
    for (const [sub, len] of parts(star, STAR)) {
      const end = at + len
      let a = at
      // split at a sign boundary
      while (a < end - 1e-6) {
        const sign = Math.floor((a + 1e-6) / SIGN)
        const b = Math.min(end, (sign + 1) * SIGN)
        rows.push({ no: rows.length + 1, sign, star, sub, start: (a - sign * SIGN) / 3600, end: (b - sign * SIGN) / 3600 })
        a = b
      }
      at = end
    }
  }
  return rows
}

/** 26.6667 → "26°40′00″" */
export const dms = (deg) => {
  const s = Math.round(deg * 3600)
  return `${Math.floor(s / 3600)}°${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}′${String(s % 60).padStart(2, '0')}″`
}

const status = (p, sign) => (EXALTATION[p] === sign ? 'exalt' : DEBIL[p] === sign ? 'debil' : OWN_SIGNS[p]?.includes(sign) ? 'own' : null)

/** What the sub lord says, for the planets of a chart and the lagna (rules of the article). */
export function kpReading(chart) {
  const pos = chart.positions
  if (!pos?.Sun) return null
  const asc = chart.asc
  const ascSign = chart.ascSign
  const houseOf = (sign) => (Number.isInteger(ascSign) ? mod(sign - ascSign, 12) + 1 : null)
  const st = (p) => status(p, pos[p].sign)
  const rows = PLANETS.map((p) => ({ planet: p, sign: pos[p].sign, deg: pos[p].degreeInSign, house: houseOf(pos[p].sign), status: st(p), ...kpLords(pos[p].longitude) }))
  const lagna = Number.isFinite(asc) ? { planet: 'Lagna', sign: ascSign, deg: mod(asc, 30), house: 1, ...kpLords(asc) } : null

  const notes = []
  const add = (tone, text, page) => notes.push({ tone, text, page })
  // How often each planet is a sub lord.
  const count = {}
  rows.forEach((r) => { count[r.sub] = (count[r.sub] || []).concat(r.planet) })
  // Exalted / own sub lord lifts the planets it rules as sub (p. 3).
  Object.entries(count).forEach(([sub, of]) => {
    const s = st(sub)
    if (s === 'exalt') add('good', `${T(sub)} உச்சம் – அவரை உப நட்சத்திராதிபதியாகக் கொண்ட ${of.length} கிரகங்கள் (${of.map(T).join(', ')}) தங்கள் தசா புத்தியில் உச்ச பலனை (உயர்வு) தரும்.`, 3)
    else if (of.length >= 3) add('mid', `${T(sub)} – ${of.length} கிரகங்களுக்கு (${of.map(T).join(', ')}) உப நட்சத்திராதிபதி; இவர் பலத்தைப் பொறுத்தே ஜாதகத்தின் பல பலன்கள் அமையும்.`, 3)
  })
  // A debilitated planet whose sub lord is exalted gets நீச பங்கம் (pp. 3, 6).
  rows.filter((r) => r.status === 'debil').forEach((r) => {
    if (st(r.sub) === 'exalt') add('good', `${T(r.planet)} நீசம், ஆனால் அதன் உப நட்சத்திராதிபதி ${T(r.sub)} உச்சம் – நீச பங்கம்; ராஜயோகம் தரக்கூடியவர்.`, '3, 6')
    else if (rows.some((x) => x.status === 'exalt' && x.sign === r.sign)) add('good', `${T(r.planet)} நீசம், உச்சக் கிரகத்துடன் சேர்க்கை – நீச பங்கம்.`, 3)
  })
  // Lagna's star and sub lord: the karma of the life (p. 3).
  if (lagna) add('mid', `லக்னம் ${T(lagna.star)} நட்சத்திரம், ${T(lagna.sub)} உபம் – ${T(lagna.star)} ஒப்படைக்கும் வேலையை ${T(lagna.sub)} செய்து முடிப்பார்: ஜாதகரின் வாழ்க்கைப் பாதை ${T(lagna.sub)} காரகத்துவத்தைச் (${KARAKA[lagna.sub]}) சார்ந்திருக்கும்${st(lagna.sub) === 'exalt' ? ' (அவர் உச்சம் – சிறப்பு, தலைமைப் பதவி வாய்ப்பு)' : ''}.`, 3)
  // Rahu / Ketu act through their star and sub lords (p. 4).
  ;['Rahu', 'Ketu'].forEach((p) => {
    const r = rows.find((x) => x.planet === p)
    const w = PLANETS.filter((x) => x !== p && pos[x].sign === r.sign)
    add('mid', `${T(p)}${w.length ? ` ${w.map(T).join(', ')} உடன் சேர்ந்து அவரைப் போல் செயல்படுவார்;` : ''} நட்சத்திராதிபதி ${T(r.star)}, உப நட்சத்திராதிபதி ${T(r.sub)}${st(r.sub) === 'exalt' ? ' (உச்சம் – அவர் தசையில் உயர்வு)' : ''} – இவ்விருவரின் பலத்தைப் பார்த்தே ${T(p)} தசா பலன் சொல்ல வேண்டும்.`, 4)
  })
  // 7th house: Rahu as sub of the 7th planets / 7th lord / Venus (p. 6) – softened.
  if (Number.isInteger(ascSign)) {
    const seventh = mod(ascSign + 6, 12)
    const who = [...new Set([SIGN_LORDS[seventh], 'Venus', ...PLANETS.filter((p) => pos[p].sign === seventh)])].filter((p) => rows.find((x) => x.planet === p)?.sub === 'Rahu')
    if (who.length) add('bad', `${who.map(T).join(', ')} (7-ம் இடம் / 7-ம் அதிபதி / களத்திரகாரகன்) – உப நட்சத்திராதிபதி ராகு: திருமண வாழ்வில் வழக்கத்துக்கு மாறான அமைப்பு (மறுமணம் போன்றவை) வர வாய்ப்பு; பொருத்தம் பார்க்கும்போது கவனமாக ஆராய வேண்டும்.`, 6)
    // Sports / quick action: 3rd house + Moon + Mercury (p. 5).
    const third = SIGN_LORDS[mod(ascSign + 2, 12)]
    const strong = (p) => ['exalt', 'own'].includes(st(p))
    if (strong('Moon') && strong('Mercury')) add('good', `சந்திரன் (விரைவான சிந்தனை), புதன் (சாதுரியம்) இரண்டும் பலம் – 3-ம் அதிபதி ${T(third)}${strong(third) ? ' பலம்' : ''}: விளையாட்டு, போட்டி, வேகமான செயல்களில் வெற்றி.`, 5)
  }
  return { rows, lagna, notes }
}

/** Article rules, for the list. */
export const KP_RULES = [
  ['நட்சத்திராதிபதி ஒரு வேலைக்குப் பொறுப்பாளி; உப நட்சத்திராதிபதியே அந்த வேலையைச் செய்யும் கிரகம்; உப உப நட்சத்திராதிபதி அதற்கு உறுதுணை.', 2],
  ['ஒருவர் வாழ்வில் என்ன நடக்கும், எப்போது நடக்கும் என்பதை அறிய உப நட்சத்திராதிபதியை ஆராய வேண்டும்.', 2],
  ['உப நட்சத்திராதிபதி உச்சமானால், அவரை உபமாகக் கொண்ட கிரகங்கள் தங்கள் தசா புத்திகளில் உச்ச பலன் தரும்.', 3],
  ['உச்சனுடன் இணையும் நீசக் கிரகம் நீச பங்கமடையும்; உச்சக் கிரகத்தை உப நட்சத்திராதிபதியாகக் கொண்ட நீசக் கிரகமும் நீச பங்கமடைந்து ராஜயோகம் தரும்.', '3, 6'],
  ['லக்னம் அமைந்த நட்சத்திராதிபதியும் அதன் உப நட்சத்திராதிபதியும் ஜாதகருக்கு இறைவன் நிர்ணயித்த கர்மாவைக் (வாழ்க்கைப் பாதையை) காட்டும்.', 3],
  ['ராகு / கேது சேர்ந்த கிரகத்தைப் போலச் செயல்படுவர்; அவர்களின் நட்சத்திராதிபதி, உப நட்சத்திராதிபதியையும் கவனிக்க வேண்டும்.', 4],
  ['விரயாதிபதியானாலும் ராசிக்கு அதிபதியான சூரியன் தன் காரகப்படி தலைமைப் பதவிக்கு உயர்த்துவார்.', 4],
  ['விளையாட்டுத் துறையில் ஜொலிக்க 3-ம் பாவம், அதன் அதிபதி, விரைவான சிந்தனைக்கு சந்திரன், சாதுரியத்துக்கு புதன் பலம் அவசியம்.', 5],
  ['7-ம் இடக் கிரகம், 7-ம் அதிபதி, களத்திரகாரகன் சுக்கிரன் இவற்றின் உப நட்சத்திராதிபதி ராகு என்றால் திருமணத்தில் வழக்கத்துக்கு மாறான அமைப்பு; பொருத்தம் பார்க்கும்போது இதை ஆராய்வது அவசியம்.', 6],
  ['7-ல் உச்சமானாலும் தேய்பிறைச் சந்திரன் களங்கத்தைக் குறிக்கும் என்பதைக் கவனிக்க வேண்டும்.', 6],
]
