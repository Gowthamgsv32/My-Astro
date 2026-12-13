// பஞ்சபட்சி பலன் பகுதிகள்: ஜாதகம் (ஜனனப் பட்சி + பட்சி தசை), நேரப் பலன் (பயணம், பிணி, மனை, பதவியேற்பு, ருது,
// பொது காரியம்) and the book's reference notes. Kept apart from the rest of the app.
import { useEffect, useMemo, useState } from 'react'
import { pakshiDay } from '../lib/astro.js'
import { fmtDay, fmtTime } from '../lib/when.js'
import { ACT_NAME, BIRDS, DIRECTION } from '../lib/pakshi/data.js'
import { birthPakshi, dayPlan, momentFor, pakshiDasa, strongerBirds } from '../lib/pakshi/calc.js'
import {
  DASA_ORDER, DASA_RULES, DASA_TEXT, DASA_YEARS, JATAKA, JATAKA_REL, MANAI, MUHURTHA_USES, NALAM_BAD, NALAM_GOOD,
  PATHAVI, PEEDAI, PINI, PINI_NOTE, PINI_REL, PINI_SPAN, RUTHU, RUTHU_IDEAL, VETRI, YATRA,
} from '../lib/pakshi/palan.js'
import { AYUL, AYUL_NOTE } from '../lib/pakshi/rahasya.js'
import { GNANA, KUNDALI, KUNDALI_NOTE } from '../lib/pakshi/amudha.js'
import { PoruthamCard } from './PakshiChinthanai.jsx'
import { ACT_DIR, badDirs, goodDirs } from '../lib/pakshi/karaka.js'
import { Act, Bird, Grade, Rel, WD, pg } from './pakshiUi.jsx'

const ACTS = 'AUNTS'.split('')
const PURPOSES = [
  ['yatra', '🧳 பயணம்'], ['pini', '🩺 பிணி'], ['manai', '🏠 மனை / புதுமனை'], ['pathavi', '🎖️ பதவியேற்பு'],
  ['ruthu', '🌸 ருது'], ['nalam', '✅ பொது காரியம்'],
]
const read = (k, d) => { try { return localStorage.getItem(k) || d } catch { return d } }
const save = (k, v) => { try { localStorage.setItem(k, v) } catch { /* private */ } }
const z = (n) => String(n).padStart(2, '0')
const toInput = (d) => `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`
const yearsBetween = (a, b) => (Date.parse(b) - Date.parse(a)) / (365.25 * 86400000)

/* ───────────────────────── ஜாதகம் ───────────────────────── */

