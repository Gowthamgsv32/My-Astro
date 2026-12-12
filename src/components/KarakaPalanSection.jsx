import { useEffect, useMemo, useState } from 'react'
import { planetName, signName } from '../lib/i18n.js'
import { loadKarakaExtra } from '../lib/karakathuvam.js'
import { KP_KINDS, karakaPalan } from '../lib/karakaPalan.js'

const KIND_LABEL = Object.fromEntries(KP_KINDS)

/** காரகத்துவ பலன்: planet + house + star karakathuvams mingled into results for this chart. */
export default function KarakaPalanSection({ chart, lang }) {
  const [extra, setExtra] = useState(null)
  const [kind, setKind] = useState('')
  useEffect(() => {
    let live = true
    loadKarakaExtra().then((x) => live && setExtra(x)).catch(() => {})
    return () => { live = false }
  }, [])
  const kp = useMemo(() => karakaPalan(chart, extra), [chart, extra])
  if (!kp) return null

  const P = (p) => planetName(lang, p)
  const count = (k) => kp.planets.reduce((n, x) => n + x.items.filter((i) => i.kind === k).length, 0) + kp.notes.filter((i) => i.kind === k).length
  const show = (i) => !kind || i.kind === kind
  const main = kp.planets.map((x) => ({ planet: x.planet, item: x.items.find((i) => i.kind === 'rel') })).filter((x) => x.item)

  return (
    <section id="sec-kpalan" className="result-block kpalan">
      <h2 className="result-title">காரகத்துவ பலன் – கிரகம் + பாவம் + நட்சத்திரம் இணைந்து</h2>
      <p className="hint">
        ஒவ்வொரு கிரகத்தின் காரகத்துவம் (உறவு, தொழில், பொருள்), அது நிற்கும் பாவத்தின் காரகத்துவம், அது நிற்கும் நட்சத்திரம் / சாரநாதன் – மூன்றையும் இணைத்து
        இந்த ஜாதகத்துக்கான பலன். உதாரணம்: தாய் காரகன் சந்திரன் 9-ல் (தந்தை ஸ்தானம்) → தாய் – தந்தை இருவர் மீதும் பாசம்.
      </p>

      <div className="kp-count">
        <b>{kp.total}</b> காரகத்துவ பலன்கள் இந்த ஜாதகத்துக்கு
        <div className="kp-chips" role="group" aria-label="வகை">
          <button type="button" className={kind === '' ? 'on' : ''} onClick={() => setKind('')}>அனைத்தும் {kp.total}</button>
          {KP_KINDS.map(([k, label]) => count(k) > 0 && (
            <button key={k} type="button" className={kind === k ? 'on' : ''} onClick={() => setKind(k)}>{label} {count(k)}</button>
          ))}
        </div>
      </div>

      {!kind && (
        <div className="kp-main">
          <h3>முக்கிய உறவுப் பலன்கள் (சுருக்கம்)</h3>
          <ul>{main.map(({ planet, item }) => <li key={planet}>{item.text}</li>)}</ul>
        </div>
      )}

      {kp.notes.filter(show).length > 0 && (
        <ul className="kp-notes">{kp.notes.filter(show).map((n) => <li key={n.text}>{n.text} <small>({n.source})</small></li>)}</ul>
      )}

      <div className="kp-grid">
        {kp.planets.map((x) => {
          const items = x.items.filter(show)
          if (!items.length) return null
          return (
            <article key={x.planet} className="kp-card">
              <h4>
                {P(x.planet)} <span className="kp-n">{items.length}</span>
                <small>{signName(lang, x.sign)} · {x.house}-ம் பாவம் · {x.nakshatra}{x.starLord ? ` (சாரம்: ${P(x.starLord)})` : ''}{x.dignity ? ` · ${x.dignity}` : ''}</small>
              </h4>
              <ul>
                {items.map((i) => (
                  <li key={i.text} className={`kp-${i.kind}`}>
                    <span className="kp-tag">{KIND_LABEL[i.kind]}</span> {i.text}
                    <small className="kp-src">{i.source}</small>
                  </li>
                ))}
              </ul>
            </article>
          )
        })}
      </div>
      <p className="muted">ஆதாரம்: {kp.sources.join(', ')}. காரகத்துவங்களை இணைத்து எடுத்த பொது பலன்கள் – முழு ஜாதக பலத்தோடு சேர்த்துப் பார்க்கவும். PDF-ஐ OCR மூலம் படித்ததால் சில சொற்களில் சிறு பிழை இருக்கலாம்.</p>
    </section>
  )
}
