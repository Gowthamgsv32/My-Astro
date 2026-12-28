import { useEffect, useMemo, useState } from 'react'
import { calculateChart, momentSeries, moonInSign, moonStarAt, nakshatras, panchangNow, transitAt } from '../lib/astro.js'
import { planetName, signName } from '../lib/i18n.js'
import { fmtDay, fmtTime } from '../lib/when.js'
import { horas } from '../lib/hora.js'
import { currentPeriod } from '../lib/dasa.js'
import StockPakshi from './StockPakshi.jsx'
import StockTools, { RangeAlert, VolAlert } from './StockTools.jsx'
import {
  BODY_LABEL, CLOSE_TIME, COMMODITY, HORA_RULES, MARKET_PLANETS, MUMBAI, NIFTY50, OPEN_TIME, OUTER_TA, PLANET_SECTORS, SECTORS,
  companyReading, dayFilter, influences, keyTransits, kpSegments, lossRules, openingBell, sectorSignals, thumbRules, tradeToday,
} from '../lib/stockMarket.js'

const N = (p) => OUTER_TA[p] || planetName('ta', p)
const S = (s) => signName('ta', s)
const TZ = 'Asia/Kolkata'
const VIEWS = [['today', '📈 இன்றைய சந்தை'], ['tools', '🧮 நேரம் & OI'], ['person', '👤 வாடிக்கையாளர்'], ['company', '🏢 நிறுவன ஜாதகம்'], ['ref', '🗂️ துறை & கிரகம்'], ['learn', '📘 கற்றுக்கொள்ள']]
const VIEW_KEY = 'sm.view'
const TONE = { buy: ['▲ வாங்கும் போக்கு', 'up'], sell: ['▼ விற்கும் போக்கு', 'down'], mixed: ['↕ கலப்பு', 'mix'], neutral: ['● நடுநிலை', 'flat'] }
const todayIst = () => new Date().toLocaleDateString('en-CA', { timeZone: TZ })
const Tone = ({ t }) => <span className={`sm-tone ${TONE[t][1]}`}>{TONE[t][0]}</span>

function Disclaimer() {
  return (
    <p className="sm-warn">⚠️ இது ஜோதிட ரீதியான போக்கு மட்டுமே – முதலீட்டு ஆலோசனை அல்ல. குறிப்பிட்ட பங்கை "வாங்கு / விற்று" என்று கட்டணம் வாங்கிப் பரிந்துரைக்க SEBI பதிவு (Research Analyst) தேவை. வாடிக்கையாளரிடம் "இந்தத் துறைக்கு கிரக ரீதியாகச் சாதகம் / கவனம்" என்று மட்டும் சொல்லுங்கள்; இழப்பு வரம்பு (stop-loss) மற்றும் தங்கள் சொந்த ஆய்வு அவசியம்.</p>
  )
}