export function JathakaView({ chart }) {
  const bp = useMemo(() => (chart ? birthPakshi(chart) : null), [chart])
  const dasa = useMemo(() => (chart ? pakshiDasa(chart, DASA_ORDER, DASA_YEARS) : null), [chart])
  if (!chart) return <div className="pp-card pp-empty">ஜாதகம் டேபில் பிறந்த தேதி, நேரம், இடம் கொடுத்து ஜாதகம் கணித்தால், இங்கே ஜனனப் பட்சியும் பட்சி தசையும் வரும்.</div>
  if (!bp) return <div className="pp-card pp-empty">இந்த ஜாதகத்துக்கு சூரிய உதய / அஸ்தமன நேரம் கிடைக்கவில்லை – தானியங்கிக் கணிப்பு ஜாதகம் தேவை.</div>
  const T = (iso) => fmtTime(iso, chart.timeZone)
  const D = (iso) => fmtDay(iso, chart.timeZone)
  const rel = JATAKA_REL[bp.act]
  const now = new Date().toISOString()
  return (
    <>
      <div className="pp-card pp-birth">
        <h3>👶 ஜனனப் பட்சி – பிறந்த நேரத்தின் பட்சி</h3>
        <div className="pp-now-main">
          <div><small>பிறப்பு</small><b>{WD[bp.weekday]} · {bp.day ? 'பகல்' : 'இரவு'} {bp.j}ம் ஜாமம்</b><span className="pp-sub">{bp.paksha === 'P' ? 'வளர்பிறை' : 'தேய்பிறை'} · {T(bp.birth)}</span></div>
          <div><small>ஜனனப் பட்சி</small><Bird b={bp.bird} /></div>
          <div><small>தொழில் · வினாடி</small><span><Act a={bp.act} /> · <b>{bp.vinadi}ம் வினாடி</b></span><span className="pp-sub">அந்தரம்: {ACT_NAME[bp.subAct]}</span></div>
          <div><small>நேரப் பகுதி</small><span>{T(bp.segStart)} – {T(bp.segEnd)}</span></div>
        </div>
        <div className={`pp-palan a-${bp.act}`}>
          <b>{ACT_NAME[bp.act]} {bp.vinadi}ம் வினாடிப் பிறப்பு:</b> {JATAKA[bp.act][bp.vinadi - 1]}
        </div>
        <h4>மற்ற பட்சிகளின் தாக்கம் ({rel.who})</h4>
        {bp.stronger.length === 0 || bp.act === 'A' ? <p className="pp-note">{rel.friend}</p> : (
          <ul className="pp-rels">
            {bp.stronger.filter((s) => bp.act !== 'U' || s.act === 'A').filter((s) => bp.act !== 'N' || 'AU'.includes(s.act)).filter((s) => bp.act !== 'T' || s.act !== 'S').map((s) => (
              <li key={s.bird}><Bird b={s.bird} small /> <Act a={s.act} /> <Rel r={s.rel} /> – {s.rel === 'friend' ? rel.friend : rel.enemy}</li>
            ))}
          </ul>
        )}
        <p className="pp-note">உங்கள் நட்சத்திரப் பட்சி <b>{BIRDS[bp.starBird]}</b> பிறந்த நேரத்தில் <Act a={bp.starAct} />ல் <Act a={bp.starSub} />. ஜனனப் பட்சி ஜாதகப் பலனுக்கு மட்டுமே – மற்ற எல்லாக் காரியங்களுக்கும் நட்சத்திரப் பட்சியையே கொள்ள வேண்டும் {pg(23)}.</p>
        <p className="pp-note">📏 நூலின் பொது ஆயுள் கணக்கு {pg(262)}: {ACTS.map((a) => `${ACT_NAME[a]} ${AYUL[a]}`).join(' · ')} வருடம் – இந்தப் பிறப்பு <b>{ACT_NAME[bp.act]}</b> → <b>{AYUL[bp.act]}</b>. {AYUL_NOTE}</p>
        <p className="pp-src">{pg('22–23')} {pg('241–261')} – நூல் சொல்லும் ஆயுள் கணக்கும் கடுமையான சொற்களும் இங்கே மென்மையாக்கப்பட்டுள்ளன; ஜாதகக் கிரக பலத்துடன் சேர்த்தே பலன் சொல்லவும்.</p>
      </div>

      <PoruthamCard chart={chart} bp={bp} />

      {dasa && (
        <div className="pp-card pp-dasa">
          <h3>⏳ பட்சி மகாதசை</h3>
          <p className="pp-note">பிறக்கும்போது நட்சத்திரத்தில் சந்திரன் கடந்த பகுதி {(dasa.frac * 100).toFixed(1)}% → 100 வருடத்தில் {dasa.elapsedYears.toFixed(1)} வருடம் கழிந்தது. வரிசை எப்போதும் ஊண் 5 → நடை 25 → துயில் 20 → சாவு 20 → அரசு 30; அரசுக்குப் பின் மீண்டும் ஊணிலிருந்து.</p>
          <ol className="pp-dasa-list">
            {dasa.periods.filter((p) => p.end > chart.utc).map((p) => {
              const cur = p.start <= now && now < p.end
              const a0 = Math.max(0, yearsBetween(chart.utc, p.start)), a1 = yearsBetween(chart.utc, p.end)
              return (
                <li key={p.start} className={`a-${p.act}${cur ? ' cur' : ''}`}>
                  <Act a={p.act} />
                  <b>{p.atBirth ? `பிறப்பு (${D(chart.utc)})` : D(p.start)} → {D(p.end)}</b>
                  <span>வயது {a0.toFixed(0)} – {a1.toFixed(0)}{cur && ' · இப்போது'}</span>
                  <small>{DASA_TEXT[p.act]}</small>
                </li>
              )
            })}
          </ol>
          <h4>ஜாதக தசையுடன் சேர்த்துப் பார்க்க</h4>
          <ul className="pp-rules">{DASA_RULES.map((r) => <li key={r}>{r}</li>)}</ul>
          <p className="pp-src">{pg('263–269')} – இது உரையாசிரியர் விளக்கும் முறை; புத்தி (அந்தர) பிரிவுகள் நூலில் முழுமையாக இல்லாததால் இங்கே தரப்படவில்லை.</p>
        </div>
      )}
    </>
  )
}

