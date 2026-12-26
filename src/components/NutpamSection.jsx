import { useEffect, useMemo, useState } from 'react'
import { nakshatras, signs } from '../lib/astro.js'
import { currentPeriod } from '../lib/dasa.js'
import { karmaAnalysis } from '../lib/karma.js'
import { GENERAL_REMEDY, NT_SOURCE, PLANET_REMEDY, DHOOPAM_DAYS, SIMPLE_TIPS, STAR_DAY_TIPS, STAR_SIDDHAR, TA, nutpam } from '../lib/nutpam.js'
import { RxAdd } from './RxSection.jsx'
import { LY_SOURCE, lagnaYoga } from '../lib/lagnaYoga.js'
import { bhriguBindu, nextBirthdays } from '../lib/birthdays.js'
import { TAMIL_MONTHS } from '../lib/tables.js'
import { useLiveTransit } from './SouthIndianChart.jsx'

const WD = ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி']

const Lock = () => <span className="nt-lock">🔒 ஜோதிடருக்கு மட்டும்</span>

/** ஜாதக நுட்பங்கள் & பரிகாரங்கள்: 7-ம் பாவம், உடன்பிறப்பு, தோஷம், பாதகாதிபதி, ஹோமம், மாந்தி, கோச்சாரப் பரிகாரம். */
import SutchumamCard from './SutchumamCard.jsx'
import VazhvuCard from './VazhvuCard.jsx'

