import { useMemo, useState } from 'react'
import { planetName } from '../lib/i18n.js'
import { KPE_SOURCE, KP_EVENTS, eventPlanets, kpSignificators } from '../lib/kpEvents.js'

const ORD = ['', 'முதல்', 'இரண்டாம்', 'மூன்றாம்', 'நான்காம்', 'ஐந்தாம்', 'ஆறாம்', 'ஏழாம்', 'எட்டாம்', 'ஒன்பதாம்', 'பத்தாம்', 'பதினொன்றாம்', 'பன்னிரண்டாம்']

/** கே.பி. நிகழ்வு → பாவ இணைப்பு; picking an event lists the chart's planets that signify those houses. */
export default function KpEventsCard({ chart, lang }) {
  const [q, setQ] = useState('')
  const [pick, setPick] = useState(null)
  const sig = useMemo(() => kpSignificators(chart), [chart])
  const P = (p) => planetName(lang, p)
  const term = q.trim()
  const groups = KP_EVENTS.map(([b, list]) => [b, term ? list.filter(([e]) => e.includes(term)) : list]).filter(([, l]) => l.length)
  const hits = pick ? eventPlanets(sig, pick[1]) : []
  const need = pick ? new Set(pick[1]).size : 0

  return (
    <details id="kp-events" className="palan-card sb-rules astro-only kpe-card">
      <summary>🔒 பாவகங்கள் குறிப்பிடும் நிகழ்வுகள் – கே.பி. பாவ இணைப்பு ({KP_EVENTS.reduce((n, [, l]) => n + l.length, 0)}) – ஜோதிடருக்கு மட்டும்</summary>
      <p className="hint">ஒரு நிகழ்வு நடக்க, தசா–புக்தி–அந்தர நாதர்கள் (அவர்களின் நட்சத்திராதிபதி / உப நட்சத்திராதிபதி வழியாக) கீழே உள்ள பாவங்களைக் குறிகாட்ட வேண்டும். முதல் எண் – முக்கிய பாவம். அடைப்புக்குள் உள்ள கிரகம் – அந்த நிகழ்வின் காரகர். ஒரு நிகழ்வைத் தொட்டால், இந்த ஜாதகத்தில் அந்தப் பாவங்களைக் குறிகாட்டும் கிரகங்கள் தெரியும்.</p>
      <input className="rk-search" type="search" placeholder="தேடு (எ.கா. திருமணம், வீடு, வேலை)…" value={q} onChange={(e) => setQ(e.target.value)} />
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
      {groups.map(([b, list]) => (
        <div key={b} className="kpe-group">
          <h4>{ORD[b]} பாவகம்</h4>
          <ul className="kpe-list">
            {list.map((ev) => (
              <li key={ev[0] + ev[1]}>
                <button type="button" className={pick === ev ? 'on' : ''} onClick={() => setPick(pick === ev ? null : ev)}>
                  {ev[0]} <span>– {ev[1].join(', ')}{ev[2] ? ` (${ev[2]})` : ''}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className="page">({KPE_SOURCE})</p>
    </details>
  )
}