function TodayView({ chart }) {
  const [date, setDate] = useState(todayIst)
  const [data, setData] = useState(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    let live = true
    setData(null); setErr('')
    ;(async () => {
      try {
        const oc = await calculateChart({ date, time: OPEN_TIME, ...MUMBAI, tz: TZ })
        const pn = await panchangNow(MUMBAI, new Date(oc.utc))
        const t0 = Date.parse(oc.utc)
        const kp = kpSegments(await momentSeries(MUMBAI, t0, t0 + (6 * 60 + 15) * 60000, 2))
        if (live) setData({ oc, pn, kp })
      } catch (e) { if (live) setErr(String(e.message || e)) }
    })()
    return () => { live = false }
  }, [date])
  const calc = useMemo(() => {
    if (!data) return null
    const { oc, pn } = data
    const pos = oc.positions
    const open = Date.parse(oc.utc), close = open + (6 * 60 + 15) * 60000
    const hs = horas(pn).filter((h) => Date.parse(h.end) > open && Date.parse(h.start) < close).map((h) => {
      const rule = HORA_RULES[h.lord]
      const inf = influences(pos, h.lord).map((x) => x.planet)
      const b = rule.buy.filter((p) => inf.includes(p)), s = rule.sell.filter((p) => inf.includes(p))
      const tone = b.length && !s.length ? 'buy' : s.length && !b.length ? 'sell' : b.length && s.length ? 'mixed' : 'neutral'
      return { ...h, rule, b, s, tone }
    })
    return {
      pos, hs, open, close, bell: openingBell(oc), thumb: thumbRules(pos, pn.weekday), key: keyTransits(pos), weekday: pn.weekday, kp: data.kp, pn, dayBad: dayFilter(pn),
      sig: { Moon: sectorSignals(pos, 'Moon'), Sun: sectorSignals(pos, 'Sun'), Jupiter: sectorSignals(pos, 'Jupiter') },
    }
  }, [data])
  return (
    <>
      <article>
        <label className="sm-date">சந்தை நாள்: <input type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} /></label>
        <p className="hint">கணக்கு: மும்பை, சந்தை தொடக்கம் {OPEN_TIME} – முடிவு {CLOSE_TIME} (IST) நேரத்துக்கான கிரக நிலை.</p>
        {err && <p className="hint">பிழை: {err}</p>}
        {!calc && !err && <p className="hint">கணக்கிடுகிறது…</p>}
        {calc && [0, 6].includes(calc.weekday) && <p className="sm-warn">இது சனி / ஞாயிறு – பங்குச் சந்தை வழக்கமாக விடுமுறை. கமாடிட்டி / ஃபாரெக்ஸ் நேரம் வேறு.</p>}
      </article>
      <VolAlert date={date} />
      <RangeAlert />
      {calc && (
        <>
          <article className="sm-summary">
            <h3>இன்றைய சுருக்கம்</h3>
            <ul className="vg-list">
              <li>சந்திரன்: {S(calc.pos.Moon.sign)} ராசி, {calc.pos.Moon.nakshatra} நட்சத்திரம் (அதிபதி {N(calc.thumb.starLord)}) · கிழமை அதிபதி {N(calc.thumb.dayLord)}</li>
              <li>தொடக்க மணி ஜாதகம்: ஏற்றக் குறிப்பு {calc.bell.up} · இறக்கக் குறிப்பு {calc.bell.down} → <Tone t={calc.bell.up > calc.bell.down ? 'buy' : calc.bell.down > calc.bell.up ? 'sell' : 'neutral'} /></li>
              {calc.thumb.rules.map((r) => <li key={r.text}><Tone t={r.tone} /> {r.text}</li>)}
              {calc.key.map((k) => <li key={k.p + k.text}>⚠️ {N(k.p)} {k.text}</li>)}
              {calc.dayBad.map((t) => <li key={t}>⚠️ {t}</li>)}
              <li>ராகு காலம் {fmtTime(calc.pn.rahu[0], TZ)}–{fmtTime(calc.pn.rahu[1], TZ)} · எமகண்டம் {fmtTime(calc.pn.yama[0], TZ)}–{fmtTime(calc.pn.yama[1], TZ)} (மும்பை) – இந்த நேரத்தில் புதிய நுழைவு வேண்டாம்.</li>
              <li>பாதக ஸ்தானம் (தொடக்க ஜாதகம்): {calc.bell.badhakaHouse}-ம் இடம், அதிபதி {N(calc.bell.badhakaLord)} – இவர் குறிக்கும் துறைகளில் திடீர் சரிவு கவனம்: {PLANET_SECTORS[calc.bell.badhakaLord]}</li>
            </ul>
          </article>

          {['Moon', 'Sun', 'Jupiter'].map((body) => (
            <article key={body}>
              <h3>{BODY_LABEL[body]}: {S(calc.pos[body].sign)} · {calc.pos[body].nakshatra}</h3>
              {calc.sig[body].length === 0
                ? <p className="hint">இந்த நிலையில் எந்தத் துறையும் நேரடியாகத் தூண்டப்படவில்லை.</p>
                : (() => {
                  const all = calc.sig[body]
                  const top = all.filter((x) => x.strong || x.karakaTouch.length)
                  const head = top.length ? top : all.slice(0, 5)
                  const rest = all.filter((x) => !head.includes(x))
                  const Row = ({ x }) => (
                    <li>
                      <b>{x.sector}</b> <Tone t={x.tone} />
                      <small> {x.strong ? 'ராசி + நட்சத்திரம் இரண்டும்' : x.bySign ? 'ராசி வழியே' : 'நட்சத்திரம் வழியே'} · காரகர் {x.karakas.map(N).join(', ')}
                        {x.ben.length > 0 && ` · சுபர்: ${x.ben.map((y) => `${N(y.planet)} (${y.how})`).join(', ')}`}
                        {x.mal.length > 0 && ` · பாபர்: ${x.mal.map((y) => `${N(y.planet)} (${y.how})`).join(', ')}`}
                      </small>
                    </li>
                  )
                  return (
                    <>
                      <ul className="sm-sig">{head.map((x) => <Row key={x.sector} x={x} />)}</ul>
                      {rest.length > 0 && <details className="sm-more"><summary>மேலும் {rest.length} துறைகள் (பலம் குறைவு)</summary><ul className="sm-sig">{rest.map((x) => <Row key={x.sector} x={x} />)}</ul></details>}
                    </>
                  )
                })()}
              {body === 'Moon' && <p className="hint">சந்திரன் ஒரு நட்சத்திரத்தில் சுமார் 24 மணி நேரம் இருக்கும்; அதனால் இது அன்றைய இன்ட்ராடே போக்கு. சந்திரன் நட்சத்திரம் சந்தை நேரத்துக்குள் மாறினால் பலனும் மாறலாம்.</p>}
            </article>
          ))}

          <article>
            <h3>சந்தை நேர ஹோரைகள் (இன்ட்ராடே நேரம்)</h3>
            <table className="sm-table">
              <thead><tr><th>நேரம்</th><th>ஹோரை</th><th>போக்கு</th><th>துறைகள்</th></tr></thead>
              <tbody>
                {calc.hs.map((h) => (
                  <tr key={h.start}>
                    <td>{fmtTime(h.start, TZ)} – {fmtTime(h.end, TZ)}</td>
                    <td>{N(h.lord)}</td>
                    <td><Tone t={h.tone} />{h.b.length > 0 && <small> ({h.b.map(N).join(', ')} பார்வை)</small>}{h.s.length > 0 && <small> ({h.s.map(N).join(', ')} பார்வை)</small>}</td>
                    <td><small>{h.rule.sectors}</small></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="hint">விதி: ஹோரை நாதனை நட்பு கிரகம் பார்த்தால் / சேர்ந்தால், அந்த ஹோரை தொடங்கும் முன் அதன் துறைப் பங்குகள் வாங்குவது சாதகம்; பகைக் கிரகம் என்றால் அந்த ஹோரையில் விற்பது சாதகம். (ஹோரை = சூரிய உதயத்திலிருந்து 60 நிமிடப் பகுதிகள்.)</p>
          </article>

          <StockPakshi date={date} hs={calc.hs} kp={calc.kp} kalams={[calc.pn.rahu, calc.pn.yama]} open={calc.open} close={calc.close} chart={chart} />
          <KpTimeline kp={calc.kp} />

          <article>
            <h3>தொடக்க மணி (9:15) ஜாதகம் – 12 பாவங்கள் & துறைகள்</h3>
            <p className="hint">லக்னம் {S(Math.floor(data.oc.asc / 30))}. கிரகப் போக்கு: ராகு, குரு = ஏற்றம்; சனி, செவ்வாய் = இறக்கம்; மற்றவை சமம். பாவப் போக்கு: 1, 3, 6, 10, 11 = ஏற்றம்; 5, 8, 12 = இறக்கம்; 2, 9 = பக்கவாட்டு.</p>
            <table className="sm-table">
              <thead><tr><th>பாவம்</th><th>கிரகங்கள்</th><th>போக்கு</th><th>துறைகள்</th></tr></thead>
              <tbody>
                {calc.bell.rows.filter((r) => r.planets.length).map((r) => (
                  <tr key={r.house}>
                    <td>{r.house}</td>
                    <td>{r.planets.map(N).join(', ')}</td>
                    <td>{r.houseTrend === 1 ? '▲ ஏற்றப் பாவம்' : r.houseTrend === -1 ? '▼ இறக்கப் பாவம்' : r.houseTrend === 0 ? '↔ பக்கவாட்டு' : '—'}</td>
                    <td><small>{r.sectors}</small></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </article>
          <article className="sm-chips">
            <h3>இன்றைய கிரக நிலை (9:15)</h3>
            <p>{['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'].map((p) => <span key={p}>{N(p)}: {S(calc.pos[p].sign)} · {calc.pos[p].nakshatra}{calc.pos[p].speed < 0 && !['Rahu', 'Ketu'].includes(p) ? ' (வ)' : ''}</span>)}</p>
          </article>
          <Disclaimer />
        </>
      )}
    </>
  )
}

function KpTimeline({ kp }) {
  const T = (t) => fmtTime(new Date(t).toISOString(), TZ)
  return (
    <article>
      <h3>KP லக்ன உப அதிபதி நேரம் (மும்பை)</h3>
      <div className="sm-kp-strip" aria-hidden="true">{kp.map((s) => <i key={s.start} className={s.tone} style={{ flexGrow: Math.max(1, s.end - s.start) }} title={`${T(s.start)} ${N(s.sub.p)}`} />)}</div>
      <details className="sm-more">
        <summary>{kp.length} பகுதிகள் – விவரம்</summary>
        <table className="sm-table">
          <thead><tr><th>நேரம்</th><th>லக்னம்</th><th>உப அதிபதி → பாவங்கள்</th><th>போக்கு</th></tr></thead>
          <tbody>{kp.map((s) => (
            <tr key={s.start}>
              <td>{T(s.start)}–{T(s.end)}</td>
              <td>{S(s.ascSign)} <small>நட். {N(s.star.p)}</small></td>
              <td>{N(s.sub.p)} → {s.sub.h.join(', ')}{s.reject && <small> (5/8/9/12 மட்டும் – தடை)</small>}</td>
              <td><Tone t={s.tone} /></td>
            </tr>
          ))}</tbody>
        </table>
      </details>
      <p className="hint">KP முறை: அந்த நிமிட லக்னத்தின் உப அதிபதி (100%), நட்சத்திர அதிபதி (60%), ராசி அதிபதி (30%) குறிக்கும் பாவங்கள் – 2, 6, 10, 11 = லாபம்; 5, 8, 9, 12 = இழப்பு / தடை. உப அதிபதி 5/8/9/12-ஐ மட்டும் குறித்தால் நேரடி நிராகரிப்பு. (Placidus பாவ முனைகள், 2 நிமிட இடைவெளி.)</p>
    </article>
  )
}

const hm = (ms) => new Date(ms).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false })

function PersonView({ chart }) {
  const cp = useMemo(() => currentPeriod(chart.dasa), [chart])
  const lr = useMemo(() => lossRules(chart, cp), [chart, cp])
  const [bad, setBad] = useState(null)
  const [today, setToday] = useState(null)
  const [segs, setSegs] = useState(null)
  useEffect(() => {
    let live = true
    ;(async () => {
      const tr = await transitAt(new Date())
      if (live) setToday(tradeToday(chart, tr.positions.Moon.longitude))
      // சந்தை நேரத்துக்குள் (09:15–15:30 IST) சந்திரன் நட்சத்திரம் மாறினால் இரண்டு பகுதி
      const day = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
      const open = Date.parse(day + 'T09:15:00+05:30'), close = Date.parse(day + 'T15:30:00+05:30')
      const st = await moonStarAt(new Date(open))
      const cut = st.end ? Date.parse(st.end) : null
      const edges = cut && cut > open && cut < close ? [open, cut, close] : [open, close]
      const segs = []
      for (let i = 0; i < edges.length - 1; i++) {
        const mid = await transitAt(new Date((edges[i] + edges[i + 1]) / 2))
        segs.push({ from: edges[i], to: edges[i + 1], ...tradeToday(chart, mid.positions.Moon.longitude) })
      }
      if (live) setSegs(segs)
      const fromMoon = await moonInSign((chart.positions.Moon.sign + 7) % 12, new Date(), 45)
      const fromLagna = await moonInSign((chart.ascSign + 7) % 12, new Date(), 45)
      if (live) setBad({ fromMoon, fromLagna })
    })()
    return () => { live = false }
  }, [chart])
  const level = lr.count >= 5 ? ['உயர் எச்சரிக்கை', 'down'] : lr.count >= 4 ? ['எச்சரிக்கை', 'mix'] : ['குறைவு', 'up']
  return (
    <>
      <article>
        <h3>{chart.name ? `${chart.name} – ` : ''}வர்த்தகத்துக்கு ஜாதக அமைப்பு</h3>
        <p className="sm-big">நஷ்ட அமைப்புகள்: <b>{lr.count} / 7</b> <span className={`sm-tone ${level[1]}`}>{level[0]}</span></p>
        <ul className="sm-rules">
          {lr.rules.map((r) => <li key={r.n} className={r.hit ? 'hit' : ''}>{r.hit ? '✔' : '✘'} விதி {r.n}: {r.text}</li>)}
        </ul>
        {lr.extra.length > 0 && (<><h4>கூடுதல் கவனக் குறிப்புகள்</h4><ul className="vg-list">{lr.extra.map((t) => <li key={t}>{t}</li>)}</ul></>)}
        <p className="hint">ஆய்வில் நஷ்டம் அடைந்த 480 வர்த்தகர் ஜாதகங்களில் 431 ஜாதகங்களில் குறைந்தது 4 விதிகள் இருந்தன; விதி 5, 6, 7 சேர்க்கை அதிகம். ஆனால் லாபம் பெற்றவர்களுடன் ஒப்பீடு ஆய்வில் இல்லை – அதனால் இதை "எச்சரிக்கை" ஆக மட்டும் எடுக்கவும். 4 அல்லது அதற்கு மேல் இருந்தால்: ஊக வணிகம் (intraday / F&O) தவிர்த்து, சிறிய தொகை, நீண்ட கால, பாதுகாப்பான முதலீடு பரிந்துரைக்கலாம்.</p>
      </article>
      {today && (
        <article>
          <h3>இன்று வர்த்தகம் செய்யலாமா? <Tone t={today.tone} /></h3>
          <ul className="vg-list">
            <li>கோசார சந்திரன் ஜன்ம ராசிக்கு {today.fromMoon}-ம் இடம் {today.houseBad ? '– 5 / 8 / 12: இழப்பு வாய்ப்பு, வர்த்தகம் வேண்டாம்' : [3, 6, 10, 11].includes(today.fromMoon) ? '– சாதகம்' : '– சாதாரணம்'}</li>
            <li>தாரா பலம்: {today.tara} தாரை {today.taraBad ? '– தீய தாரை, புதிய நுழைவு வேண்டாம்' : today.t === 0 ? '– ஜன்ம தாரை: புதிய பெரிய நுழைவில் கவனம்' : '– பரவாயில்லை'}</li>
          </ul>
          {segs && segs.length > 1 && (
            <>
              <h4>சந்தை நேரத்தில் நட்சத்திர மாற்றம்</h4>
              <ul className="vg-list">
                {segs.map((g) => (
                  <li key={g.from}><b>{hm(g.from)} – {hm(g.to)}</b>: {g.tara} தாரை {g.taraBad ? '– தவிர்க்கவும்' : g.t === 0 ? '– கவனம்' : g.houseBad ? `– தாரை நல்லது, ஆனால் சந்திரன் ${g.fromMoon}-ல் – சிறிய அளவில் மட்டும்` : '– வர்த்தகம் செய்யலாம்'}</li>
                ))}
              </ul>
            </>
          )}
          <p className="hint">தாரா பலம் வர்த்தகரின் ஜன்ம நட்சத்திரத்தைப் பொறுத்த தனிப்பட்ட நேரத் தேர்வு – சந்தையின் திசையைச் சொல்லாது; சந்தைத் தரவில் சோதிக்க இயலாது.</p>
        </article>
      )}
      <article>
        <h3>நடப்பு தசா / புக்தி</h3>
        {cp ? (
          <ul className="vg-list">
            <li>{N(cp.dasa)} தசை → தொடர்பான துறைகள்: {PLANET_SECTORS[cp.dasa]}</li>
            <li>{N(cp.bhukti)} புக்தி → தொடர்பான துறைகள்: {PLANET_SECTORS[cp.bhukti]}</li>
          </ul>
        ) : <p className="hint">தசா விவரம் இல்லை.</p>}
        <p className="hint">ஆய்வில் நஷ்டம் அடைந்தவர்களில் சனி தசை, சுக்கிர / ராகு / புதன் புக்தி அதிகம் காணப்பட்டது. தசா நாதன் 5 / 8 / 12-க்கு அதிபதி என்றால் இந்தக் காலத்தில் பெரிய ரிஸ்க் வேண்டாம்.</p>
      </article>
      <article>
        <h3>வர்த்தகம் தவிர்க்க வேண்டிய நாட்கள் (அடுத்த 45 நாள்)</h3>
        {!bad ? <p className="hint">கணக்கிடுகிறது…</p> : (
          <>
            <h4>சந்திராஷ்டமம் (ஜன்ம ராசி {S(chart.positions.Moon.sign)}-க்கு 8-ல் சந்திரன்)</h4>
            <ul className="vg-list">{bad.fromMoon.map((x) => <li key={x.start}>{fmtDay(x.start, TZ)} {fmtTime(x.start, TZ)} – {fmtDay(x.end, TZ)} {fmtTime(x.end, TZ)}</li>)}</ul>
            <h4>லக்னத்துக்கு 8-ல் சந்திரன் (லக்னம் {S(chart.ascSign)})</h4>
            <ul className="vg-list">{bad.fromLagna.map((x) => <li key={x.start}>{fmtDay(x.start, TZ)} {fmtTime(x.start, TZ)} – {fmtDay(x.end, TZ)} {fmtTime(x.end, TZ)}</li>)}</ul>
          </>
        )}
      </article>
      <Disclaimer />
    </>
  )
}

const CO_KEY = 'sm.companies'
const loadCos = () => { try { return JSON.parse(localStorage.getItem(CO_KEY)) || [] } catch { return [] } }
const PERIOD = { dasa: 'தசை', bhukti: 'புக்தி', antara: 'அந்தரம்' }

function CompanyView() {
  const [cos, setCos] = useState(loadCos)
  const save = (list) => { setCos(list); try { localStorage.setItem(CO_KEY, JSON.stringify(list)) } catch { /* private */ } }
  const [sel, setSel] = useState(() => loadCos()[0]?.id || '')
  const blank = { name: '', date: '', time: '10:00', timeKnown: false, sector: '', nifty: '' }
  const [f, setF] = useState(blank)
  const [res, setRes] = useState(null)
  const co = cos.find((c) => c.id === sel)
  const add = (e) => {
    e.preventDefault()
    if (!f.name.trim() || !f.date) return
    const n = NIFTY50.find((x) => x.co === f.nifty)
    const c = { ...f, name: f.name.trim(), id: String(Date.now()), niftySector: n ? n.sector : '' }
    save([c, ...cos]); setSel(c.id); setF(blank)
  }
  useEffect(() => {
    if (!co) { setRes(null); return undefined }
    let live = true
    setRes(null)
    ;(async () => {
      try {
        const chart = await calculateChart({ date: co.date, time: co.time || '10:00', ...MUMBAI, tz: TZ })
        const tr = await transitAt(new Date())
        const sec = SECTORS.find((x) => x.name === co.sector)
        const n = NIFTY50.find((x) => x.co === co.nifty)
        const karakas = [...new Set([...(n?.planets || []), ...(sec?.karakas || [])])]
        if (live) setRes({ chart, karakas, r: companyReading(chart, tr.positions, { timeKnown: co.timeKnown, karakas }) })
      } catch (err) { if (live) setRes({ err: String(err.message || err) }) }
    })()
    return () => { live = false }
  }, [co])
  const T = (iso) => fmtDay(iso, TZ)
  return (
    <>
      <article>
        <h3>நிறுவனம் சேர்க்க</h3>
        <form className="sm-co-form" onSubmit={add}>
          <input placeholder="நிறுவனப் பெயர் (எ.கா. Infosys)" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} aria-label="நிறுவனப் பெயர்" />
          <label>தேதி <input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
          <label><input type="checkbox" checked={f.timeKnown} onChange={(e) => setF({ ...f, timeKnown: e.target.checked })} /> நேரம் தெரியும்</label>
          {f.timeKnown && <input type="time" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} aria-label="நேரம்" />}
          <select value={f.sector} onChange={(e) => setF({ ...f, sector: e.target.value })} aria-label="துறை">
            <option value="">துறை</option>
            {SECTORS.map((x) => <option key={x.name} value={x.name}>{x.name}</option>)}
          </select>
          <select value={f.nifty} onChange={(e) => setF({ ...f, nifty: e.target.value, name: f.name || e.target.value })} aria-label="NIFTY 50 பங்கு">
            <option value="">NIFTY 50 பங்கு (இருந்தால்)</option>
            {NIFTY50.map((x) => <option key={x.co} value={x.co}>{x.co} – {x.sector}</option>)}
          </select>
          <button type="submit">சேர்</button>
        </form>
        <p className="hint">எந்தத் தேதி? பங்குச் சந்தையில் பட்டியலிட்ட (listing) தேதி – பங்கு விலைக்கு; நிறுவனம் பதிவு செய்த (incorporation) தேதி – நிறுவன வளர்ச்சிக்கு. நேரம் தெரியாவிட்டால் 10:00 மும்பை எடுக்கப்படும், லக்னம் பயன்படுத்தப்படாது (சந்திர ராசி மட்டும்). இந்தப் பட்டியல் இந்தக் கருவியில் மட்டும் சேமிக்கப்படும்.</p>
        {cos.length > 0 && (
          <div className="jg-tabs sm-co-list">{cos.map((c) => (
            <span key={c.id} className="sm-co-chip">
              <button type="button" className={c.id === sel ? 'on' : ''} onClick={() => setSel(c.id)}>{c.name}</button>
              <button type="button" className="sm-co-x" aria-label={`${c.name} நீக்கு`} onClick={() => { const l = cos.filter((x) => x.id !== c.id); save(l); if (sel === c.id) setSel(l[0]?.id || '') }}>×</button>
            </span>
          ))}</div>
        )}
      </article>
      {co && !res && <article><p className="hint">கணக்கிடுகிறது…</p></article>}
      {res?.err && <article><p className="hint">பிழை: {res.err}</p></article>}
      {co && res?.r && (() => {
        const { chart, r, karakas } = res
        const Lt = ({ p, t }) => <>{N(p)} <small>(சந்திரனுக்கு {t.fromMoon}{t.fromLagna ? `, லக்னத்துக்கு ${t.fromLagna}` : ''})</small> <Tone t={t.tone} /></>
        return (
          <>
            <article>
              <h3>🏢 {co.name} – {T(new Date(`${co.date}T12:00:00+05:30`).toISOString())}{co.timeKnown ? ` ${co.time}` : ''}</h3>
              <ul className="vg-list">
                <li>சந்திரன்: {S(chart.positions.Moon.sign)} · {chart.positions.Moon.nakshatra}{co.timeKnown ? ` · லக்னம் ${S(chart.ascSign)}` : ''}</li>
                <li>துறை: {[co.sector, co.nifty && `${co.nifty} (${co.niftySector})`].filter(Boolean).join(' · ') || '—'}{karakas.length > 0 && ` · காரகர் ${karakas.map(N).join(', ')}`}</li>
                {r.karakaMatch.length > 0 && <li>✅ நடப்பு காலத்தின் நாதன் ({r.karakaMatch.map(N).join(', ')}) இந்தத் துறையின் காரகர் – துறை சார்ந்த செயல்பாடு வலுக்கும்.</li>}
              </ul>
            </article>
            <article>
              <h3>நடப்பு காலம்</h3>
              {r.cp ? (
                <ul className="vg-list">
                  {['dasa', 'bhukti', 'antara'].filter((k) => r.tones[k]).map((k) => <li key={k}>{PERIOD[k]}: <Lt p={r.cp[k]} t={r.tones[k]} /></li>)}
                  {r.cp.antaraEnd && <li><small>அந்தரம் முடிவு: {T(r.cp.antaraEnd)}</small></li>}
                </ul>
              ) : <p className="hint">தசா விவரம் இல்லை.</p>}
              <p className="hint">விதி: குரு, சுக்கிரன், புதன், சந்திரன் = வளர்ச்சி; சனி, ராகு, கேது, செவ்வாய் = அழுத்தம். நாதன் சந்திரனுக்கு (லக்னத்துக்கு) 2 / 10 / 11-ல் = லாபம் கூடும்; 6 / 8 / 12-ல் = இழப்பு / கடன் / சரிவு கவனம்.</p>
            </article>
            <article>
              <h3>அடுத்த புக்திகள்</h3>
              <table className="sm-table">
                <thead><tr><th>காலம்</th><th>தசை / புக்தி</th><th>போக்கு</th></tr></thead>
                <tbody>{r.upcoming.map((u) => <tr key={u.start}><td>{T(u.start)} – {T(u.end)}</td><td>{N(u.dasa)} / {N(u.bhukti)}</td><td><Tone t={u.tone} /></td></tr>)}</tbody>
              </table>
            </article>
            <article>
              <h3>இன்றைய கோசாரம் (நிறுவன சந்திரனிலிருந்து)</h3>
              <ul className="vg-list">
                {r.gochara.map((g) => (
                  <li key={g.p}>{N(g.p)} {g.h}-ம் இடம் – {g.good ? '▲ சாதகம்' : '▼ சாதகமில்லை'}{g.sade ? ' · ஏழரைச் சனி (நீண்ட கால அழுத்தம்)' : ''}{g.ashtama ? ' · அஷ்டமச் சனி (பெரிய சரிவு கவனம்)' : ''}</li>
                ))}
                <li>இன்று சந்திரன் நிறுவன ராசிக்கு {r.today.fromMoon}-ம் இடம், {r.today.tara} தாரை → <Tone t={r.today.tone} /></li>
              </ul>
            </article>
            <Disclaimer />
          </>
        )
      })()}
    </>
  )
}