/* ───────────────────────── நேரப் பலன் ───────────────────────── */

/** Good windows of a Hindu day for a purpose. */
function windowsFor(purpose, plan, weekday, b) {
  const out = []
  for (const h of plan) for (const jm of h.jaamams) {
    const enemyA = strongerBirds(h.mode, weekday, jm.j, b, 'N').some((s) => s.act === 'A' && s.rel === 'enemy')
    if (purpose === 'yatra' || purpose === 'nalam') {
      if (jm.main === 'A' || (jm.main === 'U' && !(purpose === 'yatra' && enemyA))) out.push({ start: jm.start, end: jm.end, half: h.half, j: jm.j, main: jm.main, note: jm.main === 'U' && enemyA ? 'பகைப் பட்சி அரசில் – கவனம்' : '' })
    } else if (purpose === 'manai' || purpose === 'pathavi') {
      jm.subs.forEach((s, i) => {
        const ok = purpose === 'manai' ? 'UAN'.includes(jm.main) && MANAI[jm.main][i][0] === 'U' : (jm.main === 'A' && i < 3) || (jm.main === 'U' && i < 2)
        if (ok) out.push({ start: s.start, end: s.end, half: h.half, j: jm.j, main: jm.main, vinadi: i + 1 })
      })
    }
  }
  return out
}

export function TimeView({ b, loc }) {
  const [purpose, setPurposeState] = useState(() => read('pp.purpose', 'yatra'))
  const setPurpose = (p) => { setPurposeState(p); save('pp.purpose', p) }
  const [dt, setDt] = useState(() => toInput(new Date()))
  const [day, setDay] = useState(null)
  const when = useMemo(() => new Date(dt), [dt])
  useEffect(() => {
    if (Number.isNaN(when.getTime())) return undefined
    let live = true
    pakshiDay(loc, when).then((d) => live && setDay(d)).catch(() => live && setDay(null))
    return () => { live = false }
  }, [loc, when])
  const plan = useMemo(() => (day && b != null ? dayPlan(day, b) : null), [day, b])
  const m = plan ? momentFor(plan, day.weekday, when) : null
  const wins = plan ? windowsFor(purpose, plan, day.weekday, b) : []
  const T = (iso) => fmtTime(iso, day?.zone)

  return (
    <>
      <div className="pp-card">
        <h3>⏱️ நேரப் பலன் – எந்தக் காரியம்?</h3>
        <div className="pp-seg pp-purpose" role="group" aria-label="காரியம்">
          {PURPOSES.map(([k, l]) => <button key={k} type="button" className={purpose === k ? 'on' : ''} onClick={() => setPurpose(k)}>{l}</button>)}
        </div>
        <label className="pp-dt">{purpose === 'pini' ? 'நோய் தொடங்கிய நாள், நேரம்' : purpose === 'ruthu' ? 'ருது ஆன நாள், நேரம்' : 'காரியம் தொடங்கும் நாள், நேரம்'}
          <input type="datetime-local" value={dt} onChange={(e) => e.target.value && setDt(e.target.value)} />
        </label>
        <p className="pp-note">{purpose === 'ruthu' ? 'அந்தப் பெண்ணின் நட்சத்திரம் / பெயரை மேலே "யாருக்கு?" பகுதியில் கொடுக்கவும்.' : 'பட்சி: மேலே "யாருக்கு?" பகுதியில் உள்ளவர்.'} வினாடி = அந்த ஜாமத்தின் சூக்கும அந்தர எண் (1–5).</p>
      </div>

      {b == null ? <div className="pp-card pp-empty">பட்சி கண்டறிய மேலே நட்சத்திரம் / பெயர் கொடுக்கவும்.</div>
        : !m ? <div className="pp-card pp-empty">கணிக்கிறது…</div> : (
          <>
            <Moment purpose={purpose} m={m} b={b} T={T} pk={m.mode[0]} />
            {wins.length > 0 && (
              <div className="pp-card">
                <h3>✨ அன்று இந்தக் காரியத்துக்கு நல்ல நேரங்கள் <small>{WD[day.weekday]} · {fmtDay(day.sunrise, day.zone)} உதயம் முதல்</small></h3>
                <ol className="pp-goods">
                  {wins.map((w) => (
                    <li key={w.start} className={w.main === 'A' ? 't0' : 't3'}>
                      <button type="button" className="pp-link" onClick={() => setDt(toInput(new Date(Date.parse(w.start) + 60000)))}><b>{T(w.start)} – {T(w.end)}</b></button>
                      <span>{w.half === 'day' ? 'பகல்' : 'இரவு'} {w.j}ம் ஜாமம்</span>
                      <span><Act a={w.main} />{w.vinadi && <> · {w.vinadi}ம் வினாடி</>}</span>
                      {w.note && <small>{w.note}</small>}
                    </li>
                  ))}
                </ol>
                <p className="pp-note">நேரத்தைத் தொட்டால் அதன் முழுப் பலன் மேலே வரும்.</p>
              </div>
            )}
          </>
        )}
    </>
  )
}

