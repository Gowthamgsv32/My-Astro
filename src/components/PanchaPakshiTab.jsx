import { useEffect, useMemo, useState } from 'react'
import './pakshi.css'
import { nakshatras, pakshiDay } from '../lib/astro.js'
import { fmtTime } from '../lib/when.js'
import {
  ACT_MEANING, ACT_NAME, BIRDS, BIRD_ICON, BODY, COLOUR, DIRECTION, FRIENDS, PADU, PAKSHA_NAME,
  PP_RULES, SAME_BIRD,
} from '../lib/pakshi/data.js'
import { dayPlan, goodTimes, grid, locate, nameBird, pakshaOf, starBird } from '../lib/pakshi/calc.js'
import { Act, Bird, Grade, REL, WD, pg } from './pakshiUi.jsx'
import { BookView, JathakaView, TimeView } from './PakshiPalan.jsx'
import { AroodamView, KarakaCard, YoniView } from './PakshiAroodam.jsx'
import { RahasyaView, SadhakaCard } from './PakshiRahasya.jsx'
import { AmudhaView, ChinthanaiView } from './PakshiChinthanai.jsx'
import { VellumView } from './PakshiVellum.jsx'
import WeekView from './PakshiWeek.jsx'
import { PADU_REMEDY, TAMIL_MONTH, HOSTILE_MONTHS, badDirs, goodDirs } from '../lib/pakshi/karaka.js'

const LOC_KEY = 'astro.todayLoc'
const IN_KEY = 'pp.input'
const VIEW_KEY = 'pp.view'
const VIEWS = [['today', '📅 இன்று'], ['week', '🗓️ 7 நாள்'], ['jathaka', '👶 ஜாதகம்'], ['time', '⏱️ நேரப் பலன்'], ['aroodam', '🔮 ஆரூடம்'], ['yoni', '🐾 யோனி'], ['chinthanai', '💭 சிந்தனை'], ['amudha', '🌙 அமுத நிலை'], ['vellum', '⚔️ வெல்லும் வழி'], ['sadhakam', '🗝️ சாதகம்'], ['book', '📖 நூல் குறிப்பு']]
const CHENNAI = { lat: 13.0827, lon: 80.2707, timeZone: 'Asia/Kolkata', label: 'சென்னை' }
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d } catch { return d } }
const TIER = ['அரசில் அரசு', 'ஊணில் அரசு', 'அரசில் ஊண்', 'ஊணில் ஊண்', 'அரசு / ஊண் ஜாமம்', 'நடை / துயில் / சாவு ஜாமம்']
const today = () => new Date().toLocaleDateString('en-CA')


/** Who: the bird from the current chart, a chosen star + birth paksha, or a name's first letter. */
function useWho(chart, key, nowPaksha) {
  const [inp, setInp] = useState(() => read(key, { src: 'chart', star: 0, paksha: 'P', name: '' }))
  const set = (p) => setInp((o) => { const n = { ...o, ...p }; try { localStorage.setItem(key, JSON.stringify(n)) } catch { /* private */ } return n })
  let bird = null, basis = '', paksha = null
  if (inp.src === 'chart' && chart?.panchang) {
    const pk = pakshaOf(chart.panchang.tithi)
    bird = starBird(chart.panchang.nakshatra, pk)
    paksha = pk
    basis = `${nakshatras[chart.panchang.nakshatra]} · ${pk === 'P' ? 'வளர்பிறை' : 'தேய்பிறை'} பிறப்பு`
  } else if (inp.src === 'star') {
    bird = starBird(+inp.star, inp.paksha)
    paksha = inp.paksha
    basis = `${nakshatras[inp.star]} · ${inp.paksha === 'P' ? 'வளர்பிறை' : 'தேய்பிறை'} பிறப்பு`
  } else if (inp.src === 'name' && nowPaksha) {
    bird = nameBird(inp.name, nowPaksha)
    paksha = nowPaksha
    basis = bird == null ? '' : `பெயர் “${inp.name.trim()}” முதல் எழுத்து · இன்றைய ${nowPaksha === 'P' ? 'வளர்பிறை' : 'தேய்பிறை'} அட்டவணை`
  }
  return { inp, set, bird, basis, paksha }
}

