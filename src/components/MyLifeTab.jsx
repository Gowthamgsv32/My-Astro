import { Suspense, lazy, useEffect, useMemo, useState } from 'react'
import { calendar90 } from '../lib/calendar90.js'
import { calculateChart, saturnSignOn } from '../lib/astro.js'
import { addDays, dayLabel, loadReminders, todayYmd } from '../lib/reminders.js'
import { ME_KEY, NOTES_KEY, WEEKDAY_TA, builtInBirth, lifePlan, loadDone, loadMe, saveDone, saveMe } from '../lib/myLife.js'
import { nakName, signName } from '../lib/i18n.js'
import { planetTa } from '../lib/questionBank.js'
import LearnQuiz from './LearnQuiz.jsx'
import IncomeCard from './IncomeCard.jsx'

// 🙏 என் வாழ்க்கை – a tab just for the astrologer: their own chart (picked once, kept on this device)
// turned into a plan – this week's days, a daily tick list with a streak, weekly worship for the
// running dasa / bhukti lords, monthly days, the karma remedy plan, star guide and life clock.
const LifeClock = lazy(() => import('./LifeClock.jsx'))
const ParikaraPlanCard = lazy(() => import('./ParikaraPlanCard.jsx'))
const StarGuideCard = lazy(() => import('./StarGuideCard.jsx'))
const readLoc = () => { try { return JSON.parse(localStorage.getItem('astro.todayLoc')) || undefined } catch { return undefined } }
const TONE = { good: 'நல்ல நாள்', mid: 'சாதாரணம்', warn: 'கவனம்', bad: 'சந்திராஷ்டமம்' }