export default function NutpamSection({ chart }) {
  const transit = useLiveTransit(true)
  const per = chart.dasa ? currentPeriod(chart.dasa) : null
  const k = useMemo(() => karmaAnalysis(chart), [chart])
  const n = useMemo(() => nutpam(chart, k, transit, per), [chart, k, transit, per])
  if (!n) return null
  const src = NT_SOURCE
  const rx = (id, title, text, extra = {}) => <RxAdd chart={chart} item={{ id: `nt:${id}`, title, text, src, ...extra }} />
  const sib = n.sibling

  return (
    <section id="sec-nutpam" className="result-block nutpam">
      <h2 className="result-title">🔍 ஜாதக நுட்பங்கள் & பரிகாரங்கள்</h2>
      <p className="hint">7-ம் பாவ அனுபவக் குறிப்புகள், உடன்பிறப்பு எண்ணிக்கை, தோஷங்கள், பாதகாதிபதி, ஹோமத் தேர்வு, மாந்தி, கோச்சாரப் பரிகாரம் – இந்த ஜாதகத்துக்குப் பொருந்துவது மட்டும். 🔒 குறியிட்டவை வாடிக்கையாளரிடம் நேரடியாகச் சொல்ல வேண்டாம்.</p>

      <LagnaYogaCard chart={chart} />
      <BirthdayCard chart={chart} transit={transit} />
      <SutchumamCard chart={chart} transit={transit} />
      <VazhvuCard chart={chart} />

      <details id="nt-seventh" className="nt-card" open>
        <summary><b>💍 7-ம் பாவ நுட்பம்</b> – 7-ம் அதிபதி {TA[n.L7]}</summary>
        <ul className="nt-list">
          {n.seventh.map((x) => <li key={x.t} className={`nt-${x.tone}${x.astro ? ' astro-only' : ''}`}>{x.t}{x.astro && <> <Lock /></>}</li>)}
          {!n.seventh.length && <li>தனிக் குறிப்பு இல்லை.</li>}
          {n.headCare && <li className="nt-warn astro-only">7-ம் அதிபதி லக்னத்தில், 5-ம் அதிபதி 8-ல் + சூன்ய / பாதகத் தொடர்பு – தலைக் காயத்தில் கவனம் (வாகனப் பயணம், ஹெல்மெட்). <Lock /></li>}
        </ul>
        {n.biz.length > 0 && <><h4>தொழில், வாடிக்கையாளர், பிற</h4><ul className="nt-list">{n.biz.map((x) => <li key={x}>{x}</li>)}</ul></>}
        {n.touched.length > 0 && (
          <div className="nt-remedy">
            <h4>🛠 தடை தரும் கிரகத்துக்கான பரிகாரம் (7-ம் அதிபதி தொடும் கிரகம்)</h4>
            {n.touched.map(({ p, why }) => {
              const r = PLANET_REMEDY[p]
              return (
                <div key={p} className="nt-planet">
                  <p><b>{TA[p]}</b> ({why.join(', ')}) – பொருட்கள்: {r.items}</p>
                  <ul>{r.do.map((d) => <li key={d}>{d}</li>)}</ul>
                  <p className="astro-only nt-ask">விசாரிக்க: {r.ask.join('; ')} <Lock /></p>
                  {rx(`7-${p}`, `திருமணத் தடை – ${TA[p]} பரிகாரம்`, r.do.slice(0, 3).join('; ') + '.')}
                </div>
              )
            })}
          </div>
        )}
      </details>

      <details id="nt-sibling" className="nt-card">
        <summary><b>👨‍👩‍👧 உடன்பிறப்பு எண்ணிக்கை (நாடி முறை)</b> – சுமார் {sib.count}{sib.max > sib.count ? `–${sib.max}` : ''}</summary>
        <p>ஜீவ காரகன் {TA[sib.karaka]} ({chart.gender === 'female' ? 'பெண் ஜாதகம்' : 'ஆண் ஜாதகம்'}) நின்ற ராசியிலிருந்து 1, 7, 2, 12-ம் ராசிகள் ({sib.signs.map((s) => signs[s]).join(', ')}) – அங்குள்ள கிரகங்கள்: <b>{sib.planets.length ? sib.planets.map((p) => TA[p]).join(', ') : 'இல்லை'}</b>.</p>
        <p>நீச கிரகம் கழித்தல்: {sib.deb.length ? sib.deb.map((p) => TA[p]).join(', ') : 'இல்லை'} · உச்ச கிரகம் 2 ஆகக் கணக்கிடலாம்: {sib.exa.length ? sib.exa.map((p) => TA[p]).join(', ') : 'இல்லை'}.</p>
        <p className="muted astro-only">இந்த எண்ணிக்கை ஜாதகரைத் தவிர்த்த உடன்பிறப்புகள் (கருவில் கலைந்தவை / சிறு வயதில் இழந்தவர்களும் கணக்கில் வரலாம் – கவனமாக விசாரிக்கவும்). <Lock /></p>
        <p className="muted">திசை: காரகனுக்கு 1 – கிழக்கு, 7 – மேற்கு, 2 – தெற்கு, 12 – வடக்கு (உடன்பிறப்புகள் வாழும் திசையை அறியலாம்).</p>
      </details>

      {n.dosha.length > 0 && (
        <details id="nt-dosha" className="nt-card" open>
          <summary><b>⚖️ தோஷங்கள் & பரிகாரம்</b> – {n.dosha.map((d) => d.name).join(', ')}</summary>
          {n.dosha.map((d) => (
            <div key={d.id} className={`nt-dosha${d.astro ? ' astro-only' : ''}`}>
              <h4>{d.name}{d.astro && <> <Lock /></>}</h4>
              <p className="muted">காரணம்: {d.why.join('; ')}</p>
              <p>பரிகாரம்: {d.remedy}</p>
              {rx(d.id, `${d.name} பரிகாரம்`, d.remedy)}
            </div>
          ))}
        </details>
      )}

      {n.badYoga && (
        <details id="nt-yoga" className="nt-card">
          <summary><b>🌗 {n.badYoga[0]} யோகப் பிறப்பு – பரிகாரம்</b></summary>
          <p>{n.badYoga[1]}</p>
          {rx('yoga', `${n.badYoga[0]} யோக பரிகாரம்`, n.badYoga[1])}
        </details>
      )}

      <details id="nt-badhaka" className="nt-card">
        <summary><b>🚧 பாதகாதிபதி</b> – {n.badhaka.house}-ம் பாவம், {TA[n.badhaka.lord]} (நட்சத்திர அதிபதி {TA[n.badhaka.starLord]})</summary>
        <p>பாதகாதிபதி தன் நட்சத்திர அதிபதி வழியாகவே பாதிப்பைத் தருவார் – {TA[n.badhaka.starLord]} காரகத்துவ விஷயங்களில் கவனம்.{n.badhaka.notes.length > 0 && <> {n.badhaka.notes.join('; ')}.</>}</p>
        <p className="muted">உயிர் காரகத்துவத்தைப் (உறவு) பாதித்தால் பொருள் காரகத்துவம் (சொத்து, பொருள்) கூடும்; பொருளைப் பாதித்தால் உறவு காக்கப்படும் – இரண்டும் சேர்ந்து கெடுவது அரிது.</p>
        <ul>{n.badhaka.remedy.map((x) => <li key={x}>{x}</li>)}</ul>
        {rx('badhaka', 'பாதகாதிபதி பரிகாரம்', n.badhaka.remedy.join('; ') + '.')}
      </details>

      <details id="nt-homa" className="nt-card">
        <summary><b>🔥 ஹோமத் தேர்வு</b> – {n.homa.length ? n.homa.map((h) => h.name).join(', ') : 'தனி அவசியம் இல்லை'}</summary>
        {n.homa.length > 0 ? <ul>{n.homa.map((h) => <li key={h.name}><b>{h.name}</b> – {h.why}</li>)}</ul> : <p>இந்த ஜாதகத்தில் குறிப்பிட்ட ஹோம அமைப்பு இல்லை.</p>}
        <p className="muted">பாதிக்கும் கிரகம் நெருப்பு ராசியில் இருந்தால், நவாம்சத்தில் தனுசு / மீனத் தொடர்பு இருந்தால், அல்லது குரு நிவர்த்தி ஸ்தானத்தில் இருந்தால் – ஹோமமே சிறந்த பரிகாரம். மற்றவர்களுக்குத் தானம் / வழிபாடு போதும்.</p>
      </details>

      {n.mandhi && (
        <details id="nt-mandhi" className="nt-card">
          <summary><b>🌑 மாந்தி</b> – {n.mandhi.house}-ம் பாவம், நட்சத்திர அதிபதி {TA[n.mandhi.starLord]}</summary>
          <p>மாந்தி உயிர் காரகத்துவத்தைப் பாதிப்பார், பொருள் காரகத்துவத்துக்கு உதவுவார். மாந்தி நின்ற நட்சத்திர / ராசி அதிபதிக்குரிய பொருட்களை விற்றால் வேகமாக விற்பனையாகும்.{n.mandhi.business && ' இந்த ஜாதகத்தில் மாந்தியின் நட்சத்திர / ராசி அதிபதி 2 / 6 / 10-ல் – தொழில் வெற்றி அமைப்பு.'}</p>
          <p>மாந்தி தன் நட்சத்திரம், தான் நிற்கும் பாவம் ({n.mandhi.house}), தான் பார்க்கும் பாவம் ({n.mandhi.hurts.join(', ') || '–'}) வழியாகப் பாதிப்பு தருவார்.</p>
          <p>பரிகாரம் ({TA[n.mandhi.starLord]}): {n.mandhi.remedy}</p>
          {rx('mandhi', 'மாந்தி பரிகாரம்', n.mandhi.remedy)}
        </details>
      )}

      <details id="nt-transit" className="nt-card" open={!!(n.saturn || n.guru8 || n.chandra8)}>
        <summary><b>🪐 கோச்சாரப் பரிகாரம் (இன்று)</b>{n.saturn ? ` – ${n.saturn.name}` : ''}{n.guru8 ? ' – அஷ்டம குரு' : ''}{n.chandra8 ? ' – இன்று சந்திராஷ்டமம்' : ''}</summary>
        {!transit && <p className="muted">கோச்சாரம் கணக்கிடப்படுகிறது…</p>}
        {n.saturn && <><h4>{n.saturn.name} (சந்திரனுக்கு {n.saturn.from}-ல் சனி)</h4><ul>{n.saturn.list.map((x) => <li key={x}>{x}</li>)}</ul>{rx('sani', `${n.saturn.name} பரிகாரம்`, n.saturn.list.slice(0, 3).join('; ') + '.', { day: 'சனிக்கிழமை' })}</>}
        {transit && !n.saturn && <p>சனி கோச்சாரம் இப்போது ஏழரை / அஷ்டமம் இல்லை.</p>}
        <table className="giri-days"><tbody>{GENERAL_REMEDY.map(([t, v]) => <tr key={t} className={(t.startsWith('சந்திராஷ்டம') && n.chandra8) || (t.startsWith('அஷ்டம குரு') && n.guru8) ? 'me' : ''}><th>{t}</th><td>{v}</td></tr>)}</tbody></table>
      </details>

      <details id="nt-star" className="nt-card">
        <summary><b>🌟 நட்சத்திரச் சித்தர் & நட்சத்திர நாள் குறிப்புகள்</b> – {nakshatras[n.birthNak]}: {n.siddhar?.[0]}</summary>
        {n.siddhar && <p>ஜென்ம நட்சத்திரச் சித்தர்: <b>{n.siddhar[0]}</b> – {n.siddhar[1]}. ஜென்ம நட்சத்திர நாளில் வழிபடலாம்.</p>}
        <ul className="nt-list">{STAR_DAY_TIPS.map(([i, t]) => <li key={i} className={i === n.birthNak ? 'nt-good' : ''}>{t}</li>)}</ul>
        <h4>கிழமை தூபம்</h4>
        <table className="giri-days"><tbody>{DHOOPAM_DAYS.map((t) => { const [d, v] = t.split(' – '); return <tr key={t} className={d === WD[new Date().getDay()] ? 'me' : ''}><th>{d}</th><td>{v}</td></tr> })}</tbody></table>
        <h4>எளிய குறிப்புகள்</h4>
        <ul className="nt-list">{SIMPLE_TIPS.map((t) => <li key={t}>{t}</li>)}</ul>
        <details className="nt-sub">
          <summary>27 நட்சத்திரச் சித்தர்கள்</summary>
          <table className="giri-days"><tbody>{STAR_SIDDHAR.map(([s, p], i) => <tr key={i} className={i === n.birthNak ? 'me' : ''}><th>{nakshatras[i]}</th><td><b>{s}</b> – {p}</td></tr>)}</tbody></table>
        </details>
      </details>

      <small className="muted">ஆதாரம்: {src}. பரிகாரங்கள் நம்பிக்கை சார்ந்த துணை வழிகள் மட்டுமே; உடல்நலம், சட்டம், பணம் தொடர்பான விஷயங்களுக்கு உரிய நிபுணரை அணுகவும்.</small>
    </section>
  )
}

