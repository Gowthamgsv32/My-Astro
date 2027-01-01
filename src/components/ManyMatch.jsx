import { useMemo, useState } from 'react'
import { nakshatras, signs } from '../lib/astro.js'
import { computePorutham, rasiOf } from '../lib/porutham.js'
import { ashtakoota } from '../lib/ashtakoota.js'
import { computeDoshas } from '../lib/dosha.js'

// 💍 பல வரன் ஒப்பீடு: one bride or groom against many alliances at once – from the register (full
// charts) or just a star and pada from an alliance list – ranked: rajju / vedhai first, then the 10/11
// poruthams, then the 36-guna score; chevvai / rahu-ketu dosha is compared when both charts exist.
const fromChart = (c) => {
  const m = c.chart?.positions?.Moon
  const n = nakshatras.indexOf(m?.nakshatra)
  return n < 0 ? null : { nakshatra: n, pada: (m.pada || 1) - 1, rasi: m.sign, moon: m.longitude, chart: c.chart }
}
const dosha = (ch) => { const d = computeDoshas(ch); return d.find((x) => x.id === 'chevvai')?.present ? 'chevvai' : (d.find((x) => x.id === 'rahuKetu')?.present || d.find((x) => x.id === 'kalaSarpa')?.present) ? 'rahu' : '' }

export function rankAlliances(base, baseIsGirl, list) {
  return list.map((x) => {
    const [girl, boy] = baseIsGirl ? [base, x.p] : [x.p, base]
    const p = computePorutham(girl, boy)
    const ak = ashtakoota(boy, girl)
    let doshaNote = ''
    if (base.chart && x.p.chart) {
      const a = dosha(base.chart), b = dosha(x.p.chart)
      doshaNote = a === b ? (a ? 'இருவருக்கும் தோஷம் – சமம் ✓' : 'இருவருக்கும் தோஷம் இல்லை ✓') : `தோஷ சாம்யம் இல்லை (${a ? 'அடிப்படை' : 'வரன்'}: ${(a || b) === 'chevvai' ? 'செவ்வாய்' : 'ராகு-கேது'})`
    }
    return { ...x, p: x.p, matched: p.matched, total: p.results.length, essentialOk: p.essentialOk, rajju: p.results.find((r) => r.id === 'rajju').status !== 'none', vedhai: p.results.find((r) => r.id === 'vedhai').status !== 'none', ak: ak.total, doshaNote, doshaBad: doshaNote.startsWith('தோஷ சாம்யம் இல்லை') }
  }).sort((a, b) => b.essentialOk - a.essentialOk || b.matched - a.matched || b.ak - a.ak)
}

