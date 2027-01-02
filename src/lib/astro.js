import { CalculationFlag, HouseSystem, LunarPoint, Planet, RiseTransitFlag, SiderealMode, SwissEphemeris } from '@swisseph/browser'
import { computeDasa } from './dasa.js'
import { computePanchang } from './panchang.js'
import { formatOffset, localToUtc, localToUtcWithOffset, offsetMinutesAt, parseOffset } from './time.js'

export const planets = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu']
export const names = {
  Sun: 'சூரியன்', Moon: 'சந்திரன்', Mars: 'செவ்வாய்', Mercury: 'புதன்', Jupiter: 'குரு',
  Venus: 'சுக்கிரன்', Saturn: 'சனி', Rahu: 'ராகு', Ketu: 'கேது',
}
export const shortNames = {
  Sun: 'சூ', Moon: 'சந்', Mars: 'செவ்', Mercury: 'பு', Jupiter: 'குரு',
  Venus: 'சுக்', Saturn: 'சனி', Rahu: 'ரா', Ketu: 'கே',
}
export const signs = ['மேஷம்', 'ரிஷபம்', 'மிதுனம்', 'கடகம்', 'சிம்மம்', 'கன்னி', 'துலாம்', 'விருச்சிகம்', 'தனுசு', 'மகரம்', 'கும்பம்', 'மீனம்']
export const nakshatras = ['அசுவினி', 'பரணி', 'கார்த்திகை', 'ரோகிணி', 'மிருகசீரிடம்', 'திருவாதிரை', 'புனர்பூசம்', 'பூசம்', 'ஆயில்யம்', 'மகம்', 'பூரம்', 'உத்திரம்', 'அஸ்தம்', 'சித்திரை', 'சுவாதி', 'விசாகம்', 'அனுஷம்', 'கேட்டை', 'மூலம்', 'பூராடம்', 'உத்திராடம்', 'திருவோணம்', 'அவிட்டம்', 'சதயம்', 'பூரட்டாதி', 'உத்திரட்டாதி', 'ரேவதி']

const mod = (n, m = 360) => ((n % m) + m) % m

/**
 * Ayanamsa choices. Both follow the Lahiri (Chitra-paksha) precession; திருக்கணிதம் (Drik)
 * is 7′12″ (0.12°) less, as printed by Tamil திருக்கணித ஜாதக software
 * (e.g. 23°44′02″ against Lahiri 23°51′14″ on 09-10-1999).
 */
export const AYANAMSAS = {
  lahiri: { offset: 0, ta: 'லஹிரி (Prokerala)', en: 'Lahiri (Prokerala)' },
  drik: { offset: -0.12, ta: 'திருக்கணிதம் (Drik)', en: 'Thirukanitham (Drik)' },
}
const AYA_KEY = 'astro.ayanamsa'
let ayanamsaKey = (() => {
  try { const k = globalThis.localStorage?.getItem(AYA_KEY); return AYANAMSAS[k] ? k : 'lahiri' } catch { return 'lahiri' }
})()
export const getAyanamsaKey = () => ayanamsaKey
export function setAyanamsaKey(k) {
  if (!AYANAMSAS[k]) return
  ayanamsaKey = k
  try { globalThis.localStorage?.setItem(AYA_KEY, k) } catch { /* storage unavailable */ }
}
const ayanamsaAt = (swe, jd) => swe.getAyanamsa(jd) + AYANAMSAS[ayanamsaKey].offset

// Swiss Ephemeris compiled to WebAssembly, loaded once on first use. No server needed.
let swePromise = null
function getSwe() {
  swePromise ??= (async () => {
    const swe = new SwissEphemeris()
    await swe.init()
    swe.setSiderealMode(SiderealMode.Lahiri)
    return swe
  })().catch((e) => { swePromise = null; throw e })
  return swePromise
}

/** Navamsa (D9) sign: movable signs start from themselves, fixed from the 9th, dual from the 5th. */
export function navamsa(x) {
  const sign = Math.floor(x / 30)
  const part = Math.floor((x % 30) / (30 / 9))
  const start = sign % 3 === 0 ? sign : sign % 3 === 1 ? (sign + 8) % 12 : (sign + 4) % 12
  return (start + part) % 12
}

/** Position details for a sidereal longitude (sign, degree, nakshatra, pada, navamsa). */
export function position(x, speed = 0) {
  const n = Math.floor(x / (360 / 27)) % 27
  const p = Math.floor((x % (360 / 27)) / (360 / 108)) + 1
  return {
    longitude: x, sign: Math.floor(x / 30), degreeInSign: x % 30,
    nakshatra: nakshatras[n], pada: Math.min(4, p), navamsaSign: navamsa(x), speed,
  }
}

/**
 * Birth input → UTC instant. Uses the IANA time zone `tz` when given (historical
 * offsets and DST handled), otherwise the fixed `offset` like '+05:30'.
 */
function parseInput({ date, time, tz, offset, lat, lon }) {
  if (!date || !time || !Number.isFinite(+lat) || !Number.isFinite(+lon) || Math.abs(+lat) > 90 || Math.abs(+lon) > 180)
    throw Error('Valid date, time, latitude and longitude are required.')
  let utc, zone
  if (tz) {
    utc = localToUtc(date, time, tz)
    zone = tz
  } else {
    const minutes = parseOffset(offset || '+05:30')
    if (minutes == null) throw Error('UTC offset format must be +05:30.')
    utc = localToUtcWithOffset(date, time, minutes)
    zone = minutes
  }
  if (Number.isNaN(+utc)) throw Error('Invalid birth date/time.')
  const offsetMin = typeof zone === 'number' ? zone : offsetMinutesAt(zone, utc)
  return { utc, lat: +lat, lon: +lon, zone, offset: formatOffset(offsetMin) }
}

/** Sidereal longitude = apparent tropical longitude − mean ayanamsa (Lahiri, or திருக்கணிதம் when chosen). */
export function makeSidereal(swe) {
  const flags = CalculationFlag.MoshierEphemeris | CalculationFlag.Speed
  return (jd, body) => {
    const r = swe.calculatePosition(jd, body, flags)
    return { longitude: mod(r.longitude - ayanamsaAt(swe, jd)), speed: r.longitudeSpeed }
  }
}

const BODIES = {
  Sun: Planet.Sun, Moon: Planet.Moon, Mars: Planet.Mars, Mercury: Planet.Mercury,
  Jupiter: Planet.Jupiter, Venus: Planet.Venus, Saturn: Planet.Saturn, Rahu: LunarPoint.MeanNode,
}

/**
 * மாந்தி (குளிகன்): the ascendant at the start of Saturn's eighth of the day (birth by day) or of the
 * night (birth by night). By day the eighths are ruled from the weekday lord on; by night from the
 * 5th lord from it. Returns position() of that longitude, or null without sunrise / sunset.
 */
