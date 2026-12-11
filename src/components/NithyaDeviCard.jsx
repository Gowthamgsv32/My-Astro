import { useEffect, useState } from 'react'
import { panchangOnDate } from '../lib/astro.js'
import { NITHYA_DEVIS, deviForTithi, deviPhoto, deviTithis } from '../lib/nithya.js'
import { TITHIS, WEEKDAYS } from '../lib/tables.js'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const FONT = '"Noto Sans Tamil Variable", "Noto Sans Tamil", sans-serif'
const LOOKAHEAD_DAYS = 45

/** Tamil name of a tithi index 0..29 with its paksha, e.g. 'சுக்ல பக்ஷ பஞ்சமி'. */
export function tithiTa(t) {
  if (t === 14) return 'பௌர்ணமி'
  if (t === 29) return 'அமாவாசை'
  return `${t < 15 ? 'சுக்ல' : 'கிருஷ்ண'} பக்ஷ ${TITHIS[t % 15][0]}`
}
const fmtDay = (d) => `${+d.date.slice(8, 10)}-${MONTHS[+d.date.slice(5, 7) - 1]}-${d.date.slice(0, 4)} (${WEEKDAYS[d.weekday][0]})`
const addDays = (iso, n) => new Date(Date.parse(iso + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10)
const localToday = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Tithi at sunrise for the next LOOKAHEAD_DAYS days at the birth place (computed once per chart). */
function useComingDays(chart) {
  const [days, setDays] = useState(null)
  useEffect(() => {
    let live = true
    const where = { lat: chart.lat, lon: chart.lon, timeZone: chart.timeZone, utcOffset: chart.utcOffset }
    ;(async () => {
      const start = localToday()
      const out = []
      for (let i = 0; i < LOOKAHEAD_DAYS && live; i++) out.push(await panchangOnDate(addDays(start, i), where))
      if (live) setDays(out)
    })().catch(() => live && setDays([]))
    return () => { live = false }
  }, [chart.lat, chart.lon, chart.timeZone, chart.utcOffset])
  return days
}

function messageText({ name, devi, d, birthTithi, dates }) {
  const [shukla, krishna] = deviTithis(d)
  return [
    `🙏 ${name ? name + ' – ' : ''}திதி நித்ய தேவி பரிகாரம்`,
    birthTithi != null && deviForTithi(birthTithi) === d ? `பிறந்த திதி: ${tithiTa(birthTithi)}` : null,
    `நித்ய தேவி: ${devi.name}`,
    '',
    'மந்திரம்:',
    ...devi.mantra,
    '',
    `வழிபட வேண்டிய திதிகள்: ${tithiTa(shukla)}, ${tithiTa(krishna)}`,
    dates.length ? `அடுத்த நாட்கள்: ${dates.map(fmtDay).join(', ')}` : null,
    'இந்த நாட்களில் தேவியை வழிபட்டு இந்த மந்திரத்தை ஜபிக்கவும்.',
  ].filter((x) => x != null).join('\n')
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

/** Lines of `text` that fit `width` at the context's current font. */
function wrap(ctx, text, width) {
  const words = text.split(' ')
  const lines = []
  let line = ''
  for (const w of words) {
    const tryLine = line ? line + ' ' + w : w
    if (ctx.measureText(tryLine).width > width && line) {
      lines.push(line)
      line = w
    } else line = tryLine
  }
  if (line) lines.push(line)
  return lines
}

/** A 1080×1350 PNG card with the devi photo, mantra and worship days, ready to send. */
async function makeCard({ name, devi, d, birthTithi, dates }) {
  await Promise.all([document.fonts.load(`700 48px ${FONT}`, 'அ'), document.fonts.load(`400 30px ${FONT}`, 'அ')]).catch(() => {})
  const img = await loadImage(deviPhoto(d))
  const W = 1080
  const H = 1350
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')
  const center = (text, y, font, color) => {
    ctx.font = font
    ctx.fillStyle = color
    ctx.textAlign = 'center'
    ctx.fillText(text, W / 2, y)
  }

  // Background and header band
  ctx.fillStyle = '#fff8ec'
  ctx.fillRect(0, 0, W, H)
  const g = ctx.createLinearGradient(0, 0, W, 0)
  g.addColorStop(0, '#2b1d6b')
  g.addColorStop(1, '#4a37a6')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, 150)
  center('திதி நித்ய தேவி பரிகாரம்', 70, `700 46px ${FONT}`, '#f7cc79')
  const sub = [name, birthTithi != null && deviForTithi(birthTithi) === d ? 'பிறந்த திதி: ' + tithiTa(birthTithi) : null].filter(Boolean).join(' · ')
  if (sub) center(sub, 122, `400 30px ${FONT}`, '#ffffff')

  // Photo with a gold frame
  const maxH = 560
  const maxW = 700
  const s = Math.min(maxH / img.height, maxW / img.width)
  const iw = img.width * s
  const ih = img.height * s
  const ix = (W - iw) / 2
  const iy = 185
  ctx.fillStyle = '#d98a1c'
  ctx.fillRect(ix - 8, iy - 8, iw + 16, ih + 16)
  ctx.drawImage(img, ix, iy, iw, ih)

  let y = iy + ih + 80
  center(devi.name, y, `700 52px ${FONT}`, '#3d2c8d')
  y += 30
  ctx.strokeStyle = '#d98a1c'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(W / 2 - 160, y)
  ctx.lineTo(W / 2 + 160, y)
  ctx.stroke()
  y += 62
  for (const line of devi.mantra) {
    center(line, y, `700 40px ${FONT}`, '#8a1c1c')
    y += 56
  }

  y += 18
  const [shukla, krishna] = deviTithis(d)
  ctx.font = `400 30px ${FONT}`
  for (const line of wrap(ctx, `வழிபட வேண்டிய திதிகள்: ${tithiTa(shukla)}, ${tithiTa(krishna)}`, W - 120)) {
    center(line, y, `400 30px ${FONT}`, '#17243c')
    y += 42
  }
  if (dates.length) {
    ctx.font = `400 28px ${FONT}`
    for (const line of wrap(ctx, `அடுத்த நாட்கள்: ${dates.map(fmtDay).join(', ')}`, W - 120)) {
      center(line, y, `400 28px ${FONT}`, '#17243c')
      y += 40
    }
  }
  center('இந்த நாட்களில் தேவியை வழிபட்டு இந்த மந்திரத்தை ஜபிக்கவும்.', H - 40, `400 26px ${FONT}`, '#64738b')
  return new Promise((resolve) => c.toBlob(resolve, 'image/png'))
}

function download(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

/** Indian numbers without a country code get 91. */
const waNumber = (s) => {
  const digits = (s || '').replace(/\D/g, '')
  if (!digits) return ''
  return digits.length === 10 ? '91' + digits : digits.replace(/^0+/, '')
}

/** பரிகாரம்: the tithi's நித்ய தேவி with photo and mantra, to send to the customer. */
export default function NithyaDeviCard({ chart, devi: d, setDevi }) {
  const birthTithi = chart.panchang?.tithi
  const birthDevi = birthTithi != null ? deviForTithi(birthTithi) : 0
  const devi = NITHYA_DEVIS[d]
  const [shukla, krishna] = deviTithis(d)
  const days = useComingDays(chart)
  const dates = (days || []).filter((x) => deviForTithi(x.tithi) === d).slice(0, 3)
  const [phone, setPhone] = useState('')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const args = { name: chart.name, devi, d, birthTithi, dates }
  const fileName = `nithya-devi-${d + 1}${chart.name ? '-' + chart.name.replace(/[^\p{L}\p{N}]+/gu, '_') : ''}.png`

  const run = (fn) => async () => {
    setBusy(true)
    setNote('')
    try {
      await fn()
    } catch (e) {
      if (e?.name !== 'AbortError') setNote('அனுப்ப முடியவில்லை: ' + (e?.message || e))
    } finally {
      setBusy(false)
    }
  }

  const send = run(async () => {
    const text = messageText(args)
    const num = waNumber(phone)
    const blob = await makeCard(args)
    const file = new File([blob], fileName, { type: 'image/png' })
    if (!num && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], text, title: 'நித்ய தேவி பரிகாரம்' })
      return
    }
    // WhatsApp links can carry text only: download the picture so it can be attached.
    download(blob, fileName)
    window.open(`https://wa.me/${num}?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
    setNote('WhatsApp-ல் மந்திரம் text போகும். Download ஆன படத்தை அதே chat-ல் attach செய்யவும்.')
  })
  const save = run(async () => download(await makeCard(args), fileName))
  const copy = run(async () => {
    await navigator.clipboard.writeText(messageText(args))
    setNote('மந்திரம் copy ஆனது.')
  })

  return (
    <div id="nithya-card" className="palan-card nithya-card">
      <h3>பரிகாரம் – திதி நித்ய தேவி வழிபாடு</h3>
      <div className="nithya-body">
        <img src={deviPhoto(d)} alt={devi.name} className="nithya-photo" />
        <div className="nithya-info">
          <label className="nithya-pick">நித்ய தேவி
            <select value={d} onChange={(e) => setDevi(+e.target.value)}>
              {NITHYA_DEVIS.map((x, i) => (
                <option key={x.name} value={i}>{i + 1}. {x.name}{i === birthDevi ? ' – பிறந்த திதி' : ''}</option>
              ))}
            </select>
          </label>
          <h4 className="nithya-name">{devi.name}</h4>
          {d === birthDevi && birthTithi != null && <p className="muted">பிறந்த திதி {tithiTa(birthTithi)} – இவருக்கு உரிய நித்ய தேவி.</p>}
          <div className="nithya-mantra">
            <span>மந்திரம்</span>
            {devi.mantra.map((l) => <p key={l}>{l}</p>)}
          </div>
          <p>வழிபட வேண்டிய திதிகள்: <b>{tithiTa(shukla)}</b>, <b>{tithiTa(krishna)}</b></p>
          <p>அடுத்த நாட்கள்: {days == null ? <span className="muted">கணக்கிடுகிறது…</span>
            : dates.length ? <b>{dates.map(fmtDay).join(', ')}</b> : <span className="muted">அடுத்த {LOOKAHEAD_DAYS} நாட்களில் இல்லை</span>}</p>
          <div className="nithya-send">
            <label>Customer WhatsApp எண் (விருப்பம்)
              <input type="tel" inputMode="tel" placeholder="98765 43210" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </label>
            <div className="actions">
              <button className="primary" disabled={busy} onClick={send}>WhatsApp-ல் அனுப்பு</button>
              <button disabled={busy} onClick={save}>படம் Download</button>
              <button disabled={busy} onClick={copy}>மந்திரம் Copy</button>
            </div>
            {note && <p className="hint">{note}</p>}
            <p className="hint">எண் கொடுக்காவிட்டால், மொபைலில் படமும் மந்திரமும் சேர்ந்தே share ஆகும் (WhatsApp-ஐத் தேர்வு செய்யவும்). எண் எங்கும் சேமிக்கப்படாது.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
