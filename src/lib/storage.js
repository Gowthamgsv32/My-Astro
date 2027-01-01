// Same localStorage key and shape as the original V1.x app, so existing data keeps working.
export const STORAGE_KEY = 'my_astrology_ai_v1'
const seed = { rules: [], customers: [], reports: [] }

export function loadDb() {
  try {
    return { ...seed, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') }
  } catch {
    return structuredClone(seed)
  }
}

export function saveDb(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
}

// Device-only extras that travel with the backup: "my life" chart, ticks and notes, consultation
// log and rate, the saved place. (Reminder caches and UI settings are left out.)
const EXTRA = /^astro\.(me[.\w-]*|quiz\.v1|sessions\.v1|session\.rate|brand|snippets\.v1|snippets\.lang|todayLoc)$/
export const BACKUP_AT = 'astro.lastBackup'

export function exportBackup(db) {
  const extra = {}
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (EXTRA.test(k)) extra[k] = localStorage.getItem(k) }
  const now = new Date()
  const blob = new Blob([JSON.stringify({ version: 2, exported: now.toISOString(), data: db, extra }, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `my-astrology-backup-${now.toLocaleDateString('en-CA')}.json`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  try { localStorage.setItem(BACKUP_AT, now.toISOString()) } catch { /* full */ }
}

/** Days since the last backup from this device (null = never). */
export const daysSinceBackup = () => { const t = Date.parse(localStorage.getItem(BACKUP_AT) || ''); return Number.isFinite(t) ? Math.floor((Date.now() - t) / 864e5) : null }

export async function readBackup(file) {
  if (file.size > 5e6) throw Error('File too large')
  const v = JSON.parse(await file.text())
  if (!v.data || !['rules', 'customers', 'reports'].every((k) => Array.isArray(v.data[k]))) throw Error('Invalid backup')
  const restoreExtra = () => { for (const [k, x] of Object.entries(v.extra || {})) if (EXTRA.test(k) && typeof x === 'string') localStorage.setItem(k, x) }
  return { rules: v.data.rules, customers: v.data.customers, reports: v.data.reports, restoreExtra }
}

export const uid = () => crypto.randomUUID()