export default function ManyMatch({ customers }) {
  const withChart = customers.filter((c) => fromChart(c))
  const [baseId, setBaseId] = useState('')
  const [role, setRole] = useState('girl')
  const [sel, setSel] = useState(null) // Set of customer ids
  const [extra, setExtra] = useState([])
  const [add, setAdd] = useState({ name: '', nak: '', pada: '1' })
  const baseC = withChart.find((c) => c.id === baseId)
  const base = baseC ? fromChart(baseC) : null
  const pool = withChart.filter((c) => c.id !== baseId)
  const chosen = sel || new Set(pool.filter((c) => !c.gender || c.gender === (role === 'girl' ? 'male' : 'female')).map((c) => c.id))
  const rows = useMemo(() => {
    if (!base) return []
    const list = [...pool.filter((c) => chosen.has(c.id)).map((c) => ({ key: c.id, name: c.name, p: fromChart(c) })), ...extra.map((e, i) => ({ key: `x${i}`, name: e.name, p: e.p, starOnly: true }))]
    return rankAlliances(base, role === 'girl', list)
  }, [base, role, chosen, extra, pool]) // eslint-disable-line react-hooks/exhaustive-deps
  const toggle = (id) => { const s = new Set(chosen); if (s.has(id)) s.delete(id); else s.add(id); setSel(s) }
  const addStar = () => {
    const n = +add.nak, pd = +add.pada - 1
    if (add.nak === '') return
    setExtra([...extra, { name: add.name.trim() || `${nakshatras[n]} ${add.pada}`, p: { nakshatra: n, pada: pd, rasi: rasiOf(n, pd) } }])
    setAdd({ name: '', nak: '', pada: '1' })
  }
  return (
    <details className="mm result-card">
      <summary><h2 className="result-title">💍 பல வரன் ஒப்பீடு <small>– ஒருவருக்கு பல வரன்களை ஒரே நேரத்தில்</small></h2></summary>
      {!withChart.length ? <p className="hint">பதிவேட்டில் ஜாதகத்துடன் உள்ள வாடிக்கையாளர்கள் இங்கே வருவார்கள். முதலில் ஜாதகங்களைக் கணித்து “Save” செய்யுங்கள்.</p> : (
        <>
          <div className="mm-base">
            <label>யாருக்கு? <select value={baseId} onChange={(e) => { setBaseId(e.target.value); setSel(null); const c = withChart.find((x) => x.id === e.target.value); if (c?.gender) setRole(c.gender === 'female' ? 'girl' : 'boy') }}>
              <option value="">– தேர்வு செய்யுங்கள் –</option>
              {withChart.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select></label>
            <span className="radios"><label><input type="radio" checked={role === 'girl'} onChange={() => { setRole('girl'); setSel(null) }} /> மணமகள்</label><label><input type="radio" checked={role === 'boy'} onChange={() => { setRole('boy'); setSel(null) }} /> மணமகன்</label></span>
          </div>
          {base && (
            <>
              <p className="hint">{baseC.name}: {nakshatras[base.nakshatra]} {base.pada + 1}-ம் பாதம் · {signs[base.rasi]} ராசி. ஒப்பிட வேண்டிய வரன்களைத் தேர்வு செய்யுங்கள்:</p>
              <div className="mm-pool">{pool.map((c) => <label key={c.id}><input type="checkbox" checked={chosen.has(c.id)} onChange={() => toggle(c.id)} /> {c.name}</label>)}</div>
              <div className="mm-add">
                <input value={add.name} onChange={(e) => setAdd({ ...add, name: e.target.value })} placeholder="வரன் பெயர் (விருப்பம்)" aria-label="வரன் பெயர்" />
                <select value={add.nak} onChange={(e) => setAdd({ ...add, nak: e.target.value })} aria-label="நட்சத்திரம்"><option value="">நட்சத்திரம்</option>{nakshatras.map((n, i) => <option key={n} value={i}>{n}</option>)}</select>
                <select value={add.pada} onChange={(e) => setAdd({ ...add, pada: e.target.value })} aria-label="பாதம்">{[1, 2, 3, 4].map((p) => <option key={p} value={p}>{p}-ம் பாதம்</option>)}</select>
                <button type="button" onClick={addStar} disabled={add.nak === ''}>+ நட்சத்திரம் மட்டும் சேர்</button>
              </div>
              {rows.length > 0 && (
                <ol className="mm-list">{rows.map((r) => (
                  <li key={r.key} className={!r.essentialOk ? 'bad' : r.matched >= 8 && !r.doshaBad ? 'good' : 'mid'}>
                    <div className="mm-top"><b>{r.name}</b>{r.starOnly && <small>நட்சத்திரம் மட்டும்</small>}<span className="mm-star">{nakshatras[r.p.nakshatra]} {r.p.pada + 1}</span></div>
                    <div className="mm-badges">
                      <span className="mm-score">{r.matched}/{r.total} பொருத்தம்</span>
                      <span>{r.ak}/36 குணம்</span>
                      <span className={r.rajju ? '' : 'no'}>{r.rajju ? '✓' : '✗'} ரஜ்ஜு</span>
                      <span className={r.vedhai ? '' : 'no'}>{r.vedhai ? '✓' : '✗'} வேதை</span>
                    </div>
                    {r.doshaNote && <small className={`mm-dosha${r.doshaBad ? ' no' : ''}`}>{r.doshaNote}</small>}
                  </li>
                ))}</ol>
              )}
              <p className="hint">வரிசை: ரஜ்ஜு, வேதை சரியானவை முதலில் → பொருத்த எண்ணிக்கை → 36 குணம். முடிவு எடுக்கும் முன் தேர்ந்த வரனை மேலே உள்ள முழுப் பொருத்தத்தில் விரிவாகப் பாருங்கள் (தசா சந்திப்பு, ஜாதக பலம்).</p>
            </>
          )}
        </>
      )}
    </details>
  )
}
