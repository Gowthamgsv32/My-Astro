import { useEffect, useState } from 'react'
import { transitAt } from '../lib/astro.js'
import { TA } from '../lib/nutpam.js'
import { VMK_SOURCE, rahuVmk } from '../lib/rahuVmk.js'

const SIGNS = ['மேஷம்', 'ரிஷபம்', 'மிதுனம்', 'கடகம்', 'சிம்மம்', 'கன்னி', 'துலாம்', 'விருச்சிகம்', 'தனுசு', 'மகரம்', 'கும்பம்', 'மீனம்']
const NAME = { ...TA, Lagna: 'லக்னம்' }

/** கோச்சார ராகு: விதி–மதி–கதி ஒப்பீடு, தொடும் ஜனன கிரகங்கள் & காரகம், ஜனன அமைப்புக் குறிப்புகள். */
export default function RahuVmkCard({ chart, date }) {
  const [rs, setRs] = useState(null)
  useEffect(() => {
    let live = true
    transitAt(new Date(date + 'T12:00:00')).then((t) => live && setRs(t?.positions?.Rahu?.sign ?? null)).catch(() => {})
    return () => { live = false }
  }, [date])
  const v = Number.isInteger(rs) ? rahuVmk(chart, rs) : null
  if (!v) return null
  return (
    <details className="rahu-card rahu-vmk" open>
      <summary><b>🔺 விதி – மதி – கதி: கோச்சார ராகு {SIGNS[rs]}</b></summary>
      <table className="mini-table">
        <thead><tr><th>நிலை</th><th>அடிப்படை</th><th>ராகு</th><th>பலன்</th></tr></thead>
        <tbody>{v.vmk.map((x) => (
          <tr key={x.k} className={x.good ? 't-g' : 't-b'}><td><b>{x.k}</b><br /><small>{x.use}</small></td><td>{x.base}</td><td>{x.h}-ல்</td><td>{x.good ? '✓ ' : '⚠ '}{x.note}</td></tr>
        ))}</tbody>
      </table>
      <p className={`vmk-verdict t-${v.verdict[0]}`}><b>{v.verdict[1]}</b></p>

      {v.hits.length > 0 && <>
        <h4>ராகு / கேது தொடும் ஜனன கிரகங்கள் – இயங்கும் விஷயங்கள்</h4>
        <ul className="su-list">{v.hits.map((h) => (
          <li key={h.p}><b>{NAME[h.p]}</b> ({h.how}{h.lordOf.length ? ` · ${h.lordOf.join(', ')}-ம் அதிபதி` : ''}) – {h.karaka}</li>
        ))}</ul>
      </>}
      {v.events.length > 0 && <ul className="su-list">{v.events.map(([t, x]) => <li key={x} className={`t-${t}`}>{x}</li>)}</ul>}
      {v.natal.length > 0 && (
        <div className="astro-only">
          <h4>🔒 ஜனன அமைப்புக் குறிப்புகள்</h4>
          <ul className="su-list">{v.natal.map(([t, x]) => <li key={x} className={`t-${t}`}>{x}</li>)}</ul>
        </div>
      )}
      <p className="hint">ராகு ஒரு விஷயத்தைச் சுட்டிக்காட்டினாலும், அதற்குரிய கிரக பலம், தசா புத்தி, வயது / சூழல் இல்லையெனில் நிகழ்வு தாமதமாகலாம்.</p>
      <p className="page">({VMK_SOURCE})</p>
    </details>
  )
}
