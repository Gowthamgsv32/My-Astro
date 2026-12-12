import tzlookup from '@photostructure/tz-lookup'

/** IANA time zone for a place (offline lookup), e.g. 'Asia/Kolkata'. */
export function timeZoneFor(lat, lon) {
  try {
    return tzlookup(+lat, +lon)
  } catch {
    return null
  }
}

/** UTC offset in minutes of a time zone at a given instant, using the browser's historical tz data. */
// Creating an Intl.DateTimeFormat is slow (milliseconds); panchang / muhurtham scans call this thousands of times.
const offsetFmts = new Map()
const offsetFmt = (tz) => {
  let f = offsetFmts.get(tz)
  if (!f) offsetFmts.set(tz, (f = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'longOffset' })))
  return f
}

export function offsetMinutesAt(tz, date) {
  const name = offsetFmt(tz)
    .formatToParts(date).find((p) => p.type === 'timeZoneName')?.value || 'GMT'
  const m = /GMT([+-])(\d{1,2})(?::?(\d{2}))?(?::?(\d{2}))?/.exec(name)
  if (!m) return 0
  return (m[1] === '-' ? -1 : 1) * (+m[2] * 60 + +(m[3] || 0) + +(m[4] || 0) / 60)
}

export function formatOffset(minutes) {
  const sign = minutes < 0 ? '-' : '+'
  const a = Math.abs(Math.round(minutes))
  return `${sign}${String(Math.floor(a / 60)).padStart(2, '0')}:${String(a % 60).padStart(2, '0')}`
}

export function parseOffset(offset) {
  const m = /^([+-])(\d\d):(\d\d)$/.exec(offset || '')
  if (!m || +m[3] > 59) return null
  const minutes = (m[1] === '-' ? -1 : 1) * (+m[2] * 60 + +m[3])
  return Math.abs(minutes) > 14 * 60 ? null : minutes
}

/** Local wall-clock date ('YYYY-MM-DD') + time ('HH:MM') in a fixed offset → UTC Date. */
export function localToUtcWithOffset(date, time, offsetMinutes) {
  const t = time.length === 5 ? `${time}:00` : time
  return new Date(Date.parse(`${date}T${t}Z`) - offsetMinutes * 60000)
}

/** Local wall-clock time in an IANA zone → UTC Date (handles DST and historical offsets). */
export function localToUtc(date, time, tz) {
  const naive = localToUtcWithOffset(date, time, 0)
  let utc = new Date(naive - offsetMinutesAt(tz, naive) * 60000)
  utc = new Date(naive - offsetMinutesAt(tz, utc) * 60000)
  return utc
}

/** Calendar parts of an instant in a zone (or fixed offset in minutes). */
export function localParts(date, zone) {
  const shifted = typeof zone === 'number' ? new Date(+date + zone * 60000) : new Date(+date + offsetMinutesAt(zone, date) * 60000)
  return {
    date: shifted.toISOString().slice(0, 10),
    time: shifted.toISOString().slice(11, 16),
    year: shifted.getUTCFullYear(), month: shifted.getUTCMonth() + 1, day: shifted.getUTCDate(),
  }
}

export function addDays(dateStr, n) {
  return new Date(Date.parse(dateStr + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10)
}

export const daysBetween = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000)
