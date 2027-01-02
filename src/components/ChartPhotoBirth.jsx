import { useEffect, useRef, useState } from 'react'
import { names, nakshatras, signs } from '../lib/astro.js'
import { GRID_PLANETS, SHORT, findBirth } from '../lib/chartToBirth.js'
import { TN_DISTRICTS } from '../lib/districts.js'
import { placeFromItem } from './fields.jsx'

// 📷 கட்டப் படத்திலிருந்து பிறந்த விவரம் – the photo is shown only here on the device; the
// astrologer taps the planets into the two grids and the app finds the birth date and time.
const CELL = { 11: [0, 0], 0: [1, 0], 1: [2, 0], 2: [3, 0], 10: [0, 1], 3: [3, 1], 9: [0, 2], 4: [3, 2], 8: [0, 3], 7: [1, 3], 6: [2, 3], 5: [3, 3] }
const ORDER = Object.entries(CELL).sort((a, b) => a[1][1] - b[1][1] || a[1][0] - b[1][0]).map(([s]) => +s)
const LABEL = { ...SHORT, Lagna: 'ல' }
const FULL = { ...names, Lagna: 'லக்னம்' }
const istParts = (ms) => { const d = new Date(ms + 330 * 60000); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), h: d.getUTCHours(), mi: d.getUTCMinutes() } }
const hm = (ms) => { const p = istParts(ms); return `${((p.h + 11) % 12) + 1}:${String(p.mi).padStart(2, '0')} ${p.h < 12 ? 'AM' : 'PM'}` }
const dmy = (ms) => { const p = istParts(ms); return `${String(p.d).padStart(2, '0')}-${String(p.m).padStart(2, '0')}-${p.y}` }

function Grid({ title, value, onChange, sel, setSel, id }) {
  const inCell = (s) => GRID_PLANETS.filter((p) => value[p] === s)
  return (
    <div className="cpb-grid" role="grid" aria-label={title}>
      {ORDER.map((s) => {
        const [c, r] = CELL[s]
        return (
          <button key={s} type="button" role="gridcell" className={`cpb-cell${sel === `${id}${s}` ? ' on' : ''}`} style={{ gridColumn: c + 1, gridRow: r + 1 }} aria-label={`${signs[s]}: ${inCell(s).map((p) => FULL[p]).join(', ') || 'காலி'}`} onClick={() => setSel(sel === `${id}${s}` ? null : `${id}${s}`)}>
            <small>{signs[s].slice(0, 3)}</small>
            <span>{inCell(s).map((p) => <b key={p} className={p === 'Lagna' ? 'lg' : ''}>{LABEL[p]}</b>)}</span>
          </button>
        )
      })}
      <div className="cpb-mid" style={{ gridColumn: '2 / 4', gridRow: '2 / 4' }}>{title}{Object.keys(value).length > 0 && <button type="button" className="ghost" onClick={() => onChange({})}>அழி</button>}</div>
    </div>
  )
}

