import { useEffect, useState } from 'react'
import { planets, shortNames, signs, transitAt } from '../lib/astro.js'

// South Indian fixed-sign layout: Pisces at top-left, Aries/Taurus/Gemini follow clockwise.
const chartCells = [[11, 0, 1, 2], [10, null, null, 3], [9, null, null, 4], [8, 7, 6, 5]]
const CELL = 96
// room around the grid for the live கோச்சார labels
const PAD_X = 74, PAD_Y = 58
const T_COLOR = '#0b7d5e'
const T_LINE = 19

/** Live transit positions, refreshed every minute while `on`. */
export function useLiveTransit(on = true) {
  const [tr, setTr] = useState(null)
  useEffect(() => {
    if (!on) return undefined
    let alive = true
    const tick = () => transitAt(new Date()).then((r) => alive && setTr(r)).catch(() => {})
    tick()
    const id = setInterval(tick, 60000)
    return () => { alive = false; clearInterval(id) }
  }, [on])
  return on ? tr : null
}

const label = (p, x) => `${shortNames[p]}${x.retro && p !== 'Rahu' && p !== 'Ketu' ? '(வ)' : ''}`
const dms = (d) => `${Math.floor(d)}°${String(Math.floor((d % 1) * 60)).padStart(2, '0')}′`

/** Transit labels for one sign, written just outside its cell. */
function TransitMarks({ sign, r, col, transit }) {
  const list = planets.filter((p) => transit.positions[p]?.sign === sign)
  if (!list.length) return null
  const x0 = col * CELL, y0 = r * CELL
  const common = { fontSize: 16.5, fontWeight: 800, fontStyle: 'italic', fill: T_COLOR, className: 'transit-mark' }
  const tip = (p) => <title>{`கோச்சாரம்: ${shortNames[p]} ${signs[sign]} ${dms(transit.positions[p].degree)}${transit.positions[p].retro ? ' வக்ரம்' : ''}`}</title>
  if (r === 0 || r === 3) {
    // top / bottom rows: two per line, stacked away from the grid
    const lines = []
    for (let i = 0; i < list.length; i += 2) lines.push(list.slice(i, i + 2))
    return lines.map((ps, i) => {
      const y = r === 0 ? y0 - 12 - (lines.length - 1 - i) * T_LINE : y0 + CELL + 22 + i * T_LINE
      return (
        <text key={i} x={x0 + CELL / 2} y={y} textAnchor="middle" {...common}>
          {ps.map((p, j) => <tspan key={p} dx={j ? 6 : 0}>{tip(p)}{label(p, transit.positions[p])}</tspan>)}
        </text>
      )
    })
  }
  // left / right columns: one per line, centred on the cell
  const left = col === 0
  const top = y0 + CELL / 2 - ((list.length - 1) * T_LINE) / 2 + 6
  return list.map((p, i) => (
    <text key={p} x={left ? x0 - 10 : x0 + CELL + 10} y={top + i * T_LINE} textAnchor={left ? 'end' : 'start'} {...common}>
      {tip(p)}{label(p, transit.positions[p])}
    </text>
  ))
}

export default function SouthIndianChart({ chart, kind, transit, pad = false }) {
  const isD9 = kind === 'd9'
  const signOf = (p) => (isD9 ? chart.positions[p]?.navamsaSign : chart.positions[p]?.sign)
  const lagna = isD9 ? chart.ascDetails?.navamsaSign : chart.ascSign

  if (isD9 && (lagna == null || planets.some((p) => signOf(p) == null)))
    return <div className="chart-unavailable">Manual Entry-ல் நவாம்சம் கணக்கிட தேவையான கிரக Degrees இல்லை. Automatic Calculate பயன்படுத்தவும்.</div>

  const showT = !isD9 && transit
  const padded = pad || showT
  const box = padded ? `${-PAD_X} ${-PAD_Y} ${384 + 2 * PAD_X} ${384 + 2 * PAD_Y}` : '0 0 384 384'

  return (
    <svg className="south-chart-svg" viewBox={box} role="img" aria-label={`${isD9 ? 'நவாம்ச' : 'ராசி'} கட்டம்${showT ? ' – வெளியே பச்சை எழுத்தில் இன்றைய கோச்சாரம்' : ''}`}>
      <rect x="96" y="96" width="192" height="192" fill="#f4e6ca" stroke="#aa8556" />
      <text x="192" y="181" textAnchor="middle" fontSize="22" fontWeight="700" fill="#805b2e">{isD9 ? 'நவாம்சம்' : 'ராசி'}</text>
      <text x="192" y="207" textAnchor="middle" fontSize="14" fill="#805b2e">{isD9 ? 'D9 Chart' : 'D1 Chart'}</text>
      {showT && <text x="192" y="232" textAnchor="middle" fontSize="11.5" fontStyle="italic" fontWeight="700" fill={T_COLOR}>வெளியே: கோச்சாரம்</text>}
      {chartCells.flatMap((row, r) => row.map((sign, col) => {
        if (sign === null) return null
        const x = col * CELL, y = r * CELL
        const occupants = planets.filter((p) => signOf(p) === sign).map((p) => shortNames[p])
        if (lagna === sign) occupants.unshift('ல')
        const lines = []
        for (let i = 0; i < occupants.length; i += 3) lines.push(occupants.slice(i, i + 3).join('  '))
        return (
          <g key={sign}>
            <rect x={x} y={y} width={CELL} height={CELL} fill="#fffaf0" stroke="#aa8556" strokeWidth="1" />
            <text x={x + 6} y={y + 17} fontSize="12" fill="#705a3b">{signs[sign]}</text>
            {lines.map((line, i) => (
              <text key={i} x={x + CELL / 2} y={y + 43 + i * 18} textAnchor="middle" fontSize="14" fontWeight="600" fill={lagna === sign && i === 0 ? '#a34a12' : '#172d50'}>{line}</text>
            ))}
            {showT && <TransitMarks sign={sign} r={r} col={col} transit={transit} />}
          </g>
        )
      }))}
    </svg>
  )
}
