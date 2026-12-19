// விதி விளக்கம் (1934, பதிவேற்றிய PDF): chart notes, dasa relations and day rules, paraphrased.
import { makeCtx } from './goldenPoints2.js'
import { currentPeriod } from './dasa.js'

export const VV_SOURCE = 'விதி விளக்கம் – சோதிட நூல் (1934, பதிவேற்றிய PDF, சுருக்கி மாற்றி எழுதியது)'
const PL = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu']
const MAL = ['Sun', 'Mars', 'Saturn', 'Rahu', 'Ketu']

// வார சூன்ய நட்சத்திரங்கள் (weekday 0 = ஞாயிறு) – இந்தக் கிழமை + நட்சத்திரத்தில் புதிய காரியம் தொடங்க வேண்டாம்
export const VAARA_SOONYA = [[16, 17, 9, 24, 2, 15], [19, 16, 9, 24, 2, 15], [22, 21, 23, 17, 5], [18, 21, 2, 22, 0, 1], [4, 19, 26, 6], [7, 15, 3, 22, 4, 12, 16], [12, 7, 6, 11, 26]]
// கிழமைக்குத் தனிப்பட்ட கெடு நட்சத்திரம்
export const VAARA_SPECIAL = [1, 13, 20, 22, 17, 19, 26]
// காலற்ற / உடலற்ற / தலையற்ற நட்சத்திரங்கள் – கருத்தரிப்பு, கிரகப்பிரவேசம், பயணம் வேண்டாம்
export const ATRA_STARS = [[2, 11, 20, 'காலற்ற'], [4, 13, 22, 'உடலற்ற'], [6, 15, 24, 'தலையற்ற']]
export const atraOf = (n) => ATRA_STARS.find((a) => a.slice(0, 3).includes(n))?.[3] || null

/** Muhurtham cautions from this book for a day star + weekday. */
export function vaaraCautions(weekday, star) {
  const out = []
  if (VAARA_SOONYA[weekday]?.includes(star)) out.push('வார சூன்ய நட்சத்திரம் (விதி விளக்கம்)')
  if (VAARA_SPECIAL[weekday] === star) out.push('கிழமைக்கு ஆகாத நட்சத்திரம் (விதி விளக்கம்)')
  return out
}

// கிரகம் நின்ற நட்சத்திரத்திலிருந்து வேதை நட்சத்திரங்கள் (எண்ணிக்கை, தன்னை 1 என)
const VEDHAI = { Sun: [7, 10, 15, 21], Mars: [7, 10, 15, 21], Mercury: [8, 18, 24], Jupiter: [7, 9], Venus: [7, 9], Saturn: [5, 6, 10, 11, 20], Rahu: [7], Ketu: [7] }
// லக்னத்துக்கு வேதை ராசிகள் (7-ம் ராசி எப்போதும் சேர்த்து)
const RASI_VEDHAI = [[4, 10], [4, 9], [4], [5, 7, 1], [6, 0, 2], [7, 3], [10, 4], [9, 3], [7], [1, 3, 7], [4, 6], [10]]
export const rasiVedhai = (asc) => [...new Set([(asc + 6) % 12, ...RASI_VEDHAI[asc]])]
const RK_STRONG = { Rahu: [0, 1, 3, 9], Ketu: [5, 6, 7, 8, 9] }
// தசா நாதனிலிருந்து பாசக / போதக / காரக / வேதக கிரகம் & வீடு
export const PBKV = {
  Sun: [['Saturn', 6], ['Mars', 7], ['Jupiter', 9], ['Mercury', 11]],
  Moon: [['Venus', 2], ['Mars', 9], ['Saturn', 11], ['Sun', 3]],
  Mars: [['Sun', 2], ['Moon', 9], ['Saturn', 11], ['Jupiter', 12]],
  Mercury: [['Moon', 2], ['Jupiter', 4], ['Venus', 5], ['Mars', 3]],
  Jupiter: [['Saturn', 6], ['Mars', 5], ['Venus', 7], ['Sun', 12]],
  Venus: [['Mercury', 2], ['Sun', 6], ['Moon', 12], ['Saturn', 4]],
  Saturn: [['Venus', 3], ['Moon', 11], ['Jupiter', 6], ['Mars', 7]],
}
export const PBKV_NAMES = ['பாசகம் (கட்டு / தடை)', 'போதகம் (வழிகாட்டல்)', 'காரகம் (காரிய சித்தி)', 'வேதகம் (இடைஞ்சல்)']
// பகை புக்தி (தசை → புக்தி)
export const ENEMY_BHUKTI = { Saturn: 'Mars', Rahu: 'Mercury', Sun: 'Venus', Moon: 'Jupiter', Venus: 'Sun', Ketu: 'Saturn', Mercury: 'Rahu' }
// பாவப்படி பலம் / நன்மை (நூல்)
const STRONG_HOUSE = { 1: ['Mercury', 'Jupiter'], 4: ['Venus', 'Moon'], 7: ['Saturn', 'Rahu'], 10: ['Sun', 'Mars'] }
const GOOD_HOUSE = { 6: ['Venus', 'Moon', 'Ketu', 'Mars'], 7: ['Rahu', 'Ketu', 'Sun', 'Saturn'], 8: ['Sun', 'Jupiter', 'Saturn'], 10: ['Rahu', 'Ketu', 'Jupiter', 'Venus', 'Sun'] }
// நித்ய தசை மீதி → கிரகம் (மீதி 0 = 9)
const NITYA = ['Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury', 'Ketu', 'Venus']
const NITYA_TONE = { Sun: 'mid', Moon: 'good', Mars: 'bad', Rahu: 'bad', Jupiter: 'good', Saturn: 'bad', Mercury: 'good', Ketu: 'bad', Venus: 'good' }
const cnt = (a, b) => ((b - a + 27) % 27) + 1