export default function ChartPhotoBirth({ form, setForm, onGenerate, notify }) {
  const [img, setImg] = useState(null)
  const [rasi, setRasi] = useState({})
  const [amsa, setAmsa] = useState({})
  const [sel, setSel] = useState(null)
  const [years, setYears] = useState([1940, new Date().getFullYear()])
  const [dist, setDist] = useState('சென்னை')
  const [prog, setProg] = useState(null)
  const [res, setRes] = useState(null)
  const stop = useRef(false)
  const fileRef = useRef(null)
  useEffect(() => () => { if (img) URL.revokeObjectURL(img) }, [img])
  useEffect(() => () => { stop.current = true }, [])

  const selGrid = sel?.[0] === 'r' ? 'r' : sel?.[0] === 'a' ? 'a' : null
  const selSign = sel ? +sel.slice(1) : null
  const cur = selGrid === 'r' ? rasi : amsa
  const setCur = selGrid === 'r' ? setRasi : setAmsa
  const toggle = (p) => {
    const next = { ...cur }
    if (next[p] === selSign) delete next[p]
    else {
      next[p] = selSign
      const other = p === 'Rahu' ? 'Ketu' : p === 'Ketu' ? 'Rahu' : null
      if (other && next[other] == null) next[other] = (selSign + 6) % 12
    }
    setCur(next); setRes(null)
  }
  const placed = Object.keys(rasi).filter((p) => p !== 'Lagna')
  const enough = placed.length >= 5 && ['Jupiter', 'Saturn', 'Rahu', 'Ketu'].filter((p) => p in rasi).length >= 2
  const loc = () => { const d = TN_DISTRICTS.find((x) => x[0] === dist) || TN_DISTRICTS[2]; return { name: `${d[0]}, தமிழ்நாடு`, lat: d[1], lon: d[2] } }
  const run = async () => {
    stop.current = false; setRes(null); setProg(0)
    try {
      const r = await findBirth({ rasi, amsa, from: +years[0], to: +years[1], loc: loc(), onProgress: setProg, cancelled: () => stop.current })
      if (r) setRes(r)
    } catch { notify?.('தேட முடியவில்லை', true) }
    setProg(null)
  }
  const use = (r) => {
    const mid = r.start + Math.round((r.end - r.start) / 2 / 60000) * 60000
    const p = istParts(mid)
    const L = loc()
    const f = { ...form, year: String(p.y), month: String(p.m), day: String(p.d), hour: String(p.h % 12 || 12), minute: String(p.mi), ampm: p.h >= 12 ? 'PM' : 'AM', place: placeFromItem({ name: L.name, lat: L.lat, lon: L.lon }), placeText: L.name }
    setForm(f); onGenerate(f)
    notify?.(`${dmy(mid)} ${hm(mid)} – ஜாதகம் கணிக்கப்படுகிறது`)
  }
  const star = (lon) => { const i = Math.floor(lon / (360 / 27)); return `${nakshatras[i]} ${Math.floor((lon % (360 / 27)) / (360 / 108)) + 1}` }

  return (
    <div className="cpb">
      <p className="hint">பிறந்த தேதி / நேரம் தெரியாமல் பழைய கையால் எழுதிய ராசி (அம்சம்) கட்டம் மட்டும் இருந்தால்: படத்தைத் திறந்து, கட்டத்தில் ஒரு கட்டத்தைத் தட்டி, அதில் உள்ள கிரகங்களைத் தேர்வு செய்யுங்கள். எல்லாம் போட்டதும் “தேடு” – அந்தக் கிரக நிலை அமைந்த தேதியையும் நேரத்தையும் கண்டுபிடிக்கும். படம் இந்தச் சாதனத்தில் மட்டுமே; வெளியே அனுப்பப்படாது.</p>
      <div className="cpb-row">
        <button type="button" onClick={() => fileRef.current?.click()}>📷 கட்டப் படம் திற</button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files[0]; if (f) setImg(URL.createObjectURL(f)); e.target.value = '' }} />
        <small className="muted">சூ/ஆ/ர = சூரியன் · சந் = சந்திரன் · செ/அ = செவ்வாய் · பு = புதன் · கு/வி = குரு · சு = சுக்கிரன் · ரா/கே · ல / குறுக்குக்கோடு = லக்னம் · மா (மாந்தி) தேவையில்லை</small>
      </div>
      <div className="cpb-body">
        {img && <img className="cpb-img" src={img} alt="ஜாதகக் கட்டப் படம்" />}
        <div className="cpb-grids">
          <Grid id="r" title="ராசி" value={rasi} onChange={(v) => { setRasi(v); setRes(null) }} sel={sel} setSel={setSel} />
          <Grid id="a" title="அம்சம் (இருந்தால்)" value={amsa} onChange={(v) => { setAmsa(v); setRes(null) }} sel={sel} setSel={setSel} />
        </div>
      </div>
      {sel && (
        <div className="cpb-pick" role="group" aria-label="கிரகங்கள்">
          <span>{selGrid === 'r' ? 'ராசி' : 'அம்சம்'} – <b>{signs[selSign]}</b>:</span>
          {GRID_PLANETS.map((p) => <button key={p} type="button" className={cur[p] === selSign ? 'on' : cur[p] != null ? 'else' : ''} aria-pressed={cur[p] === selSign} onClick={() => toggle(p)} title={FULL[p]}>{LABEL[p]} <small>{FULL[p]}</small></button>)}
          <button type="button" className="primary" onClick={() => setSel(null)}>✓</button>
        </div>
      )}
      <div className="cpb-row">
        <label>ஆண்டுகள் <input type="number" value={years[0]} min="1900" max="2100" onChange={(e) => setYears([e.target.value, years[1]])} aria-label="முதல் ஆண்டு" /> – <input type="number" value={years[1]} min="1900" max="2100" onChange={(e) => setYears([years[0], e.target.value])} aria-label="கடைசி ஆண்டு" /></label>
        <label>பிறந்த ஊர் (அருகில்) <select value={dist} onChange={(e) => setDist(e.target.value)}>{TN_DISTRICTS.map(([n]) => <option key={n} value={n}>{n}</option>)}</select></label>
      </div>
      <div className="cpb-row">
        {prog == null
          ? <button type="button" className="primary" disabled={!enough} onClick={run}>🔎 பிறந்த தேதி / நேரம் தேடு</button>
          : <><span className="cpb-prog"><i style={{ width: `${Math.round(prog * 100)}%` }} /></span><button type="button" onClick={() => { stop.current = true }}>நிறுத்து</button></>}
        {!enough && <small className="muted">ராசிக் கட்டத்தில் குறைந்தது 5 கிரகங்கள் (குரு / சனி / ராகு-கேது அவசியம்) போடவும்.</small>}
      </div>
      {res && (res.tooMany
        ? <p className="cpb-none">இந்தக் கிரக நிலை {res.days} நாட்களில் வருகிறது – இன்னும் கிரகங்கள் / லக்னம் / அம்சம் சேர்த்தால் சரியான நாள் கிடைக்கும்.</p>
        : !res.results.length
          ? <p className="cpb-none">இந்த ஆண்டுகளுக்குள் பொருந்தும் நாள் இல்லை. கிரகங்களைச் சரிபார்க்கவும் (குறிப்பாகக் கையெழுத்தில் குழப்பமானவை) அல்லது ஆண்டு வரம்பை மாற்றவும்.</p>
          : (
            <div className="cpb-res">
              <p className={res.exact ? 'ok' : 'warn'}>{res.exact ? '✓ கட்டத்துடன் முழுமையாகப் பொருந்தும் நேரம் கிடைத்தது' : 'அதிகம் பொருந்தும் நேரங்கள் (பழைய வாக்கியப் பஞ்சாங்கக் கட்டங்களில் 1–2 கிரகங்கள் சற்று வேறுபடுவது இயல்பு):'}</p>
              <ol>{res.results.map((r) => (
                <li key={r.start}>
                  <b>{dmy(r.start)}</b><span>{hm(r.start)}{r.end > r.start ? ` – ${hm(r.end)}` : ''}</span>
                  <small>பொருத்தம் {r.pct}% · {signs[Math.floor(r.asc / 30)]} லக்னம் · {star(r.moon)}</small>
                  <button type="button" className="primary" onClick={() => use(r)}>இந்த நேரத்தில் ஜாதகம் கணி →</button>
                </li>
              ))}</ol>
              <p className="muted">நேரம் ஒரு வரம்பாக வரும் – அம்சம் கொடுத்தால் வரம்பு சுருங்கும். நடுநேரம் எடுக்கப்படுகிறது; சரியான நிமிடத்துக்கு “பிறந்த நேரச் சரிபார்ப்பு” பகுதியையும் பயன்படுத்தலாம்.</p>
            </div>
          ))}
    </div>
  )
}