function mandhiAt(swe, panchang, lat, lon, aya, lordDay = 6) {
  const { rise, set, next, birth } = panchang.dayJd || {}
  if (rise == null || set == null || next == null) return null
  const w = panchang.weekday
  const day = birth < set
  const start = day ? rise : set
  const part = ((day ? set - rise : next - set) / 8)
  const idx = day ? mod(lordDay - w, 7) : mod(lordDay - (w + 4), 7)
  const jd = start + idx * part
  const l = mod(swe.calculateHouses(jd, lat, lon, HouseSystem.Placidus).ascendant - aya)
  return { ...position(l), jd, byDay: day }
}

/**
 * Automatic chart, calculated in the browser with Swiss Ephemeris (WebAssembly):
 * Lahiri sidereal (true positions − mean ayanamsa), Moshier ephemeris, mean
 * Rahu/Ketu, Placidus ascendant and whole-sign houses, plus panchang and dasa.
 */
export async function calculateChart(input) {
  const { utc, lat, lon, zone, offset } = parseInput(input)
  const swe = await getSwe()
  const jd = swe.dateToJulianDay(utc)
  // Indian-ephemeris convention: apparent (true) tropical longitude minus the mean
  // Lahiri ayanamsa. This matches Prokerala-style results (e.g. dasa start dates).
  const aya = ayanamsaAt(swe, jd)
  const ayaKey = ayanamsaKey
  const sidereal = makeSidereal(swe)

  const positions = {}
  for (const [name, body] of Object.entries(BODIES)) {
    const r = sidereal(jd, body)
    positions[name] = position(r.longitude, r.speed)
  }
  positions.Ketu = position(mod(positions.Rahu.longitude + 180), positions.Rahu.speed)

  const asc = mod(swe.calculateHouses(jd, lat, lon, HouseSystem.Placidus).ascendant - aya)
  const ascSign = Math.floor(asc / 30)
  for (const p of Object.values(positions)) p.house = mod(p.sign - ascSign, 12) + 1

  const panchang = computePanchang(swe, sidereal, { utc, lat, lon, zone, sunLon: positions.Sun.longitude, moonLon: positions.Moon.longitude })
  const dasa = computeDasa(positions.Moon.longitude, utc)
  const mandhi = mandhiAt(swe, panchang, lat, lon, aya)
  if (mandhi) mandhi.house = mod(mandhi.sign - ascSign, 12) + 1
  // கால வேளை உபகிரகங்கள் (மாந்தி போலவே, அந்தக் கிரகத்தின் 1/8 பகுதி தொடக்க லக்னம்)
  const kalaVela = {}
  for (const [name, lordDay] of [['Kala', 0], ['Mrityu', 2], ['ArthaPrahara', 3], ['Yamaghantaka', 4]]) {
    const x = mandhiAt(swe, panchang, lat, lon, aya, lordDay)
    if (x) kalaVela[name] = { ...x, house: mod(x.sign - ascSign, 12) + 1 }
  }

  return {
    asc, mandhi, kalaVela, ascSign, ascDetails: position(asc), ayanamsa: aya, ayanamsaKey: ayaKey, utc: utc.toISOString(), positions, panchang, dasa,
    timeZone: typeof zone === 'string' ? zone : null, utcOffset: offset,
    method: 'automatic', engine: `Swiss Ephemeris · ${AYANAMSAS[ayaKey].en}`,
    ephemerisSource: 'Swiss Ephemeris WebAssembly (Moshier) – calculated in your browser',
    houseSystem: 'Whole sign houses for rule matching; Placidus ascendant', nodeType: 'Mean Rahu / Ketu',
  }
}

export function manualChart(ascSign, manual) {
  const a = Number(ascSign)
  if (!Number.isInteger(a) || a < 0 || a > 11) throw Error('Select a valid ascendant sign.')
  return {
    asc: a * 30, ascSign: a, method: 'manual',
    positions: Object.fromEntries(planets.map((p) => {
      const sign = Number(manual[p])
      if (!Number.isInteger(sign) || sign < 0 || sign > 11) throw Error('Choose a sign for ' + p)
      return [p, { longitude: sign * 30, sign, house: mod(sign - a, 12) + 1 }]
    })),
  }
}

/**
 * Tithi, yoga, star and weekday at sunrise of a local date (YYYY-MM-DD) at a place.
 * `monthStart` is true when the Sun changed sign since the previous sunrise (தமிழ் மாதப் பிறப்பு, approx.).
 */
export async function panchangOnDate(dateStr, { lat = 13.0827, lon = 80.2707, timeZone, utcOffset } = {}) {
  const swe = await getSwe()
  const sidereal = makeSidereal(swe)
  const zone = timeZone || (parseOffset(utcOffset || '+05:30') ?? 330)
  const mid = typeof zone === 'number' ? localToUtcWithOffset(dateStr, '00:00', zone) : localToUtc(dateStr, '00:00', zone)
  const jd = swe.dateToJulianDay(mid)
  let rise = jd + 0.25
  try {
    rise = swe.calculateRiseTransitSet(jd, Planet.Sun, RiseTransitFlag.Rise, lon, lat, 0).time
  } catch { /* polar day/night: use 6 am */ }
  const sun = sidereal(rise, Planet.Sun).longitude
  const moon = sidereal(rise, Planet.Moon).longitude
  const prevSun = sidereal(rise - 1, Planet.Sun).longitude
  return {
    date: dateStr, weekday: new Date(dateStr + 'T00:00:00Z').getUTCDay(),
    tithi: Math.floor(mod(moon - sun) / 12), yoga: Math.floor(mod(sun + moon) / (360 / 27)),
    nakshatra: Math.floor(moon / (360 / 27)) % 27, sunSign: Math.floor(sun / 30),
    sunNak: Math.floor(sun / (360 / 27)) % 27, sunDeg: sun % 30, moonSign: Math.floor(moon / 30),
    monthStart: Math.floor(prevSun / 30) !== Math.floor(sun / 30),
    sunrise: new Date((rise - 2440587.5) * 86400000).toISOString(),
  }
}

/**
 * Transit (கோச்சார) mean Rahu on a date (noon UTC): sidereal longitude, sign,
 * nakshatra, and when Rahu entered this sign and leaves it (mean Rahu moves
 * backwards steadily, ~18 months per sign), found by bisection.
 */
export async function rahuTransit(dateStr) {
  const swe = await getSwe()
  const sidereal = makeSidereal(swe)
  const jd0 = swe.dateToJulianDay(new Date(dateStr + 'T12:00:00Z'))
  const lon = (jd) => sidereal(jd, LunarPoint.MeanNode).longitude
  const signAt = (jd) => Math.floor(lon(jd) / 30)
  const sign = signAt(jd0)
  const edge = (dir) => {
    let a = jd0, b = jd0
    do { a = b; b += dir * 30 } while (signAt(b) === sign && Math.abs(b - jd0) < 800)
    for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (signAt(m) === sign) a = m; else b = m }
    return new Date((b - 2440587.5) * 86400000).toISOString().slice(0, 10)
  }
  const l = lon(jd0)
  return {
    date: dateStr, longitude: l, sign, degree: l % 30,
    nakshatra: Math.floor(l / (360 / 27)) % 27,
    ketuSign: (sign + 6) % 12, entered: edge(-1), leaves: edge(1),
  }
}

