import { useState } from 'react'
import { SU_SOURCE, clockPrasna, sutchumam } from '../lib/sutchumam.js'

const SIGNS = ['மேஷம்', 'ரிஷபம்', 'மிதுனம்', 'கடகம்', 'சிம்மம்', 'கன்னி', 'துலாம்', 'விருச்சிகம்', 'தனுசு', 'மகரம்', 'கும்பம்', 'மீனம்']

/** ஜோதிட சூட்சுமங்கள் – இந்த ஜாதகத்துக்குப் பொருந்தும் நடைமுறை விதிகள் + கடிகார ஆருடம். */
export default function SutchumamCard({ chart, transit }) {
  const list = sutchumam(chart, transit)
  const [cp, setCp] = useState(() => clockPrasna())
  return (
    <details id="nt-sutchumam" className="nt-card" open>
      <summary><b>🎯 ஜோதிட சூட்சுமங்கள் – இந்த ஜாதகத்தில் ({list.length})</b></summary>
      <ul className="su-list">
        {list.map((x) => (
          <li key={x.id} className={`t-${x.tone}${x.astro ? ' astro-only' : ''}`}><b>{x.astro ? '🔒 ' : ''}{x.title}:</b> {x.text}</li>
        ))}
      </ul>
      <p className="hint">யோகமோ தோஷமோ – அதற்குரிய தசை / புத்தி நடக்கும்போதுதான் முழுமையாகச் செயல்படும். ஒரே சேர்க்கை (சூரியன்–ராகு, சனி–செவ்வாய்) எல்லோருக்கும் ஒரே பலன் தராது: ராசி பலம், வீடு கொடுத்தவர் நிலை, நட்சத்திர இணைவு, தசை பார்த்துச் சொல்லவும்.</p>
      <div className="su-clock">
        <b>⏰ கடிகார ஆருடம் (கேள்வி கேட்ட நேரம்):</b> சிறிய முள் {SIGNS[cp.hs]}, பெரிய முள் {SIGNS[cp.ms]} → {cp.n}-ம் இடம் –{' '}
        <span className={`t-${cp.verdict}`}>{cp.verdict === 'g' ? 'திரிகோணம்: காரியம் வெற்றி' : cp.verdict === 'b' ? 'மறைவு ஸ்தானம்: தாமதம் / தடை' : 'மத்திமம்: முயற்சியைப் பொறுத்து'}</span>
        {' '}<button type="button" className="ghost" onClick={() => setCp(clockPrasna())}>↻ இப்போது</button>
      </div>
      <p className="page">({SU_SOURCE})</p>
    </details>
  )
}
