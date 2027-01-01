// 🔢 ப்ரஸ்னம் (கேள்வி நேர ஜாதகம்): for clients without a reliable birth time. The lagna comes either
// from a number 1–108 the client says (the 108 navamsa padas: 9 per sign, the Tamil "எண் ப்ரஸ்னம்")
// or from the ascendant at the moment of the question; the planets are those of the question moment.
// The answer is a lean (yes / with effort / not now) from classical prashna signs: the lagna lord and
// the matter's house lord joining or seeing each other, the Moon's house, benefics vs malefics in the
// lagna and the matter's house, and the matter lord's own house. An aid to the astrologer's judgement.
import { momentSeries, transitAt } from './astro.js'
import { EXALTATION, OWN_SIGNS, SIGN_LORDS } from './tables.js'

export const PRASHNA_TOPICS = [
  ['marry', '💍 திருமணம் நடக்குமா / இந்த வரன் அமையுமா', [7, 2, 11]],
  ['love', '❤️ காதல் / உறவு சேருமா', [5, 7, 11]],
  ['job', '💼 வேலை கிடைக்குமா', [10, 6, 11]],
  ['jobchange', '🔁 வேலை மாறலாமா', [10, 11, 3]],
  ['biz', '🏪 தொழில் / ஒப்பந்தம் வெற்றியா', [7, 10, 11]],
  ['money', '💰 பணம் வருமா / கொடுத்த பணம் திரும்புமா', [11, 2, 6]],
  ['home', '🏠 வீடு / நிலம் அமையுமா', [4, 11, 2]],
  ['child', '👶 குழந்தை பாக்கியம்', [5, 9, 11]],
  ['abroad', '✈️ வெளிநாடு / விசா கிடைக்குமா', [12, 9, 3]],
  ['case', '⚖️ வழக்கு / போட்டியில் வெற்றியா', [6, 11, 10]],
  ['exam', '📚 தேர்வு / படிப்பில் வெற்றியா', [4, 5, 9]],
  ['lost', '🔍 காணாமல் போன பொருள் கிடைக்குமா', [2, 4, 11]],
  ['health', '🩺 உடல்நலம் மேம்படுமா', [1, 6, 11]],
  ['travel', '🚗 பயணம் நல்லபடி அமையுமா', [3, 9, 1]],
]
const BENEFIC = ['Jupiter', 'Venus', 'Mercury']
const MALEFIC = ['Saturn', 'Mars', 'Rahu', 'Ketu', 'Sun']
const ASPECTS = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10], Rahu: [5, 7, 9], Ketu: [5, 7, 9] }
const PN = { Sun: 'சூரியன்', Moon: 'சந்திரன்', Mars: 'செவ்வாய்', Mercury: 'புதன்', Jupiter: 'குரு', Venus: 'சுக்கிரன்', Saturn: 'சனி', Rahu: 'ராகு', Ketu: 'கேது' }
const H = (lagna, sign) => ((sign - lagna + 12) % 12) + 1
const sees = (p, from, to) => (ASPECTS[p] || [7]).includes(H(from, to))
const KIND = ['சர (நகரும்) ராசி – விரைவில் முடிவு / மாற்றம்', 'ஸ்திர ராசி – நிலையானது, ஆனால் தாமதத்துடன்', 'உபய ராசி – பகுதி அளவு / இரண்டாம் முயற்சியில்']
const SPEED = ['சில வாரங்களுக்குள்', 'சில மாதங்களில் (பொறுமை தேவை)', '1–3 மாதங்களில்']

/** Number 1–108 → the lagna sign and the pada. */
export const numberLagna = (n) => ({ sign: Math.floor((n - 1) / 9), pada: ((n - 1) % 9) + 1 })

/** The question moment: planets (+ ascendant at `loc`). */
export async function prashnaSky(when = new Date(), loc = { lat: 13.0827, lon: 80.2707 }) {
  const [t, [m]] = await Promise.all([transitAt(when), momentSeries(loc, +when, +when, 1)])
  return { at: when, positions: t.positions, ascSign: Math.floor(m.asc / 30) }
}

