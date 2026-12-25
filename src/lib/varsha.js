// வருஷ பலன் (தாஜிக / வர்ஷபல்): வருஷ லக்னம், முந்தா, பஞ்சாதிகாரிகள், ஆண்டு அதிபதி, முத்த தசை.
// Classical Tajaka rules (Tajika Neelakanthi), code and Tamil text written afresh.
import { calculateChart, sunReturn } from './astro.js'
import { SIGN_LORDS } from './tables.js'

const mod = (x, m = 12) => ((x % m) + m) % m
const EXALT = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 }
const OWN = { Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5], Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10] }
const FRIEND = { Sun: ['Moon', 'Mars', 'Jupiter'], Moon: ['Sun', 'Mercury'], Mars: ['Sun', 'Moon', 'Jupiter'], Mercury: ['Sun', 'Venus'], Jupiter: ['Sun', 'Moon', 'Mars'], Venus: ['Mercury', 'Saturn'], Saturn: ['Mercury', 'Venus'] }
const ENEMY = { Sun: ['Venus', 'Saturn'], Moon: [], Mars: ['Mercury'], Mercury: ['Moon'], Jupiter: ['Mercury', 'Venus'], Venus: ['Sun', 'Moon'], Saturn: ['Sun', 'Moon', 'Mars'] }
// த்ரிராசிபதி: வருஷ லக்ன ராசிக்கு – பகல் / இரவு வருஷப் பிறப்பு
const TRI_DAY = ['Sun', 'Venus', 'Saturn', 'Venus', 'Jupiter', 'Moon', 'Mercury', 'Mars', 'Saturn', 'Mars', 'Jupiter', 'Moon']
const TRI_NIGHT = ['Jupiter', 'Moon', 'Mercury', 'Mars', 'Sun', 'Venus', 'Saturn', 'Venus', 'Saturn', 'Moon', 'Mercury', 'Mars']
// முத்த தசை: விம்சோத்தரி வரிசை 360 நாட்களில்
export const MUDDA = [['Sun', 18], ['Moon', 30], ['Mars', 21], ['Rahu', 54], ['Jupiter', 48], ['Saturn', 57], ['Mercury', 51], ['Ketu', 21], ['Venus', 60]]
const MUDDA_FROM = ['Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury', 'Ketu'] // remainder 0..8

export const MUNTHA_PALAN = {
  1: ['g', 'உடல் நலம், தன்னம்பிக்கை, புதிய முயற்சிகளில் வெற்றி, மதிப்பு உயரும்.'],
  2: ['g', 'பண வரவு, குடும்ப மகிழ்ச்சி, பேச்சால் ஆதாயம்.'],
  3: ['g', 'தைரியம், உடன்பிறப்பு உதவி, சிறு பயணங்கள், முயற்சியில் வெற்றி.'],
  4: ['b', 'வீடு, தாய், வாகனம் தொடர்பான கவலை; மன அமைதிக்குக் கவனம்.'],
  5: ['g', 'அறிவு, குழந்தைகள் மகிழ்ச்சி, கல்வி, இஷ்ட தெய்வ அருள்.'],
  6: ['b', 'போட்டி, கடன், உடல் நலத்தில் கவனம்; வாக்குவாதம் தவிர்க்கவும்.'],
  7: ['b', 'துணை / கூட்டாளியுடன் கருத்து வேறுபாடு; பயணத்தில் கவனம்.'],
  8: ['b', 'உடல் நலம், எதிர்பாராத செலவு, மன அழுத்தம் – பொறுமை தேவை.'],
  9: ['g', 'அதிர்ஷ்டம், தந்தை / பெரியோர் ஆசி, தல யாத்திரை, தர்மச் செயல்.'],
  10: ['g', 'தொழிலில் உயர்வு, பதவி, அரசு அனுகூலம், புகழ்.'],
  11: ['g', 'பெரிய லாபம், ஆசைகள் நிறைவேறும், நண்பர் உதவி.'],
  12: ['b', 'செலவு, அலைச்சல், தூக்கக் குறைவு; வெளியூர் / வெளிநாட்டு தொடர்பு.'],
}
export const LORD_HOUSE = {
  1: 'உடல் நலம், சுய முயற்சி, மதிப்பு', 2: 'பணம், குடும்பம்', 3: 'தைரியம், உடன்பிறப்பு, பயணம்', 4: 'வீடு, வாகனம், தாய்',
  5: 'குழந்தைகள், கல்வி, அறிவு', 6: 'போட்டி, கடன், உடல் நலக் கவனம்', 7: 'திருமணம், கூட்டாளி', 8: 'எதிர்பாராத மாற்றம் – கவனம்',
  9: 'அதிர்ஷ்டம், ஆன்மிகம்', 10: 'தொழில், பதவி', 11: 'லாபம், ஆசை நிறைவு', 12: 'செலவு, வெளியூர்',
}

