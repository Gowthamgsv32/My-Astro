import * as Astronomy from 'astronomy-engine'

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

// Swiss Ephemeris backend (server.py). Override with VITE_ASTRO_API at build time.
export const API_URL = import.meta.env?.VITE_ASTRO_API || 'http://127.0.0.1:8765'

/** Navamsa (D9) sign: movable signs start from themselves, fixed from the 9th, dual from the 5th. */
export function navamsa(x) {
  const sign = Math.floor(x / 30)
  const part = Math.floor((x % 30) / (30 / 9))
  const start = sign % 3 === 0 ? sign : sign % 3 === 1 ? (sign + 8) % 12 : (sign + 4) % 12
  return (start + part) % 12
}

/** Same shape as server.py's position(). */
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

// Approximate Lahiri ayanamsa (linear). Swiss Ephemeris is preferred for precision.
export function ayanamsa(date) {
  const year = 2000 + (date.getTime() - Date.UTC(2000, 0, 1, 12)) / (365.2425 * 86400000)
  return 23.8531 + (year - 2000) * 0.013968
}

/** In-browser approximate chart (astronomy-engine). Used when the Python backend is unreachable. */
export function calculateChartInBrowser(input) {
  const { utc, lat, lon } = parseInput(input)
  const aya = ayanamsa(utc)
  const theta = mod(Astronomy.SiderealTime(utc) * 15 + lon)
  const eps = (23.439291 - 0.00000036 * ((utc - Date.UTC(2000, 0, 1, 12)) / 86400000)) * Math.PI / 180
  const th = theta * Math.PI / 180
  const phi = lat * Math.PI / 180
  const ascTrop = mod(Math.atan2(Math.cos(th), -(Math.sin(th) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps))) * 180 / Math.PI)
  const asc = mod(ascTrop - aya)
  const ascSign = Math.floor(asc / 30)

  const longitudes = {}
  for (const body of ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']) {
    const vec = Astronomy.GeoVector(body, utc, true)
    longitudes[body] = mod(Astronomy.Ecliptic(vec).elon - aya)
  }
  // Mean lunar node.
  const T = (utc - Date.UTC(2000, 0, 1, 12)) / (36525 * 86400000)
  const node = mod(125.04452 - 1934.136261 * T + 0.0020708 * T * T - aya)
  longitudes.Rahu = node
  longitudes.Ketu = mod(node + 180)

  const positions = Object.fromEntries(planets.map((p) => {
    const pos = position(longitudes[p])
    return [p, { ...pos, house: mod(pos.sign - ascSign, 12) + 1 }]
  }))
  return {
    asc, ascSign, ascDetails: position(asc), ayanamsa: aya, utc: utc.toISOString(), positions,
    method: 'automatic', engine: 'Browser – astronomy-engine (approximate)',
    ephemerisSource: 'Browser approximate calculation (Python backend not running)',
    houseSystem: 'Whole sign houses', nodeType: 'Mean Rahu / Ketu',
  }
}

/**
 * Automatic chart: Swiss Ephemeris backend first; if it cannot be reached
 * (e.g. on the hosted site), fall back to the in-browser approximation.
 */
export async function calculateChart(input) {
  parseInput(input)
  let response
  try {
    response = await fetch(`${API_URL}/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
      signal: AbortSignal.timeout(5000),
    })
  } catch {
    return calculateChartInBrowser(input)
  }
  const data = await response.json()
  if (!response.ok) throw Error(data.error || 'Calculation failed')
  return data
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