function Moment({ purpose, m, b, T, pk }) {
  const { main, vinadi, sub, at } = m
  const strongA = m.others.filter((o) => o.act === 'A')
  const strongAU = m.others
  const relLines = (list, friend, enemy) => list.map((o) => (
    <li key={o.bird}><Bird b={o.bird} small /> <Act a={o.act} /> <Rel r={o.rel} /> – {o.rel === 'friend' ? friend : enemy}</li>
  ))
  let body = null, verdict = null
  if (purpose === 'yatra') {
    const Y = YATRA[main]
    const yl = main === 'A' ? [] : main === 'S' ? strongAU : strongA
    const enemyA = strongA.some((o) => o.rel === 'enemy'), friendA = strongA.some((o) => o.rel === 'friend')
    verdict = main === 'A' || (main === 'U' && !enemyA) ? 'good' : main === 'N' && friendA && !enemyA ? 'mid' : 'bad'
    body = (
      <>
        <p>{Y.text}</p>
        {yl.length > 0 && <ul className="pp-rels">{relLines(yl, Y.friend || 'பலனில் மாற்றம் இல்லை.', Y.enemy || 'பலனில் மாற்றம் இல்லை.')}</ul>}
        {'AU'.includes(main) && <p className="pp-note">செல்லும் / அமரும் திசை: உங்கள் பட்சியின் திசை <b>{DIRECTION[pk][b]}</b> {pg(64)}; இப்போதைய தொழில் திசை <b>{ACT_DIR[pk][b][main]}</b> · நல்லவை {goodDirs(pk, b).join(', ')} · தவிர்க்க {badDirs(pk, b).join(', ')} {pg(220)}.</p>}
        <p className="pp-src">{pg('281–286')}</p>
      </>
    )
  } else if (purpose === 'pini') {
    const P = PINI[main]
    verdict = P.grade === 'U' ? 'good' : P.grade === 'M' ? 'mid' : 'bad'
    const rels = strongAU
    body = (
      <>
        <p><b>பொதுவாக:</b> {P.general} <b>இந்த வினாடிக்கு:</b> {P.vinadi[vinadi - 1]}. <span className="pp-sub">(போகர் கணக்கு – பொது எல்லை {PINI_SPAN[main]})</span></p>
        <p><b>தத்துவம்:</b> {P.element}</p>
        <p><b>வழிபாடு:</b> {P.god}</p>
        {rels.some((o) => o.rel === 'enemy') && <p className="pp-warn">⚠️ {PINI_REL.enemy}</p>}
        {rels.some((o) => o.rel === 'friend') && <p className="pp-ok">🙂 {PINI_REL.friend}</p>}
        <p className="pp-warn">🩺 {PINI_NOTE}</p>
        <p className="pp-src">{pg('291–308')}</p>
      </>
    )
  } else if (purpose === 'manai') {
    const r = 'UAN'.includes(main) ? MANAI[main][vinadi - 1] : ['A', MANAI.T]
    verdict = r[0] === 'U' ? 'good' : r[0] === 'M' ? 'mid' : 'bad'
    body = <><p>{r[1]}</p><p className="pp-src">{pg('289–290')} – மனை கோலுதல் (அடிக்கல்), புதுமனை புகுதல் இரண்டுக்கும்.</p></>
  } else if (purpose === 'pathavi') {
    const t = 'AU'.includes(main) ? PATHAVI[main][vinadi - 1] : main === 'N' ? PATHAVI.N : PATHAVI.T
    verdict = 'AU'.includes(main) && vinadi <= (main === 'A' ? 3 : 2) ? 'good' : 'AU'.includes(main) && vinadi < 5 ? 'mid' : 'bad'
    body = <><p>{t}</p><p className="pp-src">{pg('286–288')} – நூலின் முடிசூட்டுப் படலம்; இன்று பதவியேற்பு, பொறுப்பேற்பு, பதவிப் பிரமாணம்.</p></>
  } else if (purpose === 'ruthu') {
    const R = RUTHU[main]
    verdict = 'AU'.includes(main) ? 'good' : main === 'N' ? 'mid' : 'bad'
    const rels = main === 'N' ? strongAU : main === 'A' ? m.others.filter((o) => o.act === 'U') : strongA
    body = (
      <>
        <p>{R.text}</p>
        {rels.length > 0 && <ul className="pp-rels">{relLines(rels, R.friend, R.enemy)}</ul>}
        <p className="pp-note">{RUTHU_IDEAL}</p>
        <p className="pp-src">{pg('270–278')} – மணவாழ்வு, மக்கட்பேறு, சுகம் பற்றி மட்டும்.</p>
      </>
    )
  } else {
    verdict = 'AU'.includes(main) ? 'good' : 'bad'
    body = 'AU'.includes(main)
      ? <><p>தன் பட்சி {ACT_NAME[main]}ல் – இவை நன்றாக முடியும்:</p><ul className="pp-chips">{NALAM_GOOD.map((x) => <li key={x}>{x}</li>)}</ul><p className="pp-src">{pg('278–280')}</p></>
      : <><p>{NALAM_BAD}</p><p className="pp-src">{pg(278)}</p></>
  }
  const VERDICT = { good: '✅ நல்ல நேரம்', mid: '⚖️ மத்திமம்', bad: '⛔ தவிர்க்கவும்' }
  return (
    <div className={`pp-card pp-moment v-${verdict}`}>
      <p className="pp-eyebrow">{at.half.half === 'day' ? 'பகல்' : 'இரவு'} {m.j}ம் ஜாமம் ({T(at.jaamam.start)} – {T(at.jaamam.end)}) · {pk === 'P' ? 'வளர்பிறை' : 'தேய்பிறை'}</p>
      <div className="pp-now-main">
        <div><small>{BIRDS[b]} தொழில்</small><Act a={main} /></div>
        <div><small>வினாடி</small><b>{vinadi}ம் வினாடி</b><span className="pp-sub">{T(sub.start)} – {T(sub.end)}</span></div>
        <div><small>அந்தரம்</small><span><Act a={sub.act} /> <Grade g={sub.grade} /></span></div>
        <div><small>முடிவு</small><b className="pp-verdict-tag">{VERDICT[verdict]}</b></div>
      </div>
      <div className="pp-palan">{body}</div>
      {m.others.length > 0 && <p className="pp-note">அப்போது அரசு / ஊணில் உள்ள மற்ற பட்சிகள்: {m.others.map((o) => <span key={o.bird}><Bird b={o.bird} small /> <Act a={o.act} /> <Rel r={o.rel} /> </span>)}</p>}
    </div>
  )
}

