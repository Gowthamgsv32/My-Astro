// Small customer-register helpers shared by the app shell (badge count) and the customers tab.
export const DAY = 86400000
export const isoDay = (t = Date.now()) => {
  const d = new Date(t)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Days from today to the next birthday (0 = today), from a YYYY-MM-DD date. */
export function daysToBirthday(dob) {
  const m = /^\d{4}-(\d{2})-(\d{2})$/.exec(dob || '')
  if (!m) return null
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  let b = new Date(now.getFullYear(), +m[1] - 1, +m[2])
  if (b < today) b = new Date(now.getFullYear() + 1, +m[1] - 1, +m[2])
  return Math.round((b - today) / DAY)
}

export const pendingNotes = (c, today = isoDay()) => (c.notes || []).filter((n) => n.followUp && !n.done && n.followUp <= today)

/** Follow-ups due and birthdays today, across all customers (the menu badge). */
export const dueCount = (customers) => customers.reduce((n, c) => n + pendingNotes(c).length + (daysToBirthday(c.dob) === 0 ? 1 : 0), 0)
