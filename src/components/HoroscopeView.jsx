import { AYANAMSAS, planets, signs } from '../lib/astro.js'
import { nakName, planetName, signName, t } from '../lib/i18n.js'
import DoshaSection from './DoshaSection.jsx'
import SouthIndianChart from './SouthIndianChart.jsx'

export function modeLabel(chart) {
  if (!chart) return ''
  if (chart.method === 'manual') return '(Manual)'
  return `(${chart.engine || 'Swiss Ephemeris – Lahiri'})`
}

export default function HoroscopeView({ chart, lang = 'ta' }) {
  if (!chart) return null

  const moon = chart.positions.Moon?.sign
  const isManual = chart.method === 'manual'
  const en = lang === 'en'
  return (
    <>
    <section id="sec-charts" className="result-block">
      <h2 className="result-title">{t(lang, 'charts')}</h2>
      {!chart.panchang && (
        <div id="horoscopeSummary" className="horoscope-summary" aria-live="polite">
          <div className="astro-fact"><span>ஜென்ம ராசி / Moon Sign</span><strong>{Number.isInteger(moon) ? signs[moon] : '—'}</strong><small>சந்திரன் இருக்கும் ராசி</small></div>
          <div className="astro-fact"><span>ஜென்ம லக்னம் / Ascendant</span><strong>{Number.isInteger(chart.ascSign) ? signs[chart.ascSign] : '—'}</strong><small>உதய லக்ன ராசி</small></div>
        </div>
      )}
      <div id="southCharts" className="south-charts">
        <div className="chart-panel"><h3>{en ? 'Rasi Chart (D1)' : 'ராசி கட்டம் (D1)'}</h3><SouthIndianChart chart={chart} kind="d1" /></div>
        <div className="chart-panel"><h3>{en ? 'Navamsa Chart (D9)' : 'நவாம்ச கட்டம் (D9)'}</h3><SouthIndianChart chart={chart} kind="d9" /></div>
      </div>
    </section>
      <DoshaSection chart={chart} lang={lang} />
    <section id="sec-planets" className="result-block">
      <h2 className="result-title">{t(lang, 'planets')}</h2>
      <div id="chartout" className="scroll">
        <p><b>{t(lang, 'lagna')}:</b> {signName(lang, chart.ascSign)} {chart.ayanamsa ? ` | ${(AYANAMSAS[chart.ayanamsaKey] || AYANAMSAS.lahiri)[lang === 'en' ? 'en' : 'ta']} அயனாம்சம்: ${dms(chart.ayanamsa)}` : ''}</p>
        <table>
          <thead>
            <tr>
              <th>{en ? 'Planet' : 'கிரகம்'}</th><th>{en ? 'Sign' : 'ராசி'}</th><th>{en ? 'House' : 'பாவகம்'}</th>
              <th>{en ? 'Degree' : 'ராசிக்குள் Degree'}</th><th>{en ? 'Nakshatra / Pada' : 'நட்சத்திரம் / பாதம்'}</th><th>{en ? 'Navamsa' : 'நவாம்சம்'}</th>
            </tr>
          </thead>
          <tbody>
            {planets.map((p) => {
              const pos = chart.positions[p]
              const nakIdx = pos.longitude != null && !isManual ? Math.floor(pos.longitude / (360 / 27)) % 27 : null
              return (
                <tr key={p}>
                  <td>{planetName(lang, p)}{pos.speed < 0 && p !== 'Rahu' && p !== 'Ketu' ? (en ? ' (R)' : ' (வ)') : ''}</td>
                  <td>{signName(lang, pos.sign)}</td>
                  <td>{pos.house}</td>
                  <td>{isManual || pos.degreeInSign == null ? '—' : dms(pos.degreeInSign)}</td>
                  <td>{nakIdx == null ? '—' : `${nakName(lang, nakIdx)} ${pos.pada || ''}`}</td>
                  <td>{pos.navamsaSign == null ? '—' : signName(lang, pos.navamsaSign)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <p className="hint">{[chart.ephemerisSource, chart.nodeType, chart.houseSystem].filter(Boolean).join(' • ')}</p>
      </div>
    </section>
    </>
  )
}

/** 12.5 → 12° 30′ 00″ */
function dms(deg) {
  const totalSec = Math.round(deg * 3600)
  const d = Math.floor(totalSec / 3600)
  const m = Math.floor((totalSec % 3600) / 60)
  const s = totalSec % 60
  return `${d}° ${String(m).padStart(2, '0')}′ ${String(s).padStart(2, '0')}″`
}
