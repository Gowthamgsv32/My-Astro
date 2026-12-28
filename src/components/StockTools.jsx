import { useEffect, useState } from 'react'
import { bayerEvents, mercuryRetro, transitAt } from '../lib/astro.js'
import { analyseChain, readCsv, readXlsx } from '../lib/optionChain.js'
import { backtestBayer, parseOhlc } from '../lib/backtest.js'
import { manualOdds, oddsLevel, rangeStats } from '../lib/rangeAlert.js'
import { YEAR_NOTES, universal } from '../lib/marketNumerology.js'

const TZ = 'Asia/Kolkata'
const SIGN_T = ['மேஷம்', 'ரிஷபம்', 'மிதுனம்', 'கடகம்', 'சிம்மம்', 'கன்னி', 'துலாம்', 'விருச்சிகம்', 'தனுசு', 'மகரம்', 'கும்பம்', 'மீனம்']
export const BAYER = {
  1: 'புதன் திசை மாற்றம் – போக்கு மாறும்',
  2: 'செவ்வாய்–புதன் வேக வித்தியாசம் 59′ – 3 நாளில் இறக்கப் போக்கு',
  3: 'சுக்கிரன்–சூரியன் சேர்க்கை – உச்சம் (Top)',
  4: 'புதன் 17°18′ கடகம் – பெரிய அசைவு',
  5: 'வக்ர சுக்கிரன் × நேர் புதன் – 5–8 நாளில் வலுவான அசைவு',
  6: 'வக்ர புதன் சூரியனைக் கடக்கிறது – போக்கு மாற்றம்',
  7: 'புதன் வேகம் 59′ / 1°58′ – பெரிய உச்சம் / அடிமட்டம்',
  8: 'வக்ர செவ்வாய்–புதன் 161°21′ – விலை ஏற்றம்',
  9: 'சுக்கிரன் க்ராந்தி சூரியனின் உச்ச க்ராந்தி – போக்கு மாற்றம்',
  10: 'செவ்வாய் 16°55′ – அசைவு',
  11: 'புதன் வக்ரப் பாதி – அடிமட்டம் (Bottom)',
  12: 'செவ்வாய் 16°35′ – அடிமட்டம்',
  13: 'சுக்கிரன் பெரிஹீலியன் – அசைவு (பெரும்பாலும் ஏற்றம்)',
  14: 'புதன் 19°36′ விருச்சிகம் / தனுசு, 24°14′ மகரம் – பெரிய மாற்றம்',
}
const KIND = { up: ['▲', 'up'], down: ['▼', 'down'], top: ['⤒', 'down'], bottom: ['⤓', 'up'], turn: ['↻', 'mix'], move: ['⚡', 'mix'] }
const dt = (iso) => new Date(iso).toLocaleString('ta-IN', { timeZone: TZ, day: '2-digit', month: 'short', year: 'numeric', weekday: 'short' })
const fmt = (n, d = 0) => (n == null ? '—' : Number(n).toLocaleString('en-IN', { maximumFractionDigits: d }))

