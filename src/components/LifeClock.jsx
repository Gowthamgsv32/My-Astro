import { useEffect, useMemo, useState } from 'react'
import { currentPeriod, subPeriods } from '../lib/dasa.js'
import { EXALTATION, OWN_SIGNS } from '../lib/tables.js'
import { planetTa } from '../lib/questionBank.js'
import { goSection } from '../lib/nav.js'

// 🕉️ வாழ்க்கைக் கடிகாரம்: the whole Vimshottari life on one dial – outer ring the 9 dasas from
// birth (with ages), middle ring the bhuktis of the running dasa, inner ring the அந்தரங்கள் of the
// running bhukti – a glowing "now" mark on each, and each period's planet strength in this chart.
const COL = { Sun: '#f59e0b', Moon: '#93c5fd', Mars: '#ef4444', Mercury: '#22c55e', Jupiter: '#eab308', Venus: '#f0abfc', Saturn: '#3b5bdb', Rahu: '#7c6f9f', Ketu: '#a16207' }
const SHORT = { Sun: 'சூ', Moon: 'சந்', Mars: 'செ', Mercury: 'பு', Jupiter: 'கு', Venus: 'சு', Saturn: 'ச', Rahu: 'ரா', Ketu: 'கே' }
const YEAR = 365.25 * 864e5
const C = 160
const pt = (r, a) => [C + r * Math.cos(a), C + r * Math.sin(a)]
const ang = (f) => -Math.PI / 2 + f * 2 * Math.PI
function arc(r0, r1, f0, f1) {
  const a0 = ang(f0), a1 = ang(Math.max(f0 + 1e-4, f1 - 0.0025)), big = f1 - f0 > 0.5 ? 1 : 0
  const [x0, y0] = pt(r1, a0), [x1, y1] = pt(r1, a1), [x2, y2] = pt(r0, a1), [x3, y3] = pt(r0, a0)
  return `M${x0},${y0}A${r1},${r1} 0 ${big} 1 ${x1},${y1}L${x2},${y2}A${r0},${r0} 0 ${big} 0 ${x3},${y3}Z`
}
const fmt = (iso) => new Date(iso).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })

/** வலு / கவனம் of a planet in this chart: dignity and house. */
function strength(chart, p) {
  const x = chart.positions?.[p]
  if (!x) return ['', '']
  const s = x.sign, h = x.house
  if (EXALTATION[p] === s) return ['good', 'உச்சம் – மிக வலுவான காலம்']
  if (EXALTATION[p] != null && (EXALTATION[p] + 6) % 12 === s) return ['weak', 'நீசம் – முயற்சியும் பரிகாரமும் தேவை']
  if (OWN_SIGNS[p]?.includes(s)) return ['good', 'ஆட்சி – வலுவான காலம்']
  if ([6, 8, 12].includes(h)) return ['weak', `${h}-ம் இடத்தில் (மறைவு) – கவனமாக நகர வேண்டிய காலம்`]
  if ([1, 4, 5, 7, 9, 10].includes(h)) return ['good', `${h}-ம் இடத்தில் (கேந்திர / திரிகோணம்) – சாதகமான காலம்`]
  return ['', `${h}-ம் இடத்தில் – நடுத்தரம்`]
}

