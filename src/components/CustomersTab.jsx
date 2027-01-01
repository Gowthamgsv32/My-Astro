import { useEffect, useMemo, useState } from 'react'
import { nakshatras, signIngresses, sunriseDays } from '../lib/astro.js'
import { nakName, signName } from '../lib/i18n.js'
import { PROBLEMS } from '../lib/problemSolver.js'
import { PN } from '../lib/quickReading.js'
import { daysSinceBackup, uid } from '../lib/storage.js'
import { customerMatches } from './GlobalSearch.jsx'
import { currentPeriod } from '../lib/dasa.js'
import { canvasCard, footer, wrapText } from '../lib/canvasCard.js'
import ImageShare from './ImageShare.jsx'
import Fold from './Fold.jsx'
import { PLAN_DAYS, checkDays, dailyMsg, dueChecks, planActive, planDay, planEnd } from '../lib/remedyPlan.js'
import { DAY, daysToBirthday, isoDay, pendingNotes } from '../lib/customerDue.js'

// வாடிக்கையாளர் பதிவேடு: every customer with phone, family links and a timeline of consultations
// (problem, what was said, remedy given, follow-up date). The top list shows who to contact today:
// follow-ups that are due, birthdays this week and bhukti changes within a month.

const fmt = (iso) => (iso ? new Date(`${iso}T12:00:00`).toLocaleDateString('ta-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '')
const digits = (p) => (p || '').replace(/\D/g, '').slice(-10)
const wa = (phone, text) => `https://wa.me/${digits(phone).length === 10 ? `91${digits(phone)}` : ''}?text=${encodeURIComponent(text)}`

/** The next bhukti that starts within `days` days, from the saved chart. */
function nextBhukti(chart, days = 30) {
  const t = Date.now()
  for (const d of chart?.dasa?.dasas || []) {
    for (const b of d.bhuktis) {
      const s = Date.parse(b.start)
      if (s > t && s - t <= days * DAY) return { dasa: d.lord, bhukti: b.lord, start: b.start }
    }
  }
  return null
}


/** The next mahadasa that starts within `days` days. */
function nextDasa(chart, days = 60) {
  const t = Date.now()
  const d = (chart?.dasa?.dasas || []).find((x) => { const s = Date.parse(x.start); return s > t && s - t <= days * DAY })
  return d ? { dasa: d.lord, start: d.start } : null
}

// சனி பெயர்ச்சி: Saturn entering a sign, seen from the customer's Moon sign (house 1–12).
const SAT_MOVE = {
  12: ['ஏழரைச் சனி தொடக்கம் (விரயச் சனி)', 'warn', 'சனிக்கிழமை ஆஞ்சநேயர் / சனீஸ்வரர் வழிபாடு, செலவுகளில் கவனம்'],
  1: ['ஜென்மச் சனி (ஏழரையின் நடுப்பகுதி)', 'warn', 'பொறுமை, உடல்நலம், சனிக்கிழமை நல்லெண்ணெய் தீபம்'],
  2: ['பாதச் சனி (ஏழரையின் கடைசிப் பகுதி)', 'warn', 'பேச்சு, குடும்பம், பணத்தில் கவனம்'],
  3: ['ஏழரைச் சனி முடிவு – நல்ல காலம் தொடக்கம்', 'good', 'இனி முயற்சிகள் பலன் தரும்'],
  4: ['அர்த்தாஷ்டமச் சனி தொடக்கம்', 'warn', 'வீடு, தாய், வாகனம், மன அமைதியில் கவனம்'],
  5: ['அர்த்தாஷ்டமச் சனி முடிவு', 'good', 'மன அமைதி திரும்பும்'],
  8: ['அஷ்டமச் சனி தொடக்கம்', 'warn', 'புதிய பெரிய முயற்சி, கடன், பயணங்களில் கவனம்; சனிக்கிழமை வழிபாடு'],
  9: ['அஷ்டமச் சனி முடிவு – நிம்மதி', 'good', 'தடைகள் விலகத் தொடங்கும்'],
}
const moonSignOf = (c) => c.chart?.positions?.Moon?.sign
const starOf = (c) => { const n = c.chart?.positions?.Moon?.nakshatra; const i = nakshatras.indexOf(n); return i >= 0 ? i : null }

/** Things to do today, across all customers. `sky` = { saturn: [{date, sign}], days: sunriseDays(7) } when ready. */
export function agenda(customers, sky = {}) {
  const today = isoDay()
  const out = []
  for (const c of customers) {
    pendingNotes(c, today).forEach((n) => out.push({
      kind: 'follow', c, n, when: n.followUp,
      text: `${n.label || 'ஆலோசனை'} – follow-up${n.followUp < today ? ` (${fmt(n.followUp)} முதல் நிலுவையில்)` : ''}${n.remedy ? ` · பரிகாரம்: ${n.remedy.slice(0, 60)}` : ''}`,
      msg: `வணக்கம் ${c.name}, ${fmt(n.date)} அன்று ${n.label ? n.label.replace(/^\S+\s/, '') : 'உங்கள் ஜாதகம்'} பற்றிப் பேசினோம்.${n.remedy ? ` சொன்ன பரிகாரம்: ${n.remedy}.` : ''} அதைச் செய்தீர்களா? இப்போது எப்படி இருக்கிறது? ஏதேனும் சந்தேகம் இருந்தால் தயங்காமல் கேளுங்கள். 🙏`,
    }))
    for (const n of c.notes || []) dueChecks(c, n, today).forEach((x) => out.push({ kind: 'remedy', c, n, k: x.k, when: x.when, text: `🪔 ${x.text}`, msg: x.msg }))
    const bd = daysToBirthday(c.dob)
    if (bd !== null && bd <= 7) out.push({
      kind: 'birthday', c, when: isoDay(Date.now() + bd * DAY),
      text: bd === 0 ? 'இன்று பிறந்தநாள் 🎂' : `${bd} நாளில் பிறந்தநாள் 🎂`,
      msg: `இனிய பிறந்தநாள் நல்வாழ்த்துகள் ${c.name}! 🎂 இந்த ஆண்டு உங்களுக்கு எல்லா நலன்களும் கிடைக்க இறைவனைப் பிரார்த்திக்கிறேன். 🙏`,
    })
    const nd = nextDasa(c.chart)
    if (nd) out.push({
      kind: 'dasa', c, when: nd.start.slice(0, 10),
      text: `${fmt(nd.start.slice(0, 10))} முதல் ${PN[nd.dasa]} மகா தசை தொடக்கம் – வாழ்க்கையில் பெரிய மாற்றம்`,
      msg: `வணக்கம் ${c.name}, ${fmt(nd.start.slice(0, 10))} முதல் உங்களுக்கு ${PN[nd.dasa]} மகா தசை தொடங்குகிறது. இது அடுத்த பல ஆண்டுகளுக்கான புதிய காலகட்டம். எப்படி இருக்கும், என்ன பரிகாரம் செய்யலாம் என்று ஒருமுறை விரிவாகப் பார்த்துக்கொள்ளலாம். 🙏`,
    })
    const nb = nextBhukti(c.chart)
    if (nb && !(nd && nd.start === nb.start)) out.push({
      kind: 'bhukti', c, when: nb.start.slice(0, 10),
      text: `${fmt(nb.start.slice(0, 10))} முதல் ${PN[nb.dasa]} தசை – ${PN[nb.bhukti]} புத்தி தொடக்கம்`,
      msg: `வணக்கம் ${c.name}, ${fmt(nb.start.slice(0, 10))} முதல் உங்களுக்கு ${PN[nb.bhukti]} புத்தி தொடங்குகிறது. இந்தக் காலம் எப்படி இருக்கும், என்ன கவனிக்க வேண்டும் என்று ஒருமுறை ஜாதகம் பார்த்துக்கொள்ளலாம். 🙏`,
    })
    const ms = moonSignOf(c)
    if (Number.isInteger(ms)) for (const g of sky.saturn || []) {
      const h = ((g.sign - ms + 12) % 12) + 1
      const m = SAT_MOVE[h]
      if (!m) continue
      out.push({
        kind: 'saturn', c, when: g.date, tone: m[1],
        text: `${fmt(g.date)} சனிப் பெயர்ச்சி – ${m[0]}`,
        msg: m[1] === 'good'
          ? `வணக்கம் ${c.name}, நல்ல செய்தி! ${fmt(g.date)} சனிப் பெயர்ச்சியுடன் உங்களுக்கு ${m[0]}. ${m[2]}. 🙏`
          : `வணக்கம் ${c.name}, ${fmt(g.date)} சனிப் பெயர்ச்சியுடன் உங்களுக்கு ${m[0]}. ${m[2]}. பயப்பட வேண்டாம் – சரியான பரிகாரங்களுடன் நல்லபடியாகக் கடக்கலாம். விரிவாகப் பார்க்க விரும்பினால் சொல்லுங்கள். 🙏`,
      })
    }
    const st = starOf(c)
    const sd = st == null ? null : (sky.days || []).find((d) => d.rise.nakshatra === st)
    if (sd) out.push({
      kind: 'star', c, when: sd.date,
      text: `${sd.date === today ? 'இன்று' : fmt(sd.date)} ஜென்ம நட்சத்திர நாள் (${nakshatras[st]}) ⭐`,
      msg: `வணக்கம் ${c.name}, ${sd.date === today ? 'இன்று' : fmt(sd.date)} உங்கள் ஜென்ம நட்சத்திரம் (${nakshatras[st]}). அன்று கோவில் வழிபாடும் சிறு தர்மமும் (அன்னதானம் / பசு, காகம், மீன்களுக்கு உணவு) செய்தால் நல்லது. 🙏`,
    })
  }
  const RANK = { follow: 0, remedy: 0.5, birthday: 1, dasa: 2, saturn: 3, bhukti: 4, star: 5 }
  return out.sort((a, b) => a.when.localeCompare(b.when) || RANK[a.kind] - RANK[b.kind]).sort((a, b) => (['follow', 'remedy'].includes(a.kind) ? -1 : 0) - (['follow', 'remedy'].includes(b.kind) ? -1 : 0))
}

/** Count for the side-menu badge: due follow-ups and birthdays today. */

// 📜 பலன் பதிவு அட்டை: what was predicted, on which date, with a short code (from the note id) so the
// same card can be shown again when it comes true – then it carries the "✓ பலித்தது" stamp.
export const proofCode = (n) => { let h = 2166136261; for (const ch of `${n.id}${n.date}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return (h >>> 0).toString(36).slice(0, 5).toUpperCase() }
const initial = (name) => { const w = (name || '').trim().split(/\s+/)[0] || ''; return w ? `${[...w][0]}${[...w].length > 1 ? '…' : ''}` : '' }

function drawProof(c, n) {
  const k = canvasCard(1080, 1080)
  const { ctx, F, W } = k
  ctx.textAlign = 'center'; ctx.fillStyle = '#fde68a'; ctx.font = F(44, 800); ctx.fillText('📜 பலன் பதிவு', W / 2, 90)
  ctx.fillStyle = '#e9e4ff'; ctx.font = F(28, 500); ctx.fillText(`பதிவு செய்த நாள்: ${fmt(n.date)}  ·  குறியீடு #${proofCode(n)}`, W / 2, 140)
  ctx.fillStyle = '#ffffff1a'; ctx.beginPath(); ctx.roundRect(70, 180, W - 140, 560, 24); ctx.fill()
  ctx.textAlign = 'left'; ctx.fillStyle = '#fde68a'; ctx.font = F(34, 700)
  const prob = PROBLEMS.find((p) => p.id === n.problem)
  ctx.fillText(prob ? `${prob.icon} ${prob.label}` : (n.label || '🔮 பலன்'), 110, 250)
  ctx.fillStyle = '#fff'; ctx.font = F(34, 500)
  wrapText(ctx, n.text || n.label, 110, 320, W - 220, 50, 8)
  ctx.fillStyle = '#d8d0ff'; ctx.font = F(26, 500); ctx.fillText(`ஜாதகர்: ${initial(c.name)} (தனியுரிமைக்காகப் பெயர் மறைக்கப்பட்டது)`, 110, 710)
  if (n.outcome === 'yes' || n.outcome === 'part') {
    ctx.save(); ctx.translate(W - 250, 860); ctx.rotate(-0.18)
    ctx.strokeStyle = n.outcome === 'yes' ? '#4ade80' : '#fbbf24'; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-190, -70, 380, 140, 20); ctx.stroke()
    ctx.fillStyle = ctx.strokeStyle; ctx.textAlign = 'center'; ctx.font = F(52, 800); ctx.fillText(n.outcome === 'yes' ? '✓ பலித்தது' : '≈ பகுதி பலித்தது', 0, 10)
    ctx.font = F(24, 600); ctx.fillText(n.outcomeAt ? fmt(n.outcomeAt) : '', 0, 48); ctx.restore()
  } else {
    ctx.fillStyle = '#e9e4ff'; ctx.font = F(28, 500); ctx.fillText('பலன் நடந்த பிறகு இதே அட்டை “✓ பலித்தது” முத்திரையுடன் வரும்.', 110, 860)
  }
  footer(k)
  return k.c
}

function drawAccuracy(st) {
  const k = canvasCard(1080, 1080)
  const { ctx, F, W } = k
  ctx.textAlign = 'center'; ctx.fillStyle = '#fde68a'; ctx.font = F(44, 800); ctx.fillText('📊 என் பலன் துல்லியம்', W / 2, 96)
  const cx = W / 2, cy = 390, r = 190
  ctx.lineWidth = 36; ctx.strokeStyle = '#ffffff26'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke()
  ctx.strokeStyle = '#4ade80'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * st.pct) / 100); ctx.stroke()
  ctx.fillStyle = '#fff'; ctx.font = F(110, 800); ctx.fillText(`${st.pct}%`, cx, cy + 36)
  ctx.font = F(30, 500); ctx.fillStyle = '#e9e4ff'; ctx.fillText(`${st.n} பலன்களில்: ✓ ${st.yes} பலித்தது · ≈ ${st.part} பகுதி · ✗ ${st.no}`, cx, 660)
  ctx.textAlign = 'left'; ctx.font = F(30, 600)
  st.byTopic.filter((g) => g.n >= 1).slice(0, 3).forEach((g, i) => { ctx.fillStyle = '#fff'; ctx.fillText(g.k, 150, 750 + i * 56); ctx.textAlign = 'right'; ctx.fillStyle = '#fde68a'; ctx.fillText(`${g.pct}% (${g.n})`, W - 150, 750 + i * 56); ctx.textAlign = 'left' })
  ctx.textAlign = 'center'; ctx.fillStyle = '#d8d0ff'; ctx.font = F(24, 500); ctx.fillText(`வாடிக்கையாளர் பின்னூட்டத்தின்படி · ${fmt(isoDay())} வரை`, W / 2, 955)
  footer(k)
  return k.c
}