function WhoForm({ who, chart, title }) {
  const { inp, set } = who
  return (
    <div className="pp-who">
      <div className="pp-seg" role="group" aria-label={title}>
        {[['chart', 'ஜாதகத்திலிருந்து'], ['star', 'நட்சத்திரம்'], ['name', 'பெயர் எழுத்து']].map(([k, l]) => (
          <button key={k} type="button" className={inp.src === k ? 'on' : ''} onClick={() => set({ src: k })}>{l}</button>
        ))}
      </div>
      {inp.src === 'chart' && !chart && <p className="pp-note">ஜாதகம் டேபில் ஒரு ஜாதகத்தைக் கணித்தால் இங்கே தானாக வரும் – அல்லது நட்சத்திரம் தேர்வு செய்யவும்.</p>}
      {inp.src === 'star' && (
        <div className="pp-row">
          <label>ஜென்ம நட்சத்திரம்
            <select value={inp.star} onChange={(e) => set({ star: +e.target.value })}>
              {nakshatras.map((n, i) => <option key={n} value={i}>{n}</option>)}
            </select>
          </label>
          <label>பிறந்த பட்சம்
            <select value={inp.paksha} onChange={(e) => set({ paksha: e.target.value })}>
              <option value="P">வளர்பிறை (பூர்வபட்சம்)</option>
              <option value="A">தேய்பிறை (அமரபட்சம்)</option>
            </select>
          </label>
        </div>
      )}
      {inp.src === 'name' && (
        <label>பெயர் (தமிழில்)
          <input value={inp.name} placeholder="எ.கா. கோவிந்தன்" onChange={(e) => set({ name: e.target.value })} />
        </label>
      )}
    </div>
  )
}

