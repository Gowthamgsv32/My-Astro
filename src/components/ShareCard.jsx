import { useEffect, useState } from 'react'
import { nakshatras, saturnSignOn, shortNames, signs } from '../lib/astro.js'
import { currentPeriod } from '../lib/dasa.js'
import { remediesForChart } from '../lib/simpleRemedies.js'

// 🖼️ WhatsApp ஜாதக அட்டை: one 1080×1350 picture for the customer – South Indian rasi chart, star,
// rasi, lagna, running dasa–bhukti, three simple remedies and the astrologer's own name at the foot.
// Drawn on this device (canvas); shared with the phone's share sheet or saved as PNG.
const BRAND_KEY = 'astro.brand'
const PN = { Sun: 'சூரியன்', Moon: 'சந்திரன்', Mars: 'செவ்வாய்', Mercury: 'புதன்', Jupiter: 'குரு', Venus: 'சுக்கிரன்', Saturn: 'சனி', Rahu: 'ராகு', Ketu: 'கேது' }
// South Indian layout: sign → [col, row] on the 4×4 grid.
const CELL = { 11: [0, 0], 0: [1, 0], 1: [2, 0], 2: [3, 0], 10: [0, 1], 3: [3, 1], 9: [0, 2], 4: [3, 2], 8: [0, 3], 7: [1, 3], 6: [2, 3], 5: [3, 3] }
const ymd = (iso) => iso.slice(0, 10).split('-').reverse().join('-')

function wrap(ctx, text, x, y, maxW, lh, maxLines = 3) {
  const words = text.split(/\s+/)
  let line = ''
  let n = 0
  for (const w of words) {
    const t = line ? `${line} ${w}` : w
    if (ctx.measureText(t).width > maxW && line) {
      ctx.fillText(line, x, y + n * lh); n++; line = w
      if (n >= maxLines) return n
    } else line = t
  }
  if (line && n < maxLines) { ctx.fillText(n === maxLines - 1 && ctx.measureText(line).width > maxW ? `${line.slice(0, 40)}…` : line, x, y + n * lh); n++ }
  return n
}

export async function drawCard(chart, { name, brand }) {
  const W = 1080, H = 1350
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const ctx = c.getContext('2d')
  const font = getComputedStyle(document.body).fontFamily || 'sans-serif'
  const F = (px, w = 600) => `${w} ${px}px ${font}`
  // background
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#2a1f6a'); g.addColorStop(0.55, '#4c1d95'); g.addColorStop(1, '#7c2d12')
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = '#fde68a'; ctx.font = F(34, 700); ctx.textAlign = 'center'; ctx.fillText('🙏 ஜாதகச் சுருக்கம்', W / 2, 70)
  ctx.fillStyle = '#fff'; ctx.font = F(54, 800); ctx.fillText(name || 'ஜாதகர்', W / 2, 140)
  const star = chart.panchang?.nakshatra
  ctx.font = F(32, 500); ctx.fillStyle = '#e9e4ff'
  ctx.fillText([Number.isInteger(star) && `${nakshatras[star]} ${chart.panchang?.pada ? `${chart.panchang.pada}-ம் பாதம்` : ''}`, Number.isInteger(chart.positions?.Moon?.sign) && `${signs[chart.positions.Moon.sign]} ராசி`, Number.isInteger(chart.ascSign) && `${signs[chart.ascSign]} லக்னம்`].filter(Boolean).join('  ·  '), W / 2, 192)
  // chart grid
  const S = 620, X0 = (W - S) / 2, Y0 = 230, cs = S / 4
  ctx.fillStyle = '#fffdf7'; ctx.fillRect(X0, Y0, S, S)
  ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 3
  for (const [col, row] of Object.values(CELL)) ctx.strokeRect(X0 + col * cs, Y0 + row * cs, cs, cs)
  ctx.strokeRect(X0, Y0, S, S)
  const inSign = {}
  for (const [p, v] of Object.entries(chart.positions || {})) (inSign[v.sign] ||= []).push(`${shortNames[p] || p}${v.speed < 0 && !['Rahu', 'Ketu'].includes(p) ? '(வ)' : ''}`)
  if (Number.isInteger(chart.ascSign)) (inSign[chart.ascSign] ||= []).unshift('ல')
  ctx.textAlign = 'center'
  for (const [sg, [col, row]] of Object.entries(CELL)) {
    const xs = inSign[sg] || []
    const two = xs.length > 4
    ctx.font = F(two ? 24 : 27, 700)
    xs.forEach((t, i) => {
      ctx.fillStyle = t === 'ல' ? '#b91c1c' : '#1f1a3d'
      const x = two ? (i % 2 ? 0.72 : 0.28) : 0.5
      const line = two ? Math.floor(i / 2) : i
      ctx.fillText(t, X0 + col * cs + cs * x, Y0 + row * cs + 38 + line * 34)
    })
  }
  ctx.fillStyle = '#7c2d12'; ctx.font = F(34, 800); ctx.fillText('ராசி', W / 2, Y0 + S / 2 - 8)
  ctx.font = F(24, 500); ctx.fillStyle = '#6b4a2a'; ctx.fillText(chart.birthPlace ? chart.birthPlace.split(',')[0] : '', W / 2, Y0 + S / 2 + 30)
  // dasa
  let y = Y0 + S + 66
  const cp = chart.dasa ? currentPeriod(chart.dasa) : null
  ctx.textAlign = 'left'
  if (cp) {
    const b = chart.dasa.dasas.find((d) => d.lord === cp.dasa && Date.parse(d.start) <= Date.now() && Date.now() < Date.parse(d.end))?.bhuktis.find((x) => x.lord === cp.bhukti)
    ctx.fillStyle = '#fde68a'; ctx.font = F(32, 700); ctx.fillText(`🪐 நடப்பு: ${PN[cp.dasa]} தசை – ${PN[cp.bhukti]} புத்தி`, 70, y)
    if (b) { ctx.fillStyle = '#e9e4ff'; ctx.font = F(26, 500); ctx.fillText(`(${ymd(b.end)} வரை)`, 70, y + 38) }
    y += 92
  }
  // remedies
  let sat = null
  try { sat = await saturnSignOn(new Date().toLocaleDateString('en-CA')) } catch { /* no transit */ }
  const rem = remediesForChart(chart, { saturnSign: sat }).slice(0, 3)
  ctx.fillStyle = '#fff'; ctx.font = F(32, 800); ctx.fillText('✅ எளிய பரிகாரங்கள்', 70, y); y += 48
  ctx.font = F(27, 500); ctx.fillStyle = '#f3f0ff'
  for (const r of rem) { const n = wrap(ctx, `• ${r.title}`, 70, y, W - 140, 36, 2); y += n * 36 + 10 }
  // footer
  ctx.fillStyle = '#00000040'; ctx.fillRect(0, H - 96, W, 96)
  ctx.textAlign = 'center'; ctx.fillStyle = '#fde68a'; ctx.font = F(30, 700)
  ctx.fillText(brand ? `— ${brand} —` : 'நம்பிக்கையுடன் இருங்கள் – இறையருள் துணை 🙏', W / 2, H - 38)
  return c
}

