import { useEffect, useState } from 'react'
import { panchangNow, panchangOnDate } from '../lib/astro.js'
import { nakName, planetName, signName } from '../lib/i18n.js'
import { RxAdd, fromTara } from './RxSection.jsx'
import StarPadaCard from './StarPadaCard.jsx'
import StarGuideCard from './StarGuideCard.jsx'
import { JSD, JSD_SOURCE } from '../lib/janmaStarDosha.js'
import { BHAIRAVA_DAYS, BHAIRAVA_NOTES, SC_NAME, starBhairava, starCareer } from '../lib/starCareer.js'
import { NAK_INFO, NW_SOURCE, TARA_NAMES, UTHIRAM_EXTRA, friendlyStars, loadTaraTexts, taraLabel, taraOf } from '../lib/nakshatraWorship.js'

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const dm = (s) => (s ? s.slice(8) + '-' + s.slice(5, 7) : '')

/** Star of each of the next 30 days (at sunrise, at the chart's place): first date for every star. */
export function useComingStars(chart) {
  const [days, setDays] = useState(null)
  useEffect(() => {
    let live = true
    const loc = { lat: chart.lat, lon: chart.lon, timeZone: chart.timeZone, utcOffset: chart.utcOffset }
    const d0 = new Date()
    const dates = Array.from({ length: 30 }, (_, i) => iso(new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + i)))
    Promise.all(dates.map((d) => panchangOnDate(d, loc).then((p) => [d, p.nakshatra]))).then((list) => live && setDays(list)).catch(() => {})
    return () => { live = false }
  }, [chart])
  return days
}