/** 🦅 பஞ்சபட்சி tab – a separate section built only from the பஞ்சபட்சி சாஸ்திரம் book. */
export default function PanchaPakshiTab({ hidden, chart, onHide }) {
  const [loc, setLoc] = useState(() => read(LOC_KEY, CHENNAI))
  const [date, setDate] = useState('')
  const [day, setDay] = useState(null)
  const [now, setNow] = useState(() => new Date())
  const [msg, setMsg] = useState('')
  const [view, setViewState] = useState(() => { try { return localStorage.getItem(VIEW_KEY) || 'today' } catch { return 'today' } })
  const setView = (v) => { setViewState(v); try { localStorage.setItem(VIEW_KEY, v) } catch { /* private */ } }

  useEffect(() => {
    if (hidden) return undefined
    const id = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(id)
  }, [hidden])
  // The Hindu day shown: the one holding "now", or noon of the chosen date.
  const dayKey = date || (day && now >= new Date(day.nextSunrise) ? now.getTime() : 'live')
  useEffect(() => {
    if (hidden) return undefined
    let live = true
    const when = date ? new Date(`${date}T12:00:00`) : new Date()
    pakshiDay(loc, when).then((d) => live && setDay(d)).catch(() => live && setDay(null))
    return () => { live = false }
  }, [hidden, loc, dayKey, date])

  const nowPaksha = day ? pakshaOf(day.tithiNow) : null
  const me = useWho(chart, IN_KEY, nowPaksha)
  const other = useWho(null, 'pp.other', nowPaksha)
  const plan = useMemo(() => (day && me.bird != null ? dayPlan(day, me.bird) : null), [day, me.bird])
  const oplan = useMemo(() => (day && other.bird != null ? dayPlan(day, other.bird) : null), [day, other.bird])

  if (hidden) return <section id="pakshi" className="tab hidden" />
  const T = (iso) => fmtTime(iso, day?.zone)
  const isToday = !date || date === today()
  const at = plan && isToday ? locate(plan, now) : null
  const oat = oplan && isToday ? locate(oplan, now) : null
  const goods = plan ? goodTimes(plan, isToday ? now : null) : []
  const useMine = () => {
    if (!navigator.geolocation) { setMsg('இந்த browser-ல் இடம் கண்டறிய முடியாது'); return }
    setMsg('இடம் கண்டறிகிறது…')
    navigator.geolocation.getCurrentPosition((g) => {
      const l = { lat: +g.coords.latitude.toFixed(4), lon: +g.coords.longitude.toFixed(4), label: 'என் இடம்' }
      try { localStorage.setItem(LOC_KEY, JSON.stringify(l)) } catch { /* private */ }
      setLoc(l); setMsg('')
    }, () => setMsg('இட அனுமதி கிடைக்கவில்லை – சென்னை நேரம் காட்டப்படுகிறது'), { timeout: 10000 })
  }
  const b = me.bird
  const pk = nowPaksha || 'P'

  return (
    <section id="pakshi" className="tab pp">
      <header className="pp-hero">
        <div className="pp-hero-birds" aria-hidden="true">{BIRD_ICON.join(' ')}</div>
        <div>
          <h2>பஞ்சபட்சி சாஸ்திரம்</h2>
          <p>சரசுவதி மகால் நூலின் விதிகள் மட்டும் · தனிப் பகுதி – ஜாதகக் கணிப்புகளுடன் கலக்காது</p>
        </div>
        {onHide && <button type="button" className="pp-hide" onClick={onHide} title="இந்த டேபை மெனுவிலிருந்து மறைக்க">மறை</button>}
      </header>

      <nav className="pp-views" aria-label="பஞ்சபட்சிப் பகுதிகள்">
        {VIEWS.map(([k, l]) => <button key={k} type="button" className={view === k ? 'on' : ''} aria-pressed={view === k} onClick={() => setView(k)}>{l}</button>)}
      </nav>

      {(view === 'today' || view === 'week' || view === 'time' || view === 'sadhakam' || view === 'amudha' || view === 'vellum') && <div className="pp-card pp-input">
        {view !== 'amudha' && <><h3>யாருக்கு?</h3>
        <WhoForm who={me} chart={chart} title="பட்சி கணிக்கும் முறை" /></>}
        <div className="pp-row pp-where">
          {(view === 'today' || view === 'amudha' || view === 'vellum') && (
            <label>நாள்
              <input type="date" value={date || today()} onChange={(e) => setDate(e.target.value === today() ? '' : e.target.value)} />
            </label>
          )}
          <div className="pp-locbox">
            <span>இடம்: <b>{loc.label}</b></span>
            <button type="button" onClick={useMine}>📍 என் இடம்</button>
            {loc.label !== 'சென்னை' && <button type="button" onClick={() => { localStorage.removeItem(LOC_KEY); setLoc(CHENNAI) }}>சென்னை</button>}
          </div>
        </div>
        {msg && <p className="pp-note">{msg}</p>}
      </div>}

      {view === 'week' ? <WeekView b={b} loc={loc} />
        : view === 'jathaka' ? <JathakaView chart={chart} />
        : view === 'time' ? <TimeView b={b} loc={loc} />
          : view === 'aroodam' ? <AroodamView loc={loc} />
            : view === 'yoni' ? <YoniView month={day?.tamilMonth} />
            : view === 'chinthanai' ? <ChinthanaiView loc={loc} />
            : view === 'amudha' ? <AmudhaView day={day} T={T} />
            : view === 'vellum' ? <VellumView b={b} birthPk={me.paksha} day={day} plan={plan} oplan={oplan} other={other.bird} otherForm={<WhoForm who={other} chart={null} title="எதிராளி பட்சி" />} T={T} now={now} isToday={isToday} />
            : view === 'sadhakam' ? <RahasyaView b={b} pk={me.paksha || pk} day={day} T={T} />
          : view === 'book' ? <BookView />
            : b == null ? (
        <div className="pp-card pp-empty">பட்சி கண்டறிய மேலே ஜாதகம் / நட்சத்திரம் / பெயர் கொடுக்கவும்.</div>
      ) : !day ? (
        <div className="pp-card pp-empty">கணிக்கிறது…</div>
      ) : (
        <>
          <div className="pp-card pp-me">
            <div className="pp-me-big"><i>{BIRD_ICON[b]}</i><div><small>உங்கள் பட்சி</small><b>{BIRDS[b]}</b><span>{me.basis}</span></div></div>
            <div className="pp-facts">
              <div><span>நட்புப் பட்சிகள் ({pk === 'P' ? 'வளர்பிறை' : 'தேய்பிறை'})</span><b>{FRIENDS[pk][b].map((x) => BIRDS[x]).join(', ')}</b></div>
              <div><span>பகைப் பட்சிகள்</span><b>{[0, 1, 2, 3, 4].filter((x) => x !== b && !FRIENDS[pk][b].includes(x)).map((x) => BIRDS[x]).join(', ')}</b></div>
              <div><span>திசை</span><b>{DIRECTION[pk][b]}</b></div>
              <div><span>படுபட்சி நாள்</span><b>வளர்பிறை: {WD.filter((_, i) => PADU.P[i] === b).join(', ')} · தேய்பிறை: {WD.filter((_, i) => PADU.A[i] === b).join(', ')}</b></div>
              <div><span>உடல் உறுப்பு</span><b>{BODY[pk][b]}</b></div>
              <div><span>நிறம் (வளர்பிறைக் கண்ணாடி)</span><b>{COLOUR[b]}</b></div>
            </div>
            <p className="pp-src">{pg('43–44')} {pg('61–64')} {pg(68)} {pg(71)} {pg('130–142')} – நட்சத்திரப் பட்சி பிறந்த பட்சப்படி வாழ்நாள் முழுவதும் ஒன்றே.</p>
          </div>

          <GlanceCard plan={plan} at={at} b={b} T={T} />
          <AllBirdsCard day={day} b={b} at={at} T={T} />

          <KarakaCard b={b} pk={me.paksha || pk} nowPk={pk} chart={me.inp.src === 'chart' ? chart : null} month={day.tamilMonth} />

          <DayHead day={day} plan={plan} b={b} T={T} />

          {at && <NowCard at={at} b={b} T={T} />}

          {isToday && <SadhakaCard b={b} day={day} plan={plan} T={T} now={now} />}

          <div className="pp-card">
            <h3>✨ {isToday ? 'இன்று இனி வரும்' : 'அன்றைய'} உத்தம நேரங்கள்</h3>
            {goods.length === 0 ? <p className="pp-note">இந்த நாளில் இனி உத்தம நேரம் இல்லை.</p> : (
              <ol className="pp-goods">
                {goods.map((s) => (
                  <li key={s.start} className={`t${Math.min(s.tier, 4)}`}>
                    <b>{T(s.start)} – {T(s.end)}</b>
                    <span>{s.half === 'day' ? 'பகல்' : 'இரவு'} {s.j}ம் ஜாமம்</span>
                    <span><Act a={s.main} /> ல் <Act a={s.act} /></span>
                    <span><Bird b={s.bird} small /> {s.rel !== 'self' && <em className={`pp-rel r-${s.rel}`}>{REL[s.rel]}</em>}</span>
                    <small>{TIER[s.tier]}</small>
                  </li>
                ))}
              </ol>
            )}
            <p className="pp-src">{pg(71)} {pg(72)} – அரசு / ஊண் ஜாமத்தின் உத்தமம், நடை / துயில் / சாவு ஜாமத்தின் உத்தமத்தைவிட மேலானது.</p>
          </div>

          {plan.map((h) => <HalfTimeline key={h.half} h={h} at={at} T={T} weekday={day.weekday} />)}

          <div className="pp-card pp-cmp">
            <h3>🤝 மற்றவருடன் ஒப்பீடு</h3>
            <p className="pp-note">சந்திக்கப் போகும் நபர் / எதிராளியின் நட்சத்திரம் அல்லது பெயர் எழுத்து கொடுத்தால், இருவரின் பட்சி நிலையும் ஒப்பிடப்படும் {pg(45)} {pg(67)}.</p>
            <WhoForm who={other} chart={null} title="மற்றவர் பட்சி" />
            {other.bird != null && <Compare me={b} other={other.bird} at={at} oat={oat} plan={plan} oplan={oplan} pk={pk} T={T} isToday={isToday} />}
          </div>

          <details className="pp-card pp-more">
            <summary>📜 ஐந்து தொழில்களின் பொருள்</summary>
            <ul className="pp-acts">{'AUNTS'.split('').map((a) => <li key={a}><Act a={a} /> {ACT_MEANING[a].split('–')[1]}</li>)}</ul>
            <p className="pp-src">{pg(12)} {pg(65)} {pg(133)}</p>
          </details>
          <details className="pp-card pp-more">
            <summary>📖 நூலின் முக்கிய விதிகள்</summary>
            <ul className="pp-rules">{PP_RULES.map(([p, t]) => <li key={t}>{t} {pg(p)}</li>)}</ul>
            <p className="pp-note">நேரக் கணக்கு: நூல் 6 மணி உதயம், 12 மணி நேரப் பகலுக்கு எழுதியது. இங்கே உண்மையான சூரிய உதயம் – அஸ்தமனம் – மறு உதயம் வைத்து ஜாமங்களும் சூக்கும அந்தரங்களும் அதே விகிதத்தில் பிரிக்கப்படுகின்றன. பகலுக்கு உதய நேரப் பட்சமும், இரவுக்கு அஸ்தமன நேரப் பட்சமும் எடுக்கப்படுகிறது.</p>
          </details>
        </>
      )}
    </section>
  )
}

