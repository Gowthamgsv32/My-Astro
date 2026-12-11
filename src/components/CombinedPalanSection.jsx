import { useEffect, useMemo, useState } from 'react'
import { names, signs } from '../lib/astro.js'
import { TONE_LABEL, combinedPalan } from '../lib/combinedPalan.js'
import { loadKarakaExtra } from '../lib/karakathuvam.js'

const N = (p) => names[p] || p

/** ஒருங்கிணைந்த பலன்: planet + house + star karakas joined into a reading a customer can be told. */
export default function CombinedPalanSection({ chart }) {
  const [extra, setExtra] = useState(null)
  const [copied, setCopied] = useState(false)
  const [open, setOpen] = useState(null)
  useEffect(() => {
    let live = true
    loadKarakaExtra().then((x) => live && setExtra(x)).catch(() => {})
    return () => { live = false }
  }, [])
  const r = useMemo(() => combinedPalan(chart, extra), [chart, extra])
  if (!r) return null

  const headline = (x) => x.palan[0].text
  const copy = async () => {
    const L = []
    L.push(`${chart.name || 'ஜாதகர்'} – ஜாதக பலன்`)
    if (r.period) L.push(`நடப்பு: ${N(r.period.dasa)} தசை / ${N(r.period.bhukti)} புத்தி`)
    if (r.now.length) { L.push('', 'இப்போது நடப்பது:'); r.now.forEach((x) => L.push(`• ${N(x.planet)}: ${headline(x)}`)) }
    if (r.problems.length) { L.push('', 'கவனிக்க வேண்டியவை:'); r.problems.forEach((x) => x.problems.slice(0, 2).forEach((t) => L.push(`• ${t}`))) }
    if (r.goods.length) { L.push('', 'சாதகமான அம்சங்கள்:'); r.goods.slice(0, 4).forEach((x) => L.push(`• ${N(x.planet)}: ${headline(x)}`)) }
    if (r.remedyFor.length) { L.push('', 'பரிகாரம்:'); r.remedyFor.forEach((x) => L.push(`• ${N(x.planet)}: ${x.remedies.map((m) => m.text).join(', ')}`)) }
    try { await navigator.clipboard.writeText(L.join('\n')); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* clipboard blocked */ }
  }

  return (
    <section id="sec-combined" className="result-block combined">
      <div className="combined-head">
        <div>
          <h2 className="result-title">ஒருங்கிணைந்த பலன்</h2>
          <p className="hint">கிரக காரகத்துவம் + பாவ காரகத்துவம் + நட்சத்திர காரகத்துவம் – மூன்றையும் இணைத்து, ஒவ்வொரு கிரகமும் இந்த ஜாதகத்தில் என்ன தரும் என்பது.</p>
        </div>
        <button type="button" className="primary" onClick={copy}>{copied ? 'Copy ஆனது ✓' : '📋 வாடிக்கையாளருக்கு Copy'}</button>
      </div>

      <div className="cp-summary">
        <div className="cp-box now">
          <h3>இப்போது நடப்பது</h3>
          {r.period && <p className="cp-sub">{N(r.period.dasa)} தசை · {N(r.period.bhukti)} புத்தி</p>}
          {r.now.length ? r.now.map((x) => <p key={x.planet}><b>{N(x.planet)}:</b> {headline(x)}</p>) : <p className="muted">தசா விவரம் இல்லை.</p>}
        </div>
        <div className="cp-box bad">
          <h3>முக்கிய பிரச்சனை</h3>
          {r.problems.length ? r.problems.slice(0, 3).map((x) => <p key={x.planet}><b>{N(x.planet)}:</b> {x.problems[0]}</p>) : <p>பெரிய பாதிப்பு தரும் கிரக நிலை இல்லை.</p>}
        </div>
        <div className="cp-box good">
          <h3>சாதகமான அம்சம்</h3>
          {r.goods.length ? r.goods.slice(0, 3).map((x) => <p key={x.planet}><b>{N(x.planet)}:</b> {headline(x)}</p>) : <p className="muted">பெரும்பாலான கிரகங்கள் கலவையான நிலையில்.</p>}
        </div>
        <div className="cp-box remedy">
          <h3>பரிகாரம்</h3>
          {r.remedyFor.length ? r.remedyFor.map((x) => <p key={x.planet}><b>{N(x.planet)}:</b> {x.remedies.slice(0, 3).map((m) => m.text).join(', ')}</p>) : <p>தனி பரிகாரம் தேவையில்லை – குலதெய்வ வழிபாடு போதும்.</p>}
        </div>
      </div>

      <div className="cp-list">
        {r.planets.map((x) => {
          const isOpen = open === x.planet || (open == null && r.now[0]?.planet === x.planet)
          return (
            <article key={x.planet} className={`cp-card ${x.tone}${isOpen ? ' open' : ''}`}>
              <button type="button" className="cp-card-head" onClick={() => setOpen(isOpen ? '' : x.planet)} aria-expanded={isOpen}>
                <span className="cp-planet">{N(x.planet)}</span>
                <span className="cp-meta">
                  <span>{signs[x.sign]}</span><span>{x.house}-ம் பாவம்</span><span>{x.nakshatra}</span>
                  {x.starLord && <span>சாரம்: {N(x.starLord)}</span>}
                  {x.dignity && <span className={`dig ${x.dignity.key}`}>{x.dignity.label}</span>}
                  {r.now.some((n) => n.planet === x.planet) && <span className="dig now">நடப்பு தசா / புத்தி</span>}
                </span>
                <span className={`cp-tone ${x.tone}`}>{TONE_LABEL[x.tone]}</span>
              </button>
              {isOpen && (
                <div className="cp-body">
                  <div className="cp-col">
                    <h4>பலன்</h4>
                    <ul>{x.palan.map((l, i) => <li key={i}>{l.text}<small>{l.source}</small></li>)}</ul>
                  </div>
                  <div className="cp-col">
                    {x.problems.length > 0 && (
                      <>
                        <h4>கவனிக்க வேண்டியது</h4>
                        <ul className="cp-warn">{x.problems.map((t, i) => <li key={i}>{t}</li>)}</ul>
                      </>
                    )}
                    <h4>பரிகாரம்</h4>
                    <ul className="cp-rem">{x.remedies.map((m, i) => <li key={i}>{m.text}<small>{m.source}</small></li>)}</ul>
                  </div>
                </div>
              )}
            </article>
          )
        })}
      </div>
      <p className="muted cp-foot">ஆதாரம்: கிரக / பாவ / 27 நட்சத்திர காரகத்துவ PDF-கள், கோச்சார ராகு பாட PDF (பரிகாரம்). பலம் கணக்கு – பாவம் (கேந்திரம் / திரிகோணம் / 6-8-12), உச்சம் / ஆட்சி / நீச்சம் / பகை, சாரநாதன் நிலை – பொது விதி. ஜோதிடரின் இறுதி முடிவுக்கு உதவும் குறிப்பு மட்டுமே.</p>
    </section>
  )
}
