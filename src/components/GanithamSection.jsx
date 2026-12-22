import { useMemo, useState } from 'react'
import SouthIndianChart from './SouthIndianChart.jsx'
import ShadbalaBox from './ShadbalaBox.jsx'
import AltDasaBox from './AltDasaBox.jsx'
import JaiminiBox from './JaiminiBox.jsx'
import AvGocharaBox from './AvGocharaBox.jsx'
import { planetName, signName } from '../lib/i18n.js'
import { VARGAS, ashtakavarga, classicYogas, nazhigai, vargaChart } from '../lib/jathagaGanitham.js'

const N = (p) => planetName('ta', p)
const S = (s) => signName('ta', s)
const SEVEN = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']
// South-Indian cell order, as in the printed jathagam (Pisces top-left)
const GRID = [[11, 0, 1, 2], [10, null, null, 3], [9, null, null, 4], [8, 7, 6, 5]]
const tone = (v) => (v >= 30 ? 'av-hi' : v <= 24 ? 'av-lo' : '')

/** ஜாதகக் கணிதம் – varga charts, ashtakavarga, classical yogas and the birth நாழிகை figures. */
export default function GanithamSection({ chart }) {
  const av = useMemo(() => ashtakavarga(chart), [chart])
  const yogas = useMemo(() => classicYogas(chart), [chart])
  const nz = useMemo(() => nazhigai(chart), [chart])
  const vargas = useMemo(() => VARGAS.map(([n, ta, d, use]) => [n, ta, d, use, vargaChart(chart, n)]).filter((x) => x[4]), [chart])
  const [bav, setBav] = useState('sarva')
  if (!av && !yogas.length) return null
  const fromAsc = (s) => ((s - chart.ascSign + 12) % 12) + 1
  const sav = av?.sarva
  const best = sav ? [...sav.keys()].sort((a, b) => sav[b] - sav[a]).slice(0, 3) : []
  const weak = sav ? [...sav.keys()].sort((a, b) => sav[a] - sav[b]).slice(0, 3) : []
  const grid = av && (bav === 'sarva' ? sav : av[bav])
  return (
    <section id="sec-ganitham" className="result-block golden ganitham">
      <h2 className="result-title">ஜாதகக் கணிதம் – வர்க்கக் கட்டம், அஷ்டவர்க்கம், யோகங்கள், ஷட்பலம், மாற்று தசைகள், ஜைமினி</h2>

      {(nz.udayadi != null || nz.starDone != null) && (
        <div id="jg-nazhigai" className="gp-box">
          <h3>ஜனன கால நாழிகை</h3>
          <ul className="vg-list">
            {nz.udayadi != null && <li>சூரிய உதயாதி ஜனன நாழிகை: <b>{nz.udayadi.toFixed(2)}</b> நாழிகை</li>}
            {nz.agasu != null && <li>அகசு (பகல் அளவு): <b>{nz.agasu.toFixed(2)}</b> நாழிகை · இரவு: {nz.night?.toFixed(2)} நாழிகை</li>}
            {nz.starDone != null && <li>ஜன்ம நட்சத்திரம் பிறப்பில் கழிந்தது: <b>{nz.starDone}%</b> ({nz.pada}-ம் பாதம்; பாதத்தில் மீதம் {nz.padaLeft}%) – தசா இருப்பு இதிலிருந்தே கணக்கிடப்படுகிறது.</li>}
          </ul>
          <p className="hint">1 நாழிகை = 24 நிமிடம்; 1 நாள் = 60 நாழிகை.</p>
        </div>
      )}

      {vargas.length > 0 && (
        <div id="jg-varga" className="gp-box">
          <h3>வர்க்கக் கட்டங்கள் (ராசி, நவாம்சம் தவிர)</h3>
          <div className="jg-vargas">
            {vargas.map(([n, ta, d, use, vc]) => (
              <figure key={n} className="jg-varga">
                <SouthIndianChart chart={vc} kind="d1" center={[ta, d]} />
                <figcaption><b>{ta} ({d})</b> – {use} · லக்னம் {S(vc.ascSign)}</figcaption>
              </figure>
            ))}
          </div>
          <p className="hint">திரிம்சாம்சம் (D30) தமிழ் ஜாதகக் கணினி முறைப்படி. மற்றவை பராசர முறை.</p>
        </div>
      )}

      {av && (
        <div id="jg-av" className="gp-box">
          <h3>அஷ்டவர்க்கம் {bav === 'sarva' ? '– சர்வாஷ்டவர்க்கம் (மொத்தம் 337)' : `– ${N(bav)} பின்னாஷ்டவர்க்கம்`}</h3>
          <div className="jg-tabs" role="tablist">
            <button type="button" className={bav === 'sarva' ? 'on' : ''} onClick={() => setBav('sarva')}>சர்வ</button>
            {SEVEN.map((p) => <button key={p} type="button" className={bav === p ? 'on' : ''} onClick={() => setBav(p)}>{N(p)} ({av[p].reduce((a, b) => a + b, 0)})</button>)}
          </div>
          <div className="jg-avgrid">
            {GRID.flat().map((s, i) => s == null
              ? (i === 5 ? <div key="c" className="jg-avc">{bav === 'sarva' ? 'சர்வ' : N(bav)}<small>{bav === 'sarva' ? 'அஷ்டவர்க்கம்' : 'பின்னம்'}</small></div> : null)
              : (
                <div key={s} className={`jg-av ${bav === 'sarva' ? tone(grid[s]) : grid[s] >= 5 ? 'av-hi' : grid[s] <= 2 ? 'av-lo' : ''}${s === chart.ascSign ? ' lag' : ''}`}>
                  <small>{S(s)}{s === chart.ascSign ? ' · ல' : ''}</small><b>{grid[s]}</b>
                </div>
              ))}
          </div>
          <details className="jg-table">
            <summary>முழு அட்டவணை (கிரகம் × ராசி)</summary>
            <div className="scroll">
              <table>
                <thead><tr><th>கிரகம்</th>{[...Array(12).keys()].map((s) => <th key={s}>{S(s).slice(0, 3)}</th>)}<th>மொ</th></tr></thead>
                <tbody>
                  {SEVEN.map((p) => <tr key={p}><th>{N(p)}</th>{av[p].map((v, s) => <td key={s} className={v >= 5 ? 'av-hi' : v <= 2 ? 'av-lo' : ''}>{v}</td>)}<td><b>{av[p].reduce((a, b) => a + b, 0)}</b></td></tr>)}
                  <tr><th>சர்வ</th>{sav.map((v, s) => <td key={s} className={tone(v)}><b>{v}</b></td>)}<td><b>337</b></td></tr>
                </tbody>
              </table>
            </div>
          </details>
          <ul className="vg-list">
            <li className="good">பலமான பாவங்கள் (அதிகப் புள்ளி): {best.map((s) => `${S(s)} – ${fromAsc(s)}-ம் பாவம் (${sav[s]})`).join(', ')}</li>
            <li className="bad">பலவீனமான பாவங்கள் (குறைந்த புள்ளி): {weak.map((s) => `${S(s)} – ${fromAsc(s)}-ம் பாவம் (${sav[s]})`).join(', ')}</li>
            <li>11-ம் பாவப் புள்ளி 12-ம் பாவத்தை விட அதிகம் → வரவு செலவை மிஞ்சும்: {sav[(chart.ascSign + 10) % 12] > sav[(chart.ascSign + 11) % 12] ? 'ஆம் ✓' : 'இல்லை – சேமிப்பில் கவனம்'}</li>
          </ul>
          <p className="hint">சர்வாஷ்டவர்க்கத்தில் 28-க்கு மேல் = நல்ல பாவம்; 25-க்குக் கீழ் = பலவீனம். கோச்சாரத்தில் ஒரு கிரகம் தன் பின்னத்தில் 4-க்கு மேல் புள்ளியுள்ள ராசியில் செல்லும்போது நன்மை, 3-க்குக் கீழ் உள்ள ராசியில் சிரமம்.</p>
        </div>
      )}

      <AvGocharaBox chart={chart} av={av} />

      {yogas.length > 0 && (
        <div id="jg-yoga" className="gp-box">
          <h3>ஜாதகருக்கு அமைந்த யோகங்கள் ({yogas.length})</h3>
          <ol className="jg-yogas">
            {yogas.map((y, i) => <li key={i} className={y.good ? 'good' : 'bad'}><b>{y.name}</b> – {y.why}</li>)}
          </ol>
          <p className="hint">யோகம் பலன் தருவது யோக கிரகத்தின் தசா-புக்தியிலும், அந்தக் கிரகம் பலமாக இருக்கும்போதும் மட்டுமே.</p>
        </div>
      )}

      <ShadbalaBox chart={chart} />
      <AltDasaBox chart={chart} />
      <JaiminiBox chart={chart} />
    </section>
  )
}