/** a planet's dignity + house score in the annual chart (simple, for choosing the year lord) */
function strength(p, ch) {
  const s = ch.positions[p]?.sign, h = mod(s - ch.ascSign) + 1, L = SIGN_LORDS[s]
  let v = EXALT[p] === s ? 5 : mod(EXALT[p] + 6) === s ? -1 : OWN[p]?.includes(s) ? 4 : FRIEND[p]?.includes(L) ? 2 : ENEMY[p]?.includes(L) ? 0 : 1
  v += [1, 4, 7, 10].includes(h) ? 2 : [5, 9].includes(h) ? 1 : [6, 8, 12].includes(h) ? -2 : 0
  return v
}
// தாஜிகப் பார்வை: நட்பு (3, 5, 9, 11) / பகை (1, 4, 7, 10); 2, 6, 8, 12 பார்வை இல்லை
const aspectKind = (h) => ([3, 5, 9, 11].includes(h) ? 'f' : [1, 4, 7, 10].includes(h) ? 'e' : null)

function localParts(date, tz) {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
  const o = Object.fromEntries(f.formatToParts(date).map((x) => [x.type, x.value]))
  return { date: `${o.year}-${o.month}-${o.day}`, time: `${o.hour}:${o.minute}` }
}

/** வருஷ பலன் for completed age `age` (default: the year running now). place = {lat, lon, tz}. */
export async function varshaphal(chart, place, age = null) {
  if (!chart?.utc || !Number.isInteger(chart.ascSign) || !place) return null
  const birth = new Date(chart.utc)
  const yrs = (Date.now() - birth.getTime()) / (365.2564 * 86400000)
  const a = age ?? Math.max(0, Math.floor(yrs))
  const near = new Date(birth.getTime() + a * 365.2564 * 86400000)
  const at = await sunReturn(chart.positions.Sun.longitude, near)
  const lp = localParts(at, place.tz)
  const v = await calculateChart({ ...lp, tz: place.tz, lat: place.lat, lon: place.lon })
  const asc = v.ascSign, H = (p) => mod(v.positions[p].sign - asc) + 1
  const day = H('Sun') >= 7 // சூரியன் அடிவானத்துக்கு மேல் = பகல் வருஷப் பிறப்பு
  const muntha = mod(chart.ascSign + a)
  const off = [
    ['முந்தா அதிபதி', SIGN_LORDS[muntha]],
    ['ஜன்ம லக்னாதிபதி', SIGN_LORDS[chart.ascSign]],
    ['வருஷ லக்னாதிபதி', SIGN_LORDS[asc]],
    ['த்ரிராசிபதி', (day ? TRI_DAY : TRI_NIGHT)[asc]],
    [day ? 'தினபதி (சூரிய ராசி அதிபதி)' : 'ராத்திரிபதி (சந்திர ராசி அதிபதி)', SIGN_LORDS[v.positions[day ? 'Sun' : 'Moon'].sign]],
  ].map(([role, p]) => ({ role, p, house: H(p), score: strength(p, v), aspect: aspectKind(H(p)), aspects: !!aspectKind(H(p)) }))
  const pool = off.filter((o) => o.p !== 'Moon')
  // நட்புப் பார்வை உள்ளவர் முதலில், இல்லையெனில் பகைப் பார்வை, இல்லையெனில் அனைவரும்; அதில் அதிக பலம்
  const tier = ['f', 'e'].map((k) => pool.filter((o) => o.aspect === k)).find((x) => x.length) || pool
  const pick = [...tier].sort((x, y) => y.score - x.score)[0]
  // முத்த தசை
  const nak = Math.floor(chart.positions.Moon.longitude / (360 / 27)) + 1
  const first = MUDDA_FROM[mod(nak + a - 2, 9)]
  const i0 = MUDDA.findIndex(([p]) => p === first)
  // முதல் தசைக்கு பிறப்பு நட்சத்திர இருப்பு விகிதம்; மீதி ஆண்டு இறுதியில் அதே கிரகத்துக்கு
  const span = 360 / 27, left = 1 - (chart.positions.Moon.longitude % span) / span
  const DAY = 86400000 * (365.2564 / 360)
  let t = at.getTime()
  const mudda = Array.from({ length: 10 }, (_, k) => {
    const [p, d] = MUDDA[(i0 + k) % 9]
    const len = k === 0 ? d * left : k === 9 ? d * (1 - left) : d
    const s = t; t += len * DAY
    return { p, start: new Date(s).toISOString(), end: new Date(t).toISOString(), part: k === 0 ? 'balance' : k === 9 ? 'rest' : null }
  }).filter((m) => m.end > m.start)
  return { age: a, at: at.toISOString(), local: lp, chart: v, day, muntha, munthaHouse: mod(muntha - asc) + 1, off, lord: pick?.p, lordHouse: pick?.house, mudda }
}
