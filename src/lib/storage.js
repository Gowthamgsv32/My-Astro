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

export function exportBackup(db) {
  const blob = new Blob([JSON.stringify({ version: 1, exported: new Date().toISOString(), data: db }, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'my-astrology-backup.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

export async function readBackup(file) {
  if (file.size > 5e6) throw Error('File too large')
  const v = JSON.parse(await file.text())
  if (!v.data || !['rules', 'customers', 'reports'].every((k) => Array.isArray(v.data[k]))) throw Error('Invalid backup')
  return { rules: v.data.rules, customers: v.data.customers, reports: v.data.reports }
}

export const uid = () => crypto.randomUUID()