function drawPlan(c, n) {
  const p = n.plan
  const k = canvasCard(1080, 1350)
  const { ctx, F, W } = k
  ctx.textAlign = 'center'; ctx.fillStyle = '#fde68a'; ctx.font = F(46, 800); ctx.fillText(`🪔 ${p.days} நாள் பரிகாரம்`, W / 2, 96)
  ctx.fillStyle = '#fff'; ctx.font = F(40, 700); ctx.fillText(c.name || '', W / 2, 156)
  ctx.fillStyle = '#e9e4ff'; ctx.font = F(28, 500); ctx.fillText(`${fmt(p.start)} முதல் ${fmt(planEnd(p))} வரை`, W / 2, 204)
  ctx.fillStyle = '#ffffff1a'; ctx.beginPath(); ctx.roundRect(70, 240, W - 140, 300, 24); ctx.fill()
  ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = F(36, 600)
  wrapText(ctx, n.remedy, 110, 310, W - 220, 52, 5)
  // tick grid
  const cols = p.days > 48 ? 10 : 8, rows = Math.ceil(p.days / cols), cell = Math.min(100, Math.floor((W - 160) / cols)), r = cell * 0.36
  const x0 = (W - cols * cell) / 2, y0 = 590
  const today = planDay(p)
  ctx.textAlign = 'center'
  for (let i = 0; i < p.days; i++) {
    const cx = x0 + (i % cols) * cell + cell / 2, cy = y0 + Math.floor(i / cols) * cell * 0.9 + r
    const done = i + 1 < today
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fillStyle = done ? '#4ade80' : i + 1 === today ? '#fde68a' : '#ffffff22'; ctx.fill()
    ctx.fillStyle = done || i + 1 === today ? '#1f1147' : '#e9e4ff'; ctx.font = F(Math.round(r * 0.8), 700); ctx.fillText(String(i + 1), cx, cy + r * 0.28)
  }
  const yEnd = y0 + rows * cell * 0.9 + 40
  ctx.fillStyle = '#e9e4ff'; ctx.font = F(25, 500)
  ;['தினமும் ஒரே நேரத்தில், மனமுவந்து செய்யுங்கள்.', 'ஒரு நாள் விட்டுப் போனால் கவலை வேண்டாம் – மறுநாள் தொடருங்கள்.', 'செய்த நாளைப் படத்தில் குறித்துக்கொள்ளுங்கள் 🙏'].forEach((t, i) => ctx.fillText(t, W / 2, Math.min(yEnd, 1150) + i * 42))
  footer(k)
  return k.c
}

