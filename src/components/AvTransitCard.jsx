import { useEffect, useState } from 'react'
import { avTransitPlan } from '../lib/avTransit.js'
import { names, signs } from '../lib/astro.js'

// 🪐 அஷ்டவர்க்க கோச்சாரம் – சனி, குரு, ராகு-கேது: next 3 years, judged by the chart's own bindus.
const dmy = (iso) => (iso ? iso.slice(0, 10).split('-').reverse().join('-') : '…')
const MON = ['ஜன', 'பிப்', 'மார்', 'ஏப்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆக', 'செப்', 'அக்', 'நவ', 'டிச']
const my = (iso) => (iso ? `${MON[+iso.slice(5, 7) - 1]} ${iso.slice(0, 4)}` : 'பின்னர்')
const LORD = { Saturn: 'சனி', Jupiter: 'குரு', Mars: 'செவ்வாய்', Sun: 'சூரியன்', Venus: 'சுக்கிரன்', Mercury: 'புதன்', Moon: 'சந்திரன்', Asc: 'லக்னம்' }
const TONE = { good: 'நன்மை', mid: 'நடுத்தரம்', warn: 'கவனம்' }

export default function AvTransitCard({ chart }) {
  const [plan, setPlan] = useState(null)
  const [err, setErr] = useState(false)
  const [pl, setPl] = useState('Saturn')
  useEffect(() => {
    let live = true
    setPlan(null)
    const start = new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10)
    avTransitPlan(chart, start, 3).then((p) => live && setPlan(p)).catch(() => live && setErr(true))
    return () => { live = false }
  }, [chart])
  if (!Number.isInteger(chart.ascSign)) return null
  const rows = plan?.rows.filter((r) => r.planet === pl) || []
  const now = Date.now()
  const cur = plan?.rows.filter((r) => Date.parse(r.start) <= now && (!r.end || Date.parse(r.end) > now))
  return (
    <div id="av-transit" className="avt">
      <h3>🪐 அஷ்டவர்க்க கோச்சாரம் – அடுத்த 3 ஆண்டு</h3>
      <p className="hint">கிரகம் போகும் ராசியில் இந்த ஜாதகத்தில் அதற்கு எத்தனை பரல் (0–8) என்று பார்த்தே பலன்: 5+ = நன்மை (கெட்ட இடமானாலும் பாதிப்பு குறைவு), 4 = நடுத்தரம், 0–3 = கவனம் (நல்ல இடமானாலும் பலன் குறைவு).</p>
      {err ? <p className="hint">கணக்கிட முடியவில்லை.</p> : !plan ? <p className="hint"><span className="tab-spin" /> கணக்கிடுகிறது…</p> : (
        <>
          {cur?.length > 0 && (
            <div className="avt-now">
              <b>இப்போது:</b>
              {cur.map((r) => (
                <span key={r.planet} className={`avt-chip t-${r.tone}`}>{names[r.planet]} {signs[r.sign]} ({r.h}){r.bindus != null ? ` · ${r.bindus} பரல்` : ` · சர்வ ${r.sav}`}{r.phase ? ` · ${r.phase.split(' – ')[0]}` : ''}</span>
              ))}
            </div>
          )}
          <div className="kd-filter" role="tablist">
            {['Saturn', 'Jupiter', 'Rahu', 'Ketu'].map((p) => <button key={p} type="button" role="tab" aria-selected={pl === p} className={pl === p ? 'on' : ''} onClick={() => setPl(p)}>{names[p]}</button>)}
          </div>
          {rows.map((r, i) => (
            <div key={r.start + i} className={`avt-row t-${r.tone}`}>
              <div className="avt-top">
                <b>{signs[r.sign]}</b> <small>{dmy(r.start)} → {dmy(r.end)}</small>
                <span className="cal-tag">{TONE[r.tone]}</span>
              </div>
              <p>ராசிக்கு <b>{r.h}</b>-ம் இடம்{r.bindus != null && <> · தன் பரல் <b>{r.bindus}</b>/8</>} · சர்வ பரல் {r.sav}{r.phase && <> · <b>{r.phase}</b></>}</p>
              <p className="avt-verdict">{r.text}</p>
              {r.ranges?.length > 0 && (
                <ul className="avt-parts">
                  {r.ranges.map((g, j) => (
                    <li key={j} className={g.good ? 'good' : 'warn'}>
                      {my(g.start)} – {my(g.end)}: {g.good ? '✓ பலன் தரும் காலம்' : '⚠ பலன் குறையும் காலம்'} <small>({g.lords.map((l) => LORD[l]).join(', ')} கட்சியா)</small>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          <p className="hint">கட்சியா: ஒரு ராசியின் 8 பாகம் (தலா 3°45′) – சனி, குரு, செவ்வாய், சூரியன், சுக்கிரன், புதன், சந்திரன், லக்னம். கிரகம் செல்லும் பாகத்தின் அதிபதி அந்த ராசியில் பரல் கொடுத்திருந்தால் அந்த மாதங்களில் பலன் நடக்கும். ராகு-கேதுவுக்கு தனி அஷ்டவர்க்கம் இல்லை – ராசியின் சர்வ பரல் மட்டும். தசா புத்தியுடன் சேர்த்தே முடிவு சொல்லவும்.</p>
        </>
      )}
    </div>
  )
}