function DayHead({ day, plan, b, T }) {
  const [d, n] = plan
  const padu = [d, n].filter((h) => h.padu === b)
  return (
    <div className="pp-card pp-day">
      <div className="pp-day-top">
        <b>{WD[day.weekday]} · {day.hinduDate.split('-').reverse().join('-')}</b>
        <span>🌅 {T(day.sunrise)} · 🌇 {T(day.sunset)} · மறு உதயம் {T(day.nextSunrise)}</span>
      </div>
      <div className="pp-halves">
        {[d, n].map((h) => (
          <div key={h.half}>
            <span>{h.half === 'day' ? '☀️ பகல்' : '🌙 இரவு'} · {PAKSHA_NAME[h.mode[0]]}</span>
            <small>அதிகாரப் பட்சி: <Bird b={h.ruler} small /> · படுபட்சி: <Bird b={h.padu} small /></small>
          </div>
        ))}
      </div>
      {padu.length > 0 && <p className="pp-warn">⚠️ இன்று உங்கள் பட்சிக்குப் <b>படுபட்சி</b> நாள் ({padu.map((h) => (h.half === 'day' ? 'பகல்' : 'இரவு')).join(', ')}) – முக்கிய காரியங்களைத் தவிர்க்கவும் {pg(13)}. <small>{PADU_REMEDY} {pg('200–201')}</small></p>}
      {HOSTILE_MONTHS[b].includes(day.tamilMonth) && <p className="pp-warn">🗓️ {TAMIL_MONTH[day.tamilMonth]} – உங்கள் பட்சிக்குப் <b>பகை மாதம்</b>; புதிய முக்கியக் காரியங்களைத் தள்ளி வைக்கவும் {pg(218)}.</p>}
      {[d, n].some((h) => h.ruler === b) && <p className="pp-ok">👑 இன்று உங்கள் பட்சியே <b>அதிகாரப் பட்சி</b> – அதன் அரசு நேரம் உச்ச வலு {pg(13)}.</p>}
    </div>
  )
}