function RemedyPlan({ c, n, setPlan }) {
  const [days, setDays] = useState(48)
  const p = n.plan
  if (!p) return (
    <div className="rp rp-new">
      <select value={days} onChange={(e) => setDays(+e.target.value)} aria-label="எத்தனை நாள்">{PLAN_DAYS.map((d) => <option key={d} value={d}>{d} நாள்</option>)}</select>
      <button type="button" onClick={() => setPlan({ start: isoDay(), days, checks: {} })}>🪔 பரிகாரக் கண்காணிப்பு தொடங்கு</button>
    </div>
  )
  const d = planDay(p), live = planActive(p), over = d > p.days
  return (
    <div className={`rp${over ? ' over' : ''}`}>
      <div className="rp-top"><b>🪔 {over ? `${p.days} நாள் பரிகாரம் நிறைவு` : d < 1 ? `${fmt(p.start)} அன்று தொடக்கம்` : `நாள் ${d}/${p.days}`}</b><small>{fmt(p.start)} → {fmt(planEnd(p))}</small></div>
      <i className="rp-bar"><em style={{ width: `${Math.min(100, Math.max(0, (100 * d) / p.days))}%` }} />{checkDays(p).map((k) => <span key={k} className={p.checks?.[k] ? 'ok' : ''} style={{ left: `${(100 * k) / p.days}%` }} title={`நாள் ${k} – ${p.checks?.[k] ? 'கேட்டாயிற்று' : 'கேட்க வேண்டும்'}`} />)}</i>
      <div className="rp-act">
        {live && <a className="button wa" href={wa(c.phone, dailyMsg(c, n))} target="_blank" rel="noreferrer">இன்றைய நினைவூட்டல்</a>}
        <Fold className="rp-card" summary="📤 பரிகார அட்டை"><ImageShare make={() => drawPlan(c, n)} filename={`parikaram-${p.start}.png`} label="🪔 அட்டை உருவாக்கு" /></Fold>
        <button type="button" className="ghost" onClick={() => confirm('பரிகாரக் கண்காணிப்பை நிறுத்தவா?') && setPlan(undefined)}>நிறுத்து</button>
      </div>
    </div>
  )
}

