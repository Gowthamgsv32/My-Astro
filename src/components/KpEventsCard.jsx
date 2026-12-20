import { useMemo, useState } from 'react'
import { planetName } from '../lib/i18n.js'
import { KPE_SOURCE, KP_EVENTS, eventPlanets, kpSignificators } from '../lib/kpEvents.js'
import { currentPeriod } from '../lib/dasa.js'

const ORD = ['', 'முதல்', 'இரண்டாம்', 'மூன்றாம்', 'நான்காம்', 'ஐந்தாம்', 'ஆறாம்', 'ஏழாம்', 'எட்டாம்', 'ஒன்பதாம்', 'பத்தாம்', 'பதினொன்றாம்', 'பன்னிரண்டாம்']

/** கே.பி. நிகழ்வு → பாவ இணைப்பு; picking an event lists the chart's planets that signify those houses. */
export default function KpEventsCard({ chart, lang }) {
  const [q, setQ] = useState('')
  const [pick, setPick] = useState(null)
  const [mode, setMode] = useState('all')
  const sig = useMemo(() => kpSignificators(chart), [chart])
  const P = (p) => planetName(lang, p)
  // For every event: planets signifying all its houses, and whether the running dasa–bhukti–antara lords together cover them.
  const match = useMemo(() => {
    const m = new Map()
    if (!sig) return m
    const per = chart.dasa ? currentPeriod(chart.dasa) : null
    const lords = per ? [...new Set([per.dasa, per.bhukti, per.antara].filter(Boolean))] : []
    const lordHouses = new Set(lords.flatMap((p) => sig[p]?.houses || []))
    for (const [, list] of KP_EVENTS) {
      for (const ev of list) {
        const want = [...new Set(ev[1])]
        const full = eventPlanets(sig, ev[1]).filter((r) => r.hit.length === want.length).map((r) => r.p)
        const now = lords.length > 0 && want.every((h) => lordHouses.has(h))
        if (full.length || now) m.set(ev, { full, now })
      }
    }
    m.lords = lords
    return m
  }, [sig, chart])
  const nChart = [...match.values()].filter((x) => x.full.length).length
  const nNow = [...match.values()].filter((x) => x.now).length
  const term = q.trim()
  const keep = (ev) => (!term || ev[0].includes(term)) && (mode === 'all' || (mode === 'chart' ? match.get(ev)?.full.length : match.get(ev)?.now))
  const groups = KP_EVENTS.map(([b, list]) => [b, list.filter(keep)]).filter(([, l]) => l.length)
  const hits = pick ? eventPlanets(sig, pick[1]) : []
  const need = pick ? new Set(pick[1]).size : 0

  return (
    <details id="kp-events" className="palan-card sb-rules astro-only kpe-card">
      <summary>🔒 பாவகங்கள் குறிப்பிடும் நிகழ்வுகள் – கே.பி. பாவ இணைப்பு ({KP_EVENTS.reduce((n, [, l]) => n + l.length, 0)}) – ஜோதிடருக்கு மட்டும்</summary>
      <p className="hint">ஒரு நிகழ்வு நடக்க, தசா–புக்தி–அந்தர நாதர்கள் (அவர்களின் நட்சத்திராதிபதி / உப நட்சத்திராதிபதி வழியாக) கீழே உள்ள பாவங்களைக் குறிகாட்ட வேண்டும். முதல் எண் – முக்கிய பாவம். அடைப்புக்குள் உள்ள கிரகம் – அந்த நிகழ்வின் காரகர். ஒரு நிகழ்வைத் தொட்டால், இந்த ஜாதகத்தில் அந்தப் பாவங்களைக் குறிகாட்டும் கிரகங்கள் தெரியும்.</p>
      <input className="rk-search" type="search" placeholder="தேடு (எ.கா. திருமணம், வீடு, வேலை)…" value={q} onChange={(e) => setQ(e.target.value)} />
      {sig && (
        <div className="kpe-modes" role="group" aria-label="காட்டும் முறை">
          <button type="button" className={mode === 'all' ? 'on' : ''} onClick={() => setMode('all')}>எல்லாம் ({KP_EVENTS.reduce((n, [, l]) => n + l.length, 0)})</button>
          <button type="button" className={mode === 'chart' ? 'on' : ''} onClick={() => setMode('chart')}>✅ இந்த ஜாதகத்தில் பொருந்துபவை ({nChart})</button>
          {match.lords.length > 0 && <button type="button" className={mode === 'now' ? 'on' : ''} onClick={() => setMode('now')}>⏳ நடப்பு தசா–புக்தி–அந்தரத்தில் ({nNow})</button>}
        </div>
      )}
      {sig && (
        <p className="hint kpe-legend">
          <span className="kpe-dot hit" /> ஏதாவது ஒரு கிரகம் எல்லாப் பாவங்களையும் குறிகாட்டுகிறது (✅ கிரகங்கள் பெயருடன்)
          {match.lords.length > 0 && <> · <span className="kpe-dot now" /> நடப்பு {match.lords.map(P).join(' – ')} சேர்ந்து குறிகாட்டுவது – இப்போது நடக்க வாய்ப்பு</>}
        </p>
      )}
      {pick && (
        <div className="kpe-pick">
          <b>{pick[0]}</b> – பாவங்கள் {pick[1].join(', ')}{pick[2] ? ` (${pick[2]})` : ''}
          {sig ? (
            <ul>
              {hits.map((r) => (
                <li key={r.p} className={r.hit.length === need ? 'ok' : ''}>
                  {r.hit.length === need ? '✅' : '•'} <b>{P(r.p)}</b> – {r.hit.join(', ')} ({r.hit.length}/{need}) <small>· நட்சத்திராதிபதி {P(r.star)}</small>
                </li>
              ))}
            </ul>
          ) : <p className="hint">லக்னம் தெரிந்தால் மட்டுமே கிரகப் பட்டியல் வரும்.</p>}
          <p className="hint">இது ராசிக் கட்ட (முழு ராசி = ஒரு பாவம்) அடிப்படையிலான தோராயக் கணக்கு; பாவ முனை உப நட்சத்திராதிபதியையும் தசா புக்தியையும் சேர்த்து உறுதி செய்யவும்.</p>
        </div>
      )}
      {!groups.length && <p className="muted">பொருந்தும் நிகழ்வு இல்லை.</p>}
      {groups.map(([b, list]) => (
        <div key={b} className="kpe-group">
          <h4>{ORD[b]} பாவகம்</h4>
          <ul className="kpe-list">
            {list.map((ev) => {
              const m = match.get(ev)
              const cls = [pick === ev && 'on', m?.full.length && 'hit', m?.now && 'now'].filter(Boolean).join(' ')
              return (
                <li key={ev[0] + ev[1]}>
                  <button type="button" className={cls} onClick={() => setPick(pick === ev ? null : ev)}>
                    {m?.now && '⏳ '}{ev[0]} <span>– {ev[1].join(', ')}{ev[2] ? ` (${ev[2]})` : ''}</span>
                    {mode !== 'all' && m?.full.length > 0 && <small className="kpe-who">✅ {m.full.map(P).join(', ')}</small>}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
      <p className="page">({KPE_SOURCE})</p>
    </details>
  )
}