function NowCard({ at, b, T }) {
  const npk = at.half.mode[0]
  const { half, jaamam, sub } = at
  return (
    <div className={`pp-card pp-now g-${sub.grade}`}>
      <p className="pp-eyebrow"><i className="pp-dot" /> இப்போது · {half.half === 'day' ? 'பகல்' : 'இரவு'} {jaamam.j}ம் ஜாமம் ({T(jaamam.start)} – {T(jaamam.end)})</p>
      <div className="pp-now-main">
        <div><small>{BIRDS[b]} செய்யும் தொழில்</small><Act a={jaamam.main} /></div>
        <div><small>சூக்கும அந்தரம் ({T(sub.start)} – {T(sub.end)})</small><Act a={sub.act} /></div>
        <div><small>அந்தரப் பட்சி</small><span><Bird b={sub.bird} small /> <em className={`pp-rel r-${sub.rel}`}>{REL[sub.rel]}</em></span></div>
        <div><small>பலன்</small><Grade g={sub.grade} /></div>
      </div>
      <p className="pp-now-text">{ACT_NAME[jaamam.main]}ல் {ACT_NAME[sub.act]} · நிகர வலு <b>{sub.power.toFixed(3)}</b> / 1 – {ACT_MEANING[jaamam.main]}</p>
      <p className="pp-note">🧭 நல்ல திசை: <b>{goodDirs(npk, b).join(', ')}</b> · தவிர்க்க: <b>{badDirs(npk, b).join(', ')}</b> {pg(220)}</p>
    </div>
  )
}

