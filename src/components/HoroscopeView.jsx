import { AYANAMSAS, planets, signs } from '../lib/astro.js'
import { nakName, planetName, signName, t } from '../lib/i18n.js'
import DoshaSection from './DoshaSection.jsx'
import { useState } from 'react'
import SouthIndianChart, { useLiveTransit } from './SouthIndianChart.jsx'
import { MARK_STYLE, chartMarks } from '../lib/chartMarks.js'
import { upagrahas } from '../lib/upagraha.js'
import UpagrahaGochara from './UpagrahaGochara.jsx'

export function modeLabel(chart) {
  if (!chart) return ''
  if (chart.method === 'manual') return 'Manual Entry'
  return chart.engine || 'Swiss Ephemeris · Lahiri'
}

const TR_KEY = 'astro.transitOn'
const MK_KEY = 'astro.chartMarks'
const UP_KEY = 'astro.upagraha'

/** Colour key for the முடக்கு / சூன்ய / யோகி … highlights, with each one's value for this chart. */
function MarksLegend({ marks, lang }) {
  const en = lang === 'en'
  const P = (ps) => (ps.length ? ps.map((p) => planetName(lang, p)).join(', ') : (en ? 'no planet' : 'கிரகம் இல்லை'))
  const S = (ss) => ss.map((x) => signName(lang, x)).join(', ')
  const f = marks.facts
  const val = {
    mudakkuSign: `${S(f.mudakkuSign.signs)} · ${f.mudakkuSign.house}${en ? 'th house' : 'ம் பாவம்'}`,
    soonyaSign: S(f.soonyaSign.signs),
    avayogi: `${P(f.avayogi.planets)} (${nakName(lang, f.avayogi.nak)})`,
    mudakkuLord: P(f.mudakkuLord.planets),
    soonyaLord: P(f.soonyaLord.planets),
    yogi: `${P(f.yogi.planets)} (${nakName(lang, f.yogi.nak)})`,
    vainasika: `${nakName(lang, f.vainasika.nak)} – ${P(f.vainasika.planets)}`,
    mudakkuStar: `${nakName(lang, f.mudakkuStar.nak)} – ${P(f.mudakkuStar.planets)}`,
  }
  return (
    <ul className="mk-legend" aria-label={en ? 'Chart highlights' : 'கட்ட வண்ணக் குறிப்பு'}>
      {Object.entries(MARK_STYLE).map(([k, m]) => (
        <li key={k} className={`mk-${m.kind}`} style={{ '--mk': m.color, '--mkf': m.fill || m.color }}>
          <i aria-hidden="true" />
          <span><b>{en ? m.en : m.ta}</b> {val[k]}</span>
        </li>
      ))}
    </ul>
  )
}
const fmtNow = (iso) => {
  const d = new Date(iso), z = (n) => String(n).padStart(2, '0')
  return `${z(d.getDate())}-${z(d.getMonth() + 1)}-${d.getFullYear()} ${z(d.getHours())}:${z(d.getMinutes())}`
}