const WHERE = { kt: 'இருவரும் சேர்ந்து கேந்திர / திரிகோணத்தில் (1, 4, 5, 7, 9, 10)', conj: 'இருவரும் சேர்ந்திருந்தால்', lagna: 'லக்னத்தில் இருந்தால்', kt1: 'கேந்திர / திரிகோணத்தில் இருந்தால்' }
/** லக்னவாரி யோககாரகர்கள் – the chart's lagna only. */
function LagnaYogaCard({ chart }) {
  const y = useMemo(() => lagnaYoga(chart), [chart])
  if (!y) return null
  const names = (ps) => ps.map((p) => `${TA[p]} (${y.house(p)}-ல்)`).join(', ')
  return (
    <details id="nt-lagnayoga" className="nt-card" open>
      <summary><b>👑 {signs[chart.ascSign]} லக்ன யோககாரகர்கள்</b> – {y.yk.map((p) => TA[p]).join(', ')}</summary>
      <ul className="nt-list">
        <li className="nt-good"><b>யோககாரகர்கள்:</b> {names(y.yk)} – இவர்கள் தசை / புத்தியில் நல்ல பலன்.</li>
        {y.good && <li className="nt-good"><b>நல்ல பலன் தருபவர்:</b> {names(y.good)}</li>}
        <li className="nt-warn"><b>யோகமில்லாதவர்கள்:</b> {names(y.ny)} – இவர்கள் காலத்தில் கவனம்.</li>
        {y.note && <li>{y.note}</li>}
        {y.raja && <li className={y.formed ? 'nt-good' : ''}><b>ராஜயோகச் சேர்க்கை:</b> {y.raja[0].map((p) => TA[p]).join(' + ')} {WHERE[y.raja[1]]} → {y.formed ? '✅ இந்த ஜாதகத்தில் அமைந்துள்ளது.' : 'இந்த ஜாதகத்தில் அமையவில்லை.'}</li>}
      </ul>
      <p className="hint">ஆதாரம்: {LY_SOURCE}</p>
    </details>
  )
}

