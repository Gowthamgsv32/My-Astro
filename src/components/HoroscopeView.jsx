import { names, planets, signs } from '../lib/astro.js'
import SouthIndianChart from './SouthIndianChart.jsx'

export function modeLabel(chart) {
  if (!chart) return ''
  if (chart.method === 'manual') return '(Manual)'
  return `(${chart.engine || 'Swiss Ephemeris – Lahiri'})`
}

export default function HoroscopeView({ chart }) {
  if (!chart) return <div className="scroll"><p className="muted">Automatic Calculate அல்லது Manual Entry தேர்வு செய்யவும்.</p></div>

  const moon = chart.positions.Moon?.sign
  const isManual = chart.method === 'manual'
  return (
    <>
      <div id="horoscopeSummary" className="horoscope-summary" aria-live="polite">
        <div className="astro-fact"><span>ஜென்ம ராசி / Moon Sign</span><strong>{Number.isInteger(moon) ? signs[moon] : '—'}</strong><small>சந்திரன் இருக்கும் ராசி</small></div>
        <div className="astro-fact"><span>ஜென்ம லக்னம் / Ascendant</span><strong>{Number.isInteger(chart.ascSign) ? signs[chart.ascSign] : '—'}</strong><small>உதய லக்ன ராசி</small></div>
      </div>
      <div id="southCharts" className="south-charts">
        <div className="chart-panel"><h3>ராசி கட்டம் (D1)</h3><SouthIndianChart chart={chart} kind="d1" /></div>
        <div className="chart-panel"><h3>நவாம்ச கட்டம் (D9)</h3><SouthIndianChart chart={chart} kind="d9" /></div>
      </div>
      <div id="chartout" className="scroll">
        <p><b>லக்னம்:</b> {signs[chart.ascSign]} {chart.ayanamsa ? ` | Lahiri ayanamsa: ${chart.ayanamsa.toFixed(3)}°` : ''}</p>
        <table>
          <thead><tr><th>கிரகம்</th><th>ராசி</th><th>பாவகம்</th><th>ராசிக்குள் Degree</th><th>நட்சத்திரம் / பாதம்</th><th>நவாம்சம்</th></tr></thead>
          <tbody>
            {planets.map((p) => {
              const pos = chart.positions[p]
              return (
                <tr key={p}>
                  <td>{names[p]}</td>
                  <td>{signs[pos.sign]}</td>
                  <td>{pos.house}</td>
                  <td>{isManual || pos.degreeInSign == null ? '—' : pos.degreeInSign.toFixed(2) + '°'}</td>
                  <td>{pos.nakshatra || '—'} {pos.pada || ''}</td>
                  <td>{pos.navamsaSign == null ? '—' : signs[pos.navamsaSign]}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <p className="hint">{[chart.ephemerisSource, chart.nodeType, chart.houseSystem].filter(Boolean).join(' • ')}</p>
      </div>
    </>
  )
}