function BayerCard() {
  const [ev, setEv] = useState(null)
  const [days, setDays] = useState(90)
  useEffect(() => {
    let live = true
    bayerEvents(new Date(Date.now() - 3 * 86400000), days + 3).then((r) => live && setEv(r)).catch(() => live && setEv([]))
    return () => { live = false }
  }, [days])
  const now = Date.now()
  return (
    <article className="sm-card bayer">
      <h3>📐 பேயர் கிரக நேர விதிகள் – போக்கு மாறும் நாட்கள்</h3>
      <p className="hint">14 விதிகள், ட்ராபிகல் (மேற்கத்திய) பாகையில், ஜியோசென்ட்ரிக் கணக்கு. ஒரே வாரத்தில் 2–3 விதிகள் சேர்ந்தால் அந்த வாரம் கவனம். தேதி ± 1–3 நாள் வேறுபடலாம்.</p>
      <div className="kd-filter">{[30, 90, 180].map((d) => <button key={d} type="button" className={days === d ? 'on' : ''} onClick={() => setDays(d)}>{d} நாள்</button>)}</div>
      {!ev && <p className="hint">கணக்கிடுகிறது…</p>}
      {ev && (
        <ul className="bayer-list">{ev.map((e, i) => {
          const near = Math.abs(Date.parse(e.date) - now) < 3 * 86400000
          const grp = (r) => (r === 12 ? 10 : r)
          const cluster = new Set(ev.filter((x) => Math.abs(x.jd - e.jd) <= 3).map((x) => grp(x.rule))).size - 1
          return (
            <li key={i} className={`${near ? 'near ' : ''}${Date.parse(e.date) < now ? 'past' : ''}`}>
              <b>{dt(e.date)}</b>
              <span className={`sm-tone ${KIND[e.kind][1]}`}>{KIND[e.kind][0]}</span>
              <span>#{e.rule} {BAYER[e.rule]}{e.extra === 'R' ? ' (வக்ரம் தொடக்கம்)' : e.extra === 'D' ? ' (நேர் தொடக்கம்)' : ''}{typeof e.extra === 'number' ? ` (${SIGN_T[e.extra]}, ட்ராபிகல்)` : ''}{cluster >= 2 ? ' · 🔥 பல விதிகள் சேர்கின்றன' : ''}</span>
            </li>
          )
        })}</ul>
      )}
      <div className="oc-astro">
        <b>🧪 NSE தரவுப் பேக்டெஸ்ட் – NIFTY 50, 2011 → 2026 (16 ஆண்டு, 3938 நாள்):</b>
        <ul className="su-list">
          <li className="t-g">#1 புதன் திசை மாற்றத்துக்குப் பின் 5 நாள் அசைவு ~1.25 மடங்கு (2.2% vs 1.7%; 100 முறை) – 2015–20, 2021–26 இரண்டு பாதியிலும், முன்பு பார்க்காத 2011–14 தரவிலும் (~1.3 மடங்கு) ஒரே மாதிரி. மிதமான, நிலையான சமிக்ஞை.</li>
          <li>முதல் 2 ஆண்டு சோதனையில் தெரிந்த "~2 மடங்கு" 12 ஆண்டில் நிலைக்கவில்லை.</li>
          <li>புதன் வக்ர காலம் முழுவதும் அதிக அசைவு – 12 ஆண்டில் இல்லை (×0.97); நீக்கப்பட்டது.</li>
          <li>சந்திரன் நிற்கும் நட்சத்திரம் / பாதம் (2011–26) – அசைவிலும் திசையிலும் இரண்டு 8-ஆண்டுப் பாதிகளில் ஒத்துப்போகவில்லை (தற்செயல் அளவு). ராகு / கேது 8°-க்குள் கிரகம் (&quot;trap&quot;) – அசைவு மாற்றம் இல்லை (×1.00).</li>
          <li>#3 உச்சம் (15 முறை) அசைவு ~1.5 மடங்கு, #5 (8 முறை) ~1.7 மடங்கு – எண்ணிக்கை குறைவு.</li>
          <li>திசை சொல்லும் விதிகள் (#2, #8, #11, #12) ≈ 50% – தனியாக நம்ப வேண்டாம்.</li>
        </ul>
      </div>
      <p className="page">(George Bayer-இன் 14 விதிகள் – 1990–2010 காலத்துக்கு முன்கணித்த ஆய்வுத் தொகுப்பிலிருந்து; இங்கே எதிர்காலத் தேதிகள் Swiss Ephemeris மூலம் கணக்கிடப்பட்டவை.)</p>
    </article>
  )
}

const pct = (x, d = 0) => (x == null ? '—' : `${(x * 100).toFixed(d)}%`)
function verdict(r) {
  if (r.n < 20) return ['n', 'தரவு குறைவு']
  if (r.score >= 1.2) return ['g', '✓ வேலை செய்கிறது']
  if (r.score <= 0.85) return ['b', '✗ எதிர்மாறு / பயனில்லை']
  return ['n', '≈ சாதாரண நாள் போல']
}
function BacktestCard() {
  const [st, setSt] = useState(null)
  const [prog, setProg] = useState(null)
  const [err, setErr] = useState('')
  const load = async (files) => {
    setErr(''); setSt(null); setProg(0)
    try {
      const all = new Map()
      for (const f of files) {
        const book = /\.csv$/i.test(f.name) ? readCsv(await f.text()) : await readXlsx(await f.arrayBuffer())
        const best = Object.values(book).map(parseOhlc).sort((a, b) => b.length - a.length)[0] || []
        for (const b of best) all.set(b.date, b)
      }
      const bars = [...all.values()].sort((a, b) => a.date.localeCompare(b.date))
      if (bars.length < 60) throw Error('Date / High / Low / Close தலைப்புள்ள தினசரி தரவு (குறைந்தது 60 நாள்) கிடைக்கவில்லை.')
      setSt(await backtestBayer(bars, setProg))
    } catch (e) { setErr(e.message || String(e)) }
    setProg(null)
  }
  return (
    <article className="sm-card bt">
      <h3>🧪 பேக்டெஸ்ட் – பேயர் விதிகள் உண்மையில் வேலை செய்ததா?</h3>
      <p className="hint">BANKNIFTY (அல்லது எந்தப் பங்கு / குறியீடு) தினசரி வரலாற்றுத் தரவை CSV / Excel-ஆகத் தேர்ந்தெடுங்கள் – Date, High, Low, Close தலைப்புகள் வேண்டும் (NSE இணையதள "Historical Data" CSV நேரடியாக வேலை செய்யும்). NSE ஒரு கோப்புக்கு 1 ஆண்டு மட்டும் தரும் – பல ஆண்டுக் கோப்புகளையும் ஒரே முறையில் தேர்ந்தெடுக்கலாம், தானாக இணைக்கும். 5–15 ஆண்டு தரவு சிறந்தது. கோப்பு உலாவிக்குள் மட்டும்.</p>
      <input type="file" multiple accept=".csv,.xlsx" onChange={(e) => e.target.files?.length && load([...e.target.files])} />
      {prog != null && <p className="hint">கணக்கிடுகிறது… {prog}%</p>}
      {err && <p className="sm-warn">{err}</p>}
      {st && <>
        <p><b>{st.from} → {st.to}</b> · {st.bars} வர்த்தக நாள் · {st.events} விதி நாட்கள்</p>
        <div className="bt-rows">{st.rules.map((r) => { const [t, v] = verdict(r); return (
          <div key={r.rule} className={`bt-row t-${t}`}>
            <div className="bt-head"><b>#{r.rule}</b> {BAYER[r.rule]} <span className={`bt-v t-${t}`}>{v}</span></div>
            <small>
              {r.n} முறை · {r.horizon} நாள் அசைவு {pct(r.move, 2)} (சாதாரணம் {pct(r.moveBase, 2)})
              {r.hit != null && ` · சொன்ன திசை ${pct(r.hit)} (சாதாரணம் ${pct(r.hitBase)})`}
              {r.swing != null && ` · ±3 நாளில் உச்ச / அடிமட்டம் ${pct(r.swing)} (சாதாரணம் ${pct(r.swingBase)})`}
              {' '}· மதிப்பெண் {r.score.toFixed(2)}
            </small>
          </div>
        ) })}</div>
        <p className="hint">மதிப்பெண் 1.00 = சாதாரண நாளுக்குச் சமம்; 1.2-க்கு மேல் = அந்த விதி நாட்களில் அசைவு / திசை / திருப்பம் அதிகம். 20 முறைக்குக் குறைவான விதிகள் தற்செயலாகவும் நல்லதாகத் தோன்றலாம். கடந்த கால முடிவு எதிர்காலத்துக்கு உத்தரவாதம் அல்ல.</p>
      </>}
    </article>
  )
}

const RKEY = 'astro.rangeAlert'
const readR = () => { try { return JSON.parse(localStorage.getItem(RKEY)) || {} } catch { return {} } }
const P = (x) => `${Math.round(x * 100)}%`
const AVG_T = ['அமைதி', 'சாதாரணம்', 'அதிக ஏற்ற இறக்கம்']

/** 📊 நேற்றைய இடைவெளியிலிருந்து இன்று பெரிய அசைவு வாய்ப்பு (ஏற்ற இறக்கம் தொடர்ந்து வரும் தன்மை) */
export function RangeAlert() {
  const [v, setV] = useState(readR)
  const [err, setErr] = useState('')
  const save = (nv) => { setV(nv); try { localStorage.setItem(RKEY, JSON.stringify(nv)) } catch { /* நினைவகம் நிரம்பியது */ } }
  const set = (k) => (e) => save({ ...v, [k]: e.target.value, st: null })
  const load = async (files) => {
    setErr('')
    try {
      const all = new Map()
      for (const f of files) {
        const book = /\.csv$/i.test(f.name) ? readCsv(await f.text()) : await readXlsx(await f.arrayBuffer())
        const best = Object.values(book).map(parseOhlc).sort((a, b) => b.length - a.length)[0] || []
        for (const b of best) all.set(b.date, b)
      }
      const bars = [...all.values()].sort((a, b) => a.date.localeCompare(b.date))
      const st = rangeStats(bars)
      if (!st) throw Error('Date / High / Low / Close உள்ள குறைந்தது 60 நாள் தரவு வேண்டும்.')
      const lb = bars[bars.length - 1]
      save({ h: String(lb.high), l: String(lb.low), c: String(lb.close), st })
    } catch (e) { setErr(e.message || String(e)) }
  }
  const st = v.st
  const m = st ? null : manualOdds(+v.h, +v.l, +v.c)
  const p = st ? (st.pCombo ?? st.pNext) : m?.p
  const [lv, label] = p == null ? [null, null] : oddsLevel(p)
  return (
    <article className="sm-card ra">
      <h3>📊 இன்று பெரிய அசைவு இருக்குமா? <small>(நேற்றைய இடைவெளி அடிப்படை)</small></h3>
      <div className="ra-in">
        <label>நேற்று High <input inputMode="decimal" value={v.h || ''} onChange={set('h')} /></label>
        <label>Low <input inputMode="decimal" value={v.l || ''} onChange={set('l')} /></label>
        <label>Close <input inputMode="decimal" value={v.c || ''} onChange={set('c')} /></label>
      </div>
      <p className="hint">அல்லது தினசரி வரலாற்று CSV / Excel (NSE Historical Data) தேர்ந்தெடுங்கள் – அந்தக் குறியீட்டின் சொந்த வரலாற்றில் கணக்கிட்டு, கடைசி நாளுக்கு அடுத்த நாளுக்கான வாய்ப்பைக் காட்டும்: <input type="file" multiple accept=".csv,.xlsx" onChange={(e) => e.target.files?.length && load([...e.target.files])} /></p>
      {err && <p className="sm-warn">{err}</p>}
      {p != null && (
        <div className={`vol-alert ${lv}`}>
          <p><b>{label}</b> – அடுத்த நாள் "பெரிய அசைவு நாள்" ஆக வாய்ப்பு <b>{P(p)}</b> (சாதாரண நாள் 20%).</p>
          {st ? (
            <small>
              {st.from} → {st.to} · {st.days} நாள் {st.own ? '(சொந்த வரலாறு)' : '(குறைந்த தரவு – NIFTY அட்டவணை)'} · கடைசி நாள் இடைவெளி {st.last.toFixed(2)}% · பெரிய நாள் எல்லை ≥ {st.big.toFixed(2)}%
              {st.lastAvg != null && ` · 20 நாள் சராசரி ${st.lastAvg.toFixed(2)}% (${AVG_T[st.avgLevel]})`}
              {st.pCombo != null && ` · நேற்று + 20 நாள் சேர்த்த வாய்ப்பு (${st.comboN} முறை); நேற்றைய இடைவெளி மட்டும் வைத்தால் ${P(st.pNext)}`}
            </small>
          ) : (
            <small>நேற்றைய இடைவெளி {m.range.toFixed(2)}% · அட்டவணை: {m.src} (BANKNIFTY-க்கும் ஏறக்குறைய இதே முடிவு). மற்ற பங்குகளுக்கு அதன் CSV கொடுங்கள்.</small>
          )}
        </div>
      )}
      <p className="hint">12 ஆண்டு NIFTY சோதனை: நேற்று பெரிய அசைவு நாள் என்றால் இன்றும் பெரிய அசைவு வாய்ப்பு 42% (2 மடங்கு); நேற்றும் கடந்த 20 நாளும் அதிக ஏற்ற இறக்கம் என்றால் 50%; இரண்டும் அமைதி என்றால் 3% மட்டும். இரண்டு 6-ஆண்டுப் பாதியிலும், முன்பு பார்க்காத 2011–14 தரவிலும் (6 → 38%) ஒரே மாதிரி. சந்தை முழுவதும் அதிக ஏற்ற இறக்கக் காலத்தில் நிலையான அட்டவணை குறைவாகக் காட்டும் – அப்போது சமீபத்திய CSV கொடுங்கள். திசை சொல்லாது – அசைவின் அளவு மட்டும். ⚡ புதன் திசை மாற்ற வாரமும் சேர்ந்தால் கூடுதல் கவனம்.</p>
    </article>
  )
}

function OptionChainCard() {
  const [res, setRes] = useState(null)
  const [err, setErr] = useState('')
  const [bay, setBay] = useState([])
  useEffect(() => { bayerEvents(new Date(), 7).then(setBay).catch(() => {}) }, [])
  const load = async (f) => {
    setErr(''); setRes(null)
    try {
      const book = /\.csv$/i.test(f.name) ? readCsv(await f.text()) : await readXlsx(await f.arrayBuffer())
      const list = Object.entries(book).map(([n, rows]) => analyseChain(rows, n)).filter(Boolean)
      if (!list.length) setErr('STRIKE / OI தலைப்புள்ள ஆப்ஷன் செயின் தாள் கிடைக்கவில்லை (தரவு இல்லாத தாள்கள் விடப்பட்டன).')
      setRes(list)
    } catch (e) { setErr(e.message || String(e)) }
  }
  return (
    <article className="sm-card oc">
      <h3>📊 ஆப்ஷன் செயின் படிப்பு (NIFTY / BANKNIFTY)</h3>
      <p className="hint">Kite நேரடி ஆப்ஷன் Excel (.xlsx) அல்லது CSV கோப்பைத் தேர்ந்தெடுங்கள். கோப்பு உங்கள் கைபேசி / கணினிக்குள்ளேயே படிக்கப்படும்; எங்கும் அனுப்பப்படாது.</p>
      <input type="file" accept=".xlsx,.csv" onChange={(e) => e.target.files?.[0] && load(e.target.files[0])} />
      {err && <p className="sm-warn">{err}</p>}
      {res?.map((r) => (
        <div key={r.title} className="oc-box">
          <h4>{r.title}{r.expiry ? ` · காலாவதி ${r.expiry}` : ''}{r.updated ? ` · ${new Date(r.updated).toLocaleString('ta-IN', { timeZone: TZ, hour: 'numeric', minute: '2-digit', day: 'numeric', month: 'short' })}` : ''}</h4>
          <div className="oc-grid">
            <div><small>Spot</small><b>{fmt(r.spot, 2)}</b></div>
            <div><small>PCR (OI)</small><b className={`t-${r.mood}`}>{fmt(r.pcr, 2)}</b></div>
            <div><small>மேக்ஸ் பெயின்</small><b>{fmt(r.maxPain)}</b></div>
            <div><small>OI வரம்பு</small><b>{r.range ? `${fmt(r.range[0])} – ${fmt(r.range[1])}` : '—'}</b></div>
          </div>
          <ul className="su-list">
            <li className="t-g"><b>ஆதரவு (ATM-க்குக் கீழே அதிக Put OI):</b> {r.support.map((x) => `${fmt(x.k)} (${fmt(x.pe)})`).join(', ')}</li>
            <li className="t-b"><b>தடை (ATM-க்கு மேலே அதிக Call OI):</b> {r.resistance.map((x) => `${fmt(x.k)} (${fmt(x.ce)})`).join(', ')}</li>
            {r.peAdd && <li><b>இன்று அதிக Put சேர்க்கை:</b> {fmt(r.peAdd.k)} (+{fmt(r.peAdd.peChg)}) – அங்கே ஆதரவு வலுக்கிறது</li>}
            {r.ceAdd && <li><b>இன்று அதிக Call சேர்க்கை:</b> {fmt(r.ceAdd.k)} (+{fmt(r.ceAdd.ceChg)}) – அங்கே தடை வலுக்கிறது</li>}
            <li className={`t-${r.mood}`}><b>மனநிலை:</b> PCR {fmt(r.pcr, 2)} – {r.mood === 'g' ? 'Put எழுதுபவர்கள் அதிகம்: கீழே ஆதரவு வலுவாக உள்ளது (ஏற்றச் சார்பு)' : r.mood === 'b' ? 'Call எழுதுபவர்கள் அதிகம்: மேலே தடை வலுவாக உள்ளது (இறக்கச் சார்பு)' : 'சமநிலை – வரம்புக்குள் அசைவு வாய்ப்பு'}{r.chgPcr != null ? ` · இன்றைய OI மாற்ற PCR ${fmt(r.chgPcr, 2)}` : ''}</li>
            {r.spotVsPain != null && <li><b>காலாவதி நோக்கு:</b> Spot மேக்ஸ் பெயினிலிருந்து {fmt(Math.abs(r.spotVsPain))} புள்ளி {r.spotVsPain > 0 ? 'மேலே' : 'கீழே'} – காலாவதி நெருங்கும்போது விலை மேக்ஸ் பெயின் நோக்கி இழுக்கப்படும் போக்கு உண்டு.</li>}
          </ul>
        </div>
      ))}
      {res?.length > 0 && bay.length === 0 && <p className="oc-astro">📐 அடுத்த 7 நாளில் பேயர் கிரக நேர விதி நாள் இல்லை – OI வரம்புக்குள் அசைவே அதிக வாய்ப்பு.</p>}
      {res?.length > 0 && bay.length > 0 && (
        <p className="oc-astro">📐 இந்த வாரக் கிரக நேரம்: {bay.map((e) => `${new Date(e.date).toLocaleDateString('ta-IN', { timeZone: TZ, day: 'numeric', month: 'short' })} – ${BAYER[e.rule].split(' – ')[1] || BAYER[e.rule]}`).join(' · ')}. OI வரம்பின் விளிம்பில் இந்த நாட்கள் வந்தால் உடைப்பு / திருப்பம் கவனம்.</p>
      )}
      <p className="hint">OI படிப்பு சந்தைத் தரவு சார்ந்த பொதுவான குறிப்பு; வர்த்தக ஆலோசனை அல்ல. ஸ்டாப்-லாஸ் இல்லாமல் வர்த்தகம் வேண்டாம்.</p>
    </article>
  )
}

function NumerologyCard() {
  const [d, setD] = useState(() => new Date().toLocaleDateString('en-CA', { timeZone: TZ }))
  const u = universal(new Date(d + 'T12:00:00'))
  const notes = YEAR_NOTES[+d.slice(0, 4)]
  return (
    <article className="sm-card">
      <h3>🔢 எண் கணிதம் – ஆண்டு / மாதம் / நாள் எண் & துறைகள்</h3>
      <label className="sm-date">தேதி: <input type="date" value={d} onChange={(e) => e.target.value && setD(e.target.value)} /></label>
      <div className="num-rows">{[['ஆண்டு', u.year], ['மாதம்', u.month], ['நாள்', u.day]].map(([k, x]) => (
        <div key={k} className="num-row">
          <div className="num-badge"><small>{k}</small><b>{x.master ? `${x.raw}→` : ''}{x.n}</b></div>
          <div><b>{x.planet}</b> – {x.tone}<br /><small>{x.sectors}</small></div>
        </div>
      ))}</div>
      {notes && <>
        <h4>{d.slice(0, 4)} ஆண்டுக் கணிப்புக் குறிப்புகள்</h4>
        <ul className="su-list">{notes.map((t) => <li key={t}>{t}</li>)}</ul>
        <p className="hint">பொது எண் கணிதக் கணிப்புகளின் சுருக்கம் – துல்லியம் சரிபார்க்கப்படவில்லை; உண்மை நிகழ்வுகளுடன் ஒப்பிட்டுப் பாருங்கள்.</p>
      </>}
    </article>
  )
}

/** பங்குச் சந்தை – கணிப்புக் கருவிகள்: பேயர் விதிகள், ஆப்ஷன் செயின், எண் கணிதம் */
export default function StockTools() {
  return (
    <>
      <VolAlert date={new Date().toLocaleDateString('en-CA', { timeZone: TZ })} />
      <RangeAlert />
      <BayerCard />
      <BacktestCard />
      <OptionChainCard />
      <NumerologyCard />
    </>
  )
}

/** ⚡ ஏற்ற இறக்க எச்சரிக்கை: புதன் வக்ரம் / திசை மாற்றம் (NSE பேக்டெஸ்ட் அடிப்படை) */
export function VolAlert({ date }) {
  const [p, setP] = useState(null)
  const [conc, setConc] = useState(null)
  useEffect(() => {
    let live = true
    const at = new Date(date + 'T12:00:00+05:30')
    Promise.all([mercuryRetro(at, 120), transitAt(at)]).then(([r, t]) => {
      const occ = new Set(['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].map((k) => t.positions[k].sign)).size
      if (live) { setP(r); setConc(occ) }
    }).catch(() => {})
    return () => { live = false }
  }, [date])
  if (!p) return null
  const t = Date.parse(date + 'T12:00:00+05:30'), D = 86400000
  const cur = p.find((x) => (x.start == null || Date.parse(x.start) <= t) && (x.end == null || Date.parse(x.end) > t))
  const stations = p.flatMap((x) => [x.start, x.end]).filter(Boolean).map((s) => Date.parse(s))
  const nearSt = stations.find((s) => t >= s - D && t <= s + 6 * D)
  const next = p.find((x) => x.start && Date.parse(x.start) > t)
  const d = (iso) => new Date(iso).toLocaleDateString('ta-IN', { timeZone: TZ, day: 'numeric', month: 'short', year: 'numeric' })
  const level = nearSt ? 'high' : cur ? 'mid' : 'low'
  return (
    <article className={`vol-alert ${level === 'high' ? 'high' : 'low'}`}>
      {level === 'high' && <p><b>⚡⚡ அதிக ஏற்ற இறக்க வாரம்</b> – புதன் திசை மாற்றம் {d(new Date(nearSt).toISOString())}. NIFTY 16 ஆண்டுப் பேக்டெஸ்டில் இதற்குப் பின் 5 நாள் அசைவு சாதாரணத்தைவிட ~25% அதிகம் (100 முறை). ஸ்டாப்-லாஸ் கட்டாயம்; ஆப்ஷன் விற்பதில் கவனம்.</p>}
      {level === 'mid' && <p><b>☿ புதன் வக்ரம்</b> ({cur.start ? d(cur.start) : '…'} → {cur.end ? d(cur.end) : '…'}) – 12 ஆண்டுத் தரவில் அசைவு அதிகரிப்பு இல்லை; வக்ரம் முடியும் நாளை ஒட்டிய வாரம் மட்டும் கவனம்.</p>}
      {level === 'low' && <p>✅ சாதாரண ஏற்ற இறக்கக் காலம்{next ? ` · அடுத்த புதன் வக்ரம் ${d(next.start)} முதல்` : ''}.</p>}
      {conc != null && conc >= 6 && (
        <ul className="vol-extra">
          <li>🌙 கிரகங்கள் {conc} ராசிகளில் பரவல் – 12 ஆண்டுத் தரவில் இப்படிப்பட்ட நாட்களில் தினசரி இடைவெளி ~12% குறைவு (இரண்டு பாதியிலும்); பெரிய அசைவு வாய்ப்பு 15% vs 21%.</li>
        </ul>
      )}
      <small>அசைவின் அளவு மட்டும் – திசை அல்ல. திசைக்கு OI ஆதரவு / தடை, கிரகத் துறைப் போக்கு பாருங்கள்.</small>
    </article>
  )
}
