import { useMemo } from 'react'
import { planetName, signName } from '../lib/i18n.js'
import { useLiveTransit } from './SouthIndianChart.jsx'
import { NADI_MARRIAGE_NOTE, NADI_MARRIAGE_SOURCE, nadiMarriagePoints, nadiMarriageTiming } from '../lib/nadiMarriage.js'
import Go from './Go.jsx'

const N = (p) => planetName('ta', p)
const S = (s) => signName('ta', s)
const TOPIC_ORDER = ['திருமணம்', 'குடும்பம்', 'குழந்தை', 'உடல் நலம்', 'பெற்றோர்']

/** பஞ்ச அம்ச நாடி: திருமண யோகம் / தோஷம், குரு கோச்சார நேரம், வரன் திசை, தசா எச்சரிக்கை. */
export default function NadiMarriageSection({ chart }) {
  const transit = useLiveTransit(true)
  const pts = useMemo(() => nadiMarriagePoints(chart), [chart])
  const tm = useMemo(() => nadiMarriageTiming(chart, transit), [chart, transit])
  if (!tm) return null
  const open = pts.filter((p) => !p.private), priv = pts.filter((p) => p.private)
  const byTopic = TOPIC_ORDER.map((t) => [t, open.filter((p) => p.topic === t)]).filter(([, l]) => l.length)
  const rank = { bad: 0, note: 1, good: 2 }
  const sorted = (l) => [...l].sort((a, b) => rank[a.tone] - rank[b.tone])
  return (
    <section id="sec-nadimar" className="result-block golden nadimar">
      <h2 className="result-title">திருமண நாடி விதிகள்</h2>
      <p className="hint">{NADI_MARRIAGE_NOTE} இரண்டு ஜாதக விதிகள் <b>பொருத்தம்</b> பக்கத்தில் வரும். <Go sec="sec-dosha">தோஷம் பகுதி →</Go></p>

      <div id="nm-points" className="gp-box">
        <h3>யோகம் / தோஷம் <small>[{open.length}]</small></h3>
        {byTopic.map(([t, l]) => (
          <div key={t}>
            <h4 className="nm-topic">{t} [{l.length}]</h4>
            <ul className="vg-list">{sorted(l).map((x) => <li key={x.text} className={x.tone}>{x.text}</li>)}</ul>
          </div>
        ))}
        {!open.length && <p>இந்த நூலின் தனி அமைப்பு எதுவும் இந்த ஜாதகத்தில் இல்லை.</p>}
      </div>

      <div id="nm-time" className="gp-box">
        <h3>திருமண காலம் – கோச்சார குரு</h3>
        <p className="hint">கீழ்க்கண்ட ராசிகளில் கோச்சார குரு வரும் காலம் திருமணம் நடைபெறும். இப்போது குரு: <b>{Number.isInteger(tm.guru) ? S(tm.guru) : '…'}</b></p>
        <table className="hl-table nm-table">
          <thead><tr><th>கணக்கு</th><th>ராசி</th><th>இப்போது</th></tr></thead>
          <tbody>
            {tm.rules.map((r) => (
              <tr key={r.why} className={r.now ? 'good' : ''}>
                <td>{r.why}</td>
                <td>{r.signs.map(S).join(', ')}{r.signs.length > 1 && r.mode === 'in' ? ' (1, 5, 9)' : ''}</td>
                <td>{r.now ? '✓ குரு ' + (r.mode === 'touch' ? 'தொடர்பு' : 'இங்கே') : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <ul className="vg-list">{tm.cautions.map((x) => <li key={x.text} className={x.tone}>{x.text}</li>)}</ul>
      </div>

      <div id="nm-dir" className="gp-box">
        <h3>வரன் வரும் திசை</h3>
        <p>7-ம் அதிபதி <b>{N(tm.direction.lord)}</b> – <b>{tm.direction.dir}</b> திசையிலிருந்து மணமகன் / மணமகள் அமைவார்.</p>
      </div>

      {priv.length > 0 && (
        <details className="astro-only gp-box">
          <summary>ஜோதிடருக்கு மட்டும் – மாங்கல்ய / இல்லற / குடும்ப குறிப்புகள் [{priv.length}]</summary>
          <p className="hint">வாடிக்கையாளரிடம் நேரடியாகச் சொல்ல வேண்டாம்; மெதுவாகக் கேட்டு, பொருத்தம் பார்க்கும் போது மட்டும் பயன்படுத்தவும்.</p>
          <ul className="vg-list">{sorted(priv).map((x) => <li key={x.text} className={x.tone}>{x.text}</li>)}</ul>
        </details>
      )}
      <p className="hint">ஆதாரம்: {NADI_MARRIAGE_SOURCE}</p>
    </section>
  )
}
