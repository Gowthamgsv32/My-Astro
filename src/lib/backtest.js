// பேயர் விதிகள் பேக்டெஸ்ட்: தினசரி OHLC (CSV / xlsx) → ஒவ்வொரு விதியும் சாதாரண நாட்களைவிட நன்றாக வேலை செய்ததா?
import { bayerEvents } from './astro.js'

const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 }
function toIso(v) {
  if (typeof v === 'number' && v > 20000 && v < 80000) return new Date(Math.round((v - 25569) * 86400000)).toISOString().slice(0, 10)
  const s = String(v ?? '').replace(/"/g, '').trim()
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
  if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`
  m = s.match(/^(\d{1,2})[-/ ]([A-Za-z]{3})[A-Za-z]*[-/ ](\d{2,4})/)
  if (m && MON[m[2].toLowerCase()]) return `${m[3].length === 2 ? '20' + m[3] : m[3]}-${String(MON[m[2].toLowerCase()]).padStart(2, '0')}-${m[1].padStart(2, '0')}`
  m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/)
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`
  return null
}
const n = (x) => (typeof x === 'number' ? x : +String(x ?? '').replace(/[,"\s]/g, ''))

/** rows[][] → [{ date, high, low, close }] பழையது முதல் */
export function parseOhlc(rows) {
  const hi = rows.findIndex((r) => r?.some((c) => /^(date|historical ?date|தேதி)/i.test(String(c ?? '').replace(/"/g, '').trim())) && r.some((c) => /close/i.test(String(c ?? ''))))
  if (hi < 0) return []
  const H = rows[hi].map((c) => String(c ?? '').replace(/"/g, '').trim().toLowerCase())
  const col = (re) => H.findIndex((h) => re.test(h))
  const d = col(/^date|^historical ?date|தேதி/), h = col(/^high/), l = col(/^low/), c = col(/^close|^ltp|^price/)
  const out = []
  for (const r of rows.slice(hi + 1)) {
    const date = toIso(r?.[d]), close = n(r?.[c])
    if (!date || !Number.isFinite(close)) continue
    out.push({ date, close, high: Number.isFinite(n(r[h])) ? n(r[h]) : close, low: Number.isFinite(n(r[l])) ? n(r[l]) : close })
  }
  out.sort((a, b) => a.date.localeCompare(b.date))
  return out.filter((x, i) => i === 0 || x.date !== out[i - 1].date)
}

const DIR = { up: 1, down: -1, bottom: 1, top: -1 }
const HORIZON = { 2: 3, 5: 8 } // விதியில் சொன்ன நாட்கள்; மற்றவை 5

/** bars → { from, to, days, rules: [{ rule, kind, n, move, moveBase, hit, hitBase, swing, swingBase, score }] } */
export async function backtestBayer(bars, onProgress) {
  if (bars.length < 60) throw Error('குறைந்தது 60 நாள் தரவு வேண்டும்')
  const from = new Date(bars[0].date + 'T00:00:00Z'), to = new Date(bars.at(-1).date + 'T00:00:00Z')
  const days = (to - from) / 86400000
  const ev = []
  for (let s = 0; s < days; s += 365) {
    onProgress?.(Math.round((s / days) * 100))
    const part = await bayerEvents(new Date(from.getTime() + s * 86400000), Math.min(365, days - s))
    ev.push(...part)
  }
  const C = bars.map((b) => b.close), N = C.length
  const idxOf = (iso) => { const d = iso.slice(0, 10); let lo = 0, hi2 = N - 1; while (lo < hi2) { const m = (lo + hi2) >> 1; if (bars[m].date < d) lo = m + 1; else hi2 = m } return bars[lo].date >= d ? lo : -1 }
  const ret = (i, k) => (i + k < N ? C[i + k] / C[i] - 1 : null)
  // ±5 நாள் உச்ச / அடிமட்டம் (swing)
  const W = 5
  const swingH = new Set(), swingL = new Set()
  for (let i = W; i < N - W; i++) {
    const win = bars.slice(i - W, i + W + 1)
    if (bars[i].high >= Math.max(...win.map((b) => b.high))) swingH.add(i)
    if (bars[i].low <= Math.min(...win.map((b) => b.low))) swingL.add(i)
  }
  const nearSwing = (i, kind) => { for (let j = i - 3; j <= i + 3; j++) if ((kind !== 'bottom' && swingH.has(j)) || (kind !== 'top' && swingL.has(j))) return true; return false }
  const base = (k) => {
    const r = []; for (let i = 0; i + k < N; i++) r.push(ret(i, k))
    return { abs: r.reduce((a, x) => a + Math.abs(x), 0) / r.length, up: r.filter((x) => x > 0).length / r.length }
  }
  const baseSwing = { top: 0, bottom: 0, turn: 0 }
  let cnt = 0
  for (let i = W + 3; i < N - W - 3; i++) { cnt++; for (const k of Object.keys(baseSwing)) if (nearSwing(i, k)) baseSwing[k]++ }
  for (const k of Object.keys(baseSwing)) baseSwing[k] /= cnt || 1
  const byRule = {}
  for (const e of ev) {
    const i = idxOf(e.date)
    if (i < 0 || i >= N - 1) continue
    ;(byRule[e.rule] ||= { rule: e.rule, kind: e.kind, idx: [] }).idx.push(i)
  }
  const rules = Object.values(byRule).map((r) => {
    const k = HORIZON[r.rule] || 5, b = base(k)
    const rs = r.idx.map((i) => ret(i, k)).filter((x) => x != null)
    const move = rs.reduce((a, x) => a + Math.abs(x), 0) / (rs.length || 1)
    const dir = DIR[r.kind]
    const hit = dir ? rs.filter((x) => x * dir > 0).length / (rs.length || 1) : null
    const hitBase = dir ? (dir > 0 ? b.up : 1 - b.up) : null
    const sw = ['top', 'bottom', 'turn'].includes(r.kind) ? r.idx.filter((i) => i >= W + 3 && i < N - W - 3) : []
    const swing = sw.length ? sw.filter((i) => nearSwing(i, r.kind)).length / sw.length : null
    const swingBase = sw.length ? baseSwing[r.kind] : null
    const ratios = [move / b.abs, hit != null ? hit / hitBase : null, swing != null ? swing / swingBase : null].filter((x) => x != null)
    const score = ratios.reduce((a, x) => a + x, 0) / ratios.length
    return { rule: r.rule, kind: r.kind, horizon: k, n: rs.length, move, moveBase: b.abs, hit, hitBase, swing, swingBase, score }
  }).sort((a, b) => a.rule - b.rule)
  onProgress?.(100)
  return { from: bars[0].date, to: bars.at(-1).date, bars: N, events: ev.length, rules }
}
