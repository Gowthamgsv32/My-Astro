// அஷ்டவர்க்க கோச்சாரம்: the slow planets' sign stays for the next years, judged by the planet's own
// binna ashtakavarga bindus in that sign (and the sarva total), not only by the house from the Moon;
// inside each sign, the 8 kakshyas (3°45' each) show which months give or withhold results.
import { AV, ashtakavarga } from './jathagaGanitham.js'
import { GOOD_HOUSES } from './gochara.js'
import { kakshyaSpans, signIngresses, transitAt } from './astro.js'

export const KAKSHYA_LORDS = ['Saturn', 'Jupiter', 'Mars', 'Sun', 'Venus', 'Mercury', 'Moon', 'Asc']
const house = (from, to) => ((to - from + 12) % 12) + 1

/** Did `contributor` give `planet` a bindu in `sign`? (contributor: a planet or 'Asc') */
export function gaveBindu(chart, planet, sign, contributor) {
  const from = contributor === 'Asc' ? chart.ascSign : chart.positions[contributor]?.sign
  if (!Number.isInteger(from)) return false
  return AV[planet][contributor].some((h) => (from + h - 1) % 12 === sign)
}

/** Saturn's special phases from the Moon sign. */
export function saturnPhase(h) {
  return h === 12 ? 'ஏழரைச் சனி – விரய சனி (முதல் 2½ ஆண்டு)'
    : h === 1 ? 'ஏழரைச் சனி – ஜென்ம சனி (நடு 2½ ஆண்டு)'
      : h === 2 ? 'ஏழரைச் சனி – பாத சனி (கடைசி 2½ ஆண்டு)'
        : h === 8 ? 'அஷ்டம சனி' : h === 4 ? 'அர்த்தாஷ்டம சனி' : h === 7 ? 'கண்டச் சனி' : ''
}

/** Verdict for a planet staying in a sign: { tone 'good'|'mid'|'warn', text }. */
export function judge(planet, bindus, sav, h) {
  const classic = GOOD_HOUSES[planet].includes(h)
  if (bindus == null) {
    // Rahu / Ketu have no binna ashtakavarga: use the sarva total of the sign.
    const tone = sav >= 28 ? (classic ? 'good' : 'mid') : sav < 25 ? 'warn' : classic ? 'good' : 'mid'
    return { tone, text: `${classic ? 'நல்ல இடம்' : 'சாதகமில்லாத இடம்'}; ராசியின் சர்வ பரல் ${sav} ${sav >= 28 ? '(வலுவான ராசி – பாதிப்பு குறையும்)' : sav < 25 ? '(பலவீன ராசி – கவனம்)' : '(நடுத்தரம்)'}` }
  }
  if (bindus >= 5) return { tone: 'good', text: classic ? `நல்ல இடம் + ${bindus} பரல் – முழுப் பலன்` : `இடம் சாதகமில்லை, ஆனால் ${bindus} பரல் – பாதிப்பு மிகக் குறைவு, நன்மையும் உண்டு` }
  if (bindus === 4) return { tone: 'mid', text: classic ? 'நல்ல இடம், 4 பரல் – நடுத்தர நன்மை' : 'சாதகமில்லாத இடம், 4 பரல் – கலப்புப் பலன்' }
  return { tone: 'warn', text: classic ? `நல்ல இடம், ஆனால் ${bindus} பரல் மட்டும் – பலன் குறைவு, முயற்சி அதிகம் தேவை` : `சாதகமில்லாத இடம் + ${bindus} பரல் – கவனமான காலம், பரிகாரம் நல்லது` }
}

/**
 * The plan for the next `years`: { av, rows: [{ planet, sign, start, end, h, bindus, sav, phase,
 * tone, text, parts: [{ k, lord, good, start, end, retro }] }] } for Saturn, Jupiter, Rahu and Ketu.
 */
export async function avTransitPlan(chart, start, years = 3) {
  const av = ashtakavarga(chart)
  const moon = chart.positions?.Moon?.sign
  if (!av || !Number.isInteger(moon)) return null
  const [spans, nodes] = await Promise.all([kakshyaSpans(start, ['Saturn', 'Jupiter'], years), signIngresses(start, ['Rahu'], years)])
  const rows = []
  for (const sp of spans) {
    let r = rows[rows.length - 1]
    if (!r || r.planet !== sp.planet || r.sign !== sp.sign) {
      const h = house(moon, sp.sign)
      const bindus = av[sp.planet][sp.sign]
      r = { planet: sp.planet, sign: sp.sign, start: sp.start, end: sp.end, h, bindus, sav: av.sarva[sp.sign], phase: sp.planet === 'Saturn' ? saturnPhase(h) : '', parts: [], ...judge(sp.planet, bindus, av.sarva[sp.sign], h) }
      rows.push(r)
    }
    r.end = sp.end
    const lord = KAKSHYA_LORDS[sp.k]
    r.parts.push({ k: sp.k, lord, good: gaveBindu(chart, sp.planet, sp.sign, lord), start: sp.start, end: sp.end, retro: sp.retro })
  }
  // Rahu / Ketu: sign stays only (their sign at the start, then each change).
  const now = (await transitAt(new Date(start + 'T12:00:00Z'))).positions.Rahu.sign
  const changes = [{ date: start, sign: now }, ...nodes.filter((e) => e.planet === 'Rahu').map((e) => ({ date: e.date, sign: e.sign }))]
  changes.forEach((c, i) => {
    const end = changes[i + 1]?.date || null
    for (const [pl, sg] of [['Rahu', c.sign], ['Ketu', (c.sign + 6) % 12]]) {
      const h = house(moon, sg)
      rows.push({ planet: pl, sign: sg, start: c.date, end, h, bindus: null, sav: av.sarva[sg], phase: '', parts: [], ...judge(pl, null, av.sarva[sg], h) })
    }
  })
  const order = { Saturn: 0, Jupiter: 1, Rahu: 2, Ketu: 3 }
  rows.sort((a, b) => order[a.planet] - order[b.planet] || a.start.localeCompare(b.start))
  // Merge consecutive kakshya parts with the same verdict into month ranges for display.
  for (const r of rows) {
    const m = []
    for (const p of r.parts) {
      const last = m[m.length - 1]
      if (last && last.good === p.good) { last.end = p.end; if (!last.lords.includes(p.lord)) last.lords.push(p.lord) } else m.push({ good: p.good, start: p.start, end: p.end, lords: [p.lord] })
    }
    r.ranges = m
  }
  return { av, rows }
}

/** Bindus of a planet in a sign (for other sections): null for Rahu / Ketu / missing chart data. */
export function bindusFor(chart, planet, sign) {
  if (!AV[planet]) return null
  const av = ashtakavarga(chart)
  return av ? av[planet][sign] : null
}