/** Sidereal sign of transit Saturn on a date (noon UTC), for ஏழரை / அஷ்டமச் சனி checks. */
export async function saturnSignOn(dateStr) {
  const swe = await getSwe()
  const jd = swe.dateToJulianDay(new Date(dateStr + 'T12:00:00Z'))
  return Math.floor(makeSidereal(swe)(jd, Planet.Saturn).longitude / 30)
}

/**
 * Live கோச்சார positions at an instant (default now): sidereal sign, degree and
 * retrograde flag for the nine grahas, same ayanamsa and mean nodes as the chart.
 */
export async function transitAt(when = new Date()) {
  const swe = await getSwe()
  const jd = swe.dateToJulianDay(when)
  const sidereal = makeSidereal(swe)
  const out = {}
  for (const [name, body] of Object.entries(BODIES)) {
    const r = sidereal(jd, body)
    out[name] = { longitude: r.longitude, sign: Math.floor(r.longitude / 30), degree: r.longitude % 30, retro: r.speed < 0 }
  }
  const k = mod(out.Rahu.longitude + 180)
  out.Ketu = { longitude: k, sign: Math.floor(k / 30), degree: k % 30, retro: true }
  return { at: when.toISOString(), positions: out }
}

const NAK_SPAN = 360 / 27
const jdToIso = (jd) => new Date((jd - 2440587.5) * 86400000).toISOString()
// day-part (1..8 from sunrise) of ராகு காலம், எமகண்டம், குளிகை for Sun..Sat
const KALAM = { rahu: [8, 2, 7, 5, 6, 4, 3], yama: [5, 4, 3, 2, 1, 7, 6], kuligai: [7, 6, 5, 4, 3, 2, 1] }
// துர்முகூர்த்தம்: பகல் 15 முகூர்த்தங்களில் கிழமைக்கு உரியவை (ஞாயிறு முதல்); 'n7' = இரவின் 7-ம் முகூர்த்தம்.
const DURMUHURTA = [[14], [9, 12], [4, 'n7'], [8], [6, 12], [4, 9], [1, 2]]

/** First Julian day after jd0 where index(jd) changes (scan by `step` days, then bisect). */
function nextChange(index, jd0, step, maxDays) {
  const start = index(jd0)
  let a = jd0, b = jd0
  do { a = b; b += step } while (index(b) === start && b - jd0 < maxDays)
  if (index(b) === start) return null
  for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (index(m) === start) a = m; else b = m }
  return b
}

/**
 * Today's panchangam at a place, as the Hindu day (sunrise to sunrise) in that time zone:
 * Tamil date, weekday, tithi / star / yoga / karana now with their end times, sunrise,
 * sunset and ராகு காலம், எமகண்டம், குளிகை.
 */
export async function panchangNow({ lat = 13.0827, lon = 80.2707, timeZone } = {}, when = new Date()) {
  const swe = await getSwe()
  const sidereal = makeSidereal(swe)
  let zone = timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone
  if (!zone) zone = -when.getTimezoneOffset()
  const jd = swe.dateToJulianDay(when)
  const sun = (j) => sidereal(j, Planet.Sun).longitude
  const moon = (j) => sidereal(j, Planet.Moon).longitude
  const P = computePanchang(swe, sidereal, { utc: when, lat, lon, zone, sunLon: sun(jd), moonLon: moon(jd) })
  const mid = typeof zone === 'number' ? localToUtcWithOffset(P.hinduDate, '00:00', zone) : localToUtc(P.hinduDate, '00:00', zone)
  const jm = swe.dateToJulianDay(mid)
  const ev = (start, flag) => { try { return swe.calculateRiseTransitSet(start, Planet.Sun, flag, lon, lat, 0).time } catch { return null } }
  const rise = ev(jm, RiseTransitFlag.Rise) ?? jm + 0.25
  const set = ev(rise, RiseTransitFlag.Set) ?? rise + 0.5
  const part = (set - rise) / 8
  const kalam = (k) => { const s = rise + (k - 1) * part; return [jdToIso(s), jdToIso(s + part), jd >= s && jd < s + part] }
  const idx = {
    tithi: (j) => Math.floor(mod(moon(j) - sun(j)) / 12),
    nakshatra: (j) => Math.floor(moon(j) / NAK_SPAN) % 27,
    yoga: (j) => Math.floor(mod(sun(j) + moon(j)) / NAK_SPAN),
    karana: (j) => Math.floor(mod(moon(j) - sun(j)) / 6),
  }
  const ends = Object.fromEntries(Object.entries(idx).map(([k, f]) => [k, (() => { const e = nextChange(f, jd, 1 / 24, 3); return e ? jdToIso(e) : null })()]))
  // When the running tithi / star / yoga / karana began (search backwards in time).
  const starts = Object.fromEntries(Object.entries(idx).map(([k, f]) => [k, (() => { const b = nextChange((j) => f(-j), -jd, 1 / 24, 3); return b ? jdToIso(-b) : null })()]))
  return {
    ...P, zone, at: when.toISOString(), lat, lon,
    tithi: idx.tithi(jd), nakshatra: idx.nakshatra(jd), yoga: idx.yoga(jd), karana: idx.karana(jd),
    sunrise: jdToIso(rise), sunset: jdToIso(set), nextSunrise: jdToIso(ev(set, RiseTransitFlag.Rise) ?? rise + 1), ends, starts,
    rahu: kalam(KALAM.rahu[P.weekday]), yama: kalam(KALAM.yama[P.weekday]), kuligai: kalam(KALAM.kuligai[P.weekday]),
    ...muhurtas(rise, set, ev(set, RiseTransitFlag.Rise) ?? rise + 1, P.weekday, jd),
  }
}

/** அபிஜித் (பகலின் 8-ம் முகூர்த்தம்; புதன் தவிர) and the day's துர்முகூர்த்தம்(கள்), each [startIso, endIso, isNow]. */
function muhurtas(rise, set, nextRise, weekday, jd) {
  const dm = (set - rise) / 15, nm = (nextRise - set) / 15
  const at = (s, len) => [jdToIso(s), jdToIso(s + len), jd >= s && jd < s + len]
  const spans = DURMUHURTA[weekday].map((k) => (typeof k === 'string' ? [set + (+k.slice(1) - 1) * nm, nm] : [rise + (k - 1) * dm, dm]))
  const joined = spans.reduce((a, [st, len]) => { const l = a[a.length - 1]; if (l && Math.abs(l[0] + l[1] - st) < 1e-9) l[1] += len; else a.push([st, len]); return a }, [])
  const dur = joined.map(([st, len]) => at(st, len))
  return { abhijit: weekday === 3 ? null : at(rise + 7 * dm, dm), durmuhurtham: dur }
}

