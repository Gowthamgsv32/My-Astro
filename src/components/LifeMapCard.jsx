import { useEffect, useState } from 'react'
import { nakshatras, signs } from '../lib/astro.js'
import { lifeMap } from '../lib/lifeMap.js'
import { canvasCard, footer } from '../lib/canvasCard.js'
import ImageShare from './ImageShare.jsx'

// 🗺️ வாழ்க்கை வரைபடம் – one poster of the whole life for the customer (and a quick list here).
const PN = { Sun: 'சூரியன்', Moon: 'சந்திரன்', Mars: 'செவ்வாய்', Mercury: 'புதன்', Jupiter: 'குரு', Venus: 'சுக்கிரன்', Saturn: 'சனி', Rahu: 'ராகு', Ketu: 'கேது' }
const TONE = { good: ['#16a34a', 'வலுவான காலம்'], mid: ['#6366f1', 'சாதாரண காலம்'], weak: ['#f59e0b', 'முயற்சி தேவை'] }
const yr = (iso) => iso.slice(0, 4)
const yrs = (a, b) => (yr(a) === yr(b) ? yr(a) : `${yr(a)}–${yr(b)}`)

export function drawLifeMap(chart, m, name) {
  const k = canvasCard(1080, 1620)
  const { ctx, F, W } = k
  ctx.textAlign = 'center'; ctx.fillStyle = '#fde68a'; ctx.font = F(34, 700); ctx.fillText('🗺️ வாழ்க்கை வரைபடம்', W / 2, 64)
  ctx.fillStyle = '#fff'; ctx.font = F(50, 800); ctx.fillText(name || 'ஜாதகர்', W / 2, 126)
  const star = chart.positions?.Moon
  ctx.fillStyle = '#e9e4ff'; ctx.font = F(28, 500)
  ctx.fillText([star && `${star.nakshatra} ${star.pada}`, Number.isInteger(star?.sign) && `${signs[star.sign]} ராசி`, Number.isInteger(chart.ascSign) && `${signs[chart.ascSign]} லக்னம்`].filter(Boolean).join('  ·  '), W / 2, 172)
  const top = 230, bottom = 1400, maxAge = 90, sy = (a) => top + ((bottom - top) * a) / maxAge
  // age axis
  ctx.textAlign = 'right'; ctx.font = F(22, 500)
  for (let a = 0; a <= 90; a += 10) { ctx.fillStyle = '#ffffff30'; ctx.fillRect(84, sy(a), W - 124, 1); ctx.fillStyle = '#d8d0ff'; ctx.fillText(`${a}`, 74, sy(a) + 8) }
  ctx.save(); ctx.translate(30, (top + bottom) / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.fillText('வயது', 0, 0); ctx.restore()
  // dasa bars
  ctx.textAlign = 'left'
  for (const d of m.dasas) {
    const y0 = sy(d.from), y1 = sy(d.to)
    ctx.fillStyle = TONE[d.tone]?.[0] || TONE.mid[0]
    ctx.beginPath(); ctx.roundRect(96, y0 + 2, 300, Math.max(4, y1 - y0 - 4), 8); ctx.fill()
    if (y1 - y0 > 34) { ctx.fillStyle = '#fff'; ctx.font = F(26, 800); ctx.fillText(`${PN[d.lord]} தசை`, 112, y0 + 34); if (y1 - y0 > 64) { ctx.font = F(21, 500); ctx.fillText(`${yr(d.start < chart.utc ? chart.utc : d.start)}–${yr(d.end)}`, 112, y0 + 62) } }
  }
  // saturn phases
  for (const s of m.saturn) {
    ctx.fillStyle = s.kind === 'ezharai' ? '#fbbf24' : '#fb923c'
    ctx.beginPath(); ctx.roundRect(412, sy(s.from), 26, Math.max(4, sy(s.to) - sy(s.from)), 6); ctx.fill()
  }
  // windows, pushed apart so labels never overlap
  let last = -1e9
  ctx.font = F(25, 600)
  for (const w of m.windows) {
    const yy = Math.max(sy(w.from) + 18, last + 40)
    last = yy
    ctx.fillStyle = '#ffffffaa'; ctx.fillRect(446, sy(w.from) + 8, 20, 3)
    ctx.fillStyle = '#fff'; ctx.fillText(`${w.icon} ${w.label}: ${yrs(w.start, w.end)}`, 474, yy)
  }
  // now marker
  if (m.now > 0 && m.now < maxAge) {
    const y = sy(m.now)
    ctx.fillStyle = '#fde68a'; ctx.fillRect(84, y - 2, W - 124, 4)
    ctx.font = F(24, 800); ctx.textAlign = 'left'
    const tw = ctx.measureText('📍 இப்போது').width
    ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.roundRect(230, y - 20, tw + 24, 40, 20); ctx.fill()
    ctx.fillStyle = '#3b1d6e'; ctx.fillText('📍 இப்போது', 242, y + 9)
  }
  // legend
  ctx.textAlign = 'left'; ctx.font = F(22, 500)
  let x = 96, ly = 1444
  for (const [c, l] of [[TONE.good[0], TONE.good[1]], [TONE.mid[0], TONE.mid[1]], [TONE.weak[0], TONE.weak[1]], ['#fbbf24', 'ஏழரைச் சனி'], ['#fb923c', 'அஷ்டமச் சனி']]) {
    const w = ctx.measureText(l).width + 62
    if (x + w > W - 40) { x = 96; ly += 36 }
    ctx.fillStyle = c; ctx.fillRect(x, ly, 22, 22); ctx.fillStyle = '#e9e4ff'; ctx.fillText(l, x + 30, ly + 19); x += w
  }
  footer(k)
  return k.c
}

export default function LifeMapCard({ chart, name, notify }) {
  const [m, setM] = useState(null)
  useEffect(() => { let live = true; setM(null); lifeMap(chart).then((x) => live && setM(x)).catch(() => live && setM({ dasas: [], windows: [], saturn: [] })); return () => { live = false } }, [chart])
  if (!chart.utc || !chart.dasa) return <p className="muted">பிறந்த தேதி / நேரத்துடன் கணித்த ஜாதகத்துக்கு மட்டும்.</p>
  if (!m) return <p className="muted">கணக்கிடுகிறது…</p>
  return (
    <div className="lmap">
      <p className="hint">பிறப்பு முதல் 90 வயது வரை: ஒவ்வொரு தசையும் அதன் கிரக பலத்தின்படி வண்ணத்தில், ஏழரை / அஷ்டமச் சனி காலங்கள், திருமணம் · வேலை · வீடு · குழந்தை · வெளிநாடு வாய்ப்புக் காலங்கள், “📍 இப்போது” குறி. வாடிக்கையாளருக்கு ஒரு போஸ்டராக அனுப்பலாம்.</p>
      <ul className="lmap-list">{m.windows.filter((w) => w.to > m.now).slice(0, 6).map((w) => <li key={w.id + w.start}>{w.icon} <b>{w.label}</b>: {yrs(w.start, w.end)} <small>({PN[w.dasa]} தசை – {PN[w.bhukti]} புத்தி)</small></li>)}</ul>
      <ImageShare make={() => drawLifeMap(chart, m, name || chart.name)} filename={`life-map-${(name || chart.name || 'jathagam').replace(/\s+/g, '-')}.png`} label="🗺️ வாழ்க்கை வரைபடம் உருவாக்கு" notify={notify} deps={[chart]} />
      <p className="muted">வாய்ப்புக் காலங்கள் தசா-புத்தி அடிப்படையிலானவை; கோச்சாரமும் சேர்த்துப் பார்த்துச் சொல்லுங்கள். நட்சத்திரம்: {nakshatras[chart.panchang?.nakshatra] || ''}</p>
    </div>
  )
}