// Today's reminder lines for every running plan – one tap each on WhatsApp.
function ActivePlans({ customers }) {
  const list = customers.flatMap((c) => (c.notes || []).filter((n) => n.remedy && planActive(n.plan)).map((n) => ({ c, n })))
  if (!list.length) return null
  return (
    <details className="rp-all">
      <summary>🪔 நடப்புப் பரிகாரங்கள் <b>{list.length}</b> <small>– இன்றைய நினைவூட்டல் அனுப்ப</small></summary>
      <ul>{list.map(({ c, n }) => (
        <li key={n.id}><span><b>{c.name}</b> · நாள் {planDay(n.plan)}/{n.plan.days}<small>{n.remedy}</small></span><a className="button wa" href={wa(c.phone, dailyMsg(c, n))} target="_blank" rel="noreferrer">WhatsApp</a></li>
      ))}</ul>
    </details>
  )
}

const OUTCOME = [['yes', '✓ நடந்தது'], ['part', '≈ பாதி'], ['no', '✗ இல்லை']]
const OSCORE = { yes: 1, part: 0.5, no: 0 }

/**
 * ✅ பலன் சரிபார்ப்பு: how often what was said came true, from the ✓ / ≈ / ✗ marks on consultation
 * notes – overall, by subject, and by the dasa / bhukti lord running on the day of the consultation.
 */
