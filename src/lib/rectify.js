// ⏰ பிறந்த நேரச் சரிபார்ப்பு (birth-time rectification): the chart is re-cast every few minutes
// around the given time; for each candidate the dasa / bhukti / antara running on each known life
// event is scored by how closely those lords are tied to the event's houses and karakas (the same
// links the question bank uses: lord of, placed in, karaka). The candidate whose periods explain the
// events best ranks first. A helper for the astrologer's judgement – not a replacement for it.
import { calculateChart } from './astro.js'
import { currentPeriod, subPeriods } from './dasa.js'
import { QB_TOPICS, answerTopic } from './questionBank.js'

export const EVENTS = [
  ['whenmarry', '💍 திருமணம்'],
  ['getjob', '💼 முதல் வேலை'],
  ['promotion', '📈 பதவி உயர்வு'],
  ['childyoga', '👶 குழந்தை பிறப்பு'],
  ['house', '🏠 வீடு வாங்கியது / கட்டியது'],
  ['vehicle', '🚗 வாகனம் வாங்கியது'],
  ['abroad', '✈️ வெளிநாடு சென்றது'],
  ['bizstart', '🏪 தொழில் தொடக்கம்'],
  ['jobchange', '🔁 வேலை மாற்றம்'],
]
const topic = (id) => QB_TOPICS.find((t) => t.id === id)
const offMin = (s) => { const m = /^([+-])(\d{2}):?(\d{2})$/.exec(s || '+05:30'); return m ? (m[1] === '-' ? -1 : 1) * (+m[2] * 60 + +m[3]) : 330 }

/** How well the periods running on `date` in `chart` explain the event. → { v, dasa, bhukti, antara, why } */
export function eventFit(chart, id, date) {
  const a = answerTopic(chart, topic(id))
  const cp = chart.dasa ? currentPeriod(chart.dasa, new Date(`${date}T12:00:00`)) : null
  if (!a || !cp) return { v: 0 }
  const r = (p) => a.rel.get(p)?.v || 0
  const t = Date.parse(`${date}T12:00:00`)
  const sook = cp.antaraStart ? subPeriods(cp.antara, cp.antaraStart, cp.antaraEnd).find((x) => Date.parse(x.start) <= t && t < Date.parse(x.end))?.lord : null
  const v = r(cp.dasa) * 0.5 + r(cp.bhukti) + r(cp.antara) * 0.6 + r(sook) * 0.3
  return { v, ...cp, sook, why: [...new Set([...(a.rel.get(cp.bhukti)?.why || []), ...(a.rel.get(cp.antara)?.why || [])])].slice(0, 3) }
}

/**
 * Candidates every `step` minutes within ±range of the chart's birth time.
 * → [{ k (minutes from given), local 'HH:MM', chart, score, fits: [{id, date, v, …}] }] best first.
 */
export async function rectify(chart, events, { range = 60, step = 2, onProgress } = {}) {
  const off = offMin(chart.utcOffset)
  const utc = Date.parse(chart.utc)
  const out = []
  const ks = []
  for (let k = -range; k <= range; k += step) ks.push(k)
  for (let i = 0; i < ks.length; i++) {
    const k = ks[i]
    const local = new Date(utc + (off + k) * 60000).toISOString()
    const c = await calculateChart({ date: local.slice(0, 10), time: local.slice(11, 16), offset: chart.utcOffset || '+05:30', lat: chart.lat, lon: chart.lon })
    c.gender = chart.gender
    const fits = events.map((e) => ({ ...e, ...eventFit(c, e.id, e.date) }))
    out.push({ k, local: local.slice(11, 16), chart: c, score: fits.reduce((a, f) => a + f.v, 0), fits })
    if (i % 6 === 0) { onProgress?.(i / ks.length); await new Promise((r) => setTimeout(r, 0)) }
  }
  onProgress?.(1)
  return out
}

/**
 * Neighbouring candidates with the same score form one window (the periods do not change inside
 * it): → [{ from, to (minutes), score, pct, mid (candidate), edge, given }] best first.
 */
export function windows(cands, range) {
  const byK = [...cands].sort((a, b) => a.k - b.k)
  const max = Math.max(...byK.map((x) => x.score)) || 1
  const out = []
  for (const c of byK) {
    const last = out[out.length - 1]
    if (last && Math.abs(last.score - c.score) < 0.01 && last.lagna === c.chart.ascSign) { last.to = c.k; last.items.push(c) } else out.push({ from: c.k, to: c.k, score: c.score, lagna: c.chart.ascSign, items: [c] })
  }
  return out.map((w) => ({ ...w, pct: Math.round((100 * w.score) / max), mid: w.items[Math.floor(w.items.length / 2)], edge: w.from === -range || w.to === range, given: w.from <= 0 && w.to >= 0 }))
    .sort((a, b) => b.score - a.score || (b.to - b.from) - (a.to - a.from))
}
