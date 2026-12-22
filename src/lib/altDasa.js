// மாற்று தசா முறைகள்: யோகினி தசை (36 ஆண்டு) and அஷ்டோத்தரி தசை (108 ஆண்டு).
// Classical Parashara rules (checked against open-source references); palan wording is our own.
import { DASA_YEAR_DAYS } from './dasa.js'

const NAK = 360 / 27
const YEAR_MS = DASA_YEAR_DAYS * 86400000

export const YOGINI = [
  { name: 'மங்களா', lord: 'Moon', years: 1, good: true, palan: 'மங்களம், மன அமைதி, குடும்ப மகிழ்ச்சி, நல்ல செய்திகள்' },
  { name: 'பிங்களா', lord: 'Sun', years: 2, good: false, palan: 'அலைச்சல், உடல் சூடு, மேலதிகாரியுடன் கருத்து வேறுபாடு – பொறுமை தேவை' },
  { name: 'தான்யா', lord: 'Jupiter', years: 3, good: true, palan: 'தன வரவு, தானியச் செழிப்பு, ஆன்மிக ஈடுபாடு, பெரியோர் ஆசி' },
  { name: 'பிராமரி', lord: 'Mars', years: 4, good: false, palan: 'அலைச்சல், இடமாற்றம், கோபம், வழக்கு / வாக்குவாதம் – கவனம் தேவை' },
  { name: 'பத்ரிகா', lord: 'Mercury', years: 5, good: true, palan: 'நல்ல நண்பர்கள், கல்வி, வியாபார வளர்ச்சி, சுப காரியங்கள்' },
  { name: 'உல்கா', lord: 'Saturn', years: 6, good: false, palan: 'உழைப்பு அதிகம், பணச் சுமை, உடல் சோர்வு – சனி வழிபாடு நல்லது' },
  { name: 'சித்தா', lord: 'Venus', years: 7, good: true, palan: 'காரிய சித்தி, சுகம், வாகனம், திருமணம் / கலை வெற்றி' },
  { name: 'சங்கடா', lord: 'Rahu', years: 8, good: false, palan: 'எதிர்பாராத சங்கடங்கள், மனக் குழப்பம் – துர்க்கை வழிபாடு, நிதானம் தேவை' },
]

// அஷ்டோத்தரி: திருவாதிரை முதல் நட்சத்திரக் குழுக்கள் (அபிஜித் உத்திராடம் – திருவோணம் இடையில் அடங்கும்)
export const ASHTOTTARI = [
  { lord: 'Sun', years: 6, from: 5, count: 4 },
  { lord: 'Moon', years: 15, from: 9, count: 3 },
  { lord: 'Mars', years: 8, from: 12, count: 4 },
  { lord: 'Mercury', years: 17, from: 16, count: 3 },
  { lord: 'Saturn', years: 10, from: 19, count: 3 },
  { lord: 'Jupiter', years: 19, from: 22, count: 3 },
  { lord: 'Rahu', years: 12, from: 25, count: 4 },
  { lord: 'Venus', years: 21, from: 2, count: 3 },
]

function build(list, total, first, elapsed, birthMs) {
  let start = birthMs - elapsed * list[first].years * YEAR_MS
  const out = []
  for (let i = 0; i < list.length; i++) {
    const m = list[(first + i) % list.length]
    const subs = []
    let b = start
    for (let j = 0; j < list.length; j++) {
      const s = list[(first + i + j) % list.length]
      const len = (m.years * s.years / total) * YEAR_MS
      subs.push({ ...s, start: new Date(b).toISOString(), end: new Date(b + len).toISOString() })
      b += len
    }
    const end = start + m.years * YEAR_MS
    out.push({ ...m, start: new Date(start).toISOString(), end: new Date(end).toISOString(), subs })
    start = end
  }
  // 36 / 108 ஆண்டுக்குப் பின் சுழற்சி மீண்டும் தொடங்கும்: 100 வயது வரை நீட்டி
  while (+new Date(out[out.length - 1].end) < birthMs + 100 * 365.25 * 86400000) {
    const prev = out[out.length - list.length]
    const shift = total * YEAR_MS
    out.push({ ...prev, start: new Date(+new Date(prev.start) + shift).toISOString(), end: new Date(+new Date(prev.end) + shift).toISOString(),
      subs: prev.subs.map((s) => ({ ...s, start: new Date(+new Date(s.start) + shift).toISOString(), end: new Date(+new Date(s.end) + shift).toISOString() })) })
  }
  return out
}

/** யோகினி தசை: (ஜன்ம நட்சத்திர எண் + 3) ÷ 8 மீதி → தொடங்கும் யோகினி (0 → சங்கடா). */
export function yoginiDasa(moonLon, birthUtc) {
  const n = Math.floor(moonLon / NAK) % 27
  const first = (n + 1 + 3 - 1) % 8
  const elapsed = (moonLon % NAK) / NAK
  return { first, elapsed, list: build(YOGINI, 36, first, elapsed, +new Date(birthUtc)) }
}

/** அஷ்டோத்தரி தசை: நட்சத்திரக் குழுவில் சந்திரன் கடந்த பகுதியின் விகிதப்படி இருப்பு. */
export function ashtottariDasa(moonLon, birthUtc) {
  let gi = 0, elapsed = 0
  for (let i = 0; i < ASHTOTTARI.length; i++) {
    const g = ASHTOTTARI[i]
    const from = g.from * NAK, span = g.count * NAK
    const into = (((moonLon - from) % 360) + 360) % 360
    if (into < span) { gi = i; elapsed = into / span; break }
  }
  return { first: gi, elapsed, list: build(ASHTOTTARI, 108, gi, elapsed, +new Date(birthUtc)) }
}

/**
 * அஷ்டோத்தரி பொருந்துமா (பராசரர்): ராகு லக்னத்தில் இல்லாமல் லக்னாதிபதிக்குக் கேந்திர / திரிகோணத்தில்,
 * அல்லது கிருஷ்ண பட்சப் பகல் பிறப்பு / சுக்ல பட்ச இரவுப் பிறப்பு.
 */
export function ashtottariApplies(chart) {
  const LORD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter']
  const sg = (p) => chart.positions?.[p]?.sign
  const why = []
  const asc = chart.ascSign
  if (Number.isInteger(asc) && Number.isInteger(sg('Rahu'))) {
    const fromLord = ((sg('Rahu') - sg(LORD[asc]) + 12) % 12) + 1
    if (sg('Rahu') !== asc && [1, 4, 5, 7, 9, 10].includes(fromLord)) why.push(`ராகு லக்னாதிபதிக்கு ${fromLord}-ல் (கேந்திர / திரிகோணம்)`)
  }
  const t = chart.panchang?.tithi, dj = chart.panchang?.dayJd
  if (Number.isInteger(t) && dj?.rise != null && dj?.set != null && dj.birth != null) {
    const day = dj.birth >= dj.rise && dj.birth < dj.set
    if (day && t >= 15) why.push('கிருஷ்ண பட்சத்தில் பகல் பிறப்பு')
    if (!day && t < 15) why.push('சுக்ல பட்சத்தில் இரவுப் பிறப்பு')
  }
  return why
}

/** The running maha and sub period at a date. */
export function runningAt(list, at = Date.now()) {
  const m = list.find((x) => +new Date(x.start) <= at && at < +new Date(x.end))
  const s = m?.subs.find((x) => +new Date(x.start) <= at && at < +new Date(x.end))
  return { m, s }
}