/** ஜென்ம நட்சத்திர வழிபாடு: deity, tree, temple, and worship on the friendly tara-star days. */
export default function NakshatraWorshipSection({ chart }) {
  const birth = chart.panchang?.nakshatra
  const [texts, setTexts] = useState(null)
  const days = useComingStars(chart)
  const [rk, setRk] = useState(null)
  useEffect(() => {
    let live = true
    panchangNow({ lat: chart.lat, lon: chart.lon, timeZone: chart.timeZone }).then((p) => live && setRk({ rahu: p.rahu, weekday: p.weekday })).catch(() => {})
    return () => { live = false }
  }, [chart])
  useEffect(() => { let live = true; loadTaraTexts().then((t) => live && setTexts(t)).catch(() => {}); return () => { live = false } }, [])
  if (!Number.isInteger(birth)) return null

  const info = NAK_INFO[birth]
  const chapter = texts?.[birth]
  const stars = friendlyStars(birth)
  const nextOf = (n) => days?.find(([, s]) => s === n)?.[0]
  const today = days?.[0]
  const todayTara = today ? taraOf(birth, today[1]) : null
  const todayText = today && TARA_NAMES[todayTara] ? chapter?.[1]?.[today[1]] : null
  const moonSign = chart.positions?.Moon?.sign

  return (
    <section id="sec-nakw" className="result-block nakw">
      <h2 className="result-title">ஜென்ம நட்சத்திர வழிபாடு</h2>
      <p className="hint">{NW_SOURCE} – பக். {info.page}. ஜென்ம நட்சத்திரத்திலிருந்து 2, 4, 6, 8, 9-வது (சம்பத்து, ஷேம, சாதக, மைத்ர, பரம மைத்ர) தாரை நட்சத்திர நாட்களில் செய்ய வேண்டிய வழிபாடு.</p>

      {JSD[birth] && (
        <details id="janma-star-dosha" className="astro-only">
          <summary>🪔 ஜென்ம நட்சத்திர பாத தோஷம் & பரிகாரம் – {nakName('ta', birth)} {(chart.positions?.Moon?.pada ?? chart.panchang?.pada) ? `${chart.positions?.Moon?.pada ?? chart.panchang.pada}-ம் பாதம்` : ''}</summary>
          <p><b>பாத தோஷம்:</b> {JSD[birth][0]}</p>
          {JSD[birth][1] !== '—' && <p><b>சாந்தி / தானம்:</b> {JSD[birth][1]}</p>}
          <p><b>வழிபாடு:</b> {JSD[birth][2]}</p>
          <p className="muted">நாழிகை = பிறந்த நட்சத்திரப் பாதம் தொடங்கியதிலிருந்து (1 நாழிகை = 24 நிமிடம்). பெற்றோர் சார்ந்த தோஷம் முதல் சில மாதங்களுக்கு மட்டுமே என்பது நூல் கருத்து – பயமுறுத்தாமல் பரிகாரமாகச் சொல்லவும். ஆதாரம்: {JSD_SOURCE}</p>
        </details>
      )}

      <div className="palan-card good">
        <h3>{nakName('ta', birth)}{Number.isInteger(moonSign) ? ` (${signName('ta', moonSign)} ராசி)` : ''}</h3>
        <ul className="nw-facts">
          <li><b>அதிதேவதை:</b> {info.deity} – தினமும் இவருடைய காயத்ரி / மந்திரம் சொல்லி வழிபடலாம்.</li>
          <li><b>நட்சத்திர அதிபதி:</b> {planetName('ta', info.lord)} – நவகிரகத்தில் இவரை வழிபடலாம்.</li>
          {info.tree && <li><b>விருட்சம்:</b> {info.tree} – கோவிலில் இந்த மரம் நட்டு வளர்க்கலாம்; இது தல விருட்சமாக உள்ள கோவிலுக்குச் செல்லலாம்.</li>}
          {info.symbol && <li><b>வடிவம் / குறியீடு:</b> {info.symbol}</li>}
          {info.temple && <li><b>வழிபாடு, பரிகாரத்திற்கு ஏற்ற கோவில்:</b> {info.temple}</li>}
          {info.shrine && <li><b>நூல் கூறும் சிறப்புத் தலம்:</b> {info.shrine}</li>}
        </ul>
        {birth === 11 && <ul className="nw-facts">{UTHIRAM_EXTRA.map((t) => <li key={t}>{t} <span className="page">(பக். 103–107)</span></li>)}</ul>}
      </div>

      <StarPadaCard chart={chart} />
      <StarGuideCard chart={chart} />

      {(() => {
        const sc = starCareer(birth)
        const bh = starBhairava(birth)
        const wd = rk?.weekday ?? new Date().getDay()
        const hm = (x) => new Date(x).toLocaleTimeString('ta-IN', { hour: 'numeric', minute: '2-digit' })
        const DAYS = ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி']
        return (
          <>
            {sc && (
              <div className="palan-card sc-card">
                <h3>💼 {nakName('ta', birth)} – பொருந்தும் தொழில்கள் <span className="page">({SC_NAME} பக். {sc.page})</span></h3>
                <div className="sc-chips">{sc.jobs.map((j) => <span key={j}>{j}</span>)}</div>
                <p className="hint">நட்சத்திரப் பொதுப் பலன் – 10-ம் இடம், தசா புத்தியுடன் சேர்த்துத் தேர்ந்தெடுக்கவும் (பிரச்சனை → தீர்வு பகுதியில் "வேலை / தொழில்" பார்க்கவும்).</p>
              </div>
            )}
            {bh && (
              <div className="palan-card good bh-card">
                <h3>🔱 பைரவ வழிபாடு <span className="page">({SC_NAME})</span></h3>
                <p className="bh-star">ஜென்ம நட்சத்திர பைரவர்: <b>{bh.name}</b>{bh.place ? <> – <b>{bh.place}</b></> : <span className="muted"> (தலம் PDF-இல் குறிப்பிடப்படவில்லை)</span>} <span className="page">(பக். {bh.page})</span></p>
                {rk?.rahu && <p className="bh-today">இன்று {DAYS[wd]} – ராகு காலம் <b>{hm(rk.rahu[0])} – {hm(rk.rahu[1])}</b>{rk.rahu[2] && <span className="pill uttamam">இப்போது ராகு காலம்</span>}: {BHAIRAVA_DAYS[wd][0]} → <b>{BHAIRAVA_DAYS[wd][1]}</b> <span className="page">(பக். {BHAIRAVA_DAYS[wd][2]})</span></p>}
                <details>
                  <summary>7 நாள் ராகு கால பைரவ வழிபாடு</summary>
                  <table className="karma-table bh-table">
                    <thead><tr><th>கிழமை</th><th>சாற்ற / படைக்க</th><th>பலன்</th></tr></thead>
                    <tbody>{BHAIRAVA_DAYS.map(([what, why, pg], i) => <tr key={i} className={i === wd ? 'hi' : ''}><td><b>{DAYS[i]}</b></td><td>{what}</td><td>{why} <span className="page">(பக். {pg})</span></td></tr>)}</tbody>
                  </table>
                  <ul>{BHAIRAVA_NOTES.map(([t, pg]) => <li key={t}>{t} <span className="page">(பக். {pg})</span></li>)}</ul>
                </details>
              </div>
            )}
          </>
        )
      })()}

      {today && (
        <div className={'palan-card ' + (TARA_NAMES[todayTara] ? 'good' : '')}>
          <h3>இன்று {nakName('ta', today[1])} – {taraLabel(todayTara)}</h3>
          {todayText ? <p>{todayText[0]} <span className="page">(பக். {todayText[1]})</span></p>
            : TARA_NAMES[todayTara] ? <p className="muted">இன்று நல்ல தாரை நாள்; இந்த நட்சத்திரத்திற்கு நூலில் தனி வழிபாடு இல்லை.</p>
              : <p className="muted">இன்று நூல் கூறும் தாரை வழிபாட்டு நாள் அல்ல. அடுத்த நாள்: {(() => { const n = days.find(([, s]) => TARA_NAMES[taraOf(birth, s)]); return n ? `${dm(n[0])} (${nakName('ta', n[1])})` : '—' })()}</p>}
        </div>
      )}

      <div className="palan-card">
        <h3>நட்சத்திர நாள் வழிபாடுகள்</h3>
        {!texts && <p className="muted">ஏற்றுகிறது…</p>}
        {[2, 4, 6, 8, 9].map((t) => (
          <div key={t} className="nw-group">
            <h4>{TARA_NAMES[t]}</h4>
            {stars.filter((s) => s.tara === t).map((s) => {
              const x = chapter?.[1]?.[s.nak]
              const next = nextOf(s.nak)
              return (
                <details key={s.nak}>
                  <summary><b>{nakName('ta', s.nak)}</b>{next && <span className="pill madhyamam">அடுத்து: {dm(next)}</span>}{x && <RxAdd chart={chart} item={fromTara(s.nak, x)} />}</summary>
                  {x ? <p>{x[0]} <span className="page">(பக். {x[1]})</span></p> : <p className="muted">இந்த நாளுக்கு நூலில் தனி வழிபாடு இல்லை.</p>}
                </details>
              )
            })}
          </div>
        ))}
      </div>
      <p className="hint">நூலின் உரை OCR மூலம் எடுக்கப்பட்டது; சில சொற்களில் எழுத்துப் பிழை இருக்கலாம். தேதிகள் சூரிய உதய நேர நட்சத்திரப்படி.</p>
    </section>
  )
}