export default function MyLifeTab({ hidden, chart, customers, notify }) {
  const secret = useMemo(builtInBirth, [])
  const [me, setMe] = useState(() => (secret ? null : loadMe()))
  const [secretChart, setSecretChart] = useState(null)
  useEffect(() => {
    if (!secret) return
    try { localStorage.removeItem(ME_KEY) } catch { /* ignore */ }
    let live = true
    calculateChart({ date: secret.d, time: secret.t, tz: secret.tz || 'Asia/Kolkata', lat: secret.lat, lon: secret.lon })
      .then((c) => live && setSecretChart({ ...c, name: '' })).catch(() => {})
    return () => { live = false }
  }, [secret])
  const [pick, setPick] = useState('')
  const mine = secret ? secretChart : me?.chart
  const today = todayYmd()
  const [sat, setSat] = useState(null)
  const [cal, setCal] = useState(null)
  const [tarp, setTarp] = useState(null)
  const [done, setDone] = useState(() => loadDone(today))
  const [notes, setNotes] = useState(() => localStorage.getItem(NOTES_KEY) || '')
  useEffect(() => {
    if (!mine || hidden) return
    let live = true
    saturnSignOn(today).then((s) => live && setSat(s)).catch(() => {})
    calendar90(mine, readLoc(), today, 31).then((c) => live && setCal(c)).catch(() => live && setCal({ days: [] }))
    loadReminders().then((l) => live && setTarp(l.slice(0, 3))).catch(() => {})
    return () => { live = false }
  }, [mine, hidden, today])
  const plan = useMemo(() => (mine ? lifePlan(mine, { saturnSign: sat }) : null), [mine, sat])
  const streak = useMemo(() => {
    if (!plan) return 0
    let n = 0
    for (let d = done.length >= plan.daily.length ? today : addDays(today, -1); n < 400; d = addDays(d, -1)) { if (loadDone(d).length >= plan.daily.length) n++; else break }
    return n
  }, [plan, done, today])

  const setMine = (c, name) => {
    const v = { name: name || c.name || 'நான்', chart: structuredClone(c), at: today }
    saveMe(v); setMe(v); setCal(null); notify?.('🙏 உங்கள் ஜாதகம் "என் வாழ்க்கை"-ல் சேமிக்கப்பட்டது (இந்த device-ல் மட்டும்)')
  }
  const choose = () => {
    if (pick === 'current') { if (chart) setMine(chart); return }
    const c = customers.find((x) => x.id === pick)
    if (c?.chart) setMine(c.chart, c.name)
  }
  const tick = (id) => {
    const next = done.includes(id) ? done.filter((x) => x !== id) : [...done, id]
    setDone(next); saveDone(today, next)
    if (plan && next.length === plan.daily.length && !done.includes(id)) notify?.('✅ இன்றைய எல்லாக் கடமைகளும் முடிந்தன!')
  }
  const last7 = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))

  if (hidden) return null
  if (secret && !mine) return <section className="ml"><div className="ml-setup"><h2>🙏 என் வாழ்க்கை</h2><p className="muted">உங்கள் ஜாதகம் கணிக்கப்படுகிறது…</p></div></section>
  if (!mine) {
    const withChart = customers.filter((c) => c.chart)
    return (
      <section className="ml">
        <div className="ml-setup">
          <h2>🙏 என் வாழ்க்கை</h2>
          <p>உங்கள் சொந்த ஜாதகத்தை ஒரு முறை தேர்வு செய்தால், அதிலிருந்து உங்களுக்கென்றே தினசரி, வாராந்திர, மாதாந்திரக் கடைப்பிடிப்புகள், இந்த வார நல்ல நாட்கள், பரிகாரத் திட்டம் எல்லாம் இங்கே வரும். இது இந்த device-ல் மட்டும் இருக்கும்.</p>
          <div className="ml-pick">
            <select value={pick} onChange={(e) => setPick(e.target.value)} aria-label="என் ஜாதகம்">
              <option value="">– உங்கள் ஜாதகத்தைத் தேர்வு செய்யுங்கள் –</option>
              {chart && <option value="current">இப்போது திறந்த ஜாதகம் ({chart.name || 'பெயர் இல்லை'})</option>}
              {withChart.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.dob}</option>)}
            </select>
            <button type="button" className="primary" disabled={!pick} onClick={choose}>இது என் ஜாதகம்</button>
          </div>
          {!chart && !withChart.length && <p className="muted">முதலில் "ஜாதகம்" tab-ல் உங்கள் பிறப்பு விவரங்களைக் கொடுத்து ஜாதகம் உருவாக்குங்கள், பிறகு இங்கே வாருங்கள்.</p>}
        </div>
        <LearnQuiz />
        <IncomeCard customers={customers} />
      </section>
    )
  }

  const P = mine.panchang || {}
  const todayRow = cal?.days?.[0]
  const week = cal?.days?.slice(0, 7) || []
  const starDay = cal?.days?.find((d) => d.date > today && d.events.some((e) => e.kind === 'bday' && e.text.startsWith('⭐')))
  const fullMoon = cal?.days?.find((d) => d.events.some((e) => e.text.startsWith('🌕')))
  const age = mine.utc ? Math.floor((Date.now() - Date.parse(mine.utc)) / (365.25 * 864e5)) : null
  return (
    <section className="ml">
      <div className="ml-hero">
        <div>
          <small>🙏 என் வாழ்க்கை வழிகாட்டி</small>
          <h2>{secret ? 'என் ஜாதகம்' : me.name}</h2>
          <p>{Number.isInteger(P.nakshatra) ? `${nakName('ta', P.nakshatra)} ${P.pada || ''}` : ''} · {mine.positions?.Moon ? `${signName('ta', mine.positions.Moon.sign)} ராசி` : ''} · {Number.isInteger(mine.ascSign) ? `${signName('ta', mine.ascSign)} லக்னம்` : ''}{age != null && !secret ? ` · ${age} வயது` : ''}</p>
        </div>
        {!secret && <button type="button" className="ml-change" onClick={() => { if (confirm('வேறு ஜாதகத்தை "என் ஜாதகம்" ஆக மாற்றவா?')) { saveMe(null); setMe(null) } }}>மாற்று</button>}
      </div>

      {plan.focus.length > 0 && (
        <div className="ml-card">
          <h3>🎯 இப்போதைய கவனம்</h3>
          <ul className="ml-focus">{plan.focus.map(([t, s]) => <li key={s} className={t}>{s}</li>)}</ul>
        </div>
      )}

      <div className="ml-card">
        <h3>📆 இந்த வாரம் எனக்கு</h3>
        {!cal ? <p className="muted">கணக்கிடுகிறது…</p> : (
          <>
            <div className="ml-week">{week.map((d) => (
              <div key={d.date} className={`ml-day ${d.tone}${d.date === today ? ' now' : ''}`} title={d.why.join(' · ')}>
                <b>{WEEKDAY_TA[d.weekday].slice(0, 3)}</b><span>{d.date.slice(8)}</span><small>{TONE[d.tone]}</small>
              </div>
            ))}</div>
            <p className="ml-legend"><i className="good" />நல்ல நாள் <i className="mid" />சாதாரணம் <i className="warn" />கவனம் <i className="bad" />சந்திராஷ்டமம்</p>
            {todayRow && <p className="ml-today"><b>இன்று:</b> {todayRow.star} நட்சத்திரம் · {todayRow.why.join(' · ')}</p>}
          </>
        )}
      </div>

      <div className="ml-card">
        <h3>✅ தினமும் செய்ய <span className="ml-streak">🔥 {streak} நாள் தொடர்ச்சி</span></h3>
        <ul className="ml-check">{plan.daily.map((x) => (
          <li key={x.id}><label><input type="checkbox" checked={done.includes(x.id)} onChange={() => tick(x.id)} /><span>{x.text}<small>{x.why}</small></span></label></li>
        ))}</ul>
        <div className="ml-dots" aria-label="கடந்த 7 நாட்கள்">{last7.map((d) => { const n = d === today ? done.length : loadDone(d).length; return <i key={d} className={n >= plan.daily.length ? 'full' : n ? 'part' : ''} title={`${dayLabel(d)}: ${n}/${plan.daily.length}`} /> })}<small>கடந்த 7 நாட்கள்</small></div>
      </div>

      <div className="ml-card">
        <h3>📅 வாரந்தோறும்</h3>
        <ul className="ml-weekly">{plan.weekly.map((w) => (
          <li key={w.planet} className={w.tone}><b>{WEEKDAY_TA[w.day]}</b><span><em>{w.label}</em> – {w.god}<small>{w.act}{w.note ? ` · ${w.transit ? '' : 'ஜாதகத்தில் '}${w.note}` : ''}</small></span></li>
        ))}</ul>
      </div>

      <div className="ml-card">
        <h3>🗓️ மாதந்தோறும்</h3>
        <ul className="ml-month">
          <li><b>⭐ ஜென்ம நட்சத்திர நாள்</b> {starDay ? `– அடுத்து ${dayLabel(starDay.date)}` : ''}<small>கோவில் வழிபாடு, தர்மம் (அன்னதானம் / மீன்களுக்குப் பொரி), புதிய நல்ல காரியம் தொடங்க.</small></li>
          <li><b>🌑 அமாவாசை – தர்ப்பணம்</b> {tarp?.find((x) => x.kind === 'amavasai') ? `– அடுத்து ${dayLabel(tarp.find((x) => x.kind === 'amavasai').date)}` : ''}<small>முன்னோர் வழிபாடு; அன்று பெருமாளுக்கு நெய் தீபம் (பித்ரு தோஷம் விலக).</small></li>
          <li><b>🌕 பௌர்ணமி</b> {fullMoon ? `– அடுத்து ${dayLabel(fullMoon.date)}` : ''}<small>அம்பாள் / கிரிவல வழிபாடு, தர்மம்.</small></li>
          <li><b>🔱 பிரதோஷம், தமிழ் மாதப் பிறப்பு</b><small>சிவன் வழிபாடு; மாதப் பிறப்பில் தர்ப்பணமும் தர்மமும்.</small></li>
          {plan.now && <li><b>🪐 {planetTa(plan.now.dasa)} தசா நாதன் தலம்</b><small>மாதம் ஒரு முறையாவது {planetTa(plan.now.dasa)} பகவானுக்குரிய கோவில் / நவக்கிரக சன்னதி தரிசனம்.</small></li>}
        </ul>
        {tarp?.length > 0 && <p className="muted">அடுத்த தர்ப்பண நாட்கள்: {tarp.map((x) => `${dayLabel(x.date)} – ${x.title.replace(' – தர்ப்பணம்', '')}`).join(' · ')}</p>}
      </div>

      <Suspense fallback={<p className="muted">ஏற்றுகிறது…</p>}>
        <div className="ml-embed"><LifeClock chart={mine} hideAge={!!secret} /></div>
        <div className="ml-embed"><ParikaraPlanCard chart={mine} /></div>
        <div className="ml-embed"><StarGuideCard chart={mine} /></div>
      </Suspense>

      <LearnQuiz />
      <IncomeCard customers={customers} />

      <div className="ml-card">
        <h3>📝 என் இலக்குகள் & குறிப்புகள்</h3>
        <textarea value={notes} rows={5} placeholder="இந்த வருட இலக்குகள், வேண்டுதல்கள், கவனிக்க வேண்டியவை…" onChange={(e) => { setNotes(e.target.value); try { localStorage.setItem(NOTES_KEY, e.target.value) } catch { /* full */ } }} />
        <p className="muted">இங்குள்ள எல்லாமே உங்கள் device-ல் மட்டும் சேமிக்கப்படும்.</p>
      </div>
    </section>
  )
}
