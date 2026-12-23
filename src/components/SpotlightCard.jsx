import { useMemo, useState } from 'react'
import { nakName } from '../lib/i18n.js'
import { quickReading } from '../lib/quickReading.js'
import { spotlightAngas } from '../lib/spotlight.js'

/**
 * முதல் பார்வை – the 4–5 points to say the moment a customer sits down:
 * பிறந்த திதி, யோகம், கரணம் (big cards), then the star's nature and the running period.
 * Each point can be ticked ✓ / ✗ as the customer confirms it; tap "விரிவாக" to open its section.
 */
export default function SpotlightCard({ chart, lang, onOpen }) {
  const [mark, setMark] = useState({})
  const [copied, setCopied] = useState(false)
  const angas = useMemo(() => spotlightAngas(chart), [chart])
  const q = useMemo(() => quickReading(chart), [chart])
  if (!angas.length) return null

  const P = chart.panchang
  const star = q?.nature.find((t) => !t.startsWith('லக்னாதிபதி'))
  const now = q?.now[0]?.text
  const more = [
    star && { id: 'star', icon: '⭐', label: 'நட்சத்திரக் குணம்', name: `${nakName(lang, P.nakshatra)} ${P.pada + 1}-ம் பாதம்`, say: star, sec: 'sec-common' },
    now && { id: 'now', icon: '⏳', label: 'இப்போது நடக்கும் காலம்', name: now.split(':')[0], say: now.split(':').slice(1).join(':').trim(), sec: 'sec-dasa' },
  ].filter(Boolean)
  const all = [...angas, ...more]
  const yes = all.filter((x) => mark[x.id] === 'y').length
  const toggle = (id, v) => setMark((m) => ({ ...m, [id]: m[id] === v ? undefined : v }))
  const copy = () => {
    const text = ['✨ உங்கள் ஜாதகம் – முக்கியப் புள்ளிகள்', ...all.map((x) => `${x.icon} ${x.label} (${x.name}): ${x.say}`)].join('\n')
    navigator.clipboard?.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000) }).catch(() => {})
  }

  const card = (x, big) => (
    <div key={x.id} className={`spot-card${big ? ' big' : ''} tone-${x.tone || 'good'}${mark[x.id] ? ` m-${mark[x.id]}` : ''}`}>
      <div className="spot-head">
        <span className="spot-icon" aria-hidden="true">{x.icon}</span>
        <span><small>{x.label}</small><b>{x.name}</b></span>
      </div>
      <p className="spot-say">“{x.say}”</p>
      {x.extra && <p className="spot-extra">🙏 {x.extra}</p>}
      {x.care && <p className="spot-care astro-only">🔒 முழு பலனில் கவனிக்க: {x.care}</p>}
      <div className="spot-foot">
        <button type="button" className={`spot-yn${mark[x.id] === 'y' ? ' on' : ''}`} onClick={() => toggle(x.id, 'y')} aria-pressed={mark[x.id] === 'y'} title="பொருந்தியது">✓</button>
        <button type="button" className={`spot-yn no${mark[x.id] === 'n' ? ' on' : ''}`} onClick={() => toggle(x.id, 'n')} aria-pressed={mark[x.id] === 'n'} title="பொருந்தவில்லை">✗</button>
        <button type="button" className="spot-more" onClick={() => onOpen(x.sec)}>விரிவாக →</button>
      </div>
    </div>
  )

  return (
    <section className="spotlight" aria-label="முதல் பார்வை – முக்கியப் புள்ளிகள்">
      <div className="spot-top">
        <div>
          <p className="spot-eyebrow">✨ வாடிக்கையாளர் அமர்ந்தவுடன் சொல்ல</p>
          <h2>முதல் பார்வை – {all.length} முக்கியப் புள்ளிகள்</h2>
        </div>
        <div className="spot-tools">
          {yes > 0 && <span className="spot-score">✓ {yes} / {all.length} பொருந்தியது</span>}
          <button type="button" className="spot-copy" onClick={copy}>{copied ? '✓ நகலெடுத்தது' : '📋 WhatsApp-க்கு நகல்'}</button>
        </div>
      </div>
      <div className="spot-angas">{angas.map((x) => card(x, true))}</div>
      {more.length > 0 && <div className="spot-more-row">{more.map((x) => card(x, false))}</div>}
      <p className="spot-tip">திதி → யோகம் → கரணம் வரிசையில் சொல்லுங்கள்; ஒவ்வொன்றும் பொருந்தியதா என்று ✓ / ✗ குறியுங்கள். பொருந்தியதை மட்டும் விரிவாகப் பேசுங்கள்.</p>
    </section>
  )
}