function HalfTimeline({ h, at, T, weekday }) {
  const g = grid(h.mode, weekday)
  return (
    <div className="pp-card pp-half">
      <h3>{h.half === 'day' ? '☀️ பகல்' : '🌙 இரவு'} – 5 ஜாமங்கள் <small>{T(h.start)} – {T(h.end)} · {PAKSHA_NAME[h.mode[0]]}</small></h3>
      <div className="pp-jaams">
        {h.jaamams.map((jm) => (
          <div key={jm.j} className={`pp-jaam m-${jm.main}${at?.jaamam === jm ? ' cur' : ''}`}>
            <div className="pp-jaam-head"><b>{jm.j}ம் ஜாமம்</b><span>{T(jm.start)} – {T(jm.end)}</span><Act a={jm.main} /></div>
            <ul>
              {jm.subs.map((s) => (
                <li key={s.i} className={`g-${s.grade}${at?.sub === s ? ' cur' : ''}`}>
                  <span className="pp-t">{T(s.start)}</span>
                  <Act a={s.act} />
                  <span className="pp-sb">{BIRD_ICON[s.bird]} {BIRDS[s.bird]}{s.rel !== 'self' && <em className={`pp-rel r-${s.rel}`}>{REL[s.rel]}</em>}</span>
                  <Grade g={s.grade} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <details className="pp-grid">
        <summary>ஐந்து பட்சிகளின் தொழில் – பஞ்சபட்சிக் கண்ணாடி</summary>
        <div className="pp-scroll">
          <table>
            <thead><tr><th>பட்சி</th>{[1, 2, 3, 4, 5].map((j) => <th key={j}>{j}</th>)}</tr></thead>
            <tbody>
              {g.map((row, bi) => (
                <tr key={bi}><th><Bird b={bi} small /></th>{row.map((a, j) => <td key={j}><Act a={a} /></td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="pp-src">{pg(70)} {pg(143)} – பூர்வ / அமர பட்சக் கண்ணாடி</p>
      </details>
    </div>
  )
}

function Compare({ me, other, at, oat, plan, oplan, pk, T, isToday }) {
  const rel = me === other ? 'self' : FRIENDS[pk][me].includes(other) ? 'friend' : 'enemy'
  let verdict = null
  if (at && oat) {
    if (me === other) verdict = <>இருவருக்கும் ஒரே பட்சி, இப்போது {ACT_NAME[at.jaamam.main]} – <b>{SAME_BIRD[pk][at.jaamam.main]}</b> {pg(pk === 'P' ? 63 : 139)}.</>
    else {
      const a = at.sub.power, o = oat.sub.power
      verdict = a > o ? <>இப்போது <b>உங்கள் பட்சி வலுவானது</b> ({a.toFixed(3)} › {o.toFixed(3)}).</>
        : a < o ? <>இப்போது <b>மற்றவர் பட்சி வலுவானது</b> ({o.toFixed(3)} › {a.toFixed(3)}) – முக்கியப் பேச்சைத் தள்ளி வைக்கவும்.</>
          : <>இப்போது இருவரும் சம வலு.</>
    }
  }
  // Your உத்தமம் times while the other bird is in துயில் / சாவு (பக். 45).
  const best = goodTimes(plan, isToday ? new Date() : null).filter((s) => {
    const o = locate(oplan, new Date(Date.parse(s.start) + 1000))
    return o && 'TS'.includes(o.jaamam.main)
  })
  return (
    <div className="pp-cmp-out">
      <div className="pp-pair">
        <div><small>உங்கள் பட்சி</small><Bird b={me} />{at && <span><Act a={at.jaamam.main} />ல் <Act a={at.sub.act} /></span>}</div>
        <div className={`pp-relbig r-${rel}`}>{rel === 'self' ? 'ஒரே பட்சி' : REL[rel]}</div>
        <div><small>மற்றவர் பட்சி</small><Bird b={other} />{oat && <span><Act a={oat.jaamam.main} />ல் <Act a={oat.sub.act} /></span>}</div>
      </div>
      {verdict && <p className="pp-verdict">{verdict}</p>}
      <h4>உங்களுக்கு உத்தமம் + அவருக்குத் துயில் / சாவு ஜாமம்</h4>
      {best.length === 0 ? <p className="pp-note">இந்த நாளில் அப்படி நேரம் இல்லை – வேறு நாள் பார்க்கவும்.</p> : (
        <ul className="pp-best">{best.map((s) => <li key={s.start}><b>{T(s.start)} – {T(s.end)}</b> <Act a={s.main} />ல் <Act a={s.act} /></li>)}</ul>
      )}
    </div>
  )
}

/** பொதுவான வெற்றி அளவு of the five activities. */
const PCT = { A: 100, U: 75, N: 50, T: 25, S: 0 }

/** எனது பட்சி – ஒரு பார்வையில்: the best and worst jaamams of the day and a 10-tile strip. */
function GlanceCard({ plan, at, b, T }) {
  const all = plan.flatMap((h) => h.jaamams.map((jm) => ({ ...jm, half: h.half })))
  const pick = (acts) => all.filter((jm) => acts.includes(jm.main))
  const best = pick(['A']).concat(pick(['U'])).slice(0, 3)
  const bad = pick(['S'])
  const row = (jm) => <li key={jm.half + jm.j}><b>{jm.half === 'day' ? '☀️' : '🌙'} {jm.j}ம் ஜாமம் · <Act a={jm.main} /></b><span>{T(jm.start)} – {T(jm.end)}</span></li>
  return (
    <div className="pp-card pp-glance">
      <h3>{BIRD_ICON[b]} {BIRDS[b]} – ஒரு பார்வையில்</h3>
      <div className="pp-glance-cols">
        <div className="ok"><p>🟢 சிறந்த நேரம்</p><ul>{best.map(row)}</ul></div>
        <div className="bad"><p>🔴 சாதகமற்ற நேரம் (சாவு)</p><ul>{bad.map(row)}</ul></div>
      </div>
      {plan.map((h) => (
        <div key={h.half} className="pp-strip" aria-label={h.half === 'day' ? 'பகல் ஜாமங்கள்' : 'இரவு ஜாமங்கள்'}>
          <span className="pp-strip-l">{h.half === 'day' ? '☀️' : '🌙'}</span>
          {h.jaamams.map((jm) => (
            <div key={jm.j} className={`pp-tile p${PCT[jm.main]}${at?.jaamam === jm ? ' cur' : ''}`}>
              <b>{ACT_NAME[jm.main]}</b><span>{PCT[jm.main]}%</span><small>{T(jm.start)}</small>
            </div>
          ))}
        </div>
      ))}
      <p className="pp-note">அரசு 100% · ஊண் 75% · நடை 50% · துயில் 25% · சாவு 0% – அந்த நேரத்தில் தொடங்கும் காரியத்தின் பொதுவான வெற்றி அளவு. சாவு நேரத்தில் வழக்கமான வேலைகள் சரி; புதிதாக எதையும் (கடன், கையெழுத்து, பயணம், முகூர்த்தம்) தொடங்க வேண்டாம்.</p>
    </div>
  )
}

/** அனைத்துப் பட்சிகளும் – ஒரு பார்வையில்: 5 birds × 10 jaamams, colour-coded. */
function AllBirdsCard({ day, b, at, T }) {
  const plans = useMemo(() => [0, 1, 2, 3, 4].map((x) => dayPlan(day, x)), [day])
  const cols = plans[0].flatMap((h) => h.jaamams.map((jm) => ({ half: h.half, j: jm.j, start: jm.start })))
  const curKey = at ? `${at.half.half}${at.jaamam.j}` : ''
  return (
    <details className="pp-card pp-allbirds">
      <summary>🐾 அனைத்துப் பட்சிகளும் – ஒரு பார்வையில்</summary>
      <div className="pp-scroll">
        <table>
          <thead><tr><th>பட்சி</th>{cols.map((c) => <th key={c.half + c.j} className={curKey === c.half + c.j ? 'cur' : ''}>{c.half === 'day' ? '☀️' : '🌙'}{c.j}<small>{T(c.start)}</small></th>)}</tr></thead>
          <tbody>{plans.map((pl, bi) => (
            <tr key={bi} className={bi === b ? 'me' : ''}>
              <th>{BIRD_ICON[bi]} {BIRDS[bi]}{bi === b ? ' (நீங்கள்)' : ''}</th>
              {pl.flatMap((h) => h.jaamams).map((jm, k) => <td key={k} className={`p${PCT[jm.main]}`}>{ACT_NAME[jm.main]}<small>{PCT[jm.main]}%</small></td>)}
            </tr>
          ))}</tbody>
        </table>
      </div>
    </details>
  )
}
