import { useState } from 'react'
import { nakshatras, names, signs } from '../lib/astro.js'
import { nameReading, nameTara } from '../lib/nameStar.js'
import { COMPOUND, NUM_PLANET, nameNumber } from '../lib/numerology.js'
import { ClearableInput } from './fields.jsx'

// பெயர் → நட்சத்திரம் / ராசி / கிரகம்: from a name alone (no birth data), with the name number,
// and, when the birth star is chosen, the tara from the birth star to the name star.
const TONE_TA = { good: 'நல்லது', mid: 'சமம்', warn: 'சாதகமில்லை' }

export default function NameStarCard({ notify }) {
  const [name, setName] = useState('')
  const [birth, setBirth] = useState('')
  const text = name.trim()
  const r = text ? nameReading(text) : null
  const num = r ? nameNumber(text, r.english ? 'cheiro' : 'tamil') : null
  const bNak = birth === '' ? null : +birth

  const share = () => r && [
    `🔤 பெயர் நட்சத்திரம் – ${text}`,
    `முதல் எழுத்து: ${r.letters.join(' / ')}`,
    ...r.padas.map((p) => `${nakshatras[p.nak]} ${p.pada + 1}-ம் பாதம் · ${signs[p.rasi]} ராசி · நட்சத்திர அதிபதி ${names[p.starLord]}, ராசி அதிபதி ${names[p.rasiLord]}${bNak != null ? ` · ${nameTara(bNak, p.nak).name}` : ''}`),
    num?.num ? `பெயர் எண்: ${num.total} → ${num.num} (${NUM_PLANET[num.num]})` : '',
  ].filter(Boolean).join('\n')
  const copy = async () => { try { await navigator.clipboard.writeText(share()); notify?.('நகலெடுக்கப்பட்டது') } catch { notify?.('நகலெடுக்க முடியவில்லை', true) } }

  return (
    <div id="name-star" className="birth-card person-card nsr-card">
      <h2 className="birth-title">🔤 பெயர் → நட்சத்திரம், கிரகம்</h2>
      <p className="hint">பிறந்த விவரம் தெரியாதவருக்கும் பெயரின் முதல் எழுத்தை வைத்து பெயர் நட்சத்திரம், ராசி, கிரகம் பார்க்கலாம் (பிரசன்னம், பெயர்ப் பொருத்தம், பெயர் மாற்றம்). தமிழிலோ ஆங்கிலத்திலோ எழுதலாம்.</p>
      <label className="field-label" htmlFor="nsr-name">பெயர்</label>
      <ClearableInput id="nsr-name" value={name} onChange={(e) => setName(e.target.value)} onClear={() => setName('')} placeholder="உதா: சுரேஷ் / Lakshmi" />
      <label className="field-label" htmlFor="nsr-birth">பிறந்த நட்சத்திரம் (தெரிந்தால் – பெயர் பொருந்துகிறதா பார்க்க)</label>
      <select id="nsr-birth" value={birth} onChange={(e) => setBirth(e.target.value)}>
        <option value="">— தெரியவில்லை —</option>
        {nakshatras.map((n, i) => <option key={n} value={i}>{n}</option>)}
      </select>

      {r && (
        !r.padas.length ? <p className="hint">முதல் எழுத்தைப் படிக்க முடியவில்லை – தமிழ் அல்லது ஆங்கில எழுத்தில் எழுதவும்.</p> : (
          <div className="nsr-out">
            <p className="nsr-letter">முதல் எழுத்து: <b>{r.letters.join(' / ')}</b>{r.english && r.letters.length > 1 && <small> (ஆங்கிலத்தில் இரண்டு ஒலி – தமிழில் எப்படி எழுதுவார்களோ அதைப் பார்க்கவும்)</small>}{!r.exact && <small> (சரியான எழுத்து அட்டவணையில் இல்லை – அதே மெய்யெழுத்துள்ள பாதங்கள்)</small>}</p>
            <div className="nsr-list">
              {r.padas.map((p) => {
                const t = bNak != null ? nameTara(bNak, p.nak) : null
                return (
                  <div key={p.nak * 4 + p.pada} className={`nsr-row${t ? ' t-' + t.tone : ''}`}>
                    <b>{nakshatras[p.nak]} {p.pada + 1}-ம் பாதம்</b> <small>“{p.letter}”</small>
                    <div>{signs[p.rasi]} ராசி · நட்சத்திர அதிபதி <b>{names[p.starLord]}</b> · ராசி அதிபதி <b>{names[p.rasiLord]}</b></div>
                    {t && <div className="nsr-tara">பிறந்த நட்சத்திரத்திலிருந்து {t.n}-வது – {t.name} · <b>{TONE_TA[t.tone]}</b></div>}
                  </div>
                )
              })}
            </div>
            {num?.num > 0 && (
              <div className="nsr-num">
                <b>பெயர் எண்:</b> {num.total} → <b>{num.num}</b> ({NUM_PLANET[num.num]}){' '}
                <small>{r.english ? 'சீரோ முறை' : 'தமிழ் எழுத்து முறை'}</small>
                {COMPOUND[num.total] && <p>{COMPOUND[num.total]}</p>}
              </div>
            )}
            <p className="hint">பெயர் நட்சத்திரம் பிறந்த நட்சத்திரத்துக்கு 2, 4, 6, 8, 9-வது தாரையில் வந்தால் பெயர் நல்லது; 3, 5, 7 (விபத்து, பிரத்யக், வதை) தவிர்க்கலாம். பிறந்த ஜாதகம் இருந்தால் அதுவே முதன்மை – பெயர் நட்சத்திரம் பிரசன்னம் / பொருத்தத்துக்குத் துணை மட்டும்.</p>
            <div className="actions">
              <button type="button" onClick={copy}>📋 நகல்</button>
              <button type="button" className="rx-wa" onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(share())}`, '_blank', 'noopener')}>WhatsApp</button>
            </div>
          </div>
        )
      )}
    </div>
  )
}