/**
 * Moments from startMs to endMs every stepMin minutes at a place: sidereal ascendant, the 12 Placidus
 * cusps and every graha's longitude (for KP lagna sub-lord timing, e.g. market hours).
 */
export async function momentSeries({ lat, lon }, startMs, endMs, stepMin = 2) {
  const swe = await getSwe()
  const sidereal = makeSidereal(swe)
  const out = []
  for (let t = startMs; t <= endMs; t += stepMin * 60000) {
    const jd = swe.dateToJulianDay(new Date(t))
    const aya = ayanamsaAt(swe, jd)
    const h = swe.calculateHouses(jd, lat, lon, HouseSystem.Placidus)
    const cusps = Array.from({ length: 12 }, (_, i) => mod(h.cusps[i + 1] - aya))
    const lons = {}
    for (const [name, body] of Object.entries(BODIES)) lons[name] = sidereal(jd, body).longitude
    lons.Ketu = mod(lons.Rahu + 180)
    out.push({ t, asc: mod(h.ascendant - aya), cusps, lons })
  }
  return out
}

/** When each graha next changes sign after `when` (Moon within days, Saturn within years). */
export async function nextSignChanges(when = new Date()) {
  const swe = await getSwe()
  const sidereal = makeSidereal(swe)
  const jd = swe.dateToJulianDay(when)
  const steps = { Sun: [1, 40], Moon: [1 / 12, 4], Mars: [2, 300], Mercury: [1, 120], Jupiter: [5, 800], Venus: [1, 200], Saturn: [10, 1500], Rahu: [10, 800] }
  const out = {}
  for (const [name, [step, max]] of Object.entries(steps)) {
    const lon = (j) => sidereal(j, BODIES[name]).longitude
    const e = nextChange((j) => Math.floor(lon(j) / 30), jd, step, max)
    if (e) out[name] = { at: jdToIso(e), to: Math.floor(lon(e + 1e-4) / 30) }
  }
  if (out.Rahu) out.Ketu = { at: out.Rahu.at, to: (out.Rahu.to + 6) % 12 }
  return out
}

/** Periods in the next `days` when the Moon is in `sign` (for சந்திராஷ்டமம்). */
export async function moonInSign(sign, when = new Date(), days = 60) {
  const swe = await getSwe()
  const sidereal = makeSidereal(swe)
  const jd0 = swe.dateToJulianDay(when)
  const signAt = (j) => Math.floor(sidereal(j, Planet.Moon).longitude / 30)
  const out = []
  let j = jd0
  if (signAt(j) === sign) {
    const end = nextChange(signAt, j, 1 / 12, 4)
    let a = j - 1 / 12, b = j
    for (let i = 0; i < 40 && signAt(a) === sign; i++) { b = a; a -= 1 / 12 }
    for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (signAt(m) === sign) b = m; else a = m }
    out.push({ start: jdToIso(b), end: jdToIso(end), now: true })
    j = end + 0.01
  }
  while (j < jd0 + days) {
    const st = nextChange((x) => signAt(x) === sign, j, 1 / 12, jd0 + days - j)
    if (!st) break
    const end = nextChange(signAt, st + 1e-4, 1 / 12, 4)
    out.push({ start: jdToIso(st), end: jdToIso(end), now: false })
    j = end + 0.01
  }
  return out
}

/**
 * Panchang at sunrise for `days` consecutive local dates from `startDate` (YYYY-MM-DD):
 * weekday, Tamil month, tithi / star / yoga at sunrise and six hours later,
 * sunrise, sunset and ராகு காலம் / எமகண்டம் (for the முகூர்த்தம் finder).
 */
export async function sunriseDays(startDate, days, { lat = 13.0827, lon = 80.2707, timeZone = 'Asia/Kolkata' } = {}) {
  const swe = await getSwe()
  const sidereal = makeSidereal(swe)
  const zone = timeZone
  const sun = (j) => sidereal(j, Planet.Sun).longitude
  const moon = (j) => sidereal(j, Planet.Moon).longitude
  const ev = (start, flag) => { try { return swe.calculateRiseTransitSet(start, Planet.Sun, flag, lon, lat, 0).time } catch { return null } }
  const at = (j) => ({ tithi: Math.floor(mod(moon(j) - sun(j)) / 12), nakshatra: Math.floor(moon(j) / NAK_SPAN) % 27, yoga: Math.floor(mod(sun(j) + moon(j)) / NAK_SPAN), moonSign: Math.floor(moon(j) / 30) })
  const out = []
  const d0 = new Date(startDate + 'T00:00:00Z')
  for (let i = 0; i < days; i++) {
    const dateStr = new Date(d0.getTime() + i * 86400000).toISOString().slice(0, 10)
    const jm = swe.dateToJulianDay(localToUtc(dateStr, '00:00', zone))
    const rise = ev(jm, RiseTransitFlag.Rise) ?? jm + 0.25
    const set = ev(rise, RiseTransitFlag.Set) ?? rise + 0.5
    const P = computePanchang(swe, sidereal, { utc: new Date((rise + 1e-4 - 2440587.5) * 86400000), lat, lon, zone, sunLon: sun(rise), moonLon: moon(rise) })
    const part = (set - rise) / 8
    const k = (n) => [jdToIso(rise + (n - 1) * part), jdToIso(rise + n * part)]
    out.push({
      date: dateStr, weekday: P.weekday, tamilMonth: P.tamilMonth, tamilDay: P.tamilDay,
      rise: at(rise), later: at(rise + 0.25), sunrise: jdToIso(rise), sunset: jdToIso(set),
      rahu: k(KALAM.rahu[P.weekday]), yama: k(KALAM.yama[P.weekday]), zone,
    })
  }
  return out
}

/** Moon's star at an instant, with when that star began and ends (ISO strings). */
export async function moonStarAt(when) {
  const swe = await getSwe()
  const sidereal = makeSidereal(swe)
  const jd = swe.dateToJulianDay(when)
  const nak = (j) => Math.floor(sidereal(j, Planet.Moon).longitude / NAK_SPAN) % 27
  const back = (j) => -nak(-j) // run nextChange backwards in time
  const end = nextChange(nak, jd, 1 / 24, 3)
  const start = nextChange(back, -jd, 1 / 24, 3)
  return { nakshatra: nak(jd), start: start == null ? null : jdToIso(-start), end: end == null ? null : jdToIso(end) }
}

/**
 * The four monthly tarpanam days between `from` and `days` later: அமாவாசை (tithi 30),
 * தமிழ் மாதப் பிறப்பு (Sun enters a sign), வியதீபாதம் and வைதிருதி yogas.
 * Each entry: { kind, start, end } (ISO; a month birth has start only), sorted by start.
 */
