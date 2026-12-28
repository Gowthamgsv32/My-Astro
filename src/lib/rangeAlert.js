/**
 * பெரிய அசைவு வாய்ப்பு – "ஏற்ற இறக்கம் தொடர்ந்து வரும்" (volatility clustering).
 * தினசரி இடைவெளி = (High − Low) ÷ முந்தைய Close × 100.
 * "பெரிய அசைவு நாள்" = அந்தக் குறியீட்டின் சொந்த வரலாற்றில் மேல் 20% இடைவெளி.
 * NIFTY 50 12 ஆண்டு (2015–2026) தரவில் கணக்கிட்ட இயல்பு அட்டவணை; கோப்பு கொடுத்தால் அதன் சொந்த வரலாற்றிலிருந்து மீண்டும் கணக்கிடும்.
 */

// NIFTY 50, 2015–2026: நேற்றைய இடைவெளியின் 5 பங்கு எல்லைகள் (%) → இன்று பெரிய அசைவு வாய்ப்பு
export const NIFTY_DEFAULT = { q: [0.63, 0.82, 1.04, 1.41], p: [0.07, 0.13, 0.16, 0.22, 0.42], base: 0.2, src: 'NIFTY 50 · 2015–2026 · 2967 நாள்' }

const bucket = (v, q) => q.reduce((k, t) => k + (v >= t ? 1 : 0), 0)
const quant = (sorted, f) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * f))]

/** நேற்றைய High / Low / Close (முந்தைய Close இல்லையெனில் நேற்றைய Close) → வாய்ப்பு */
export function manualOdds(high, low, close, table = NIFTY_DEFAULT) {
  if (!(high > 0 && low > 0 && close > 0 && high >= low)) return null
  const range = ((high - low) / close) * 100
  const k = bucket(range, table.q)
  return { range, k, p: table.p[k], base: table.base, src: table.src }
}

/**
 * தினசரி bars ({date, high, low, close}, தேதி வரிசையில்) → அதன் சொந்த வரலாற்றில் எல்லைகள், வாய்ப்புகள்,
 * கடைசி நாளுக்குப் பின் வரும் அடுத்த வர்த்தக நாளுக்கான வாய்ப்பு (20 நாள் சராசரியுடன் சேர்த்து).
 */
export function rangeStats(bars) {
  if (!bars || bars.length < 60) return null
  const r = []
  for (let i = 1; i < bars.length; i++) r.push(((bars[i].high - bars[i].low) / bars[i - 1].close) * 100)
  const own = bars.length >= 250
  const s = [...r].sort((a, b) => a - b)
  const q = own ? [0.2, 0.4, 0.6, 0.8].map((f) => quant(s, f)) : NIFTY_DEFAULT.q
  const big = q[3]
  let p = NIFTY_DEFAULT.p
  if (own) {
    const hit = [0, 0, 0, 0, 0], n = [0, 0, 0, 0, 0]
    for (let i = 1; i < r.length; i++) { const k = bucket(r[i - 1], q); n[k]++; if (r[i] >= big) hit[k]++ }
    p = n.map((c, k) => (c ? hit[k] / c : 0))
  }
  // 20 நாள் சராசரி இடைவெளி – மூன்று பங்கு; நேற்று × சராசரி சேர்க்கை வாய்ப்பு
  const avg = (i) => r.slice(i - 20, i).reduce((a, b) => a + b, 0) / 20
  const avgs = []
  for (let i = 20; i < r.length; i++) avgs.push(avg(i))
  const as = [...avgs].sort((a, b) => a - b)
  const aq = [quant(as, 1 / 3), quant(as, 2 / 3)]
  const yb = (v) => (v >= big ? 2 : v <= q[0] ? 0 : 1)
  const ab = (v) => (v >= aq[1] ? 2 : v >= aq[0] ? 1 : 0)
  const cell = {}
  for (let i = 21; i < r.length; i++) {
    const key = `${yb(r[i - 1])}${ab(avg(i))}`
    const c = (cell[key] ??= { n: 0, hit: 0 })
    c.n++; if (r[i] >= big) c.hit++
  }
  const last = r[r.length - 1], lastAvg = r.length >= 20 ? avg(r.length) : null
  const k = bucket(last, q)
  const combo = lastAvg == null ? null : cell[`${yb(last)}${ab(lastAvg)}`]
  return {
    from: bars[0].date, to: bars[bars.length - 1].date, days: r.length, own,
    q, p, big, last, lastAvg, k,
    pNext: p[k],
    pCombo: combo && combo.n >= 30 ? combo.hit / combo.n : null,
    comboN: combo?.n ?? 0,
    avgLevel: lastAvg == null ? null : ab(lastAvg),
  }
}

/** வாய்ப்பு → நிலை */
export function oddsLevel(p) {
  if (p >= 0.35) return ['high', '⚡⚡ பெரிய அசைவு வாய்ப்பு அதிகம்']
  if (p >= 0.18) return ['mid', '⚡ சாதாரண அசைவு']
  return ['low', '😴 அமைதியான நாள் வாய்ப்பு']
}
