import { useEffect, useState } from 'react'
import { RASI_ICON, rasiText, weekRasiPalan, weekText } from '../lib/weeklyRasi.js'
import { addDays, todayYmd } from '../lib/reminders.js'
import { WEEKDAY_TA } from '../lib/myLife.js'

// 📣 வார ராசி பலன் – 12 rasis for this week or next, to copy (all or one) for WhatsApp status /
// Facebook, or as one tall picture with your name; a way to keep your name before people every week.
const fmt = (ymd) => `${+ymd.slice(8)}/${+ymd.slice(5, 7)}`

async function drawWeek(w, brand) {
  const Wd = 1080, H = 1920
  const c = document.createElement('canvas'); c.width = Wd; c.height = H
  const ctx = c.getContext('2d')
  const font = getComputedStyle(document.body).fontFamily || 'sans-serif'
  const F = (px, wt = 600) => `${wt} ${px}px ${font}`
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1f6a'); g.addColorStop(0.6, '#4c1d95'); g.addColorStop(1, '#7c2d12')
  ctx.fillStyle = g; ctx.fillRect(0, 0, Wd, H)
  ctx.textAlign = 'center'; ctx.fillStyle = '#fde68a'; ctx.font = F(58, 800); ctx.fillText('🔮 வார ராசி பலன்', Wd / 2, 100)
  ctx.fillStyle = '#e9e4ff'; ctx.font = F(34, 500); ctx.fillText(`${fmt(w.start)} – ${fmt(w.end)}`, Wd / 2, 152)
  const top = 200, rowH = 128
  w.rows.forEach((x, i) => {
    const y = top + i * rowH
    ctx.fillStyle = i % 2 ? '#ffffff14' : '#ffffff22'; ctx.fillRect(40, y, Wd - 80, rowH - 10)
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = F(40, 800); ctx.fillText(`${RASI_ICON[x.rasi]} ${x.name}`, 64, y + 52)
    ctx.textAlign = 'right'; ctx.fillStyle = '#fde68a'; ctx.font = F(38, 700); ctx.fillText('★'.repeat(x.stars) + '☆'.repeat(5 - x.stars), Wd - 64, y + 52)
    ctx.textAlign = 'left'; ctx.fillStyle = '#e9e4ff'; ctx.font = F(27, 500)
    const mk = (n) => [x.goodDays.length && `நல்ல நாள்: ${x.goodDays.slice(0, 2).map((d) => WEEKDAY_TA[d.wd].slice(0, n)).join(', ')}`, x.chandra.length && `சந்திராஷ்டமம்: ${x.chandra.map((d) => WEEKDAY_TA[d.wd].slice(0, n)).join(', ')}`].filter(Boolean).join('  ·  ')
    let line = mk(9)
    if (ctx.measureText(line).width > Wd - 128) line = mk(3)
    if (ctx.measureText(line).width > Wd - 128) ctx.font = F(23, 500)
    ctx.fillText(line || (x.good[0]?.text ?? ''), 64, y + 96)
  })
  ctx.fillStyle = '#00000040'; ctx.fillRect(0, H - 110, Wd, 110)
  ctx.textAlign = 'center'; ctx.fillStyle = '#fde68a'; ctx.font = F(34, 700); ctx.fillText(brand ? `— ${brand} —` : 'இறையருள் துணை 🙏', Wd / 2, H - 45)
  return c
}

export default function WeeklyRasiCard({ loc, notify }) {
  const [start, setStart] = useState(todayYmd())
  const [w, setW] = useState(null)
  const [open, setOpen] = useState(null)
  const [img, setImg] = useState(null)
  const brand = localStorage.getItem('astro.brand') || ''
  useEffect(() => {
    let live = true
    setW(null); setImg(null)
    weekRasiPalan(start, loc).then((x) => live && setW(x)).catch(() => live && setW({ rows: [] }))
    return () => { live = false }
  }, [start, loc])
  useEffect(() => () => { if (img) URL.revokeObjectURL(img.url) }, [img])
  const copy = (t) => navigator.clipboard?.writeText(t).then(() => notify?.('📋 நகலெடுக்கப்பட்டது')).catch(() => {})
  const makeImg = async () => { const c = await drawWeek(w, brand); const b = await new Promise((r) => c.toBlob(r, 'image/png')); setImg({ url: URL.createObjectURL(b), b }) }
  const share = async () => {
    const f = new File([img.b], `rasi-palan-${w.start}.png`, { type: 'image/png' })
    if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }) } catch { /* cancelled */ } return }
    const a = document.createElement('a'); a.href = img.url; a.download = f.name; a.click()
  }
  const nextMon = (() => { let d = todayYmd(); for (let i = 0; i < 7 && new Date(`${d}T12:00:00`).getDay() !== 1; i++) d = addDays(d, 1); return d })()
  return (
    <article className="result-card wr">
      <h2 className="result-title">📣 வார ராசி பலன் <small>– 12 ராசிக்கும், status / Facebook-ல் போட</small></h2>
      <div className="wr-head">
        <div className="qr-lang" role="group" aria-label="வாரம்">
          <button type="button" className={start === todayYmd() ? 'on' : ''} onClick={() => setStart(todayYmd())}>இன்று முதல் 7 நாள்</button>
          {nextMon !== todayYmd() && <button type="button" className={start === nextMon ? 'on' : ''} onClick={() => setStart(nextMon)}>அடுத்த திங்கள் முதல்</button>}
        </div>
        {w?.rows.length > 0 && <span className="wr-act"><button type="button" onClick={() => copy(weekText(w, brand))}>📋 12 ராசியும் Copy</button><button type="button" className="primary" onClick={img ? share : makeImg}>{img ? '📤 படத்தைப் பகிர்' : '🖼️ படம் உருவாக்கு'}</button></span>}
      </div>
      {!w ? <p className="hint">கணக்கிடுகிறது…</p> : (
        <>
          <p className="hint">{fmt(w.start)} – {fmt(w.end)} · கிரக நிலை: {w.slow}</p>
          {img && <img className="wr-img" src={img.url} alt="வார ராசி பலன் படம்" />}
          <div className="wr-grid">{w.rows.map((x) => (
            <div key={x.rasi} className={`wr-r s${x.stars}`}>
              <button type="button" className="wr-top" aria-expanded={open === x.rasi} onClick={() => setOpen(open === x.rasi ? null : x.rasi)}>
                <b>{RASI_ICON[x.rasi]} {x.name}</b><span className="wr-stars" aria-label={`${x.stars} / 5`}>{'★'.repeat(x.stars)}<i>{'☆'.repeat(5 - x.stars)}</i></span>
              </button>
              <small>{x.goodDays.length ? `நல்ல நாள்: ${x.goodDays.slice(0, 3).map((d) => WEEKDAY_TA[d.wd].slice(0, 3)).join(', ')}` : ''}{x.chandra.length ? ` · 🌙 ${x.chandra.map((d) => WEEKDAY_TA[d.wd].slice(0, 3)).join(', ')}` : ''}</small>
              {open === x.rasi && <div className="wr-more"><pre>{rasiText(x)}</pre><p className="muted">{x.sani[0]}</p><button type="button" onClick={() => copy(rasiText(x))}>📋 இந்த ராசி Copy</button></div>}
            </div>
          ))}</div>
          <p className="hint">பொதுப் பலன் (ராசி வாரியாக, கோச்சாரப்படி). அட்டையின் கீழே உங்கள் பெயர் வர, “WhatsApp ஜாதக அட்டை”-ல் உங்கள் பெயரை ஒருமுறை கொடுத்து வையுங்கள்.</p>
        </>
      )}
    </article>
  )
}