export async function tarpanamDays(from = new Date(), days = 45) {
  const swe = await getSwe()
  const sidereal = makeSidereal(swe)
  const sun = (j) => sidereal(j, Planet.Sun).longitude
  const moon = (j) => sidereal(j, Planet.Moon).longitude
  const j0 = swe.dateToJulianDay(from) - 1, j1 = j0 + days + 1
  const out = []
  const spans = (kind, index, target) => {
    let j = j0
    if (index(j) === target) { const s = nextChange((x) => -index(-x), -j, 1 / 24, 3); j = s ? -s : j }
    while (j < j1) {
      const enter = index(j) === target ? j : nextChangeTo(index, target, j, j1)
      if (enter == null) break
      const leave = nextChange(index, enter + 1e-6, 1 / 24, 3) ?? enter + 1
      out.push({ kind, start: jdToIso(enter), end: jdToIso(leave) })
      j = leave + 1e-6
    }
  }
  const nextChangeTo = (index, target, j, end) => {
    while (j < end) {
      const c = nextChange(index, j, 1 / 24, end - j)
      if (c == null) return null
      if (index(c) === target) return c
      j = c
    }
    return null
  }
  spans('amavasai', (j) => Math.floor(mod(moon(j) - sun(j)) / 12), 29)
  spans('vyatipata', (j) => Math.floor(mod(sun(j) + moon(j)) / NAK_SPAN), 16)
  spans('vaidhriti', (j) => Math.floor(mod(sun(j) + moon(j)) / NAK_SPAN), 26)
  let j = j0
  for (;;) {
    const c = nextChange((x) => Math.floor(sun(x) / 30), j, 1, j1 - j)
    if (c == null) break
    out.push({ kind: 'month', sign: Math.floor(sun(c) / 30), start: jdToIso(c) })
    j = c + 1e-6
  }
  // அமாவாசை: the Sun's sign at the new moon names it (ஆடி / மஹாளய = புரட்டாசி / தை அமாவாசை).
  for (const e of out) if (e.kind === 'amavasai') e.sign = Math.floor(sun(swe.dateToJulianDay(new Date(e.end))) / 30)
  // வியதீபாதம்: the Sun's sign at its start (மார்கழி = தனுசு → மகா வியதீபாதம்).
  for (const e of out) if (e.kind === 'vyatipata') e.sign = Math.floor(sun(swe.dateToJulianDay(new Date(e.start))) / 30)
  // Tithi-based days inside a lunar month (masa 0 = சைத்ர … 5 = பாத்ரபத, 6 = ஆஸ்வயுஜ, 10 = மாக):
  // மஹாளய பக்ஷம் (பாத்ரபத தேய்பிறை), யம தர்ப்பணம் (தேய்பிறை சதுர்த்தசி – செவ்வாய் / நரக சதுர்த்தசி),
  // பீஷ்மாஷ்டமி, ரதஸப்தமி (மாக வளர்பிறை), அக்ஷய த்ருதீயை (வைசாக வளர்பிறை).
  const tithi = (x) => Math.floor(mod(moon(x) - sun(x)) / 12)
  let masa = lunarMasa(swe, sun, moon, j0)
  j = j0
  let t = tithi(j), ts = j
  while (j < j1) {
    const c = nextChange(tithi, j, 1 / 24, j1 - j + 2)
    if (c == null) break
    const span = { start: jdToIso(ts), end: jdToIso(c) }
    if (ts > j0) {
      if (masa === 5 && t >= 15 && t <= 28) out.push({ kind: 'mahalaya', tithi: t, ...span })
      if (t === 28) out.push({ kind: 'yama', naraka: masa === 6, ...span })
      if (masa === 10 && t === 7) out.push({ kind: 'bhishma', ...span })
      if (masa === 10 && t === 6) out.push({ kind: 'ratha', ...span })
      if (masa === 1 && t === 2) out.push({ kind: 'akshaya', ...span })
    }
    t = tithi(c); ts = c; j = c + 1e-6
    if (t === 0) masa = (Math.floor(sun(c) / 30) + 1) % 12
  }
  const now = from.getTime()
  return out.filter((e) => Date.parse(e.end || e.start) >= now).sort((a, b) => a.start.localeCompare(b.start))
}

/** Lunar (amanta) month at jd: 0 = சைத்ர (Sun in மீனம் at the new moon that began it) … 11 = பால்குன. */
function lunarMasa(swe, sun, moon, jd) {
  let j = jd - mod(moon(jd) - sun(jd)) / 12.19 // back to the last new moon, then refine
  for (let k = 0; k < 5; k++) j -= (mod(moon(j) - sun(j) + 180) - 180) / 12.19
  return (Math.floor(sun(j) / 30) + 1) % 12
}

/**
 * Panchangam for a sankalpam on the day `ymd` (YYYY-MM-DD) at a place: the values at sunrise with (changes before sunset only)
 * when each changes, the Tamil year / month, ருது-க்கான Tamil month, and the lunar month and paksha.
 */
export async function sankalpaPanchang(ymd, loc = {}) {
  const zone = loc.timeZone || 'Asia/Kolkata'
  const first = await panchangNow({ ...loc, timeZone: zone }, new Date(ymd + 'T12:00:00+05:30'))
  const rise = new Date(Date.parse(first.sunrise) + 60000)
  const p = await panchangNow({ ...loc, timeZone: zone }, rise)
  const swe = await getSwe()
  const sidereal = makeSidereal(swe)
  const sun = (j) => sidereal(j, Planet.Sun).longitude
  const moon = (j) => sidereal(j, Planet.Moon).longitude
  const jd = swe.dateToJulianDay(rise)
  const k = { tithi: (j) => Math.floor(mod(moon(j) - sun(j)) / 12), nakshatra: (j) => Math.floor(moon(j) / NAK_SPAN) % 27, yoga: (j) => Math.floor(mod(sun(j) + moon(j)) / NAK_SPAN), karana: (j) => Math.floor(mod(moon(j) - sun(j)) / 6) }
  const next = Object.fromEntries(Object.entries(k).map(([n, f]) => { const e = p.ends[n]; return [n, e && Date.parse(e) < Date.parse(p.sunset) ? f(swe.dateToJulianDay(new Date(Date.parse(e) + 60000))) : null] }))
  return { ...p, masa: lunarMasa(swe, sun, moon, jd), sunSign: Math.floor(sun(jd) / 30), next }
}

/** When tithi `target` (0–29, as panchang.tithi) next runs, from `from` up to `days` ahead: [{ start, end }] (ISO). */
export async function tithiSpans(target, from = new Date(), days = 62) {
  const swe = await getSwe()
  const sidereal = makeSidereal(swe)
  const idx = (j) => Math.floor(mod(sidereal(j, Planet.Moon).longitude - sidereal(j, Planet.Sun).longitude) / 12)
  const j1 = swe.dateToJulianDay(from) + days
  let j = swe.dateToJulianDay(from)
  if (idx(j) === target) { const s = nextChange((x) => -idx(-x), -j, 1 / 24, 3); j = s ? -s : j }
  const out = []
  while (j < j1) {
    let enter = idx(j) === target ? j : null
    while (enter == null && j < j1) {
      const c = nextChange(idx, j, 1 / 24, j1 - j)
      if (c == null) break
      if (idx(c) === target) enter = c
      j = c + 1e-6
    }
    if (enter == null) break
    const leave = nextChange(idx, enter + 1e-6, 1 / 24, 3) ?? enter + 1
    out.push({ start: jdToIso(enter), end: jdToIso(leave) })
    j = leave + 1e-6
  }
  return out
}