export default function ShareCard({ chart, name, notify }) {
  const [url, setUrl] = useState(null)
  const [blob, setBlob] = useState(null)
  const [brand, setBrand] = useState(() => localStorage.getItem(BRAND_KEY) || '')
  const [busy, setBusy] = useState(false)
  useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])
  useEffect(() => { setUrl(null); setBlob(null) }, [chart])
  const make = async () => {
    setBusy(true)
    try {
      const c = await drawCard(chart, { name: name || chart.name, brand: brand.trim() })
      const b = await new Promise((res) => c.toBlob(res, 'image/png'))
      setBlob(b); setUrl(URL.createObjectURL(b))
    } catch { notify?.('அட்டை உருவாக்க முடியவில்லை', true) }
    setBusy(false)
  }
  const file = () => new File([blob], `${(name || chart.name || 'jathagam').replace(/[^\w\u0B80-\u0BFF]+/g, '-')}-card.png`, { type: 'image/png' })
  const share = async () => {
    const f = file()
    if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], title: 'ஜாதகச் சுருக்கம்' }) } catch { /* cancelled */ } return }
    save()
  }
  const save = () => { const a = document.createElement('a'); a.href = url; a.download = file().name; a.click() }
  return (
    <div className="scard">
      <div className="scard-row">
        <input value={brand} onChange={(e) => { setBrand(e.target.value); localStorage.setItem(BRAND_KEY, e.target.value); setUrl(null) }} placeholder="உங்கள் பெயர் (அட்டையின் கீழே வரும்) – எ.கா. ஜோதிடர் …" aria-label="உங்கள் பெயர்" />
        <button type="button" className="primary" onClick={make} disabled={busy}>{busy ? 'உருவாகிறது…' : url ? '🔄 மீண்டும்' : '🖼️ அட்டை உருவாக்கு'}</button>
      </div>
      {url && (
        <>
          <img className="scard-img" src={url} alt="ஜாதகச் சுருக்க அட்டை" />
          <div className="scard-row"><button type="button" className="primary" onClick={share}>📤 WhatsApp / பகிர்</button><button type="button" onClick={save}>⬇ PNG சேமி</button></div>
        </>
      )}
    </div>
  )
}
