// ஜென்ம நட்சத்திரப் பிறந்தநாள் & திதிப் பிறந்தநாள் (தமிழ் மாதக் கணக்கு) + பிருகு பிந்து.
// Own code: the day in the birth Tamil month whose sunrise star (or tithi) matches the birth one.
import { nakshatras, sunriseDays, transitAt } from './astro.js'

const mod = (x, m = 360) => ((x % m) + m) % m
const iso = (d) => d.toISOString().slice(0, 10)

/**
 * Next star and tithi birthdays. Returns { month, star:[{date,weekday}], tithi:[...] } where several
 * days in the same Tamil month are all listed (custom: take the later one when the star comes twice).
 */
export async function nextBirthdays(chart, loc, from = new Date()) {
  const month = chart?.panchang?.tamilMonth
  const nak = nakshatras.indexOf(chart?.positions?.Moon?.nakshatra)
  const tithi = chart?.panchang?.tithi
  if (!Number.isInteger(month) || nak < 0) return null
  const sun = (await transitAt(from)).positions.Sun.longitude
  for (let cycle = 0; cycle < 2; cycle++) {
    // days until the Sun reaches the birth month (≈1°/day), scan the month with a margin
    const ahead = mod(month * 30 - sun) / 0.9856 + cycle * 365.25
    const start = new Date(from.getTime() + Math.max(0, ahead - 3) * 86400000)
    const begin = ahead > 335 && cycle === 0 ? from : start // already inside the birth month
    const days = await sunriseDays(iso(begin), 36, loc)
    const inMonth = days.filter((d) => d.tamilMonth === month && d.date >= iso(from))
    if (!inMonth.length) continue
    const pick = (f) => inMonth.filter(f).map((d) => ({ date: d.date, weekday: d.weekday }))
    let star = pick((d) => d.rise.nakshatra === nak)
    if (!star.length) star = pick((d) => d.later.nakshatra === nak) // star skipped at sunrise
    const tt = Number.isInteger(tithi) ? pick((d) => d.rise.tithi === tithi) : []
    if (star.length || tt.length) return { month, star, tithi: tt }
  }
  return null
}

/** பிருகு பிந்து: ராகு–சந்திரன் நடுப்புள்ளி (ராகுவிலிருந்து சந்திரன் வரை உள்ள தூரத்தின் பாதி). */
export function bhriguBindu(chart) {
  const r = chart?.positions?.Rahu?.longitude, m = chart?.positions?.Moon?.longitude
  if (r == null || m == null) return null
  const lon = mod(r + mod(m - r) / 2)
  const sign = Math.floor(lon / 30)
  return { lon, sign, deg: lon % 30, nak: Math.floor(lon / (360 / 27)), house: mod(sign - chart.ascSign, 12) + 1 }
}