/* ───────────────────────── நூல் குறிப்பு ───────────────────────── */

export function BookView() {
  return (
    <>
      <div className="pp-card">
        <h3>✅ நலம் – தீங்கு {pg('278–279')}</h3>
        <p>தன் பட்சி <Act a="U" /> / <Act a="A" /> செய்யும்போது தொடங்க நல்லவை:</p>
        <ul className="pp-chips">{NALAM_GOOD.map((x) => <li key={x}>{x}</li>)}</ul>
        <p className="pp-warn">{NALAM_BAD}</p>
      </div>
      <div className="pp-card">
        <h3>🗓️ முகூர்த்தம் {pg('279–280')} · 🏆 வெற்றி தோல்வி {pg('280–281')}</h3>
        <ul className="pp-rules">{[...MUHURTHA_USES, ...VETRI].map((x) => <li key={x}>{x}</li>)}</ul>
      </div>
      <div className="pp-card">
        <h3>🧳 பயணம் தொடங்கும் நேரம் {pg('281–286')}</h3>
        <ul className="pp-acts">{ACTS.map((a) => <li key={a}><Act a={a} /> {YATRA[a].text}{YATRA[a].enemy && <em className="pp-sub"> {YATRA[a].enemy}</em>}</li>)}</ul>
      </div>
      <div className="pp-card">
        <h3>🏠 மனை கோலுதல் / புதுமனை புகுதல் {pg('289–290')}</h3>
        <div className="pp-scroll">
          <table className="pp-tbl">
            <thead><tr><th>தொழில்</th>{[1, 2, 3, 4, 5].map((v) => <th key={v}>{v}ம் வினாடி</th>)}</tr></thead>
            <tbody>
              {'AUN'.split('').map((a) => <tr key={a}><th><Act a={a} /></th>{MANAI[a].map(([g, t]) => <td key={t} className={`g-${g}`}><Grade g={g} /><small>{t}</small></td>)}</tr>)}
              <tr><th><Act a="T" /> <Act a="S" /></th><td colSpan={5} className="g-A">{MANAI.T}</td></tr>
            </tbody>
          </table>
        </div>
      </div>
      <div className="pp-card">
        <h3>🩺 பிணி – நோய் தொடங்கிய நேரம் {pg('291–308')}</h3>
        <div className="pp-scroll">
          <table className="pp-tbl">
            <thead><tr><th>தொழில்</th><th>பொதுவாக</th><th>வினாடி 1–5</th><th>வழிபாடு</th></tr></thead>
            <tbody>
              {ACTS.map((a) => <tr key={a}><th><Act a={a} /></th><td>{PINI[a].general}</td><td>{PINI[a].vinadi.map((v) => v.replace('சுமார் ', '')).join(' · ')}</td><td>{PINI[a].god}</td></tr>)}
            </tbody>
          </table>
        </div>
        <p className="pp-note">{PINI_REL.enemy} {PINI_REL.friend}</p>
        <p className="pp-warn">🩺 {PINI_NOTE}</p>
      </div>
      <div className="pp-card">
        <h3>🙏 பீடை நிவாரணம் {pg('309–321')}</h3>
        <ul className="pp-rules">{PEEDAI.map((x) => <li key={x}>{x}</li>)}</ul>
      </div>
      <div className="pp-card">
        <h3>🕉️ ஞான சுருக்கம் {pg('477–486')}</h3>
        <ul className="pp-rules">{GNANA.map(([k, t]) => <li key={k}><b>{k}:</b> {t}</li>)}</ul>
      </div>
      <details className="pp-card pp-more">
        <summary>🧘 குண்டலி வாசியோகம் – ஏழு ஆதாரச் சக்கரங்கள் {pg('357–381')}</summary>
        <div className="pp-scroll">
          <table className="pp-tbl">
            <thead><tr><th>சக்கரம்</th><th>இடம்</th><th>தத்துவம்</th><th>இதழ்</th><th>எழுத்து</th><th>தெய்வம்</th></tr></thead>
            <tbody>{KUNDALI.map((r) => <tr key={r[0]}>{r.map((c, i) => (i ? <td key={i}>{c}</td> : <th key={i}>{c}</th>))}</tr>)}</tbody>
          </table>
        </div>
        <p className="pp-note">{KUNDALI_NOTE}</p>
      </details>
      <p className="pp-note pp-pad">சாந்தி, மூலிகை, அட்டகன்ம அட்டவணைகள், வர்ணப் பட்சி – “🗝️ சாதகம்”; ஆயுள் கணக்கு, ஜாதகப்பட்சி பொருத்தம் – “👶 ஜாதகம்”; சிந்தனைப் படலம் – “💭 சிந்தனை”; அமுத நிலை – “🌙 அமுத நிலை”; ஆரூட வினாடிப் பலன், காயம் / அங்கம் / தொடுகுறி, சில்லறை விஷயங்கள் – “🔮 ஆரூடம்”. பிறருக்குத் தீங்கு செய்யும் பகுதிகள் மட்டும் சேர்க்கப்படவில்லை.</p>
    </>
  )
}

