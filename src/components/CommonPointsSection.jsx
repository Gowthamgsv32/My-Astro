import { useMemo, useState } from 'react'
import { commonPoints, themedLines, verdict } from '../lib/commonPoints.js'
import Go from './Go.jsx'
import { useLiveTransit } from './SouthIndianChart.jsx'

const ORDER = { bad: 0, mid: 1, good: 2 }
const ICON = { good: '✅', bad: '⚠️', mid: '•' }

const openTopic = (id) => {
  const d = document.getElementById('cm-' + id)
  if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
}

/**
 * பொதுப் புள்ளிகள்: every palan section's lines, grouped by life topic and then by meaning,
 * so one point said by many rules shows once with the places that said it.
 */
export default function CommonPointsSection({ chart }) {
  const transit = useLiveTransit(true)
  const r = useMemo(() => commonPoints(chart, transit), [chart, transit])
  const [by, setBy] = useState('bad')
  const grouped = useMemo(() => Object.fromEntries((r?.topics || []).map((t) => [t.id, themedLines(t.id, t.lines)])), [r])
  if (!r || !r.topics.length) return null
  const srcs = (c) => c.sources.map((s, i) => <span key={s.name}>{i ? ' · ' : ''}<Go sec={s.sec}>{s.name}</Go></span>)
  const ideas = (id) => grouped[id].themes.length + grouped[id].rest.length
  const topics = [...r.topics].sort((a, b) => (by === 'bad' ? b.bad - a.bad || b.total - a.total : by === 'good' ? b.good - a.good || b.total - a.total : b.total - a.total))
  const glanceOrder = ['character', 'career', 'money', 'marriage', 'children', 'health', 'education', 'property', 'parents', 'siblings', 'abroad', 'enemy', 'mind', 'spiritual']
  const glance = glanceOrder.map((id) => r.topics.find((t) => t.id === id)).filter(Boolean)

  const lineList = (lines) => (
    <ul>{lines.map((l, i) => <li key={i} className={l.tone}><small className="cm-src">{l.name}:</small> {l.text}</li>)}</ul>
  )

  return (
    <section id="sec-common" className="result-block common-pts">
      <h2 className="result-title">பொதுப் புள்ளிகள் – எல்லா விதிகளும் ஒன்றாக</h2>
      <p className="hint">ஆப்பின் {r.sourceCount} பலன் பகுதிகள் சொன்ன {r.lineCount} வரிகளைத் தலைப்பு வாரியாகவும், அதற்குள் <b>ஒரே பொருள்</b> வாரியாகவும் சேர்த்திருக்கிறது. "[N இடம்]" = எத்தனை பகுதிகள் அதையே சொல்கின்றன; அதிக இடம் = உறுதியான பலன்.</p>

      <div className="cm-glance">
        <h3>ஒரே பார்வைச் சுருக்கம் – 2 அல்லது அதற்கு மேற்பட்ட இடங்களில் வந்தவை</h3>
        {glance.map((t) => {
          const strong = grouped[t.id].themes.filter((c) => c.sources.length >= 2).slice(0, 4)
          if (!strong.length) return null
          return (
            <div key={t.id} className="cm-g-row">
              <a className="cm-g-topic" href={'#cm-' + t.id} onClick={(e) => { e.preventDefault(); openTopic(t.id) }}>{t.label}</a>
              <ul>{strong.map((c) => <li key={c.label} className={c.tone} title={c.lines[0]?.text}>{ICON[c.tone]} {c.label} <small className="cm-n">[{c.sources.length} இடம்]</small></li>)}</ul>
            </div>
          )
        })}
      </div>

      <div className="cm-sort" role="group" aria-label="வரிசை">
        {[['bad', 'பாதிப்பு'], ['total', 'மொத்தம்'], ['good', 'சாதகம்']].map(([k, l]) => (
          <button key={k} type="button" className={by === k ? 'on' : ''} onClick={() => setBy(k)}>{l} வாரியாக</button>
        ))}
      </div>

      <div className="cm-list">
        {topics.map((t) => {
          const [vt, vw] = verdict(t)
          const { themes, rest } = grouped[t.id]
          const multi = rest.filter((c) => c.sources.length >= 2)
          const single = rest.filter((c) => c.sources.length < 2).flatMap((c) => c.lines)
          return (
            <details key={t.id} id={'cm-' + t.id} className={'cm-topic ' + vt}>
              <summary>
                <span className="cm-label">{t.label}</span>
                <span className="cm-count">[{t.total} வரி → {ideas(t.id)} கருத்து]</span>
                <span className={'cm-chip ' + vt}>{vw}</span>
                <span className="cm-split"><i className="bad">பாதிப்பு [{t.bad}]</i> <i className="good">சாதகம் [{t.good}]</i></span>
              </summary>
              <ul className="cm-merged">
                {themes.map((c) => (
                  <li key={c.label} className={c.tone}>
                    <div>{ICON[c.tone]} <b>{c.label}</b> <small className="cm-n">[{c.sources.length} இடம், {c.lines.length} வரி]</small></div>
                    <small className="cm-src">சொன்ன இடங்கள்: {srcs(c)}</small>
                    <details className="cm-more"><summary>வரிகள்</summary>{lineList(c.lines)}</details>
                  </li>
                ))}
                {multi.map((c) => (
                  <li key={c.text} className={c.tone}>
                    <div>{ICON[c.tone]} {c.text} <small className="cm-n">[{c.sources.length} இடம்]</small></div>
                    <small className="cm-src">சொன்ன இடங்கள்: {srcs(c)}</small>
                  </li>
                ))}
              </ul>
              {single.length > 0 && (
                <details className="cm-more">
                  <summary>மற்ற வரிகள் – ஒரு இடத்தில் மட்டும் ({single.length})</summary>
                  {lineList([...single].sort((a, b) => ORDER[a.tone] - ORDER[b.tone]))}
                </details>
              )}
            </details>
          )
        })}
      </div>
      <small className="muted">பொருள் வாரிப் பிரிவும் பாதிப்பு / சாதகப் பிரிவும் வரியின் சொற்களை வைத்துச் செய்த தோராயப் பிரிவு; முடிவு செய்யும் முன் வரிகளைப் படிக்கவும். அந்தரங்கம், ஜோதிடருக்கு மட்டுமான குறிப்புகள் இங்கே சேர்க்கப்படவில்லை.</small>
    </section>
  )
}
