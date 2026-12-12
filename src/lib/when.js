// Small time formatters for live panchang / transit cards (device or given time zone).
const z = (n) => String(n).padStart(2, '0')

const fmts = new Map() // one formatter per zone: constructing Intl.DateTimeFormat is slow
function parts(iso, timeZone) {
  let f = fmts.get(timeZone || '')
  if (!f) fmts.set(timeZone || '', (f = new Intl.DateTimeFormat('en-GB', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })))
  return Object.fromEntries(f.formatToParts(new Date(iso)).map((x) => [x.type, x.value]))
}

/** "9:11 AM" */
export function fmtTime(iso, timeZone) {
  if (!iso) return '—'
  const p = parts(iso, typeof timeZone === 'string' ? timeZone : undefined)
  const h = +p.hour
  return `${(h % 12) || 12}:${p.minute} ${h < 12 ? 'AM' : 'PM'}`
}

/** "23-12-2026" */
export function fmtDay(iso, timeZone) {
  if (!iso) return '—'
  const p = parts(iso, typeof timeZone === 'string' ? timeZone : undefined)
  return `${p.day}-${p.month}-${p.year}`
}

/** "23-12 6:25 PM" (short) */
export function fmtWhen(iso, timeZone) {
  if (!iso) return '—'
  const p = parts(iso, typeof timeZone === 'string' ? timeZone : undefined)
  return `${p.day}-${p.month} ${fmtTime(iso, timeZone)}`
}

export const pad2 = z