export function predictionStats(customers) {
  const rows = []
  for (const c of customers) for (const n of c.notes || []) {
    if (!n.outcome) continue
    const cp = c.chart?.dasa ? currentPeriod(c.chart.dasa, new Date(`${n.date}T12:00:00`)) : null
    const prob = PROBLEMS.find((p) => p.id === n.problem)
    rows.push({ o: n.outcome, topic: prob ? `${prob.icon} ${prob.label}` : (n.label || 'பொது'), dasa: cp?.dasa, bhukti: cp?.bhukti })
  }
  const group = (key) => {
    const m = new Map()
    for (const r of rows) { const k = r[key]; if (!k) continue; const g = m.get(k) || { k, n: 0, s: 0 }; g.n++; g.s += OSCORE[r.o]; m.set(k, g) }
    return [...m.values()].map((g) => ({ ...g, pct: Math.round((100 * g.s) / g.n) })).sort((a, b) => b.n - a.n || b.pct - a.pct)
  }
  const n = rows.length
  const pct = n ? Math.round((100 * rows.reduce((a, r) => a + OSCORE[r.o], 0)) / n) : 0
  const pending = customers.reduce((a, c) => a + (c.notes || []).filter((x) => !x.outcome && x.date <= isoDay(Date.now() - 30 * DAY)).length, 0)
  return { n, pct, yes: rows.filter((r) => r.o === 'yes').length, part: rows.filter((r) => r.o === 'part').length, no: rows.filter((r) => r.o === 'no').length, byTopic: group('topic'), byDasa: group('dasa'), byBhukti: group('bhukti'), pending }
}

function StatRows({ rows, label }) {
  if (!rows.length) return null
  return (
    <div className="ps-group"><h5>{label}</h5>
      {rows.slice(0, 8).map((g) => (
        <div key={g.k} className="ps-row"><span>{label.includes('நாதன்') ? PN[g.k] : g.k}</span><i><b className={g.pct >= 70 ? 'good' : g.pct >= 40 ? 'mid' : 'low'} style={{ width: `${g.pct}%` }} /></i><small>{g.pct}% · {g.n}</small></div>
      ))}
    </div>
  )
}

function PredictionStats({ customers }) {
  const st = useMemo(() => predictionStats(customers), [customers])
  return (
    <details className="ps">
      <summary>✅ பலன் சரிபார்ப்பு {st.n ? <b>{st.pct}% சரி · {st.n} பதிவு</b> : <small>– இன்னும் குறிக்கவில்லை</small>}{st.pending > 0 && <small> · {st.pending} பழைய பதிவு குறிக்க வேண்டும்</small>}</summary>
      {st.n ? (
        <>
          <p className="ps-sum"><span className="o-yes">✓ {st.yes} நடந்தது</span><span className="o-part">≈ {st.part} பாதி</span><span className="o-no">✗ {st.no} இல்லை</span></p>
          <StatRows rows={st.byTopic} label="விஷயம் வாரியாக" />
          <StatRows rows={st.byDasa} label="அன்றைய தசா நாதன்" />
          <StatRows rows={st.byBhukti} label="அன்றைய புத்தி நாதன்" />
          <Fold className="tl-proof" summary="📊 துல்லிய அட்டை – பொதுவில் பகிர (பெயர்கள் இல்லாமல்)">{st.n < 10 && <p className="muted">குறைந்தது 10 பதிவுகள் குறித்த பிறகு பகிர்ந்தால் நம்பகமாக இருக்கும்.</p>}<ImageShare make={() => drawAccuracy(st)} filename={`accuracy-${isoDay()}.png`} label="📊 அட்டை உருவாக்கு" /></Fold>
          <p className="hint">எந்த விஷயத்தில், எந்த தசை-புத்தி காலத்தில் உங்கள் பலன் அதிகம் சரியாக வருகிறது என்று இது காட்டும். குறைவாக உள்ள இடங்களில் விதிகளை இன்னும் கவனமாகப் பாருங்கள்.</p>
        </>
      ) : <p className="hint">ஒவ்வொரு ஆலோசனைப் பதிவின் கீழும் “பலன் நடந்ததா? ✓ / ≈ / ✗” குறியுங்கள் (follow-up-ல் வாடிக்கையாளரிடம் கேட்டு). பிறகு உங்கள் பலன் எத்தனை சதவீதம் சரியாக வருகிறது என்று இங்கே தெரியும்.</p>}
    </details>
  )
}

