import { useEffect, useState } from 'react'
import { planets, shortNames, signs, transitAt } from '../lib/astro.js'
import { MARK_STYLE } from '../lib/chartMarks.js'

// South Indian fixed-sign layout: Pisces at top-left, Aries/Taurus/Gemini follow clockwise.
const chartCells = [[11, 0, 1, 2], [10, null, null, 3], [9, null, null, 4], [8, 7, 6, 5]]
const CELL = 96
// room around the grid for the live கோச்சார labels
const PAD_X = 88, PAD_Y = 58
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

export default function SouthIndianChart({ chart, kind, transit, pad = false, marks = null, extras = null, center = null, extraSize = 10.5 }) {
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
      {marks && !isD9 && (
        <defs>
          <linearGradient id="mk-both" x1="0" y1="0" x2="1" y2="1">
            <stop offset="50%" stopColor={MARK_STYLE.mudakkuSign.fill} /><stop offset="50%" stopColor={MARK_STYLE.soonyaSign.fill} />
          </linearGradient>
        </defs>
      )}
      <rect x="96" y="96" width="192" height="192" fill="#f4e6ca" stroke="#aa8556" />
      <text x="192" y="181" textAnchor="middle" fontSize={center ? 19 : 22} fontWeight="700" fill={center ? '#7a2f8f' : '#805b2e'}>{center ? center[0] : isD9 ? 'நவாம்சம்' : 'ராசி'}</text>
      <text x="192" y="207" textAnchor="middle" fontSize={center ? 17 : 14} fontWeight={center ? 700 : 400} fill={center ? '#7a2f8f' : '#805b2e'}>{center ? center[1] : isD9 ? 'D9 Chart' : 'D1 Chart'}</text>
      {showT && <text x="192" y="232" textAnchor="middle" fontSize="11.5" fontStyle="italic" fontWeight="700" fill={T_COLOR}>வெளியே: கோச்சாரம்</text>}
      {chartCells.flatMap((row, r) => row.map((sign, col) => {
        if (sign === null) return null
        const x = col * CELL, y = r * CELL
        const occ = planets.filter((p) => signOf(p) === sign)
        const items = (lagna === sign ? ['L'] : []).concat(occ)
        const sRoles = (!isD9 && marks?.signRoles[sign]) || []
        const pRoles = (p) => (!isD9 && marks?.planetRoles[p]) || []
        const per = occ.some((p) => pRoles(p).length) ? 2 : 3
        const lines = []
        for (let i = 0; i < items.length; i += per) lines.push(items.slice(i, i + per))
        const fill = sRoles.length === 2 ? 'url(#mk-both)' : sRoles.length ? MARK_STYLE[sRoles[0]].fill : '#fffaf0'
        return (
          <g key={sign}>
            <rect x={x} y={y} width={CELL} height={CELL} fill={fill} stroke="#aa8556" strokeWidth="1" />
            {sRoles.length > 0 && <rect x={x + 2.5} y={y + 2.5} width={CELL - 5} height={CELL - 5} fill="none" stroke={MARK_STYLE[sRoles[0]].color} strokeWidth="2.5" strokeDasharray={sRoles.length === 2 ? '7 4' : undefined} rx="3" className="mk-cell" />}
            <text x={x + 6} y={y + 17} fontSize="12" fill="#705a3b">{signs[sign]}</text>
            {lines.map((line, i) => line.map((p, j) => {
              const cx = x + CELL / 2 + (j - (line.length - 1) / 2) * (per === 2 ? 42 : 31), cy = y + 43 + i * 21
              if (p === 'L') return <text key={p} x={cx} y={cy} textAnchor="middle" fontSize="14" fontWeight="600" fill="#a34a12">ல</text>
              const roles = pRoles(p)
              if (!roles.length) return <text key={p} x={cx} y={cy} textAnchor="middle" fontSize="14" fontWeight="600" fill="#172d50">{shortNames[p]}</text>
              const tip = roles.map((r) => MARK_STYLE[r].ta).join(' · ')
              return (
                <g key={p} className="mk-planet">
                  <title>{`${shortNames[p]}: ${tip}`}</title>
                  <rect x={cx - 19} y={cy - 14.5} width="38" height="20" rx="10" fill={MARK_STYLE[roles[0]].color} />
                  <text x={cx} y={cy} textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#fff" textLength={shortNames[p].length > 2 ? 30 : undefined} lengthAdjust="spacingAndGlyphs">{shortNames[p]}</text>
                  {roles.slice(1).map((r, d) => <circle key={r} cx={cx - ((roles.length - 2) * 7) / 2 + d * 7} cy={cy + 9.5} r="3" fill={MARK_STYLE[r].color} stroke="#fff" strokeWidth="0.8" />)}
                </g>
              )
            }))}
            {sRoles.length > 0 && <text x={x + CELL - 8} y={y + CELL - 9} textAnchor="end" fontSize="10.5" fontWeight="800" className="mk-tag" fill={MARK_STYLE[sRoles[0]].color}>{sRoles.map((r) => MARK_STYLE[r].tag).join(' + ')}</text>}
            {!isD9 && extras && (() => {
              const ex = extras.filter((e) => e.sign === sign)
              if (!ex.length) return null
              return (
                <text x={x + 5} y={y + CELL - (sRoles.length ? 22 : 8)} fontSize={extraSize} fontWeight="700" fill="#7a2f8f" className="upa-mark">
                  <title>{ex.map((e) => e.title).join('\n')}</title>
                  {ex.map((e) => e.short).join(' ')}
                </text>
              )
            })()}
            {showT && <TransitMarks sign={sign} r={r} col={col} transit={transit} />}
          </g>
        )
      }))}
    </svg>
  )
}
