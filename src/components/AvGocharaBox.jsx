import { useEffect, useState } from 'react'
import { transitAt } from '../lib/astro.js'
import { planetName, signName } from '../lib/i18n.js'

const N = (p) => planetName('ta', p)
const S = (s) => signName('ta', s)
const SEVEN = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']
const SPEED = { Sun: 'ஒரு மாதம்', Moon: 'இரண்டரை நாள்', Mars: 'சுமார் 45 நாள்', Mercury: 'சுமார் 3 வாரம்', Jupiter: 'சுமார் ஓராண்டு', Venus: 'சுமார் ஒரு மாதம்', Saturn: 'சுமார் 2½ ஆண்டு' }

/** இன்றைய கோச்சாரம் – ஒவ்வொரு கிரகமும் செல்லும் ராசியில் அதன் பின்னாஷ்டவர்க்கப் பரல். */
export default function AvGocharaBox({ chart, av }) {
  const [tr, setTr] = useState(null)
  useEffect(() => {
    let live = true
    transitAt(new Date()).then((x) => live && setTr(x.positions)).catch(() => {})
    return () => { live = false }
  }, [])
  if (!av || !tr) return null
  const asc = chart.ascSign, moon = chart.positions.Moon.sign
  const rows = SEVEN.map((p) => {
    const s = tr[p].sign, b = av[p][s], sav = av.sarva[s]
    const tone = b >= 5 ? 'good' : b <= 3 ? 'bad' : ''
    return { p, s, b, sav, tone, retro: tr[p].retro, fromMoon: ((s - moon + 12) % 12) + 1, fromAsc: ((s - asc + 12) % 12) + 1 }
  })
  return (
    <div id="jg-avgochara" className="gp-box">
      <h3>இன்றைய கோச்சாரம் – அஷ்டவர்க்கப் பரல் படி</h3>
      <div className="scroll">
        <table>
          <thead><tr><th>கிரகம்</th><th>இப்போது</th><th>சந்திரனிலிருந்து</th><th>தன் பரல் (8)</th><th>சர்வ பரல்</th><th>பலன்</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.p}>
                <th>{N(r.p)}{r.retro && r.p !== 'Sun' && r.p !== 'Moon' ? ' (வ)' : ''}</th>
                <td>{S(r.s)} <small>(லக் {r.fromAsc})</small></td>
                <td>{r.fromMoon}</td>
                <td className={r.tone === 'good' ? 'av-hi' : r.tone === 'bad' ? 'av-lo' : ''}><b>{r.b}</b></td>
                <td className={r.sav >= 28 ? 'av-hi' : r.sav < 25 ? 'av-lo' : ''}>{r.sav}</td>
                <td>{r.tone === 'good' ? 'நன்மை' : r.tone === 'bad' ? 'சிரமம் / கவனம்' : 'நடுத்தரம்'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint">கோச்சாரத்தில் "சந்திரனிலிருந்து" எந்த இடம் என்பதோடு, அந்த ராசியில் கிரகத்தின் சொந்தப் பரலையும் பார்க்க வேண்டும்: 5 அல்லது அதற்கு மேல் = நல்ல இடமாக இல்லாவிட்டாலும் நன்மை; 3 அல்லது குறைவு = நல்ல இடமாக இருந்தாலும் பலன் குறையும்; 4 = நடுத்தரம். சர்வாஷ்டவர்க்கத்தில் 28-க்கு மேல் உள்ள ராசி வழியே செல்லும்போது பொதுவாக நன்மை. குரு, சனி பலன் நீண்ட காலம் நீடிக்கும் ({SPEED.Jupiter}, {SPEED.Saturn}); சந்திரன் {SPEED.Moon} மட்டும்.</p>
    </div>
  )
}
