import { JT_SOURCE } from '../lib/jothidaTips.js'
import { useMemo } from 'react'
import { planetName, signName } from '../lib/i18n.js'
import { currentPeriod } from '../lib/dasa.js'
import { GP_NOTE, GP_PRIVATE, GP_SOURCE, GP_TIPS, goldenPoints } from '../lib/goldenPoints.js'
import { GP2_TIPS } from '../lib/goldenPoints2.js'
import { VG_DASA, VG_RULES, VG_SOURCE, varudaGochara } from '../lib/varudaGochara.js'
import { useLiveTransit } from './SouthIndianChart.jsx'

const N = (p) => planetName('ta', p)
const TONE = { Jupiter: 'good', Saturn: 'mid', Rahu: 'bad', Ketu: 'bad' }

/** நெத்தியடி ஜாதக பலன்கள் (250 golden points) + வருட கிரக கோச்சாரம் over natal planets. */
export default function GoldenSection({ chart }) {
  const transit = useLiveTransit(true)
  const all = useMemo(() => goldenPoints(chart), [chart])
  const tips = all.filter((p) => p.src === JT_SOURCE)
  const pts = all.filter((p) => !GP_PRIVATE.includes(p.cat) && p.src !== JT_SOURCE)
  const priv = all.filter((p) => GP_PRIVATE.includes(p.cat) && p.src !== JT_SOURCE)
  const period = chart.dasa ? currentPeriod(chart.dasa) : null
  const dl = period ? [period.dasa, period.bhukti].filter(Boolean) : []
  const vg = useMemo(() => varudaGochara(chart, transit, dl), [chart, transit, dl.join()])
  if (!Number.isInteger(chart.ascSign)) return null
  const cats = [...new Set(pts.map((p) => p.cat))]
  return (
    <section id="sec-golden" className="result-block golden">
      <h2 className="result-title">நெத்தியடி பலன்கள் & வருட கிரக கோச்சாரம்</h2>

      <div id="gp-vg" className="gp-box">
        <h3>வருட கிரகங்கள் (குரு, சனி, ராகு, கேது) – இப்போது எந்த ஜனன கிரகம் மேல்?</h3>
        {!transit && <p className="muted">கோச்சார நிலை கணக்கிடப்படுகிறது…</p>}
        {transit && !vg.length && <p>இப்போது குரு, சனி, ராகு, கேது செல்லும் ராசிகளில் ஜனன கிரகம் இல்லை – இவற்றால் பெரிய கோச்சார பலன் இல்லை.</p>}
        <ul className="vg-list">
          {vg.map((x) => (
            <li key={x.t + x.n} className={TONE[x.t]}>
              <b>கோச்சார {N(x.t)} → ஜனன {N(x.n)}</b> ({signName('ta', x.s)}){x.dasa && <span className="vg-dasa"> நடப்பு தசா / புக்தி நாதர்!</span>}: {x.text}
            </li>
          ))}
        </ul>
        {period && <p className="muted">நடப்பு: {N(period.dasa)} தசை · {N(period.bhukti)} புக்தி</p>}
        <details>
          <summary>கோச்சார விதிகள் & தசா புக்தி குறிப்புகள்</summary>
          <ul>{VG_RULES.map((t) => <li key={t}>{t}</li>)}</ul>
          <h4>தசா – புக்தி</h4>
          <ul>{VG_DASA.map((t) => <li key={t}>{t}</li>)}</ul>
          <small className="muted">ஆதாரம்: {VG_SOURCE}</small>
        </details>
      </div>

      <div id="gp-points" className="gp-box">
        <h3>நெத்தியடி ஜாதக பலன்கள் – இந்த ஜாதகத்துக்குப் பொருந்துபவை ({pts.length})</h3>
        {!pts.length && <p className="muted">இந்த ஜாதகத்துக்குப் பொருந்தும் குறிப்பு இல்லை.</p>}
        <p className="muted gp-hint">ஒவ்வொரு தலைப்பையும் தொட்டுத் திறக்கவும். ஒரே பலன் பல குறிப்புகளில் வந்தால் அது வலுவானது.</p>
        <div className="gp-cats">
          {cats.map((c, i) => {
            const list = pts.filter((p) => p.cat === c)
            return (
              <details key={c} className="gp-cat" open={i < 2}>
                <summary><h4>{c} <span className="gp-count">{list.length}</span></h4></summary>
                {c === 'கவனம்' && <p className="muted gp-hint">ஜோதிடருக்கு மட்டும் – இவற்றை உறுதியாகச் சொல்ல வேண்டாம்; தேவைப்பட்டால் மென்மையாகக் கேட்டு மட்டும் உறுதி செய்யவும்.</p>}
                <ul>{list.map((p) => <li key={p.n + p.text}>{p.text} <small className="muted">{p.src ? `(${p.src})` : `#${p.n}`}</small></li>)}</ul>
              </details>
            )
          })}
        </div>
        {tips.length > 0 && (
          <details id="gp-jt" className="astro-only">
            <summary>🔒 ஜோதிடக் குறிப்புகள் – ஜோதிடருக்கு மட்டும் ({tips.length})</summary>
            <p className="muted gp-hint">வாடிக்கையாளரிடம் நேரடியாகச் சொல்ல வேண்டாம்; முழு ஜாதக பலத்துடன் சரிபார்த்துப் பயன்படுத்தவும். இது அச்சில் வராது.</p>
            <ul>{tips.map((p) => <li key={p.n + p.text}><b>{p.cat}:</b> {p.text}</li>)}</ul>
          </details>
        )}
        {priv.length > 0 && (
          <details className="astro-only">
            <summary>🔒 அந்தரங்கம் – ஜோதிடருக்கு மட்டும் ({priv.length})</summary>
            <p className="muted gp-hint">வாடிக்கையாளரிடம் நேரடியாகச் சொல்ல வேண்டாம்; உடல் சார்ந்தவை மருத்துவர் ஆலோசனைக்குரியவை. ஆண் / பெண் என்று குறிப்பிட்டவை அந்த ஜாதகத்துக்கு மட்டும். இது அச்சில் வராது.</p>
            <ul>{priv.map((p) => <li key={p.n + p.text}>{p.text} <small className="muted">{p.src ? `(${p.src})` : `#${p.n}`}</small></li>)}</ul>
          </details>
        )}
        <details>
          <summary>பொது குறிப்புகள் (நாள், கடன், கோச்சாரம், வாஸ்து)</summary>
          <ul>{[...GP_TIPS, ...GP2_TIPS].map(([n, t]) => <li key={n}>{t} <small className="muted">#{n}</small></li>)}</ul>
        </details>
        <small className="muted">ஆதாரம்: {GP_SOURCE}. {GP_NOTE}</small>
      </div>
    </section>
  )
}
