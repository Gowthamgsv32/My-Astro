// 🗺️ வாழ்க்கை வரைபடம்: the whole life on one page – each mahadasa coloured by its lord's strength
// in the chart, the Saturn phases (ஏழரை / அஷ்டமம்) from the Moon sign, and the bhukti windows that
// best bring marriage, work, house, children and travel (the question bank's house–karaka links).
import { signIngresses } from './astro.js'
import { QB_TOPICS, answerTopic } from './questionBank.js'
import { strength } from './myLife.js'

const YEAR = 365.25 * 864e5
export const MAP_TOPICS = [
  ['whenmarry', '💍', 'திருமணம்', 20, 42],
  ['getjob', '💼', 'வேலை / உயர்வு', 18, 45],
  ['house', '🏠', 'வீடு / சொத்து', 25, 65],
  ['childyoga', '👶', 'குழந்தை', 22, 42],
  ['abroad', '✈️', 'வெளிநாடு / தூரப் பயணம்', 18, 65],
]

export async function lifeMap(chart, maxAge = 90) {
  const birth = Date.parse(chart.utc)
  const age = (t) => (t - birth) / YEAR
  const dasas = (chart.dasa?.dasas || []).map((d) => ({ lord: d.lord, from: Math.max(0, age(Date.parse(d.start))), to: Math.min(maxAge, age(Date.parse(d.end))), start: d.start, end: d.end, tone: strength(chart, d.lord)[0] || 'mid' })).filter((d) => d.to > 0 && d.from < maxAge)
  const windows = []
  for (const [id, icon, label, lo, hi] of MAP_TOPICS) {
    const a = answerTopic(chart, QB_TOPICS.find((t) => t.id === id))
    if (!a) continue
    const r = (p) => a.rel.get(p)?.v || 0
    const cands = []
    for (const d of chart.dasa?.dasas || []) for (const b of d.bhuktis) {
      const f = age(Date.parse(b.start)), t = age(Date.parse(b.end))
      if (t < lo || f > hi) continue
      const v = r(d.lord) * 0.6 + r(b.lord)
      if (v >= 3) cands.push({ id, icon, label, from: f, to: t, v, dasa: d.lord, bhukti: b.lord, start: b.start, end: b.end })
    }
    cands.sort((x, y) => y.v - x.v)
    const pick = []
    for (const c of cands) if (pick.length < 2 && !pick.some((p) => Math.abs(p.from - c.from) < 4)) pick.push(c)
    windows.push(...pick)
  }
  // Saturn phases from the Moon sign
  const moon = chart.positions?.Moon?.sign
  const spans = []
  if (Number.isInteger(moon)) {
    const d0 = chart.utc.slice(0, 10)
    const mid = new Date(birth + 45 * YEAR).toISOString().slice(0, 10)
    const ing = [...await signIngresses(d0, ['Saturn'], 45), ...await signIngresses(mid, ['Saturn'], 46)]
    let cur = { at: 0, sign: chart.positions.Saturn.sign }
    const steps = [cur, ...ing.map((g) => ({ at: age(Date.parse(g.date)), sign: g.sign }))].filter((x) => x.at <= maxAge)
    steps.forEach((s, i) => {
      const h = ((s.sign - moon + 12) % 12) + 1
      const kind = [12, 1, 2].includes(h) ? 'ezharai' : h === 8 ? 'ashtama' : null
      const to = steps[i + 1]?.at ?? maxAge
      if (!kind) return
      const last = spans[spans.length - 1]
      if (last && last.kind === kind && Math.abs(last.to - s.at) < 0.05) last.to = to
      else spans.push({ kind, from: s.at, to })
    })
  }
  return { now: age(Date.now()), dasas, windows: windows.sort((a, b) => a.from - b.from), saturn: spans.filter((s) => s.to - s.from > 0.3) }
}