function RefView() {
  const [q, setQ] = useState('')
  const list = NIFTY50.filter((x) => !q || x.co.toLowerCase().includes(q.toLowerCase()) || x.sector.includes(q))
  return (
    <>
      <article>
        <h3>சந்தை வகை – கிரகம்</h3>
        <ul className="vg-list">{MARKET_PLANETS.map(([a, b]) => <li key={a}>{a}: <b>{b}</b></li>)}</ul>
      </article>
      <article>
        <h3>30 துறைகள் – காரகர், ராசிகள், நட்சத்திரங்கள்</h3>
        <table className="sm-table">
          <thead><tr><th>துறை</th><th>காரகர்</th><th>தூண்டும் ராசிகள் / நட்சத்திரங்கள்</th></tr></thead>
          <tbody>{SECTORS.map((s) => (
            <tr key={s.name}><td>{s.name}</td><td>{s.karakas.map(N).join(', ')}</td><td><small>{s.signs.map(S).join(', ')} · {s.naks.map((n) => nakshatras[n]).join(', ')}</small></td></tr>
          ))}</tbody>
        </table>
      </article>
      <article>
        <h3>NIFTY 50 நிறுவனங்கள் – கிரகங்கள்</h3>
        <input className="sm-search" placeholder="நிறுவனம் / துறை தேடு…" value={q} onChange={(e) => setQ(e.target.value)} />
        <table className="sm-table">
          <thead><tr><th>நிறுவனம்</th><th>துறை</th><th>கிரகங்கள்</th></tr></thead>
          <tbody>{list.map((x) => <tr key={x.co}><td>{x.co}</td><td>{x.sector}</td><td>{x.planets.map(N).join(' + ')}</td></tr>)}</tbody>
        </table>
        <p className="hint">ஆய்வு காலத்து NIFTY 50 பட்டியல்; இப்போது சில நிறுவனங்கள் மாறியிருக்கலாம். புதிய நிறுவனத்துக்கு அதன் துறையின் காரகர்களைப் பயன்படுத்துங்கள்.</p>
      </article>
      <article>
        <h3>கமாடிட்டி / உலோகம் / விவசாயப் பொருட்கள் – கிரகம்</h3>
        <div className="sm-grid">{COMMODITY.map(([a, b]) => <span key={a}><b>{a}</b> – {b}</span>)}</div>
      </article>
      <article>
        <h3>கிரகம் → துறைகள்</h3>
        <ul className="vg-list">{Object.entries(PLANET_SECTORS).map(([p, t]) => <li key={p}><b>{N(p)}</b>: {t}</li>)}</ul>
      </article>
    </>
  )
}

