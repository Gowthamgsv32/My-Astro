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

  return {
    asc, ascSign, ascDetails: position(asc), ayanamsa: aya, ayanamsaKey: ayaKey, utc: utc.toISOString(), positions, panchang, dasa,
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
