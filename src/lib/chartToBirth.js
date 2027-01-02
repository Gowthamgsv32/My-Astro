// 📷 கட்டத்திலிருந்து பிறந்த விவரம்: an old hand-written rasi (and, if present, navamsa) chart is
// turned back into the birth date and time. Every day in the chosen years is checked for the slow
// planets' signs, the matching days are then scanned every 2 minutes for the Moon, the lagna and
// the navamsa positions; the stretches where everything matches are the candidate birth times.
import { momentSeries } from './astro.js'

const DAY = 864e5
export const GRID_PLANETS = ['Lagna', 'Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu']
export const SHORT = { Lagna: 'ல', Sun: 'சூ', Moon: 'சந்', Mars: 'செ', Mercury: 'பு', Jupiter: 'கு', Venus: 'சு', Saturn: 'சனி', Rahu: 'ரா', Ketu: 'கே' }
const sign = (lon) => Math.floor(lon / 30) % 12
export const navamsa = (lon) => Math.floor((lon * 9) / 30) % 12

/**
 * How far one moment is from the chart. Old hand-written charts are often from the vakya panchangam,
 * whose planets can sit a few degrees away from the modern (drik) ones – so a navamsa one sign off
 * counts as half a miss, and the best-fitting moments are shown even when nothing fits exactly.
 */
function misses(m, rasi, amsa) {
  let n = 0
  for (const [p, s] of Object.entries(rasi)) if ((p === 'Lagna' ? sign(m.asc) : sign(m.lons[p])) !== s) n++
  for (const [p, s] of Object.entries(amsa)) {
    const d = Math.abs((p === 'Lagna' ? navamsa(m.asc) : navamsa(m.lons[p])) - s) % 12
    n += d === 0 ? 0 : d === 1 || d === 11 ? 0.5 : 1
  }
  return n
}

/** Planets fixed for the first pass (they stay weeks / months in a sign). */
const FIRST = ['Sun', 'Jupiter', 'Saturn', 'Rahu', 'Ketu']

/**
 * rasi / amsa: { planet | 'Lagna': sign }. from / to: years. loc: { lat, lon }.
 * → { results: [{ start, end (ms), miss, pct, moon, asc }], days, tooMany, exact }
 */
export async function findBirth({ rasi, amsa = {}, from, to, loc, onProgress, cancelled = () => false }) {
  const tzMin = 330
  const slow = Object.entries(rasi).filter(([p]) => FIRST.includes(p))
  const days = []
  const t0 = Date.UTC(from, 0, 1, 12) - tzMin * 60000
  const t1 = Math.min(Date.UTC(to, 11, 31, 12) - tzMin * 60000, Date.now())
  let prev2 = null, prev = null
  const ok = (a, b, c, p, s) => [a, b, c].some((m) => m && sign(m.lons[p]) === s)
  for (let y = t0; y <= t1; y += 366 * DAY) {
    if (cancelled()) return null
    const series = await momentSeries(loc, y, Math.min(y + 365 * DAY, t1), 1440)
    for (const m of series) {
      // prev (day d) can hold each planet if the noon before, of, or after it has it
      if (prev && slow.every(([p, s]) => ok(prev2, prev, m, p, s))) days.push(prev.t)
      prev2 = prev; prev = m
    }
    onProgress?.(0.6 * Math.min(1, (y - t0) / Math.max(1, t1 - t0)))
    await new Promise((r) => setTimeout(r, 0))
  }
  if (prev && slow.every(([p, s]) => ok(prev2, prev, null, p, s))) days.push(prev.t)
  if (days.length > 150) return { results: [], days: days.length, tooMany: true }
  const total = Object.keys(rasi).length + Object.keys(amsa).length
  const step = days.length > 60 ? 4 : 2
  const runs = []
  for (let i = 0; i < days.length; i++) {
    if (cancelled()) return null
    const noon = days[i]
    const series = await momentSeries(loc, noon - 12 * 3600000, noon + 12 * 3600000 - 60000, step)
    let cur = null
    for (const m of series) {
      const miss = misses(m, rasi, amsa)
      if (miss <= 3) {
        if (cur && cur.miss === miss && m.t - cur.end <= step * 60000) { cur.end = m.t; cur.moon = m.lons.Moon }
        else { cur = { start: m.t, end: m.t, miss, moon: m.lons.Moon, asc: m.asc }; runs.push(cur) }
      } else cur = null
    }
    onProgress?.(0.6 + (0.4 * (i + 1)) / days.length)
    await new Promise((r) => setTimeout(r, 0))
  }
  runs.sort((a, b) => a.miss - b.miss || (b.end - b.start) - (a.end - a.start))
  // one window per day: the best-fitting one
  const seen = new Set(), results = []
  for (const r of runs) {
    const day = new Date(r.start + tzMin * 60000).toISOString().slice(0, 10)
    if (seen.has(day)) continue
    seen.add(day); results.push({ ...r, pct: Math.round(100 * (1 - r.miss / total)) })
  }
  return { results: results.slice(0, 6), days: days.length, exact: results[0]?.miss === 0 }
}