/**
 * For பஞ்சபட்சி: the Hindu day (sunrise to next sunrise) that holds `when` at a place –
 * weekday, sunrise, sunset, next sunrise (ISO) and the tithi (0–29) at sunrise, at sunset and now.
 */
export async function pakshiDay({ lat = 13.0827, lon = 80.2707, timeZone } = {}, when = new Date()) {
  const swe = await getSwe()
  const sidereal = makeSidereal(swe)
  let zone = timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone
  if (!zone) zone = -when.getTimezoneOffset()
  const sun = (j) => sidereal(j, Planet.Sun).longitude
  const moon = (j) => sidereal(j, Planet.Moon).longitude
  const tithi = (j) => Math.floor(mod(moon(j) - sun(j)) / 12)
  const jd = swe.dateToJulianDay(when)
  const P = computePanchang(swe, sidereal, { utc: when, lat, lon, zone, sunLon: sun(jd), moonLon: moon(jd) })
  const rise = P.dayJd.rise ?? jd - 0.25
  const set = P.dayJd.set ?? rise + 0.5
  const next = P.dayJd.next ?? rise + 1
  return {
    hinduDate: P.hinduDate, weekday: P.weekday, tamilMonth: P.tamilMonth, zone, lat, lon,
    sunrise: jdToIso(rise), sunset: jdToIso(set), nextSunrise: jdToIso(next),
    tithiRise: tithi(rise), tithiSet: tithi(set), tithiNow: tithi(jd), nakshatraNow: Math.floor(moon(jd) / NAK_SPAN) % 27,
  }
}

/**
 * Extra inputs for ஷட்பலம் that need the ephemeris: declination of each graha (for அயன பலம்),
 * and the weekdays of the Sun's last entry into Mesha (வருட அதிபதி) and into its present sign
 * (மாத அதிபதி). Weekday 0 = Sunday, counted sunrise to sunrise (about 6 am local mean time).
 */
export async function strengthInputs(chart) {
  if (!chart?.utc || chart.lat == null || chart.lon == null) return null
  const swe = await getSwe()
  const jd = swe.dateToJulianDay(new Date(chart.utc))
  const sidereal = makeSidereal(swe)
  const T = (jd - 2451545) / 36525
  const eps = (23.43929 - 0.0130042 * T) * Math.PI / 180
  const decl = {}
  for (const [name, body] of Object.entries(BODIES)) {
    if (name === 'Rahu') continue
    const r = swe.calculatePosition(jd, body, CalculationFlag.MoshierEphemeris)
    const l = r.longitude * Math.PI / 180, b = r.latitude * Math.PI / 180
    decl[name] = Math.asin(Math.sin(b) * Math.cos(eps) + Math.cos(b) * Math.sin(eps) * Math.sin(l)) * 180 / Math.PI
  }
  const sunAt = (t) => sidereal(t, Planet.Sun).longitude
  const ingress = (target) => {
    let t = jd - mod(sunAt(jd) - target) / 0.9856
    for (let i = 0; i < 8; i++) t -= (((sunAt(t) - target + 540) % 360) - 180) / 0.9856
    return t
  }
  const lon = +chart.lon
  const wd = (t) => mod(Math.floor(t + lon / 360 - 0.25 + 1.5), 7)
  const sunSign = Math.floor(sunAt(jd) / 30)
  return { decl, T, varshaWd: wd(ingress(0)), maasaWd: wd(ingress(sunSign * 30)) }
}

/** வருஷப் பிறப்பு: சூரியன் ஜனன சூரிய பாகைக்கு (சாயன அல்ல, நிரயன) மீண்டும் வரும் நேரம், `near` அருகில். */
export async function sunReturn(natalSunLon, near) {
  const swe = await getSwe()
  const sidereal = makeSidereal(swe)
  let jd = swe.dateToJulianDay(near)
  for (let i = 0; i < 12; i++) {
    const s = sidereal(jd, Planet.Sun)
    const diff = ((natalSunLon - s.longitude + 540) % 360) - 180
    if (Math.abs(diff) < 1e-6) break
    jd += diff / (s.speed || 0.9856)
  }
  return new Date((jd - 2440587.5) * 86400000)
}

/**
 * Upcoming eclipses (சூரிய / சந்திர கிரகணம்) from `from`, `count` of them, time order.
 * Each: { kind 'solar'|'lunar', type 'total'|'annular'|'hybrid'|'partial'|'penumbral', max, begin, end (ISO, global),
 *   sign, nakshatra (the Sun's star for solar, the Moon's for lunar), node 'Rahu'|'Ketu' (the node nearest the
 *   eclipsed body), local: { visible, begin, max, end } at `loc` }.
 */
export async function upcomingEclipses({ lat = 13.0827, lon = 80.2707 } = {}, from = new Date(), count = 6) {
  const swe = await getSwe()
  const sidereal = makeSidereal(swe)
  const place = { longitude: lon, latitude: lat, altitude: 0 }
  const iso = (j) => (j > 1e6 ? jdToIso(j) : null)
  const out = []
  let js = swe.dateToJulianDay(from), jl = js
  while (out.length < count) {
    const s = swe.findNextSolarEclipse(js), l = swe.findNextLunarEclipse(jl)
    const solar = s.maximum < l.maximum
    const e = solar ? s : l
    if (solar) js = s.maximum + 1; else jl = l.maximum + 1
    const body = sidereal(e.maximum, solar ? Planet.Sun : Planet.Moon).longitude
    const rahu = sidereal(e.maximum, LunarPoint.MeanNode).longitude
    const nearRahu = Math.abs(((body - rahu + 540) % 360) - 180) < 90
    const type = solar ? (e.isHybrid() ? 'hybrid' : e.isTotal() ? 'total' : e.isAnnular() ? 'annular' : 'partial')
      : (e.isTotal() ? 'total' : e.isPartial() ? 'partial' : 'penumbral')
    let local = { visible: false }
    try {
      const L = solar ? swe.findNextSolarEclipseAt(e.maximum - 1, place) : swe.findNextLunarEclipseAt(e.maximum - 1, place)
      if (Math.abs(L.maximum - e.maximum) < 0.5 && L.isVisible()) {
        local = solar
          ? { visible: true, begin: iso(L.firstContact), max: iso(L.maximum), end: iso(L.fourthContact), rise: iso(L.sunrise), set: iso(L.sunset) }
          : { visible: true, begin: iso(L.partialBegin || L.penumbralBegin), max: iso(L.maximum), end: iso(L.partialEnd || L.penumbralEnd || e.partialEnd || e.penumbralEnd), rise: iso(L.moonrise), set: iso(L.moonset) }
      }
    } catch { /* not visible from here */ }
    out.push({
      kind: solar ? 'solar' : 'lunar', type, max: iso(e.maximum),
      begin: iso(solar ? e.partialBegin : (e.partialBegin || e.penumbralBegin)), end: iso(solar ? e.partialEnd : (e.partialEnd || e.penumbralEnd)),
      lon: body, sign: Math.floor(body / 30), nakshatra: Math.floor(body / NAK_SPAN) % 27, node: nearRahu ? 'Rahu' : 'Ketu', local,
    })
  }
  return out
}

