import { useMemo, useState } from 'react'
import { commonPoints, verdict } from '../lib/commonPoints.js'
import Go from './Go.jsx'
import { useLiveTransit } from './SouthIndianChart.jsx'

const ORDER = { bad: 0, mid: 1, good: 2 }

/** பொதுப் புள்ளிகள்: which life topic every palan section keeps repeating, with counts. */
export default function CommonPointsSection({ chart }) {
  const transit = useLiveTransit(true)
  const r = useMemo(() => commonPoints(chart, transit), [chart, transit])
  const [by, setBy] = useState('bad')
  if (!r || !r.topics.length) return null
  const topics = [...r.topics].sort((a, b) => (by === 'bad' ? b.bad - a.bad || b.total - a.total : by === 'good' ? b.good - a.good || b.total - a.total : b.total - a.total))
  const top = topics.slice(0, 3)
  return (
    <section id="sec-common" className="result-block common-pts">
      <h2 className="result-title">பொதுப் புள்ளிகள் – எல்லாப் பலனிலும் திரும்ப வருவது</h2>
      <p className="hint">ஆப்பின் {r.sourceCount} பலன் பகுதிகளில் வந்த {r.lineCount} வரிகளைத் தலைப்பு வாரியாகப் பிரித்து, எந்தப் பகுதியில் எத்தனை முறை வந்தது என்று [அடைப்பில்] காட்டுகிறது. பல பகுதிகள் ஒன்றையே சொன்னால் அது இந்த ஜாதகத்தின் உறுதியான புள்ளி.</p>

      <div className="cm-top">
        <b>{by === 'good' ? 'அதிகம் சாதகம்:' : by === 'bad' ? 'அதிகம் பாதிப்பு:' : 'அதிகம் பேசப்படுவது:'}</b>{' '}
        {top.map((t, i) => <span key={t.id}>{i ? ' · ' : ''}<a href={'#cm-' + t.id} onClick={(e) => { e.preventDefault(); const d = document.getElementById('cm-' + t.id); if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }) } }}>{t.label} [{by === 'good' ? t.good : by === 'bad' ? t.bad : t.total}]</a></span>)}
      </div>

      <div className="cm-sort" role="group" aria-label="வரிசை">
        {[['bad', 'பாதிப்பு'], ['total', 'மொத்தம்'], ['good', 'சாதகம்']].map(([k, l]) => (
          <button key={k} type="button" className={by === k ? 'on' : ''} onClick={() => setBy(k)}>{l} வாரியாக</button>
        ))}
      </div>

      <div className="cm-list">
        {topics.map((t) => {
          const [vt, vw] = verdict(t)
          return (
            <details key={t.id} id={'cm-' + t.id} className={'cm-topic ' + vt}>
              <summary>
                <span className="cm-label">{t.label}</span>
                <span className="cm-count">[{t.total}]</span>
                <span className={'cm-chip ' + vt}>{vw}</span>
                <span className="cm-split"><i className="bad">பாதிப்பு [{t.bad}]</i> <i className="good">சாதகம் [{t.good}]</i></span>
              </summary>
              <p className="cm-where">
                வந்த இடங்கள் ({t.sections.length}):{' '}
                {t.sections.map((s, i) => (
                  <span key={s.name}>{i ? ' · ' : ''}<Go sec={s.sec}>{s.name}</Go> [{s.n}]{s.bad ? <small className="bad"> −{s.bad}</small> : null}{s.good ? <small className="good"> +{s.good}</small> : null}</span>
                ))}
              </p>
              <ul className="vg-list">
                {[...t.lines].sort((a, b) => ORDER[a.tone] - ORDER[b.tone]).map((l, i) => (
                  <li key={i} className={l.tone}><small className="cm-src">{l.name}:</small> {l.text}</li>
                ))}
              </ul>
            </details>
          )
        })}
      </div>
      <small className="muted">பாதிப்பு / சாதகம் என்பது வரியின் சொற்களை வைத்துச் செய்த தோராயப் பிரிவு; ஜோதிடர் வரிகளைப் படித்தே முடிவு செய்யவும். அந்தரங்கக் குறிப்புகள் இங்கே சேர்க்கப்படவில்லை.</small>
    </section>
  )
}