const KIND_ICON = { remedy: '🪔', follow: '📞', birthday: '🎂', dasa: '🌟', bhukti: '🔄', saturn: '🪐', star: '⭐' }
const KIND_LABEL = [['all', 'எல்லாம்'], ['follow', '📞 Follow-up'], ['remedy', '🪔 பரிகாரம்'], ['birthday', '🎂 பிறந்தநாள்'], ['star', '⭐ நட்சத்திர நாள்'], ['dasa', '🌟 தசை'], ['bhukti', '🔄 புத்தி'], ['saturn', '🪐 சனி']]

/** Saturn sign changes in the next 6 months and the sunrise stars of the next 7 days (Chennai), once per session. */
let skyCache = null
function useSky(on) {
  const [sky, setSky] = useState(skyCache || {})
  useEffect(() => {
    if (!on || skyCache) return undefined
    let live = true
    const t = isoDay()
    Promise.all([signIngresses(t, ['Saturn'], 0.5).catch(() => []), sunriseDays(t, 7).catch(() => [])]).then(([saturn, days]) => {
      skyCache = { saturn, days }
      if (live) setSky(skyCache)
    })
    return () => { live = false }
  }, [on])
  return sky
}

function NoteForm({ onAdd }) {
  const blank = { date: isoDay(), problem: '', text: '', remedy: '', followUp: isoDay(Date.now() + 21 * DAY) }
  const [v, setV] = useState(blank)
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value })
  const submit = (e) => {
    e.preventDefault()
    if (!v.text.trim() && !v.problem) return
    const p = PROBLEMS.find((x) => x.id === v.problem)
    onAdd({ ...v, label: p ? `${p.icon} ${p.label}` : '', text: v.text.trim(), remedy: v.remedy.trim(), followUp: v.followUp || null })
    setV(blank)
  }
  return (
    <form className="note-form" onSubmit={submit}>
      <label>தேதி <input type="date" value={v.date} onChange={set('date')} /></label>
      <label>பிரச்சனை
        <select value={v.problem} onChange={set('problem')}>
          <option value="">— பொது —</option>
          {PROBLEMS.map((p) => <option key={p.id} value={p.id}>{p.icon} {p.label}</option>)}
        </select>
      </label>
      <label className="wide">என்ன பேசினோம் / சொன்ன பலன் <textarea rows="2" value={v.text} onChange={set('text')} /></label>
      <label className="wide">கொடுத்த பரிகாரம் <input value={v.remedy} onChange={set('remedy')} /></label>
      <label>Follow-up தேதி <input type="date" value={v.followUp} onChange={set('followUp')} /></label>
      <button type="submit" className="primary">+ பதிவு சேர்</button>
    </form>
  )
}