/** → { verdict: 'yes'|'effort'|'no', score, points: [{ok, text}], kind, speed, lagna, lord } */
export function judgePrashna(sky, lagna, topicId) {
  const [, , houses] = PRASHNA_TOPICS.find((t) => t[0] === topicId)
  const pos = sky.positions
  const K = houses[0]
  const kSign = (lagna + K - 1) % 12
  const LL = SIGN_LORDS[lagna], KL = SIGN_LORDS[kSign]
  const sgn = (p) => pos[p].sign
  const h = (p) => H(lagna, sgn(p))
  const pts = []
  const add = (v, text) => pts.push({ v, text })
  // 1 · lagna lord ↔ matter lord
  if (LL === KL) add(2, `லக்னாதிபதியே ${K}-ம் அதிபதி (${PN[LL]}) – கேள்வியும் காரியமும் ஒன்றுபடுகின்றன`)
  else if (sgn(LL) === sgn(KL)) add(2, `லக்னாதிபதி ${PN[LL]}, ${K}-ம் அதிபதி ${PN[KL]} ஒரே ராசியில் சேர்க்கை`)
  else if ((OWN_SIGNS[KL] || []).includes(sgn(LL)) || (OWN_SIGNS[LL] || []).includes(sgn(KL))) add(1.5, `லக்னாதிபதி / ${K}-ம் அதிபதி ஒருவர் வீட்டில் மற்றவர் – தொடர்பு உண்டு`)
  else if (sees(LL, sgn(LL), sgn(KL)) || sees(KL, sgn(KL), sgn(LL))) add(1.5, `லக்னாதிபதி ${PN[LL]} – ${K}-ம் அதிபதி ${PN[KL]} பார்வைத் தொடர்பு`)
  else add(-0.5, `லக்னாதிபதி ${PN[LL]}, ${K}-ம் அதிபதி ${PN[KL]} இடையே நேரடித் தொடர்பு இல்லை`)
  // 2 · matter lord's house and dignity
  const kh = h(KL)
  if ([6, 8, 12].includes(kh) && !houses.includes(kh)) add(-1.5, `${K}-ம் அதிபதி ${PN[KL]} ${kh}-ம் இடத்தில் மறைவு – தடை / தாமதம்`)
  else if ([1, 4, 5, 7, 9, 10, 11].includes(kh) || houses.includes(kh)) add(1, `${K}-ம் அதிபதி ${PN[KL]} ${kh}-ம் இடத்தில் வலுவாக`)
  if (EXALTATION[KL] === sgn(KL) || (OWN_SIGNS[KL] || []).includes(sgn(KL))) add(1, `${PN[KL]} ${EXALTATION[KL] === sgn(KL) ? 'உச்சம்' : 'ஆட்சி'}`)
  else if (EXALTATION[KL] != null && (EXALTATION[KL] + 6) % 12 === sgn(KL)) add(-1, `${PN[KL]} நீசம் – முயற்சி அதிகம் தேவை`)
  if (pos[KL].retro && !['Rahu', 'Ketu'].includes(KL)) add(-0.5, `${PN[KL]} வக்கிரம் – இழுபறி, மறுபடி முயற்சி`)
  // 3 · Moon
  const mh = h('Moon')
  if ([6, 8, 12].includes(mh) && !houses.includes(mh)) add(-1, `சந்திரன் ${mh}-ம் இடத்தில் – மனக் கவலை, காரியம் தள்ளிப்போகும்`)
  else if (houses.includes(mh) || [1, 4, 7, 10, 5, 9, 11].includes(mh)) add(1, `சந்திரன் ${mh}-ம் இடத்தில் – மனம் போல் நகரும்`)
  if (sgn('Moon') === sgn(KL) || sees('Moon', sgn('Moon'), kSign)) add(0.5, `சந்திரன் ${K}-ம் இடம் / அதிபதியுடன் தொடர்பு`)
  // 4 · benefics / malefics in lagna and the matter house
  for (const s of [lagna, kSign]) {
    const who = Object.keys(pos).filter((p) => p !== 'Moon' && sgn(p) === s)
    const b = who.filter((p) => BENEFIC.includes(p)), m = who.filter((p) => MALEFIC.includes(p))
    const where = s === lagna ? 'லக்னத்தில்' : `${K}-ம் இடத்தில்`
    if (b.length) add(0.75 * b.length, `${b.map((p) => PN[p]).join(', ')} ${where} – சுப பலம்`)
    if (m.length) add(-0.5 * m.length, `${m.map((p) => PN[p]).join(', ')} ${where} – சிரமம் / தாமதம்`)
  }
  if (sees('Jupiter', sgn('Jupiter'), kSign) || sees('Jupiter', sgn('Jupiter'), lagna)) add(1, `குருவின் பார்வை ${sees('Jupiter', sgn('Jupiter'), kSign) ? `${K}-ம் இடத்துக்கு` : 'லக்னத்துக்கு'} – தெய்வ அருள்`)
  const score = pts.reduce((a, p) => a + p.v, 0)
  return {
    verdict: score >= 2.5 ? 'yes' : score >= 0.5 ? 'effort' : 'no',
    score, lagna, lord: KL, house: K,
    points: pts.map((p) => ({ ok: p.v > 0, text: p.text })),
    kind: KIND[lagna % 3], speed: SPEED[lagna % 3],
  }
}

export const VERDICT = {
  yes: ['✅ சாதகம் – நடக்க வாய்ப்பு அதிகம்', 'good'],
  effort: ['🟡 முயற்சியுடன் / தாமதத்துடன் சாதகம்', 'mid'],
  no: ['⏸️ இப்போது சாதகமில்லை – காலம் கனியட்டும்', 'bad'],
}