/** Chart notes from the 1934 book. `N` names a planet. Returns null without a lagna. */
export function vidhiNotes(chart, at = new Date()) {
  if (!Number.isInteger(chart?.ascSign) || !chart.positions) return null
  const c = makeCtx(chart)
  const asc = chart.ascSign
  const star = (p) => c.nak(p)
  const moonN = star('Moon')
  const out = { moon: [], vedhai: [], rasi: null, strong: [], dasa: null, karaka: null, avoidStars: [] }
  // சந்திரன்
  if (c.waning && [0, 9, 17, 18].includes(moonN)) out.moon.push(['bad', 'தேய்பிறைச் சந்திரன் அசுவினி / மகம் / கேட்டை / மூலத்தில் – நூல்படி சந்திர பலம் குறைவு; மனம், தாய் வழி கவனம்.'])
  if (c.waning === false && [0, 9, 17, 18].includes(moonN)) out.moon.push(['mid', 'கண்டாந்த நட்சத்திரம், ஆனால் வளர்பிறை – கெடுதல் குறையும்.'])
  if (moonN >= 0) out.avoidStars = [15, 16, 17].map((k) => (moonN + k) % 27) // 16, 17, 18-வது நட்சத்திரம்
  // நட்சத்திர வேதை
  for (const p of PL) {
    const from = star(p)
    if (from < 0 || !VEDHAI[p]) continue
    const hit = PL.filter((q) => q !== p && star(q) >= 0 && VEDHAI[p].includes(cnt(from, star(q))))
    if (hit.length) out.vedhai.push([p, hit, cnt(from, star(hit[0]))])
  }
  // ராசி வேதை
  const vs = rasiVedhai(asc)
  out.rasi = { signs: vs, mal: PL.filter((p) => MAL.includes(p) && vs.includes(c.sign(p))) }
  // பலம்
  for (const [h, ps] of Object.entries(STRONG_HOUSE)) for (const p of ps) if (c.house(p) === +h) out.strong.push(['good', p, `${h}-ல் வலிமை`])
  for (const [h, ps] of Object.entries(GOOD_HOUSE)) for (const p of ps) if (c.house(p) === +h && !out.strong.some((s) => s[1] === p)) out.strong.push(['good', p, `${h}-ல் நன்மை தரும் அமர்வு`])
  for (const p of ['Rahu', 'Ketu']) if (RK_STRONG[p].includes(c.sign(p))) out.strong.push(['good', p, 'இந்த ராசியில் பலம்'])
  // காரகர்: இரவுப் பிறப்பில் சனி = தந்தை, சந்திரன் = தாய்
  const sunH = c.house('Sun')
  const night = Number.isInteger(sunH) ? sunH <= 6 : null
  out.karaka = night == null ? null : night ? 'இரவுப் பிறப்பு: தந்தைக்குச் சனி, தாய்க்குச் சந்திரன் காரகர்.' : 'பகல் பிறப்பு: தந்தைக்குச் சூரியன், தாய்க்குச் சுக்கிரன் காரகர் (இரவில் சனி / சந்திரன்).'
  // நடப்பு தசை
  const cur = chart.dasa ? currentPeriod(chart.dasa, at) : null
  if (cur) {
    const rel = (PBKV[cur.dasa] || []).map(([q, h], i) => ({ kind: PBKV_NAMES[i], q, h, here: c.from(cur.dasa, q) === h }))
    out.dasa = { ...cur, enemy: ENEMY_BHUKTI[cur.dasa] === cur.bhukti, rel }
  }
  // லக்ன தசை: லக்ன ராசியில் மீதி பாகை = வருடம்
  const ad = chart.ascDetails?.degreeInSign
  if (Number.isFinite(ad)) out.lagnaDasa = 30 - ad
  return out
}

/** நித்ய தசை for a day: (சூரிய நட். → தின நட்.) × 2 + (ஜன்ம நட். → தின நட்.) + (ஞாயிறு → கிழமை), 9-ஆல் மீதி. */
export function nityaDasa(chart, today) {
  const sunN = makeCtx(chart).nak('Sun'), moonN = chart.panchang?.nakshatra
  if (!today || sunN < 0 || !Number.isInteger(moonN) || !Number.isInteger(today.nakshatra)) return null
  const r = (cnt(sunN, today.nakshatra) * 2 + cnt(moonN, today.nakshatra) + today.weekday + 1) % 9
  const p = NITYA[r]
  return { planet: p, tone: NITYA_TONE[p], rem: r || 9 }
}
