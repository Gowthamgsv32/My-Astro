import { DASA_ORDER, DASA_YEARS } from './tables.js'

const NAK_SPAN = 360 / 27
// Vimshottari year length in days: the sidereal year. This reproduces Prokerala-style
// dasa dates exactly (checked on a sample chart); 365.25 drifts by minutes.
export const DASA_YEAR_DAYS = 365.25636
const YEAR_MS = DASA_YEAR_DAYS * 86400000

/**
 * Vimshottari dasa from the Moon's sidereal longitude.
 * Returns 9 mahadasas (from the one running at birth), each with 9 bhuktis.
 * The first mahadasa starts before birth (the part already elapsed).
 */
export function computeDasa(moonLon, birthUtc) {
  const nak = Math.floor(moonLon / NAK_SPAN) % 27
  const elapsed = (moonLon % NAK_SPAN) / NAK_SPAN
  const first = nak % 9
  const firstLord = DASA_ORDER[first]
  let start = +birthUtc - elapsed * DASA_YEARS[firstLord] * YEAR_MS

  const dasas = []
  for (let i = 0; i < 9; i++) {
    const lord = DASA_ORDER[(first + i) % 9]
    const length = DASA_YEARS[lord] * YEAR_MS
    const bhuktis = []
    let b = start
    for (let j = 0; j < 9; j++) {
      const sub = DASA_ORDER[(first + i + j) % 9]
      const len = (DASA_YEARS[lord] * DASA_YEARS[sub] / 120) * YEAR_MS
      bhuktis.push({ lord: sub, start: new Date(b).toISOString(), end: new Date(b + len).toISOString() })
      b += len
    }
    dasas.push({ lord, start: new Date(start).toISOString(), end: new Date(start + length).toISOString(), bhuktis })
    start += length
  }
  return { balance: { lord: firstLord, remainingYears: (1 - elapsed) * DASA_YEARS[firstLord] }, dasas }
}

/** The mahadasa, bhukti and அந்தரம் running on a date (default: now). */
export function currentPeriod(dasa, at = new Date()) {
  const t = +at
  const d = dasa?.dasas.find((x) => Date.parse(x.start) <= t && t < Date.parse(x.end))
  const b = d?.bhuktis.find((x) => Date.parse(x.start) <= t && t < Date.parse(x.end))
  const a = b ? subPeriods(b.lord, b.start, b.end).find((x) => Date.parse(x.start) <= t && t < Date.parse(x.end)) : null
  return d ? { dasa: d.lord, bhukti: b?.lord, antara: a?.lord, antaraStart: a?.start, antaraEnd: a?.end } : null
}

/**
 * The 9 sub-periods of a period (bhukti → அந்தரம் / pratyantar, அந்தரம் → சூட்சுமம்): they start
 * with the period's own lord and follow the dasa order, each taking years(sub) / 120 of the span.
 */
export function subPeriods(lord, startIso, endIso) {
  const s = Date.parse(startIso)
  const span = Date.parse(endIso) - s
  const i0 = DASA_ORDER.indexOf(lord)
  const out = []
  let b = s
  for (let j = 0; j < 9; j++) {
    const sub = DASA_ORDER[(i0 + j) % 9]
    const len = (span * DASA_YEARS[sub]) / 120
    out.push({ lord: sub, start: new Date(b).toISOString(), end: new Date(b + len).toISOString() })
    b += len
  }
  return out
}

/** அந்தரங்கள் from a date on (the running one first), across bhuktis and dasas. */
export function antarasFrom(dasa, at = new Date(), count = 6) {
  const t = +at
  const out = []
  for (const d of dasa?.dasas || []) {
    for (const b of d.bhuktis) {
      if (Date.parse(b.end) <= t) continue
      for (const a of subPeriods(b.lord, b.start, b.end)) {
        if (Date.parse(a.end) <= t) continue
        out.push({ ...a, dasa: d.lord, bhukti: b.lord })
        if (out.length >= count) return out
      }
    }
  }
  return out
}