/**
 * Rahu (mean node) through the stars: the star it stands in on `dateStr` and the next `count` stars,
 * each { nakshatra, start, end } (ISO dates), plus the days when Rahu or Ketu stands exactly on each of
 * `targets` ({ key, lon }) within `years` – [{ key, node, date }].
 */
export async function rahuStarsAndHits(dateStr, count = 4, targets = [], years = 3) {
  const swe = await getSwe()
  const sidereal = makeSidereal(swe)
  const jd0 = swe.dateToJulianDay(new Date(dateStr + 'T12:00:00Z'))
  const lon = (jd) => sidereal(jd, LunarPoint.MeanNode).longitude
  const nak = (jd) => Math.floor(lon(jd) / NAK_SPAN) % 27
  const day = (jd) => jdToIso(jd).slice(0, 10)
  const back = (j) => -nak(-j)
  const s0 = nextChange(back, -jd0, 20, 400)
  const stars = []
  let start = s0 == null ? jd0 : -s0, at = jd0
  for (let i = 0; i <= count; i++) {
    const n = nak(at), end = nextChange(nak, at, 20, 400)
    stars.push({ nakshatra: n, start: day(start), end: end ? day(end) : null })
    if (!end) break
    start = end; at = end + 0.5
  }
  // exact crossings: the node moves ~ -0.053°/day, so step 10 days and bisect sign changes of the gap
  const hits = []
  const gap = (jd, t) => ((lon(jd) - t + 540) % 360) - 180
  for (const { key, lon: L } of targets) {
    for (const [node, t] of [['Rahu', L], ['Ketu', (L + 180) % 360]]) {
      let a = jd0
      for (let b = jd0 + 10; b <= jd0 + years * 365.25; a = b, b += 10) {
        const ga = gap(a, t), gb = gap(b, t)
        if (Math.sign(ga) !== Math.sign(gb) && Math.abs(ga - gb) < 5) {
          let x = a, y = b
          for (let i = 0; i < 30; i++) { const m = (x + y) / 2; if (Math.sign(gap(m, t)) === Math.sign(ga)) x = m; else y = m }
          hits.push({ key, node, date: day(y) })
        }
      }
    }
  }
  hits.sort((p, q) => p.date.localeCompare(q.date))
  return { stars, hits }
}

/**
 * Days when transit `planets` stand exactly on each of `targets` ({ key, lon }) within `years` from `dateStr`
 * (retrograde loops give up to three crossings) – [{ planet, key, date }], in date order.
 */
export async function transitHits(dateStr, planets, targets, years = 3) {
  const swe = await getSwe()
  const sidereal = makeSidereal(swe)
  const jd0 = swe.dateToJulianDay(new Date(dateStr + 'T12:00:00Z'))
  const out = []
  for (const pl of planets) {
    const lon = (jd) => sidereal(jd, BODIES[pl]).longitude
    for (const { key, lon: t } of targets) {
      const gap = (jd) => ((lon(jd) - t + 540) % 360) - 180
      let a = jd0, ga = gap(a)
      for (let b = jd0 + 4; b <= jd0 + years * 365.25; b += 4) {
        const gb = gap(b)
        if (Math.sign(ga) !== Math.sign(gb) && Math.abs(ga - gb) < 20) {
          let x = a, y = b
          for (let i = 0; i < 30; i++) { const m = (x + y) / 2; if (Math.sign(gap(m)) === Math.sign(ga)) x = m; else y = m }
          out.push({ planet: pl, key, date: jdToIso(y).slice(0, 10) })
        }
        a = b; ga = gb
      }
    }
  }
  return out.sort((p, q) => p.date.localeCompare(q.date))
}

/** Days a planet changes sign within `years` from `dateStr` (retrograde re-entries included) – [{ planet, date, sign }]. */
export async function signIngresses(dateStr, planets, years = 3) {
  const swe = await getSwe()
  const sidereal = makeSidereal(swe)
  const jd0 = swe.dateToJulianDay(new Date(dateStr + 'T12:00:00Z'))
  const out = []
  for (const pl of planets) {
    const sign = (jd) => Math.floor(sidereal(jd, BODIES[pl]).longitude / 30)
    let at = jd0
    for (let k = 0; k < 40; k++) {
      const ch = nextChange(sign, at, pl === 'Moon' ? 0.5 : 5, years * 365.25 - (at - jd0))
      if (ch == null) break
      out.push({ planet: pl, date: jdToIso(ch).slice(0, 10), sign: sign(ch + 0.01) })
      at = ch + 0.01
    }
  }
  return out.sort((a, b) => a.date.localeCompare(b.date))
}

/**
 * Kakshya spans: each of the 96 parts of 3°45' (8 per sign) that `planet` passes through from
 * `dateStr` for `years`, with retrograde re-entries as separate spans.
 * → [{ planet, sign, k (0–7), start ISO, end ISO, retro }] sorted by start.
 */
export async function kakshyaSpans(dateStr, planets, years = 3) {
  const swe = await getSwe()
  const sidereal = makeSidereal(swe)
  const jd0 = swe.dateToJulianDay(new Date(dateStr + 'T12:00:00Z'))
  const span = years * 365.25
  const out = []
  for (const pl of planets) {
    const part = (jd) => Math.floor(sidereal(jd, BODIES[pl]).longitude / 3.75) % 96
    let at = jd0
    for (let k = 0; k < 400 && at - jd0 < span; k++) {
      const idx = part(at + 1e-4)
      const end = nextChange(part, at + 1e-4, 1, span - (at - jd0))
      const mid = end == null ? at + 1 : (at + end) / 2
      out.push({ planet: pl, sign: Math.floor(idx / 8), k: idx % 8, start: jdToIso(at), end: end == null ? null : jdToIso(end), retro: sidereal(mid, BODIES[pl]).speed < 0 })
      if (end == null) break
      at = end
    }
  }
  return out
}

/**
 * George Bayer-இன் 14 சந்தை நேர விதிகள் (ட்ராபிகல், ஜியோசென்ட்ரிக் – வீனஸ் பெரிஹீலியன் மட்டும் ஹீலியோ).
 * from date, `days` நாட்கள் → [{ rule, date ISO, kind 'up'|'down'|'turn'|'move', extra }]
 */