function LearnView() {
  return (
    <article className="cd-learn">
      <h3>பங்குச் சந்தை ஜோதிடம் – எளிய வழிகாட்டி</h3>
      <h4>1. அடிப்படை</h4>
      <p>பங்குச் சந்தை = புதன் + குரு; கமாடிட்டி = புதன் + சந்திரன்; ஃபாரெக்ஸ் = புதன் + சுக்கிரன். ஒவ்வொரு துறைக்கும் காரக கிரகங்கள் உண்டு (வங்கி = குரு + புதன் + சுக்கிரன், மருந்து = ராகு / செவ்வாய் / கேது …).</p>
      <h4>2. மூன்று கால அளவு</h4>
      <ul>
        <li><b>சந்திரன் = இன்ட்ராடே (1 நாள்)</b> – சந்திரன் ஒரு துறையின் காரகர் ராசி / நட்சத்திரத்தில் சென்று சுபரால் (குரு, சுக்கிரன், புதன்) பார்க்கப்பட்டால் அன்று அந்தத் துறை ஏற்றம்; பாபரால் (சனி, செவ்வாய், ராகு, கேது, சூரியன்) என்றால் இறக்கம்.</li>
        <li><b>சூரியன் = குறுகிய காலம் (~13 நாள், ஒரு நட்சத்திரம்)</b> – அதே விதி சூரியனுக்கு.</li>
        <li><b>குரு = நீண்ட காலம் (~3 மாதம் ஒரு நட்சத்திரப் பாதை)</b> – குரு பெயர்ச்சி அந்தத் துறையின் ராசி / நட்சத்திரம் வழியே.</li>
      </ul>
      <h4>3. ஹோரை (இன்ட்ராடே நேரம்)</h4>
      <p>ஒவ்வொரு ஹோரைக்கும் அதன் கிரகத் துறைகள் உண்டு. ஹோரை நாதனை நண்பர் பார்த்தால் அந்த ஹோரைக்கு முன் வாங்கலாம்; பகைவர் பார்த்தால் அந்த ஹோரையில் விற்கலாம். "இன்றைய சந்தை" பக்கத்தில் இது தானாகக் கணக்கிடப்படும்.</p>
      <h4>4. தொடக்க மணி ஜாதகம்</h4>
      <p>சந்தை திறக்கும் 9:15 மணிக்கு மும்பைக்கு ஜாதகம் போட்டு, 12 பாவங்களும் வெவ்வேறு துறைகளைக் குறிக்கும். ஏற்றப் பாவத்தில் (1, 3, 6, 10, 11) குரு / ராகு = அந்தத் துறைகள் உயரும்; இறக்கப் பாவத்தில் (5, 8, 12) சனி / செவ்வாய் = இறக்கம்.</p>
      <h4>5. கட்டைவிரல் விதிகள்</h4>
      <ul>
        <li>கிழமை அதிபதி = சந்திர நட்சத்திர அதிபதி → ஏற்ற நாள் (எ.கா. புதன்கிழமை + ரேவதி, வியாழன் + விசாகம்).</li>
        <li>சந்திரன் ரோகிணி / அஸ்தம் / திருவோணத்தில் → புல்லிஷ்.</li>
        <li>குரு / புதன் வக்கிரம் அல்லது அஸ்தங்கம் → சந்தையில் திடீர் வீழ்ச்சி வாய்ப்பு. பாதக அதிபதியின் துறைகளிலும் கவனம்.</li>
      </ul>
      <h4>5a. கூடுதல் நேர வடிகட்டிகள்</h4>
      <ul>
        <li>KP: சந்தை நேரத்தில் ஒவ்வொரு சில நிமிடத்துக்கும் லக்னத்தின் உப அதிபதி மாறும்; அவர் 2, 6, 10, 11 பாவங்களைக் குறித்தால் லாப நேரம், 5, 8, 9, 12 என்றால் தவிர்க்க.</li>
        <li>ராகு காலம், எமகண்டம் – புதிய நுழைவு வேண்டாம். பத்திரை (விஷ்டி) கரணம், வியதீபாதம் / வைதிருதி போன்ற தீய யோக நாட்களில் சிறிய அளவில் மட்டும்.</li>
        <li>வாடிக்கையாளருக்கு: கோசார சந்திரன் ஜன்ம ராசிக்கு 5 / 8 / 12-ல் அல்லது விபத்து / பிரத்யக் / வதம் தாரையில் இருந்தால் அன்று வர்த்தகம் வேண்டாம்.</li>
      </ul>
      <h4>6. வாடிக்கையாளர் ஜாதகம்</h4>
      <ul>
        <li>சுக்கிரன், குரு, சந்திரன் – இவர்கள் நின்ற நட்சத்திர / ராசி அதிபதிகள் 6 / 8 / 12-க்கு அதிபதி அல்லது பாபர் என்றால் வர்த்தகத்தில் நஷ்ட வாய்ப்பு. 7-ல் 4 அல்லது அதற்கு மேல் = ஊக வணிகம் வேண்டாம்.</li>
        <li>சந்திராஷ்டமம் (ராசிக்கும் லக்னத்துக்கும்) நாட்களில் வர்த்தகம் தவிர்க்கவும்.</li>
      </ul>
      <h4>7. வாடிக்கையாளரிடம் இப்படிச் சொல்லலாம்</h4>
      <p className="cd-eg">"உங்கள் ஜாதகத்தில் 7-ல் 5 நஷ்ட அமைப்புகள் உள்ளன; தினசரி வர்த்தகம் உங்களுக்கு ஏற்றதல்ல. நீண்ட கால முதலீடு, சிறிய தொகையாக செய்யலாம். இந்த மாதம் குரு வங்கித் துறை நட்சத்திரத்தில் சுபர் பார்வையுடன் இருப்பதால் அந்தத் துறை கிரக ரீதியாகச் சாதகம் – ஆனால் முடிவை உங்கள் நிதி ஆலோசகருடன் எடுங்கள். உங்கள் சந்திராஷ்டம நாட்கள்: …"</p>
      <h4>7a. நம் சோதனை முடிவு (NIFTY 50, ஏப். 2017 – டிச. 2026, 2,398 நாட்கள்)</h4>
      <table className="sm-table">
        <thead><tr><th>விதி</th><th>சரியான கணிப்பு</th><th>தற்செயல் அளவு</th></tr></thead>
        <tbody>
          <tr><td>தொடக்க மணி ஜாதகம் ஏற்றம் → ஏற்றம்</td><td>47.5%</td><td>47.5%</td></tr>
          <tr><td>தொடக்க மணி ஜாதகம் இறக்கம் → இறக்கம்</td><td>54.1%</td><td>52.5%</td></tr>
          <tr><td>கிழமை அதிபதி = நட்சத்திர அதிபதி → ஏற்றம்</td><td>48.1%</td><td>47.5%</td></tr>
          <tr><td>சந்திரன் ரோகிணி / அஸ்தம் / திருவோணம் → ஏற்றம்</td><td>48.5%</td><td>47.5%</td></tr>
          <tr><td>குரு வக்கிரம் → இறக்கம்</td><td>51.8%</td><td>52.5%</td></tr>
          <tr><td>புதன் வக்கிரம் → இறக்கம்</td><td>49.7%</td><td>52.5%</td></tr>
          <tr><td>விஷ்டி கரண நாள் → இறக்கம்</td><td>55.6%</td><td>52.5%</td></tr>
          <tr><td>ஹோரை வாங்கும் / விற்கும் நேரம்</td><td>50.3% / 50.2%</td><td>50.1% / 49.9%</td></tr>
          <tr><td>KP உப அதிபதி வாங்கும் / விற்கும் நேரம்</td><td>50.1% / 49.3%</td><td>50.3% / 49.7%</td></tr>
        </tbody>
      </table>
      <p>முடிவு: எந்த விதியும் தற்செயல் அளவை விட நம்பத்தகுந்த அளவில் அதிகமாக இல்லை (விஷ்டி கரணம் சற்று அதிகம், ஆனால் புள்ளியியல் ரீதியாக உறுதியில்லை). பஞ்சபட்சி தனிநபர் நேரம் – சந்தைக் குறியீட்டுடன் சோதிக்க முடியாது. அதனால் இந்த டேபை "ஜோதிட நேரத் தேர்வு / மனத் தயாரிப்பு" ஆக மட்டும் பயன்படுத்துங்கள்; லாப உத்தரவாதம் கொடுக்க வேண்டாம்.</p>
      <h4>8. கவனிக்க</h4>
      <ul>
        <li>திறந்த மூல (GitHub) ஆய்வுத் திட்டங்கள் சில, ஜோதிட / கேன் விதிகளை NIFTY-யின் பல ஆண்டுத் தரவில் புள்ளியியல் ரீதியாகச் சோதித்தன; எந்த விதியும் உறுதியான நிலையான லாப முன்னிலையைக் காட்டவில்லை. அதனால் இந்தக் குறிப்புகளை "நேரத் தேர்வு / எச்சரிக்கை" ஆக மட்டும் பயன்படுத்துங்கள்.</li>
        <li>ஆய்வு சொல்லும் 80–99% துல்லியம் இரண்டு மாதத் தரவில் மட்டுமே; இதை உறுதியான லாப உத்தரவாதமாகச் சொல்ல வேண்டாம்.</li>
        <li>விலை அடிப்படையிலான கருவிகள் (கேன் தேதிகள், Square of Nine, MCL நிலைகள்) நேரடி விலைத் தரவு தேவை – இங்கு சேர்க்கவில்லை.</li>
        <li>குறிப்பிட்ட பங்கு "வாங்கு / விற்று" பரிந்துரைக்கு SEBI பதிவு அவசியம். ஜோதிட ஆலோசனையாக "போக்கு / நேரம்" மட்டும் சொல்லுங்கள்.</li>
      </ul>
    </article>
  )
}