function CustomerCard({ c, all, open, onToggle, onLoad, onDelete, onUpdate }) {
  const [rel, setRel] = useState({ id: '', rel: '' })
  const P = c.chart?.panchang
  const star = P ? `${nakName('ta', P.nakshatra)}${Number.isInteger(c.chart.positions?.Moon?.sign) ? ` • ${signName('ta', c.chart.positions.Moon.sign)} ராசி` : ''}` : ''
  const notes = c.notes || []
  const due = pendingNotes(c).length
  const family = [
    ...(c.family || []).map((f) => ({ ...f, other: all.find((x) => x.id === f.id) })),
    ...all.filter((x) => x.id !== c.id && (x.family || []).some((f) => f.id === c.id)).map((x) => ({ id: x.id, rel: (x.family.find((f) => f.id === c.id).rel || '') + ' (அவர் பக்கம்)', other: x })),
  ].filter((f) => f.other)
  const up = (fn) => onUpdate(c.id, fn)

  return (
    <div className={`cust${open ? ' open' : ''}`}>
      <div className="cust-head">
        <button type="button" className="cust-name" onClick={onToggle} aria-expanded={open}>
          <b>{c.name}</b>
          <small>{[c.dob && fmt(c.dob), c.time, star].filter(Boolean).join(' • ')}</small>
          <small>{notes.length ? `${notes.length} ஆலோசனை • கடைசி: ${fmt(notes[0].date)}` : 'ஆலோசனைப் பதிவு இல்லை'}{c.phone ? ` • 📱 ${c.phone}` : ''}</small>
        </button>
        {due > 0 && <span className="cust-due">{due} follow-up</span>}
        <div className="actions">
          <button type="button" onClick={() => onLoad(c)}>ஜாதகம் திற</button>
          {c.phone && <a className="button wa" href={wa(c.phone, `வணக்கம் ${c.name}, `)} target="_blank" rel="noreferrer">WhatsApp</a>}
        </div>
      </div>
      {open && (
        <div className="cust-body">
          <div className="cust-fields">
            <label>📱 கைபேசி <input inputMode="tel" defaultValue={c.phone || ''} onBlur={(e) => e.target.value !== (c.phone || '') && up((x) => ({ ...x, phone: e.target.value.trim() }))} placeholder="98xxxxxxxx" /></label>
            <label className="wide">குறிப்பு <input defaultValue={c.memo || ''} onBlur={(e) => e.target.value !== (c.memo || '') && up((x) => ({ ...x, memo: e.target.value }))} placeholder="எ.கா. மகள் திருமணம் பற்றி கவலை; வியாழன் மட்டும் வர முடியும்" /></label>
          </div>

          <h4>👨‍👩‍👧 குடும்பம்</h4>
          {family.length > 0 && (
            <ul className="cust-family">
              {family.map((f) => (
                <li key={f.id + f.rel}>
                  <button type="button" className="linkish" onClick={() => onLoad(f.other)}>{f.other.name}</button> {f.rel && <small>– {f.rel}</small>}
                  {(c.family || []).some((x) => x.id === f.id) && <button type="button" className="x" aria-label="நீக்கு" onClick={() => up((x) => ({ ...x, family: x.family.filter((y) => y.id !== f.id) }))}>×</button>}
                </li>
              ))}
            </ul>
          )}
          {all.length > 1 && (
            <div className="cust-link">
              <select value={rel.id} onChange={(e) => setRel({ ...rel, id: e.target.value })} aria-label="குடும்ப உறுப்பினர்">
                <option value="">குடும்ப உறுப்பினரை இணை…</option>
                {all.filter((x) => x.id !== c.id && !family.some((f) => f.id === x.id)).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </select>
              <input value={rel.rel} onChange={(e) => setRel({ ...rel, rel: e.target.value })} placeholder="உறவு (எ.கா. மனைவி, மகன்)" aria-label="உறவு" />
              <button type="button" disabled={!rel.id} onClick={() => { up((x) => ({ ...x, family: [...(x.family || []), { id: rel.id, rel: rel.rel.trim() }] })); setRel({ id: '', rel: '' }) }}>இணை</button>
            </div>
          )}

          <h4>🗂 ஆலோசனைப் பதிவுகள்</h4>
          <NoteForm onAdd={(n) => up((x) => ({ ...x, notes: [{ id: uid(), done: false, ...n }, ...(x.notes || [])].sort((a, b) => b.date.localeCompare(a.date)) }))} />
          {notes.length > 0 && (
            <ol className="timeline">
              {notes.map((n) => (
                <li key={n.id}>
                  <div className="tl-date">{fmt(n.date)}</div>
                  <div className="tl-body">
                    {n.label && <b>{n.label}</b>}
                    {n.text && <p>{n.text}</p>}
                    {n.remedy && <p className="tl-remedy">🙏 {n.remedy}</p>}
                    {n.remedy && <RemedyPlan c={c} n={n} setPlan={(plan) => up((x) => ({ ...x, notes: x.notes.map((y) => (y.id === n.id ? { ...y, plan } : y)) }))} />}
                    {n.date <= isoDay() && (
                      <div className="tl-out" role="group" aria-label="பலன் நடந்ததா?">
                        <span>பலன் நடந்ததா?</span>
                        {OUTCOME.map(([k, l]) => <button key={k} type="button" className={n.outcome === k ? `on o-${k}` : ''} aria-pressed={n.outcome === k} onClick={() => up((x) => ({ ...x, notes: x.notes.map((y) => (y.id === n.id ? { ...y, outcome: y.outcome === k ? undefined : k, outcomeAt: y.outcome === k ? undefined : isoDay() } : y)) }))}>{l}</button>)}
                      </div>
                    )}
                    {(n.text || n.label) && <Fold className="tl-proof" summary="📜 பலன் பதிவு அட்டை"><ImageShare make={() => drawProof(c, n)} filename={`palan-${n.date}-${proofCode(n)}.png`} label="📜 அட்டை உருவாக்கு" /></Fold>}
                    {n.followUp && (
                      <label className={`tl-follow${n.done ? ' done' : n.followUp <= isoDay() ? ' due' : ''}`}>
                        <input type="checkbox" checked={!!n.done} onChange={() => up((x) => ({ ...x, notes: x.notes.map((y) => (y.id === n.id ? { ...y, done: !y.done } : y)) }))} />
                        Follow-up {fmt(n.followUp)} {n.done ? '– முடிந்தது' : ''}
                      </label>
                    )}
                  </div>
                  <button type="button" className="x" aria-label="பதிவை நீக்கு" onClick={() => confirm('இந்தப் பதிவை நீக்கவா?') && up((x) => ({ ...x, notes: x.notes.filter((y) => y.id !== n.id) }))}>×</button>
                </li>
              ))}
            </ol>
          )}
          <div className="cust-foot">
            <span className="muted">பதிவு செய்தது: {c.created ? fmt(c.created.slice(0, 10)) : '-'}</span>
            <button type="button" className="danger" onClick={() => onDelete(c.id)}>வாடிக்கையாளரை நீக்கு</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function CustomersTab({ hidden, customers, onLoad, onDelete, onUpdate, onBackup }) {
  const [bk, setBk] = useState(daysSinceBackup)
  const [q, setQ] = useState('')
  const [openId, setOpenId] = useState(null)
  const sky = useSky(!hidden && customers.some((c) => c.chart))
  const todo = useMemo(() => agenda(customers, sky), [customers, sky])
  const [kind, setKind] = useState('all')
  const [more, setMore] = useState(false)
  const shown = kind === 'all' ? todo : todo.filter((x) => x.kind === kind)
  const list = useMemo(() => {
    if (!q.trim()) return customers
    return customers.filter((c) => customerMatches(c, q))
  }, [customers, q])
  const visits = customers.reduce((n, c) => n + (c.notes?.length || 0), 0)
  const repeat = customers.filter((c) => (c.notes?.length || 0) > 1).length

  return (
    <section id="customers" className={`tab${hidden ? ' hidden' : ''}`}>
      <article>
        <h2>வாடிக்கையாளர் பதிவேடு</h2>
        <div className="crm-stats">
          <span><b>{customers.length}</b><small>வாடிக்கையாளர்கள்</small></span>
          <span><b>{visits}</b><small>ஆலோசனைகள்</small></span>
          <span><b>{repeat}</b><small>மீண்டும் வந்தவர்கள்</small></span>
          <span><b>{todo.filter((x) => x.kind === 'follow').length}</b><small>follow-up நிலுவை</small></span>
        </div>

        {todo.length > 0 && (
          <div className="crm-today">
            <h3>📌 வாடிக்கையாளர் அலர்ட் <small>– யாரைத் தொடர்பு கொள்ளலாம்</small></h3>
            <div className="crm-kinds" role="group" aria-label="வகை">
              {KIND_LABEL.map(([k, l]) => { const n = k === 'all' ? todo.length : todo.filter((x) => x.kind === k).length; return (n > 0 || k === 'all') && <button key={k} type="button" className={kind === k ? 'on' : ''} onClick={() => { setKind(k); setMore(false) }}>{l} <b>{n}</b></button> })}
            </div>
            <ul>
              {shown.slice(0, more ? 300 : 12).map((x, i) => (
                <li key={x.kind + x.c.id + (x.n?.id || '') + x.when + i} className={`kind-${x.kind}${x.tone ? ` tone-${x.tone}` : ''}`}>
                  <span className="k-icon" aria-hidden="true">{KIND_ICON[x.kind]}</span>
                  <span className="k-text"><button type="button" className="linkish" onClick={() => setOpenId(x.c.id)}>{x.c.name}</button> – {x.text}</span>
                  <span className="k-act">
                    <a className="button wa" href={wa(x.c.phone, x.msg)} target="_blank" rel="noreferrer">{x.c.phone ? 'WhatsApp' : 'செய்தி'}</a>
                    {x.kind === 'follow' && <button type="button" onClick={() => onUpdate(x.c.id, (c) => ({ ...c, notes: c.notes.map((y) => (y.id === x.n.id ? { ...y, done: true } : y)) }))}>✓ முடிந்தது</button>}
                    {x.kind === 'remedy' && <button type="button" onClick={() => onUpdate(x.c.id, (c) => ({ ...c, notes: c.notes.map((y) => (y.id === x.n.id ? { ...y, plan: { ...y.plan, checks: { ...y.plan.checks, [x.k]: isoDay() } } } : y)) }))}>✓ கேட்டாயிற்று</button>}
                  </span>
                </li>
              ))}
            </ul>
            {shown.length > 12 && !more && <button type="button" className="crm-more" onClick={() => setMore(true)}>இன்னும் {shown.length - 12} பேர் காட்டு</button>}
          </div>
        )}

        <ActivePlans customers={customers} />
        {customers.some((c) => c.notes?.length) && <PredictionStats customers={customers} />}
        <input className="crm-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="🔍 பெயர் / கைபேசி / நட்சத்திரம் / ராசி / ஆலோசனைக் குறிப்பு தேடு" aria-label="தேடு" />
        {list.length ? list.map((c) => (
          <CustomerCard key={c.id} c={c} all={customers} open={openId === c.id} onToggle={() => setOpenId(openId === c.id ? null : c.id)} onLoad={onLoad} onDelete={onDelete} onUpdate={onUpdate} />
        )) : <p className="muted">{customers.length ? 'பொருந்தும் வாடிக்கையாளர் இல்லை.' : 'இன்னும் வாடிக்கையாளர் இல்லை. ஜாதகம் கணித்து "Save" அல்லது "பிரச்சனை → தீர்வு" பகுதியில் "பதிவேட்டில் சேர்" அழுத்தினால் இங்கே வரும்.'}</p>}
        <div className={`crm-backup${customers.length && (bk == null || bk >= 7) ? ' due' : ''}`}>
          <span>💾 {bk == null ? 'இதுவரை backup எடுக்கவில்லை' : bk === 0 ? 'இன்று backup எடுத்தாயிற்று ✓' : `கடைசி backup: ${bk} நாள் முன்`}<small>தரவு இந்த device-ல் மட்டுமே உள்ளது. வாரம் ஒருமுறை backup file-ஐ phone / Drive-ல் சேமித்து வையுங்கள் – phone மாறினாலும் "Restore" மூலம் திரும்பப் பெறலாம்.</small></span>
          {onBackup && <button type="button" className={customers.length && (bk == null || bk >= 7) ? 'primary' : ''} onClick={() => { onBackup(); setBk(0) }}>⬇ Backup எடு</button>}
        </div>
      </article>
    </section>
  )
}