export default function LifeClock({ chart, hideAge = false }) {
  const dasa = chart.dasa
  const birth = Date.parse(chart.utc)
  const [now, setNow] = useState(() => Date.now())
  const [pick, setPick] = useState(null)
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 60 * 60 * 1000); return () => clearInterval(id) }, [])
  const rings = useMemo(() => {
    if (!dasa?.dasas?.length || !birth) return null
    const t0 = birth, t1 = Date.parse(dasa.dasas[8].end)
    const outer = dasa.dasas.map((d) => ({ ...d, s: Math.max(t0, Date.parse(d.start)), e: Date.parse(d.end), ring: 'தசை' }))
    const cd = dasa.dasas.find((d) => Date.parse(d.start) <= now && now < Date.parse(d.end))
    const cb = cd?.bhuktis.find((b) => Date.parse(b.start) <= now && now < Date.parse(b.end))
    const mid = cd ? cd.bhuktis.map((b) => ({ ...b, s: Date.parse(b.start), e: Date.parse(b.end), ring: 'புத்தி', dasa: cd.lord })) : []
    const inner = cb ? subPeriods(cb.lord, cb.start, cb.end).map((a) => ({ ...a, s: Date.parse(a.start), e: Date.parse(a.end), ring: 'அந்தரம்', dasa: cd.lord, bhukti: cb.lord })) : []
    return { t0, t1, outer, mid, inner }
  }, [dasa, birth, now])
  if (!rings) return null
  const { t0, t1, outer, mid, inner } = rings
  const cur = currentPeriod(dasa, new Date(now))
  const age = (now - birth) / YEAR
  const span = (list) => [list[0]?.s, list[list.length - 1]?.e]
  const frac = (t, [a, b]) => (t - a) / (b - a)
  const RINGS = [[outer, 118, 152, [t0, t1]], [mid, 86, 114, span(mid)], [inner, 58, 82, span(inner)]]
  const left = cur?.antaraEnd ? Math.max(0, Math.ceil((Date.parse(cur.antaraEnd) - now) / 864e5)) : null
  const sel = pick || inner.find((a) => a.s <= now && now < a.e)
  const [tone, why] = sel ? strength(chart, sel.lord) : ['', '']
  const ageAt = (t) => Math.max(0, (t - birth) / YEAR).toFixed(1).replace('.0', '')
  return (
    <div className="lc" id="life-clock">
      <h3>🕉️ வாழ்க்கைக் கடிகாரம் <small>முழு வாழ்க்கையின் தசை – புத்தி – அந்தரம் ஒரே பார்வையில்</small></h3>
      <div className="lc-body">
        <svg viewBox="0 0 320 320" className="lc-svg" role="img" aria-label="தசா புத்தி கடிகாரம்">
          <defs>
            <radialGradient id="lc-core" cx="50%" cy="45%" r="60%"><stop offset="0%" stopColor="#fff7d6" /><stop offset="100%" stopColor="#f3e8ff" /></radialGradient>
            <filter id="lc-glow"><feGaussianBlur stdDeviation="2.4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          </defs>
          {!hideAge && [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110].map((y) => {
            const f = frac(birth + y * YEAR, [t0, t1]); if (f <= 0 || f >= 1) return null
            const [x0, y0] = pt(153, ang(f)), [x1, y1] = pt(159, ang(f)), [lx, ly] = pt(166, ang(f))
            return <g key={y} className="lc-tick"><line x1={x0} y1={y0} x2={x1} y2={y1} /><text x={lx} y={ly}>{y}</text></g>
          })}
          {RINGS.map(([list, r0, r1, rng], ri) => list.map((p, i) => {
            const f0 = Math.max(0, frac(p.s, rng)), f1 = Math.min(1, frac(p.e, rng))
            const past = p.e <= now, on = p.s <= now && now < p.e, chosen = sel && sel.s === p.s && sel.ring === p.ring
            const [tx, ty] = pt((r0 + r1) / 2, ang((f0 + f1) / 2))
            return (
              <g key={ri + '-' + i} className={`lc-seg${past ? ' past' : ''}${on ? ' on' : ''}${chosen ? ' sel' : ''}`} onClick={() => setPick(p)} style={{ animationDelay: `${ri * 0.15 + i * 0.04}s` }}>
                <path d={arc(r0, r1, f0, f1)} fill={COL[p.lord]} />
                {f1 - f0 > 0.045 && <text x={tx} y={ty}>{SHORT[p.lord]}</text>}
              </g>
            )
          }))}
          {RINGS.map(([list, r0, r1, rng], ri) => {
            const f = frac(now, rng); if (!(f >= 0 && f <= 1) || !list.length) return null
            const [x0, y0] = pt(r0 - 2, ang(f)), [x1, y1] = pt(r1 + 3, ang(f))
            return <line key={'n' + ri} className="lc-now" x1={x0} y1={y0} x2={x1} y2={y1} filter="url(#lc-glow)" />
          })}
          <circle cx={C} cy={C} r="54" fill="url(#lc-core)" className="lc-core" />
          <text x={C} y={C - 20} className="lc-age">{hideAge ? 'இப்போது' : `${Math.floor(age)} வயது`}</text>
          <text x={C} y={C + 2} className="lc-cur">{cur ? `${SHORT[cur.dasa]} › ${SHORT[cur.bhukti]} › ${SHORT[cur.antara]}` : ''}</text>
          {left != null && <text x={C} y={C + 22} className="lc-left">இன்னும் {left} நாள்</text>}
        </svg>
        <div className="lc-side">
          {cur && <p className="lc-now-line">இப்போது: <b>{planetTa(cur.dasa)}</b> தசை › <b>{planetTa(cur.bhukti)}</b> புத்தி › <b>{planetTa(cur.antara)}</b> அந்தரம்</p>}
          {sel && (
            <div className={`lc-info t-${tone}`}>
              <b><i style={{ background: COL[sel.lord] }} /> {planetTa(sel.lord)} {sel.ring}{sel.dasa && sel.ring !== 'தசை' ? ` (${planetTa(sel.dasa)} தசை${sel.bhukti ? ` › ${planetTa(sel.bhukti)} புத்தி` : ''})` : ''}</b>
              <span>{hideAge && sel.s <= birth ? 'பிறப்பு' : fmt(sel.start)} → {fmt(sel.end)}{hideAge ? '' : ` · வயது ${ageAt(Math.max(birth, sel.s))}–${ageAt(sel.e)}`}</span>
              {why && <span className="lc-why">{planetTa(sel.lord)} ஜாதகத்தில்: {why}</span>}
            </div>
          )}
          <div className="lc-legend">{Object.keys(COL).map((p) => <span key={p}><i style={{ background: COL[p] }} />{planetTa(p)}</span>)}</div>
          <p className="hint">வெளி வளையம் = முழு வாழ்க்கைத் தசைகள் {hideAge ? '' : '(எண்கள் = வயது) '}· நடு = நடப்பு தசையின் புத்திகள் · உள் = நடப்பு புத்தியின் அந்தரங்கள். எந்தப் பகுதியையும் தொட்டால் காலமும் அந்த கிரக பலமும் வரும்.</p>
          <div className="actions"><button type="button" onClick={() => goSection('sec-dasa')}>➜ தசா புத்தி விவரம்</button><button type="button" onClick={() => goSection('sec-cal')}>➜ 90 நாள் நாள்காட்டி</button></div>
        </div>
      </div>
    </div>
  )
}
