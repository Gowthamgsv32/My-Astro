import { useEffect, useMemo, useState } from 'react'
import { nakName, planetName, signName } from '../lib/i18n.js'
import { quickReading } from '../lib/quickReading.js'
import { spotlightAngas, taraToday } from '../lib/spotlight.js'
import { computeDoshas } from '../lib/dosha.js'
import { GANA, RAJJU } from '../lib/porutham.js'
import { nakshatras } from '../lib/astro.js'
import { useLiveTransit } from './SouthIndianChart.jsx'

const GANA_TA = { d: 'தேவ கணம்', m: 'மனுஷ்ய கணம்', r: 'ராட்சஸ கணம்' }
const RAJJU_TA = { pada: 'பாத ரஜ்ஜு', kati: 'கடி (ஊரு) ரஜ்ஜு', nabhi: 'நாபி ரஜ்ஜு', kantha: 'கண்ட ரஜ்ஜு', siro: 'சிரோ ரஜ்ஜு' }

/**
 * முதல் பார்வை – the 4–5 points to say the moment a customer sits down:
 * பிறந்த திதி, யோகம், கரணம் (big cards), then the star's nature and the running period.
 * Each point can be ticked ✓ / ✗ as the customer confirms it; tap "விரிவாக" to open its section.
 */
export default function SpotlightCard({ chart, lang, onOpen, customer, onSpot }) {
  const cid = customer?.id
  const saved = customer?.spot
  const [mark, setMark] = useState(() => saved?.marks || {})
  // a new chart: start from that customer's saved marks (or none)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => setMark(saved?.marks || {}), [chart])
  // the customer was just saved / loaded: their saved marks win, else keep what was ticked
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (saved?.marks) setMark(saved.marks) }, [cid])
  const [copied, setCopied] = useState(false)
  const angas = useMemo(() => spotlightAngas(chart), [chart])
  const q = useMemo(() => quickReading(chart), [chart])
  const tr = useLiveTransit(true)
  const mars = useMemo(() => computeDoshas(chart).find((d) => d.id === 'chevvai'), [chart])
  if (!angas.length) return null
  const dasaNow = (() => {
    const t = Date.now()
    const d = chart.dasa?.dasas?.find((x) => t >= +new Date(x.start) && t < +new Date(x.end))
    const b = d?.bhuktis?.find((x) => t >= +new Date(x.start) && t < +new Date(x.end))
    return d && b ? { d: d.lord, b: b.lord } : null
  })()

  const P = chart.panchang
  const star = q?.nature.find((t) => !t.startsWith('லக்னாதிபதி'))
  const now = q?.now[0]?.text
  const more = [
    star && { id: 'star', icon: '⭐', label: 'நட்சத்திரக் குணம்', name: `${nakName(lang, P.nakshatra)} ${P.pada + 1}-ம் பாதம்`, say: star, sec: 'sec-common' },
    now && { id: 'now', icon: '⏳', label: 'இப்போது நடக்கும் காலம்', name: now.split(':')[0], say: now.split(':').slice(1).join(':').trim(), sec: 'sec-dasa' },
  ].filter(Boolean)
  const all = [...angas, ...more]
  const yes = all.filter((x) => mark[x.id] === 'y').length
  const toggle = (id, v) => {
    const next = { ...mark, [id]: mark[id] === v ? undefined : v }
    setMark(next)
    onSpot?.(next, Object.fromEntries(all.map((x) => [x.id, `${x.label}: ${x.name}`])))
  }
  const today = new Date().toISOString().slice(0, 10)
  const prev = saved && saved.date !== today && Object.keys(saved.marks || {}).length ? saved : null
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
      <div className="spot-banner">
        <div className="spot-who"><small>{customer?.name ? 'வாடிக்கையாளர்' : 'ஜாதகம்'}</small><b>{customer?.name || 'புதிய ஜாதகம்'}</b></div>
        <div><small>ராசி</small><b>{signName(lang, chart.positions.Moon.sign)}</b></div>
        <div><small>நட்சத்திரம்</small><b>{nakName(lang, P.nakshatra)} {P.pada + 1}</b></div>
        <div><small>லக்னம்</small><b>{signName(lang, chart.ascSign)}</b></div>
        {dasaNow && <div className="spot-dasa"><small>தசை / புத்தி</small><b>{planetName(lang, dasaNow.d)} / {planetName(lang, dasaNow.b)}</b></div>}
      </div>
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
      {prev && <p className="spot-memo">🗂 கடந்த முறை ({prev.date.split('-').reverse().join('-')}) குறித்தவை கீழே நிரப்பப்பட்டுள்ளன – பொருந்தியவற்றை மீண்டும் நினைவூட்டிப் பேசுங்கள்.</p>}
      {!cid && <p className="spot-memo muted">💾 "Save Customer" செய்தால் ✓ / ✗ குறிகள் வாடிக்கையாளர் பதிவேட்டில் தானாகச் சேமிக்கப்பட்டு, அடுத்த முறை நினைவில் இருக்கும்.</p>}
      {cid && !prev && <p className="spot-memo muted">✓ / ✗ குறிகள் {customer.name} பதிவேட்டில் தானாகச் சேமிக்கப்படும்.</p>}
      <div className="spot-chips">
        {q?.luck && <span className="spot-chip"><small>🍀 அதிர்ஷ்டம்</small><b>எண் {q.luck.num} · {q.luck.colour} · {q.luck.day}</b></span>}
        <span className="spot-chip"><small>👥 கணம் & ரஜ்ஜு</small><b>{GANA_TA[GANA[P.nakshatra]]} · {RAJJU_TA[RAJJU[P.nakshatra]]}</b></span>
        {mars && <span className={`spot-chip ${mars.present ? 'warn' : 'ok'}`}><small>🔴 செவ்வாய் தோஷம்</small><b>{mars.present ? (mars.exceptions?.length ? 'உள்ளது (விதிவிலக்கு உண்டு)' : 'உள்ளது') : 'இல்லை'}</b></span>}
        {tr?.positions?.Moon && (() => { const t = taraToday(P.nakshatra, tr.positions.Moon.longitude); return <span className={`spot-chip ${t.good ? 'ok' : 'warn'}`}><small>📅 இன்றைய தாராபலம்</small><b>{t.name} ({nakshatras[t.n]}) – {t.good ? 'சாதகம்' : 'கவனம்'}</b></span> })()}
      </div>
      <div className="spot-angas">{angas.map((x) => card(x, true))}</div>
      {more.length > 0 && <div className="spot-more-row">{more.map((x) => card(x, false))}</div>}
      <p className="spot-tip">திதி → யோகம் → கரணம் வரிசையில் சொல்லுங்கள்; ஒவ்வொன்றும் பொருந்தியதா என்று ✓ / ✗ குறியுங்கள். பொருந்தியதை மட்டும் விரிவாகப் பேசுங்கள்.</p>
    </section>
  )
}
