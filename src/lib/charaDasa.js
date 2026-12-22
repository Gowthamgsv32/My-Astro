// ஜைமினி சர தசை (ராசி தசை) – கே.என். ராவ் முறை (பரவலாகப் பயன்படுவது).
//  • தொடக்கம் லக்ன ராசி. லக்னத்துக்கு 9-ம் ராசி மேஷம், ரிஷபம், மிதுனம், துலாம், விருச்சிகம், தனுசு
//    என்றால் தசைகள் நேர் வரிசை; மற்றவை என்றால் தலைகீழ் வரிசை.
//  • ஒவ்வொரு ராசிக்கும் ஆண்டு: ராசியிலிருந்து அதன் அதிபதி வரை எண்ணி (நேர் குழு ராசிக்கு முன்னோக்கி,
//    மற்றவைக்குப் பின்னோக்கி) 1 கழிக்கவும்; அதிபதி அதே ராசியில் = 12 ஆண்டு; உச்சம் +1, நீசம் −1.
//  • விருச்சிகம் (செவ்வாய் / கேது), கும்பம் (சனி / ராகு): பலமான அதிபதி.
//  • புக்தி: தசா ஆண்டை 12 சம பங்காக; தசா ராசிக்கு அடுத்த ராசியிலிருந்து தொடங்கி தசா ராசியே கடைசி.
//  • இரண்டாம் சுற்று: 12 − முதல் சுற்று ஆண்டு.
// Cross-checked against open-source descriptions; calculation schools differ, so dates may vary slightly.
import { DASA_YEAR_DAYS } from './dasa.js'

const YEAR_MS = DASA_YEAR_DAYS * 86400000
const mod = (x, m = 12) => ((x % m) + m) % m
const LORD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter']
const DIRECT = [0, 1, 2, 6, 7, 8] // மேஷம், ரிஷபம், மிதுனம், துலாம், விருச்சிகம், தனுசு
const EXALT = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6, Rahu: 1, Ketu: 7 }
const ALL = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu']

/** The lord used for a sign: Scorpio / Aquarius take the stronger of their two lords. */
export function signLord(chart, s) {
  const sg = (p) => chart.positions[p]?.sign
  const pair = s === 7 ? ['Mars', 'Ketu'] : s === 10 ? ['Saturn', 'Rahu'] : null
  if (!pair) return LORD[s]
  const [a, b] = pair
  if (sg(a) === s && sg(b) !== s) return b
  if (sg(b) === s && sg(a) !== s) return a
  const company = (p) => ALL.filter((q) => q !== p && sg(q) === sg(p)).length
  if (company(a) !== company(b)) return company(a) > company(b) ? a : b
  if ((EXALT[a] === sg(a)) !== (EXALT[b] === sg(b))) return EXALT[a] === sg(a) ? a : b
  const deg = (p) => (chart.positions[p]?.longitude ?? 0) % 30
  return deg(a) >= deg(b) ? a : b
}

/** Years of one sign's dasa (first cycle). */
export function signYears(chart, s) {
  const lord = signLord(chart, s)
  const ls = chart.positions[lord]?.sign
  if (!Number.isInteger(ls)) return 0
  if (ls === s) return 12
  const n = DIRECT.includes(s) ? mod(ls - s) + 1 : mod(s - ls) + 1
  let y = n - 1
  if (EXALT[lord] === ls) y += 1
  if (mod(EXALT[lord] + 6) === ls) y -= 1
  return Math.max(1, Math.min(12, y))
}

/** சர தசை from birth to ~age 100: [{ sign, years, start, end, subs: [{ sign, start, end }] }]. */
export function charaDasa(chart) {
  const asc = chart?.ascSign
  if (!Number.isInteger(asc) || !chart.utc || !chart.positions) return null
  const forward = DIRECT.includes(mod(asc + 8))
  const order = Array.from({ length: 12 }, (_, i) => mod(asc + (forward ? i : -i)))
  const first = Object.fromEntries(order.map((s) => [s, signYears(chart, s)]))
  const birth = +new Date(chart.utc)
  const limit = birth + 100 * 365.25 * 86400000
  const out = []
  let t = birth
  for (let cycle = 0; cycle < 3 && t < limit; cycle++) {
    for (const s of order) {
      const years = cycle === 0 ? first[s] : cycle === 1 ? 12 - first[s] : first[s]
      if (years <= 0) continue
      const len = years * YEAR_MS
      const dir = DIRECT.includes(s) ? 1 : -1
      const subs = Array.from({ length: 12 }, (_, k) => {
        const sub = mod(s + dir * (k + 1))
        return { sign: sub, start: new Date(t + (k * len) / 12).toISOString(), end: new Date(t + ((k + 1) * len) / 12).toISOString() }
      })
      out.push({ sign: s, years, cycle: cycle + 1, start: new Date(t).toISOString(), end: new Date(t + len).toISOString(), subs })
      t += len
      if (t >= limit) break
    }
  }
  return { forward, list: out }
}

/** ஜைமினி ராசி பார்வை: சரம் → ஸ்திரம் (அடுத்தது தவிர), ஸ்திரம் → சரம் (முந்தையது தவிர), உபயம் → மற்ற உபயம். */
export function rasiAspects(s) {
  const kind = s % 3
  if (kind === 2) return [2, 5, 8, 11].filter((x) => x !== s)
  if (kind === 0) return [1, 4, 7, 10].filter((x) => x !== mod(s + 1))
  return [0, 3, 6, 9].filter((x) => x !== mod(s - 1))
}

export const HOUSE_THEME = [
  'உடல், மனநிலை, சுயமுயற்சி, புதிய தொடக்கம்',
  'பணம், குடும்பம், பேச்சு, உணவு',
  'தைரியம், இளைய உடன்பிறப்பு, சிறு பயணம், எழுத்து / ஊடகம்',
  'தாய், வீடு, வாகனம், கல்வி, மன அமைதி',
  'குழந்தை, அறிவு, மந்திரம் / வழிபாடு, பதவி உயர்வு',
  'போட்டி, கடன், நோய், வேலைக்காரர் / பணியாளர் நிலை',
  'திருமணம், வாழ்க்கைத் துணை, கூட்டாளி, வியாபாரம்',
  'திடீர் மாற்றம், மறைபொருள், ஆராய்ச்சி, உடல் கவனம்',
  'தந்தை, குரு, பாக்கியம், தூரப் பயணம், தர்மம்',
  'தொழில், பதவி, கர்மம், சமூக மதிப்பு',
  'லாபம், வருமானம், மூத்த உடன்பிறப்பு, ஆசைகள் நிறைவேறல்',
  'செலவு, வெளிநாடு / வெளியூர், தூக்கம், ஆன்மிகம்',
]
