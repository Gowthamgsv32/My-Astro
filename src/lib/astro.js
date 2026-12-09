import { CalculationFlag, HouseSystem, LunarPoint, Planet, SiderealMode, SwissEphemeris } from '@swisseph/browser'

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

function parseInput({ date, time, offset, lat, lon }) {
  if (!date || !time || !Number.isFinite(+lat) || !Number.isFinite(+lon) || Math.abs(+lat) > 90 || Math.abs(+lon) > 180)
    throw Error('Valid date, time, latitude and longitude are required.')
  const m = /^([+-])(\d\d):(\d\d)$/.exec(offset || '+05:30')
  if (!m) throw Error('UTC offset format must be +05:30.')
  const minutes = (m[1] === '-' ? -1 : 1) * (+m[2] * 60 + +m[3])
  if (+m[3] > 59 || Math.abs(minutes) > 14 * 60) throw Error('Invalid timezone offset.')
  const t = time.length === 5 ? `${time}:00` : time
  const utc = new Date(Date.parse(`${date}T${t}Z`) - minutes * 60000)
  if (Number.isNaN(+utc)) throw Error('Invalid birth date/time.')
  return { utc, lat: +lat, lon: +lon }
}

const BODIES = {
  Sun: Planet.Sun, Moon: Planet.Moon, Mars: Planet.Mars, Mercury: Planet.Mercury,
  Jupiter: Planet.Jupiter, Venus: Planet.Venus, Saturn: Planet.Saturn, Rahu: LunarPoint.MeanNode,
}

/**
 * Automatic chart, calculated in the browser with Swiss Ephemeris (WebAssembly):
 * Lahiri sidereal, Moshier ephemeris, mean Rahu/Ketu, Placidus ascendant and
 * whole-sign houses. Same method and results as the old Python server.py (V1.4).
 */
export async function calculateChart(input) {
  const { utc, lat, lon } = parseInput(input)
  const swe = await getSwe()
  const jd = swe.dateToJulianDay(utc)
  const flags = CalculationFlag.MoshierEphemeris | CalculationFlag.Sidereal | CalculationFlag.Speed

  const positions = {}
  for (const [name, body] of Object.entries(BODIES)) {
    const r = swe.calculatePosition(jd, body, flags)
    positions[name] = position(mod(r.longitude), r.longitudeSpeed)
  }
  positions.Ketu = position(mod(positions.Rahu.longitude + 180), positions.Rahu.speed)

  // Displayed ayanamsa is the mean value (as swe_get_ayanamsa_ut); the sidereal ascendant
  // uses the true ayanamsa (with nutation), exactly as swe_houses_ex(FLG_SIDEREAL) does.
  const aya = swe.getAyanamsa(jd)
  const trueAya = swe.getAyanamsaExUt(jd, CalculationFlag.MoshierEphemeris)
  const asc = mod(swe.calculateHouses(jd, lat, lon, HouseSystem.Placidus).ascendant - trueAya)
  const ascSign = Math.floor(asc / 30)
  for (const p of Object.values(positions)) p.house = mod(p.sign - ascSign, 12) + 1

  return {
    asc, ascSign, ascDetails: position(asc), ayanamsa: aya, utc: utc.toISOString(), positions,
    method: 'automatic', engine: 'Swiss Ephemeris (Lahiri)',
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