/** பங்குச் சந்தை ஜோதிடம் – இன்றைய போக்கு, ஜாதகர் அமைப்பு, துறை அட்டவணைகள், அறிமுகம். */
export default function StockTab({ hidden, chart }) {
  const [view, setView] = useState(() => { try { return localStorage.getItem(VIEW_KEY) || 'today' } catch { return 'today' } })
  const pick = (v) => { setView(v); try { localStorage.setItem(VIEW_KEY, v) } catch { /* private */ } }
  if (hidden) return <section id="stock" className="tab hidden" />
  return (
    <section id="stock" className="tab sm-tab">
      <article className="jm-head">
        <h2>📈 பங்குச் சந்தை ஜோதிடம்</h2>
        <p className="hint">கிரக நிலை வழியே துறை வாரியான போக்கு, இன்ட்ராடே ஹோரை நேரம், வாடிக்கையாளர் ஜாதகத்தில் வர்த்தக அமைப்பு. புதிதாக இருந்தால் "📘 கற்றுக்கொள்ள" முதலில் பாருங்கள்.</p>
        <div className="jg-tabs" role="tablist">
          {VIEWS.map(([k, t]) => <button key={k} type="button" role="tab" aria-selected={view === k} className={view === k ? 'on' : ''} onClick={() => pick(k)}>{t}</button>)}
        </div>
      </article>
      {view === 'today' && <TodayView chart={chart} />}
      {view === 'person' && (chart?.positions && Number.isInteger(chart.ascSign) ? <PersonView chart={chart} /> : <article><p className="hint">முதலில் "ஜாதகம்" டேபில் வாடிக்கையாளர் பிறப்பு விவரம் கொடுத்து ஜாதகம் கணக்கிடுங்கள்.</p></article>)}
      {view === 'tools' && <StockTools />}
      {view === 'company' && <CompanyView />}
      {view === 'ref' && <RefView />}
      {view === 'learn' && <LearnView />}
    </section>
  )
}