const readLoc = () => { try { return JSON.parse(localStorage.getItem('astro.todayLoc')) || null } catch { return null } }
const CHENNAI = { lat: 13.0827, lon: 80.2707, timeZone: 'Asia/Kolkata', label: 'சென்னை' }
const fmtDay = (d) => { const [y, m, dd] = d.date.split('-'); return `${+dd}-${+m}-${y} (${WD[d.weekday]})` }

/** ஜென்ம நட்சத்திரப் பிறந்தநாள், திதிப் பிறந்தநாள், பிருகு பிந்து. */
function BirthdayCard({ chart, transit }) {
  const [bd, setBd] = useState(null)
  const loc = useMemo(() => readLoc() || CHENNAI, [])
  useEffect(() => {
    let live = true
    nextBirthdays(chart, loc).then((r) => live && setBd(r)).catch(() => live && setBd(null))
    return () => { live = false }
  }, [chart, loc])
  const bb = useMemo(() => bhriguBindu(chart), [chart])
  const tp = transit?.positions
  const onBB = bb && tp ? ['Jupiter', 'Saturn', 'Rahu', 'Ketu'].filter((p) => tp[p]?.sign === bb.sign) : []
  const list = (xs) => xs.map(fmtDay).join(', ')
  return (
    <details id="nt-birthday" className="nt-card" open>
      <summary><b>🎂 நட்சத்திரப் பிறந்தநாள் & பிருகு பிந்து</b>{bd?.star?.length ? ` – ${fmtDay(bd.star[bd.star.length - 1])}` : ''}</summary>
      <ul className="nt-list">
        {bd ? <>
          <li className="nt-good"><b>ஜென்ம நட்சத்திரப் பிறந்தநாள்</b> ({TAMIL_MONTHS[bd.month][0]} மாதம், {chart.positions.Moon.nakshatra}): {bd.star.length ? list(bd.star) : 'இந்த மாதத்தில் சூரிய உதயத்தில் நட்சத்திரம் இல்லை'}
            {bd.star.length > 1 && <> – ஒரே மாதத்தில் இரண்டு முறை வந்தால் வழக்கப்படி இரண்டாவது நாள்.</>}</li>
          {bd.tithi.length > 0 && <li><b>திதிப் பிறந்தநாள்</b> (அதே மாதம், அதே திதி): {list(bd.tithi)}</li>}
        </> : <li>கணக்கிடுகிறது…</li>}
        {bb && <li className="astro-only"><b>பிருகு பிந்து</b> (ராகு–சந்திரன் நடுப்புள்ளி): {signs[bb.sign]} {bb.deg.toFixed(1)}°, {nakshatras[bb.nak]} – லக்னத்துக்கு {bb.house}-ம் இடம்.
          {onBB.length ? <> இப்போது கோசாரத்தில் <b>{onBB.map((p) => TA[p]).join(', ')}</b> இந்த ராசியில் – இந்தக் காலத்தில் முக்கிய நிகழ்வுகள் தூண்டப்படலாம்.</> : <> குரு அல்லது சனி இந்த ராசியைக் கடக்கும் காலம் முக்கிய நிகழ்வுகளைத் தூண்டும்.</>} <Lock /></li>}
      </ul>
      <p className="hint">சூரிய உதய நேர நட்சத்திரம் / திதி – {loc.label || 'சேமித்த ஊர்'} கணக்கு (இன்றைய பஞ்சாங்க ஊர் மாற்றினால் அதுவே எடுக்கப்படும்).</p>
    </details>
  )
}