export async function bayerEvents(from = new Date(), days = 180) {
  const swe = await getSwe()
  const F = CalculationFlag.MoshierEphemeris | CalculationFlag.Speed
  const P = (jd, b, f = 0) => swe.calculatePosition(jd, b, F | f)
  const w180 = (x) => mod(x + 180) - 180
  const w15 = (x) => mod(x + 15, 30) - 15
  const lon = (jd, b) => P(jd, b).longitude
  const spd = (jd, b) => P(jd, b).longitudeSpeed
  const jd0 = swe.dateToJulianDay(from), jd1 = jd0 + days
  const out = []
  const root = (f, a, b) => { let fa = f(a); for (let i = 0; i < 40; i++) { const m = (a + b) / 2, fm = f(m); if ((fa < 0) === (fm < 0)) { a = m; fa = fm } else b = m } return (a + b) / 2 }
  // f(jd) zero crossings; wrap=true ignores ±180 jumps; ok(jd) filters the event
  const scan = (f, rule, kind, { step = 1, wrap = false, ok = () => true, extra } = {}) => {
    let a = jd0, fa = f(a)
    for (let b = jd0 + step; b <= jd1; b += step) {
      const fb = f(b)
      if ((fa < 0) !== (fb < 0) && (!wrap || (Math.abs(fa) < 60 && Math.abs(fb) < 60))) {
        const t = root(f, a, b)
        if (ok(t)) out.push({ rule, jd: t, kind, extra: typeof extra === 'function' ? extra(t, fa, fb) : extra })
      }
      a = b; fa = fb
    }
  }
  const Me = Planet.Mercury, Ve = Planet.Venus, Ma = Planet.Mars, Su = Planet.Sun
  // 1. புதன் திசை மாற்றம் (வக்ர / நேர்)
  const stations = []
  scan((j) => spd(j, Me), 1, 'turn', { step: 0.5, extra: (t, fa) => (fa > 0 ? 'R' : 'D') })
  for (const e of out) if (e.rule === 1) stations.push(e)
  // 2. செவ்வாய் – புதன் வேக வித்தியாசம் 59′
  scan((j) => Math.abs(spd(j, Ma) - spd(j, Me)) - 59 / 60, 2, 'down', { step: 0.5 })
  // 3. சுக்கிரன் – சூரியன் சேர்க்கை
  scan((j) => w180(lon(j, Ve) - lon(j, Su)), 3, 'top', { wrap: true })
  // 4. புதன் 17°18′27″ கடகம்
  scan((j) => w180(lon(j, Me) - (90 + 17 + 18 / 60 + 27 / 3600)), 4, 'move', { wrap: true })
  // 5. வக்ர சுக்கிரன் × நேர் புதன் சேர்க்கை
  scan((j) => w180(lon(j, Ve) - lon(j, Me)), 5, 'move', { wrap: true, ok: (t) => spd(t, Ve) < 0 && spd(t, Me) > 0 })
  // 6. வக்ர புதன் சூரியனைக் கடத்தல்
  scan((j) => w180(lon(j, Me) - lon(j, Su)), 6, 'turn', { wrap: true, ok: (t) => spd(t, Me) < 0 })
  // 7. புதன் வேகம் 59′ அல்லது 1°58′
  scan((j) => Math.abs(spd(j, Me)) - 59 / 60, 7, 'turn', { step: 0.5, ok: (t) => spd(t, Me) > 0, extra: '59′' })
  scan((j) => spd(j, Me) - 118 / 60, 7, 'turn', { step: 0.5, extra: '1°58′' })
  // 8. செவ்வாய் வக்ரம் + செவ்வாய்–புதன் கோணம் 161°21′18″
  scan((j) => Math.abs(w180(lon(j, Ma) - lon(j, Me))) - (161 + 21 / 60 + 18 / 3600), 8, 'up', { ok: (t) => spd(t, Ma) < 0 })
  // 9. சுக்கிரன் க்ராந்தி சூரியனின் உச்ச க்ராந்தியைக் கடத்தல் (±23°26′)
  const eps = 23.4367
  scan((j) => Math.abs(P(j, Ve, CalculationFlag.Equatorial).latitude) - eps, 9, 'turn')
  // 10. செவ்வாய் ஏதாவது ராசியில் 16°55′46″
  scan((j) => w15(lon(j, Ma) - (16 + 55 / 60 + 46 / 3600)), 10, 'move', { wrap: true, extra: (t) => Math.floor(lon(t, Ma) / 30) })
  // 11. புதன் வக்ரப் பாதி (வக்ர தொடக்கம் – நேர் இடையே நடு நாள்)
  for (let i = 0; i < stations.length - 1; i++) if (stations[i].extra === 'R' && stations[i + 1].extra === 'D') out.push({ rule: 11, jd: (stations[i].jd + stations[i + 1].jd) / 2, kind: 'bottom' })
  // 12. செவ்வாய் ஏதாவது ராசியில் 16°35′
  scan((j) => w15(lon(j, Ma) - (16 + 35 / 60)), 12, 'bottom', { wrap: true, extra: (t) => Math.floor(lon(t, Ma) / 30) })
  // 13. சுக்கிரன் பெரிஹீலியன் (சூரியனுக்கு மிக அருகில்)
  scan((j) => P(j, Ve, CalculationFlag.Heliocentric).distanceSpeed, 13, 'up', { ok: (t) => P(t + 1, Ve, CalculationFlag.Heliocentric).distanceSpeed > 0 })
  // 14. புதன் 19°36′ விருச்சிகம் / தனுசு, 24°14′ மகரம்
  for (const [deg, s] of [[210 + 19.6, 7], [240 + 19.6, 8], [270 + 24 + 14 / 60, 9]]) scan((j) => w180(lon(j, Me) - deg), 14, 'turn', { wrap: true, extra: s })
  // 2 & 7 fire often while speeds hover; keep one per rule within 2 days
  out.sort((a, b) => a.jd - b.jd)
  const kept = []
  for (const e of out) { if (!kept.some((k) => k.rule === e.rule && Math.abs(k.jd - e.jd) < 2)) kept.push(e) }
  return kept.map((e) => ({ ...e, date: jdToIso(e.jd) }))
}

/** புதன் வக்ரக் காலங்கள்: [{ start ISO, end ISO }] from − 40 நாள் முதல் `days` வரை. */
export async function mercuryRetro(from = new Date(), days = 365) {
  const swe = await getSwe()
  const F = CalculationFlag.MoshierEphemeris | CalculationFlag.Speed
  const sp = (jd) => swe.calculatePosition(jd, Planet.Mercury, F).longitudeSpeed
  let jd = swe.dateToJulianDay(from) - 40
  const end = jd + days + 40, st = []
  let prev = sp(jd)
  for (let j = jd + 0.5; j <= end; j += 0.5) {
    const v = sp(j)
    if ((prev < 0) !== (v < 0)) { let a = j - 0.5, b = j; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if ((sp(m) < 0) === (prev < 0)) a = m; else b = m } st.push({ jd: b, retro: v < 0 }) }
    prev = v
  }
  const out = []
  if (st[0] && !st[0].retro) out.push({ start: null, end: jdToIso(st[0].jd) })
  for (let i = 0; i < st.length; i++) if (st[i].retro) out.push({ start: jdToIso(st[i].jd), end: st[i + 1] ? jdToIso(st[i + 1].jd) : null })
  return out
}
