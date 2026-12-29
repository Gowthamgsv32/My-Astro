import { useEffect, useState } from 'react'
import { nakName } from '../lib/i18n.js'
import { VEDHA } from '../lib/porutham.js'
import { taraOf } from '../lib/nakshatraWorship.js'
import { STAR_CHARACTER, padaTraits } from '../lib/starCharacter.js'

const load = () => import('../lib/starPada.data.js').then((m) => m.default)
const TARA_ROLE = {
  1: ['ஜென்ம', 'சுமார் – ஒரே நட்சத்திரம்; பொருத்தம் பார்த்து', ''],
  2: ['சம்பத்து', 'நல்ல நண்பர், கூட்டாளி, வாழ்க்கைத் துணை', 'good'],
  3: ['விபத்து', 'தவிர்க்கவும் – இழப்பு / சிக்கல்', 'bad'],
  4: ['ஷேமம்', 'நல்ல நண்பர், கூட்டாளி, வாழ்க்கைத் துணை', 'good'],
  5: ['பிரத்யக்', 'உங்களுக்குப் பலன் இல்லை; மற்றவருக்கே லாபம்', 'bad'],
  6: ['சாதகம்', 'நல்ல நண்பர், கூட்டாளி, வாழ்க்கைத் துணை', 'good'],
  7: ['வதம்', 'கடும் சிக்கல் – கூட்டு / கடன் / ஒப்பந்தம் வேண்டாம்', 'bad'],
  8: ['மைத்ரம்', 'நட்பு – நம்பிக்கையான உதவி', 'good'],
  9: ['பரம மைத்ரம்', 'அதி நட்பு – சிறந்த துணை', 'good'],
}
const vedhaOf = (n) => VEDHA.filter(([a, b]) => a === n || b === n).map(([a, b]) => (a === n ? b : a))

/** நட்சத்திர பாதம் A–Z: per-pada deity, tree, colour, direction, jobs, health + tara relationship table. */
export default function StarPadaCard({ chart }) {
  const birth = chart.panchang?.nakshatra
  const bPada = chart.positions?.Moon?.pada ?? chart.panchang?.pada
  const [data, setData] = useState(null)
  const [nak, setNak] = useState(birth)
  const [pada, setPada] = useState(bPada || 1)
  useEffect(() => { let live = true; load().then((d) => live && setData(d)).catch(() => {}); return () => { live = false } }, [])
  useEffect(() => { setNak(birth); setPada(bPada || 1) }, [birth, bPada])
  if (!Number.isInteger(birth)) return null
  const row = data?.[nak]?.[pada - 1]
  const own = nak === birth && pada === bPada
  const vedha = vedhaOf(birth)
  return (
    <div className="palan-card spz" id="nak-az">
      <h3>⭐ நட்சத்திர பாதம் A–Z – குணம், தெய்வம், தொழில் <span className="page">(27 நட்சத்திரங்கள் தொடர்)</span></h3>
      <div className="spz-pick">
        <select value={nak} onChange={(e) => setNak(Number(e.target.value))} aria-label="நட்சத்திரம்">
          {Array.from({ length: 27 }, (_, i) => <option key={i} value={i}>{nakName('ta', i)}{i === birth ? ' ★' : ''}</option>)}
        </select>
        <div className="spz-pads">{[1, 2, 3, 4].map((p) => <button type="button" key={p} className={p === pada ? 'on' : ''} onClick={() => setPada(p)}>{p}-ம் பாதம்</button>)}</div>
        {(nak !== birth || pada !== bPada) && <button type="button" className="link" onClick={() => { setNak(birth); setPada(bPada || 1) }}>↺ ஜென்ம பாதம்</button>}
      </div>
      <p className="spz-head"><b>{nakName('ta', nak)} {pada}-ம் பாதம்</b>{own && <span className="pill uttamam">ஜென்ம பாதம்</span>}</p>
      <div className="spz-char">
        <h4>🧠 {nakName('ta', nak)} நட்சத்திரக் குணம்</h4>
        <ul>{STAR_CHARACTER[nak].core.map((t) => <li key={t}>{t}</li>)}</ul>
        <h4>👤 {pada}-ம் பாதத்தில் பிறந்தவர்கள்</h4>
        <div className="sc-chips spz-c">{padaTraits(nak, pada).map((t) => <span key={t}>{t}</span>)}</div>
        <p className="hint">நூல்களின் பொதுப் போக்கு – ஜாதகத்தில் லக்னம், கிரக நிலை, தசை சேர்த்துப் பார்த்தே சொல்லவும்.{nak === 13 ? ' (சித்திரை: பொது ஜோதிட மரபு + நவாம்சம்.)' : ''}</p>
      </div>
      {!data ? <p className="muted">ஏற்றுகிறது…</p> : !row ? <p className="muted">தெய்வம் / மரம் / தொழில் விவரம் இந்த நட்சத்திரத்துக்குத் தொடரில் இல்லை.</p> : (
        <>
          <ul className="nw-facts">
            {row.deity && <li><b>வழிபட வேண்டிய தெய்வம் / தலம்:</b> {row.deity}</li>}
            {row.tree && <li><b>பாத விருட்சம்:</b> {row.tree} – நட்டு வளர்க்கலாம் / வழிபடலாம்</li>}
            {row.colour && <li><b>அதிர்ஷ்ட நிறம்:</b> {row.colour}</li>}
            {row.dir && <li><b>அதிர்ஷ்ட திசை:</b> {row.dir}</li>}
          </ul>
          {row.jobs.length > 0 && <><h4>💼 பொருந்தும் தொழில்கள்</h4><div className="sc-chips">{row.jobs.map((j) => <span key={j}>{j}</span>)}</div></>}
          {row.health.length > 0 && <><h4>🩺 உடல்நலக் கவனம்</h4><div className="sc-chips spz-h">{row.health.map((j) => <span key={j}>{j}</span>)}</div><p className="hint">பொதுவான நட்சத்திரப் போக்கு மட்டுமே – அறிகுறி இருந்தால் மருத்துவரை அணுகவும்.</p></>}
        </>
      )}
      <details className="spz-rel">
        <summary>👥 {nakName('ta', birth)} – மற்ற நட்சத்திரக்காரர்களுடன் உறவு (தாரை முறை)</summary>
        <table className="karma-table">
          <thead><tr><th>தாரை</th><th>நட்சத்திரங்கள்</th><th>உறவு / பயன்பாடு</th></tr></thead>
          <tbody>
            {[2, 4, 6, 8, 9, 1, 5, 3, 7].map((t) => {
              const stars = Array.from({ length: 27 }, (_, i) => i).filter((i) => taraOf(birth, i) === t)
              const [nm, use, cls] = TARA_ROLE[t]
              return <tr key={t} className={cls === 'good' ? 'av-hi' : cls === 'bad' ? 'av-lo' : ''}><td><b>{t}. {nm}</b></td><td>{stars.map((s) => nakName('ta', s)).join(', ')}</td><td>{use}</td></tr>
            })}
            {vedha.length > 0 && <tr className="av-lo"><td><b>வேதை</b></td><td>{vedha.map((s) => nakName('ta', s)).join(', ')}</td><td>திருமணம், கூட்டுத் தொழிலுக்கு ஏற்காது</td></tr>}
          </tbody>
        </table>
        <p className="hint">நல்ல தாரை நட்சத்திர நாட்களில் புதிய முயற்சி, ஒப்பந்தம், பயணம் தொடங்கலாம்; விபத்து / பிரத்யக் / வதம் நாட்களில் தவிர்க்கவும்.</p>
      </details>
    </div>
  )
}