export default function HoroscopeView({ chart, lang = 'ta' }) {
  const [trOn, setTrOn] = useState(() => localStorage.getItem(TR_KEY) !== '0')
  const transit = useLiveTransit(trOn && !!chart)
  const [mkOn, setMkOn] = useState(() => localStorage.getItem(MK_KEY) !== '0')
  const [upOn, setUpOn] = useState(() => localStorage.getItem(UP_KEY) !== '0')
  if (!chart) return null
  const ups = chart.method === 'manual' ? [] : upagrahas(chart)
  const toggleUp = () => { localStorage.setItem(UP_KEY, upOn ? '0' : '1'); setUpOn(!upOn) }
  const extras = upOn && ups.length ? ups.map((u) => ({ sign: u.sign, short: u.short, title: `${u.ta} ${dms(u.degree)}` })) : null
  const toggleTr = () => { localStorage.setItem(TR_KEY, trOn ? '0' : '1'); setTrOn(!trOn) }
  const marks = mkOn ? chartMarks(chart) : null
  const toggleMk = () => { localStorage.setItem(MK_KEY, mkOn ? '0' : '1'); setMkOn(!mkOn) }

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
        <div className="chart-panel">
          <h3>{en ? 'Rasi Chart (D1)' : 'ராசி கட்டம் (D1)'}</h3>
          <SouthIndianChart chart={chart} kind="d1" transit={transit} marks={marks} extras={extras} />
          <div className="transit-legend">
            {transit
              ? <span><i className="live-dot" /> <b className="transit-key">{en ? 'Green italic' : 'பச்சை சாய்வு எழுத்து'}</b> = {en ? 'live transit (outside the boxes)' : 'இப்போதைய கோச்சாரம் (கட்டத்துக்கு வெளியே)'} · {fmtNow(transit.at)} · (வ) = {en ? 'retrograde' : 'வக்ரம்'}</span>
              : <span>{trOn ? (en ? 'Loading transit…' : 'கோச்சாரம் கணிக்கிறது…') : (en ? 'Transit hidden' : 'கோச்சாரம் மறைக்கப்பட்டுள்ளது')}</span>}
            <button type="button" className="transit-toggle" onClick={toggleTr}>{trOn ? (en ? 'Hide transit' : 'கோச்சாரம் மறை') : (en ? 'Show transit' : 'கோச்சாரம் காட்டு')}</button>
          </div>
          {chart.panchang && (
            <div className="mk-box">
              <button type="button" className="mk-toggle" aria-pressed={mkOn} onClick={toggleMk}>🎨 {mkOn ? (en ? 'Hide highlights' : 'வண்ணக் குறிப்பு மறை') : (en ? 'Show highlights (mudakku, soonya, yogi…)' : 'வண்ணக் குறிப்பு காட்டு (முடக்கு, சூன்யம், யோகி…)')}</button>
              {marks && <MarksLegend marks={marks} lang={lang} />}
            </div>
          )}
          {ups.length > 0 && (
            <div className="mk-box">
              <button type="button" className="mk-toggle" aria-pressed={upOn} onClick={toggleUp}>🌑 {upOn ? (en ? 'Hide upagrahas' : 'உபகிரகங்கள் மறை') : (en ? 'Show upagrahas (Dhuma, Vyatipata…)' : 'உபகிரகங்கள் காட்டு (தூமன், வியதிபாதன்…)')}</button>
              {upOn && <p className="upa-legend">{ups.map((u) => <span key={u.id}><b>{u.short}</b> = {u.ta}</span>)}</p>}
            </div>
          )}
        </div>
        <div className="chart-panel"><h3>{en ? 'Navamsa Chart (D9)' : 'நவாம்ச கட்டம் (D9)'}</h3><SouthIndianChart chart={chart} kind="d9" pad={!!transit} /></div>
      </div>
      {ups.length > 0 && <UpagrahaGochara chart={chart} lang={lang} />}
    </section>
      <DoshaSection chart={chart} lang={lang} />
    <section id="sec-planets" className="result-block">
      <h2 className="result-title">{t(lang, 'planets')}</h2>
      <div id="chartout" className="scroll">
        <p><b>{t(lang, 'lagna')}:</b> {signName(lang, chart.ascSign)} {chart.ayanamsa ? ` | ${(AYANAMSAS[chart.ayanamsaKey] || AYANAMSAS.lahiri)[lang === 'en' ? 'en' : 'ta']} அயனாம்சம்: ${dms(chart.ayanamsa)}` : ''}</p>
        <p className="swipe-hint">{en ? '← swipe the table for more columns →' : '← மேலும் நெடுவரிசைகளுக்கு அட்டவணையை நகர்த்தவும் →'}</p>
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
        {ups.length > 0 && (
          <>
            <h3 className="sub-title">{en ? 'Upagrahas (shadow planets)' : 'உபகிரகங்கள் (அப்ரகாச கிரகங்கள்)'}</h3>
            <table className="upa-table">
              <thead><tr><th>{en ? 'Upagraha' : 'உபகிரகம்'}</th><th>{en ? 'Sign' : 'ராசி'}</th><th>{en ? 'House' : 'பாவகம்'}</th><th>Degree</th><th>{en ? 'Nakshatra / Pada' : 'நட்சத்திரம் / பாதம்'}</th><th>{en ? 'Nature' : 'தன்மை'}</th></tr></thead>
              <tbody>
                {ups.map((u) => (
                  <tr key={u.id}>
                    <td><b>{u.ta}</b></td><td>{signName(lang, u.sign)}</td><td>{u.house}</td><td>{dms(u.degree)}</td>
                    <td>{nakName(lang, u.nak)} {u.pada}</td><td className={`upa-nature tone-${u.tone}`}>{u.nature}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="hint">{en ? 'From the Sun: Dhuma = Sun + 133°20′, Vyatipata = 360° − Dhuma, Parivesha = Vyatipata + 180°, Indrachapa = 360° − Parivesha, Upaketu = Indrachapa + 16°40′.' : 'சூரியனிலிருந்து கணிப்பு: தூமன் = சூரியன் + 133°20′, வியதிபாதன் = 360° − தூமன், பரிவேடன் = வியதிபாதன் + 180°, இந்திரதனுசு = 360° − பரிவேடன், தூமகேது = இந்திரதனுசு + 16°40′. தன்மை பொது விதி மட்டும்.'}</p>
            {!en && <p className="hint">முக்கிய கிரகம் முடங்கி இயங்காதபோது அதன் உபகிரகம் இயங்கத் தொடங்கும் (மாநாட்டு உரை): குரு → எமகண்டன், சந்திரன் → பரிவேடன், புதன் → அர்த்தப்பிரகரணன், ராகு (இரட்டிப்பு முடக்கு) → வியதிபாதன், கேது → தூமகேது. வியதிபாத யோகத்தின் யோகாதிபதி திருச்செங்கோடு அர்த்தநாரீஸ்வரர்.</p>}
          </>
        )}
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
