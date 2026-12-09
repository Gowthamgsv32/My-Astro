import { planets, shortNames, signs } from '../lib/astro.js'

// South Indian fixed-sign layout: Pisces at top-left, Aries/Taurus/Gemini follow clockwise.
const chartCells = [[11, 0, 1, 2], [10, null, null, 3], [9, null, null, 4], [8, 7, 6, 5]]
const CELL = 96

export default function SouthIndianChart({ chart, kind }) {
  const isD9 = kind === 'd9'
  const signOf = (p) => (isD9 ? chart.positions[p]?.navamsaSign : chart.positions[p]?.sign)
  const lagna = isD9 ? chart.ascDetails?.navamsaSign : chart.ascSign

  if (isD9 && (lagna == null || planets.some((p) => signOf(p) == null)))
    return <div className="chart-unavailable">Manual Entry-ல் நவாம்சம் கணக்கிட தேவையான கிரக Degrees இல்லை. Automatic Calculate பயன்படுத்தவும்.</div>

  return (
    <svg className="south-chart-svg" viewBox="0 0 384 384" role="img" aria-label={`${isD9 ? 'நவாம்ச' : 'ராசி'} கட்டம்`}>
      <rect x="96" y="96" width="192" height="192" fill="#f4e6ca" stroke="#aa8556" />
      <text x="192" y="181" textAnchor="middle" fontSize="22" fontWeight="700" fill="#805b2e">{isD9 ? 'நவாம்சம்' : 'ராசி'}</text>
      <text x="192" y="207" textAnchor="middle" fontSize="14" fill="#805b2e">{isD9 ? 'D9 Chart' : 'D1 Chart'}</text>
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
          </g>
        )
      }))}
    </svg>
  )
}
