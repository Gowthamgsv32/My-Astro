// பஞ்சபட்சி phase 3: ஆரூடம், யோனி and the பொதுப்படலம் காரகங்கள் card. Kept apart from the rest of the app.
import { useEffect, useMemo, useState } from 'react'
import { pakshiDay, signs } from '../lib/astro.js'
import { fmtTime } from '../lib/when.js'
import { BIRDS, FRIENDS, VOWEL_BIRD } from '../lib/pakshi/data.js'
import { dayPlan, locate, momentFor, vowelGroup } from '../lib/pakshi/calc.js'
import {
  ACT_DIR, AKSHARA, AKSHARA_COL, ARU_CHILD, ARU_GRADE, ARU_KARAKA, ARU_LOST, ARU_LOST_A, ARU_NOTE_A_U, ARU_PALAN,
  ARU_TRAVEL, ARU_TYPES, ARU_WHERE, BHUTA, COLOUR_PA, DMJ, GENDER, HOSTILE_MONTHS, LAGNA_BIRD, PANCHA_LETTER, PLANETS,
  POTHU_RULES, TAMIL_MONTH, TASTE, YONI, YONI_BIRD, YONI_DIR, YONI_HEAD, YONI_ICON, YONI_PLANET, badDirs, goodDirs,
  yoniByLetter, yoniByName, yoniEnemy, yoniPairWinner,
} from '../lib/pakshi/karaka.js'
import { Act, Bird, Grade, Rel, pg } from './pakshiUi.jsx'
import { AruKurippuCard, AruVinadiCard } from './PakshiAruVinadi.jsx'

const ACTS = 'UNATS'.split('')
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* private */ } }
const z = (n) => String(n).padStart(2, '0')
const toInput = (d) => `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`
const PK = { P: 'வளர்பிறை', A: 'தேய்பிறை' }

/* ───────────────────────── காரகங்கள் ───────────────────────── */

/** The பொதுப்படலம் karakas of one bird, by its birth paksha, with directions and hostile months. */
export function KarakaCard({ b, pk, nowPk, chart, month }) {
  const dpk = nowPk || pk
  const col = AKSHARA_COL[pk][b]
  const dir = ACT_DIR[dpk][b]
  const hostile = HOSTILE_MONTHS[b]
  const lb = chart && Number.isInteger(chart.ascSign) ? LAGNA_BIRD[chart.ascSign] : null
  const rows = [
    ['பூதம்', BHUTA[pk][b], 195], ['நிறம்', COLOUR_PA[pk][b], 196], ['ஆண் / பெண்', GENDER[b], 198], ['சுவை', TASTE[b], 199],
    ['தாது / மூலம் / சீவன்', DMJ[pk][b], 199], ['கிரகங்கள்', PLANETS[pk][b], 201], ['உயிர் எழுத்து · ஐந்தெழுத்து', `${AKSHARA.letter[col]} · ${PANCHA_LETTER[pk][b]}`, '205–216'],
    ['தெய்வம் · சக்தி', `${AKSHARA.deity[col]} · ${AKSHARA.shakti[col]}`, '205–216'], ['உலோகம் · ரத்தினம்', `${AKSHARA.metal[col]} · ${AKSHARA.gem[col]}`, '205–216'],
    ['மரம்', AKSHARA.tree[col], '205–216'], ['தலம்', AKSHARA.sthalam[col], '205–216'], ['விரல்', AKSHARA.finger[col], '205–216'],
  ]
  return (
    <div className="pp-card pp-karaka">
      <h3>🧭 {BIRDS[b]} – காரகங்களும் திசைகளும் <small>{PK[pk]} பிறப்பு</small></h3>
      <div className="pp-facts">
        {rows.map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}
        {lb != null && <div><span>லக்னப் பட்சி ({signs[chart.ascSign]})</span><b>{BIRDS[lb]}</b></div>}
      </div>
      <p className="pp-src">{pg('195–202')} {pg('205–217')} – பொதுப்படலம்; வர்ணப் பட்சி “🗝️ சாதகம்” பகுதியில்.</p>
      <h4>தொழில் வாரியாகத் திசை – இப்போதைய {PK[dpk]} {pg(220)}</h4>
      <ul className="pp-dirs">
        {ACTS.map((a) => <li key={a} className={`a-${a}`}><Act a={a} /> <b>{dir[a]}</b></li>)}
      </ul>
      <p className="pp-note">பயணம் / அமரும் திசை: <b>{goodDirs(dpk, b).join(', ')}</b> நல்லது; <b>{badDirs(dpk, b).join(', ')}</b> தவிர்க்கவும் {pg(219)}.</p>
      <p className={hostile.includes(month) ? 'pp-warn' : 'pp-note'}>
        பகை மாதங்கள் {pg(218)}: <b>{hostile.length ? hostile.map((m) => TAMIL_MONTH[m]).join(', ') : 'இல்லை'}</b>
        {hostile.includes(month) && <> – இப்போது {TAMIL_MONTH[month]}; புதிய முக்கியக் காரியங்களைத் தள்ளி வைக்கவும்.</>}
      </p>
      <details className="pp-more">
        <summary>📖 பொதுப்படலம் – நடத்தை விதிகள்</summary>
        <ul className="pp-rules">{POTHU_RULES.map(([p, t]) => <li key={t}>{t} {pg(p)}</li>)}</ul>
      </details>
    </div>
  )
}

/* ───────────────────────── ஆரூடம் ───────────────────────── */

const ARU_KEY = 'pp.aroodam'

export function AroodamView({ loc }) {
  const [inp, setInp] = useState(() => read(ARU_KEY, { word: '', type: 'general' }))
  const set = (p) => setInp((o) => { const n = { ...o, ...p }; save(ARU_KEY, n); return n })
  const [dt, setDt] = useState(() => toInput(new Date()))
  const [day, setDay] = useState(null)
  const when = useMemo(() => new Date(dt), [dt])
  useEffect(() => {
    if (Number.isNaN(when.getTime())) return undefined
    let live = true
    pakshiDay(loc, when).then((d) => live && setDay(d)).catch(() => live && setDay(null))
    return () => { live = false }
  }, [loc, when])
  const v = vowelGroup(inp.word)
  const at0 = day ? locate(dayPlan(day, 0), when) : null
  const pk = at0 ? at0.half.mode[0] : null
  const b = pk && v != null ? VOWEL_BIRD[pk][v] : null
  const m = useMemo(() => (b != null && day ? momentFor(dayPlan(day, b), day.weekday, when) : null), [b, day, when])
  const T = (iso) => fmtTime(iso, day?.zone)

  return (
    <>
      <div className="pp-card">
        <h3>🔮 ஆரூடம் – கேள்வி கேட்கும் நேரத்தின் பட்சி</h3>
        <p className="pp-note">கேள்வி கேட்பவர் முதலில் சொல்லும் சொல்லின் முதல் எழுத்தே பட்சி; அந்த நேரத்தில் அது செய்யும் தொழிலும் அந்தரமும் கொண்டு பலன் {pg('387–389')}.</p>
        <div className="pp-row">
          <label>முதல் சொல் (தமிழில்)
            <input value={inp.word} placeholder="எ.கா. கல்யாணம்" onChange={(e) => set({ word: e.target.value })} />
          </label>
          <label>கேட்ட நேரம்
            <input type="datetime-local" value={dt} onChange={(e) => e.target.value && setDt(e.target.value)} />
          </label>
        </div>
        <div className="pp-seg pp-purpose" role="group" aria-label="கேள்வி வகை">
          {ARU_TYPES.map(([k, l]) => <button key={k} type="button" className={inp.type === k ? 'on' : ''} onClick={() => set({ type: k })}>{l}</button>)}
        </div>
        <p><button type="button" className="pp-link" onClick={() => setDt(toInput(new Date()))}>⏱️ இப்போதைய நேரத்துக்கு மாற்று</button></p>
      </div>
      {!inp.word.trim() ? <div className="pp-card pp-empty">கேள்வியின் முதல் சொல்லைக் கொடுக்கவும்.</div>
        : v == null ? <div className="pp-card pp-empty">தமிழ் எழுத்தில் கொடுக்கவும் (எ.கா. “வேலை”, “பணம்”).</div>
          : !m ? <div className="pp-card pp-empty">கணிக்கிறது…</div>
            : <AroodamResult m={m} b={b} pk={pk} type={inp.type} T={T} letter={AKSHARA.letter[v]} v={v} day={day} when={when} />}
    </>
  )
}

function AroodamResult({ m, b, pk, type, T, letter, v, day, when }) {
  const { main, vinadi, sub, at } = m
  const grade = ARU_GRADE[pk][main]
  const friendsUp = m.others.filter((o) => o.rel === 'friend'), enemiesUp = m.others.filter((o) => o.rel === 'enemy')
  const K = Object.fromEntries(ARU_KARAKA.map(([k, vals]) => [k, vals[b]]))
  let answer
  if (type === 'lost') {
    answer = (
      <>
        <p><b>இருக்கும் இடம்:</b> {ARU_LOST[main]} {main === 'A' && ARU_LOST_A[b] && <>({ARU_LOST_A[b]})</>}</p>
        <p><b>குறிப்பு:</b> {ARU_WHERE[b]} · ஒளித்த இடம்: {K['ஒளித்த இடம்']} · வடிவம்: {K['வடிவம்']} · உலோகம்: {K['உலோகம்']}</p>
        <p className="pp-src">{pg('420–421')} {pg('423–426')}</p>
      </>
    )
  } else if (type === 'child') {
    answer = <><p><b>{main === 'S' ? `${GENDER[b] === 'ஆண்' ? 'ஆண்' : 'பெண்'} குழந்தை (சாவு தொழிலில் – பட்சியின் பாலால்)` : ARU_CHILD[main]}</b></p><p className="pp-src">{pg(421)} – இது ஆரூடக் குறிப்பு மட்டுமே.</p></>
  } else if (type === 'travel') {
    answer = <><p><b>{ARU_TRAVEL[b]}</b></p><p>{ARU_PALAN[pk][main]}</p><p className="pp-src">{pg(422)}</p></>
  } else if (type === 'time') {
    answer = <><p>காரியம் குறிப்பது: <b>{K['காலம்']}</b> · கெடு சுமார் <b>{K['கெடு (நாள்)']} நாள்</b></p><p className="pp-src">{pg('422–423')}</p></>
  } else {
    answer = (
      <>
        <p>{ARU_PALAN[pk][main]}</p>
        {pk === 'A' && main === 'U' && <p className="pp-note">{ARU_NOTE_A_U}</p>}
        <p className="pp-src">{pg(pk === 'P' ? '389–392' : '390–394')} {pg(421)}</p>
      </>
    )
  }
  const VERDICT = { good: '✅ சாதகம்', mid: '⚖️ மத்திமம்', bad: '⛔ பாதகம்' }
  return (
    <>
      <div className={`pp-card pp-moment v-${grade}`}>
        <p className="pp-eyebrow">{at.half.half === 'day' ? 'பகல்' : 'இரவு'} {m.j}ம் ஜாமம் ({T(at.jaamam.start)} – {T(at.jaamam.end)}) · {PK[pk]}</p>
        <div className="pp-now-main">
          <div><small>ஆரூடப் பட்சி (“{letter}” வர்க்கம்)</small><Bird b={b} /></div>
          <div><small>தொழில் · வினாடி</small><span><Act a={main} /> · <b>{vinadi}ம்</b></span><span className="pp-sub">{T(sub.start)} – {T(sub.end)}</span></div>
          <div><small>அந்தரம்</small><span><Act a={sub.act} /> <Grade g={sub.grade} /></span></div>
          <div><small>முடிவு</small><b className="pp-verdict-tag">{VERDICT[grade]}</b></div>
        </div>
        <div className={`pp-palan a-${main}`}>{answer}</div>
        {(friendsUp.length > 0 || enemiesUp.length > 0) && (
          <ul className="pp-rels">
            {[...friendsUp, ...enemiesUp].map((o) => <li key={o.bird}><Bird b={o.bird} small /> <Act a={o.act} /> <Rel r={o.rel} /> – {o.rel === 'friend' ? 'நட்புப் பட்சி வலுவில்: காரியத்துக்குத் துணை.' : 'பகைப் பட்சி வலுவில்: தடை / தாமதம் வரலாம்.'}</li>)}
          </ul>
        )}
        <p className="pp-note">நட்புப் பட்சிகள் ({PK[pk]}): {FRIENDS[pk][b].map((x) => BIRDS[x]).join(', ')} {pg(389)}</p>
      </div>
      <AruVinadiCard pk={pk} main={main} sub={sub.act} />
      <AruKurippuCard b={b} pk={pk} main={main} vowel={v} day={day} when={when} />
      <details className="pp-card pp-more">
        <summary>📜 {BIRDS[b]} – ஆரூடக் காரகங்கள்</summary>
        <div className="pp-facts">{ARU_KARAKA.map(([k, vals]) => <div key={k}><span>{k}</span><b>{vals[b]}</b></div>)}</div>
        <p className="pp-src">{pg(388)} {pg('422–428')} – நூலின் அட்டவணையும் பாடல்களும் சில இடங்களில் மாறுபடுகின்றன; இங்கே பாடல்களின்படி.</p>
      </details>
      <details className="pp-card pp-more">
        <summary>📖 ஐந்து தொழிலுக்கும் ஆரூடப் பலன் ({PK[pk]})</summary>
        <ul className="pp-acts">{ACTS.map((a) => <li key={a}><Act a={a} /> {ARU_PALAN[pk][a]}</li>)}</ul>
      </details>
    </>
  )
}

/* ───────────────────────── யோனி ───────────────────────── */

const YONI_KEY = 'pp.yoni'

function YoniOf({ name, label }) {
  const L = yoniByLetter(name), N = yoniByName(name)
  if (L == null || !N) return <div className="pp-yoni-one"><small>{label}</small><span className="pp-note">பெயர் கொடுக்கவும்</span></div>
  return (
    <div className="pp-yoni-one">
      <small>{label}</small>
      <b>{YONI_ICON[N.own]} {YONI[N.own]}</b>
      <span>{N.n} எழுத்து · வலு {N.power}{N.enemy != null && <> · பகை யோனி {YONI[N.enemy]}</>}</span>
      <span className="pp-sub">முதல் எழுத்து வழி: {YONI_ICON[L]} {YONI[L]} ({YONI_HEAD[L]} வர்க்கம்)</span>
    </div>
  )
}

export function YoniView({ month }) {
  const [inp, setInp] = useState(() => read(YONI_KEY, { a: '', b: '' }))
  const set = (p) => setInp((o) => { const n = { ...o, ...p }; save(YONI_KEY, n); return n })
  const A = yoniByName(inp.a), B = yoniByName(inp.b)
  const La = yoniByLetter(inp.a), Lb = yoniByLetter(inp.b)
  const pair = La != null && Lb != null ? yoniPairWinner(La, Lb, month) : null
  return (
    <>
      <div className="pp-card">
        <h3>🐾 யோனி – இருவரில் யார் வலு? {pg('228–237')}</h3>
        <p className="pp-note">இது திருமணப் பொருத்த யோனி அல்ல – பஞ்சபட்சி நூலின் பெயர் எழுத்து யோனி. பெயர்களைத் தமிழில் முழுமையாகக் கொடுக்கவும்.</p>
        <div className="pp-row">
          <label>உங்கள் பெயர்<input value={inp.a} placeholder="எ.கா. கணபதி" onChange={(e) => set({ a: e.target.value })} /></label>
          <label>மற்றவர் பெயர்<input value={inp.b} placeholder="எ.கா. இராமச்சந்திரன்" onChange={(e) => set({ b: e.target.value })} /></label>
        </div>
        <div className="pp-pair">
          <YoniOf name={inp.a} label="நீங்கள்" />
          <div className={`pp-relbig ${A && B ? (A.power > B.power ? 'r-friend' : A.power < B.power ? 'r-enemy' : '') : ''}`}>
            {A && B ? (A.power > B.power ? 'நீங்கள் வலு' : A.power < B.power ? 'அவர் வலு' : 'சம வலு') : 'vs'}
          </div>
          <YoniOf name={inp.b} label="மற்றவர்" />
        </div>
        {A && B && (
          <p className="pp-verdict">
            எழுத்து எண்ணிக்கை × 10 ÷ 8 மீதி (0 = 8): நீங்கள் <b>{A.power}</b>, அவர் <b>{B.power}</b> – {A.power === B.power ? 'இருவரும் சமம்' : `${A.power > B.power ? 'உங்கள்' : 'அவர்'} கை ஓங்கும்`} {pg(236)}.
            {A.enemy === B.own && <> அவர் யோனி உங்களுக்குப் <b>பகை யோனி</b>.</>}
            {B.enemy === A.own && <> உங்கள் யோனி அவருக்குப் <b>பகை யோனி</b>.</>}
          </p>
        )}
        {pair != null && (
          <p className="pp-warn">முதல் எழுத்து வழி இருவரும் நேர் எதிர் யோனிகள் ({YONI[La]} – {YONI[Lb]}): {month != null && <>{TAMIL_MONTH[month]} மாதத்தில் </>}<b>{YONI[pair]}</b> வெல்லும் {pg('233–235')}.</p>
        )}
        <p className="pp-src">பெயர் முறை: மெய் எழுத்து (புள்ளி எழுத்து) தவிர்த்து எண்ணி × 7 ÷ 8 – மீதி = தன் யோனி, ஈவு = பகை யோனி (கருடன் முதல் எண்ண). முதல் எழுத்து வர்க்கம் (க ங → க; ச ஞ ட ண → ச; ம ய ர ல → ம; வ ழ ள ற ன → வ) அட்டவணையிலிருந்து எங்கள் விளக்கம்.</p>
      </div>
      <details className="pp-card pp-more">
        <summary>📜 எட்டு யோனி அட்டவணை</summary>
        <div className="pp-scroll">
          <table className="pp-tbl">
            <thead><tr><th>யோனி</th><th>எழுத்து</th><th>திசை</th><th>கிரகம்</th><th>வளர்பிறை</th><th>தேய்பிறை</th><th>பகை</th></tr></thead>
            <tbody>
              {YONI.map((y, i) => <tr key={y}><th>{YONI_ICON[i]} {y}</th><td>{YONI_HEAD[i]}</td><td>{YONI_DIR[i]}</td><td>{YONI_PLANET[i]}</td><td>{BIRDS[YONI_BIRD.P[i]]}</td><td>{BIRDS[YONI_BIRD.A[i]]}</td><td>{YONI[yoniEnemy(i)]}</td></tr>)}
            </tbody>
          </table>
        </div>
        <p className="pp-note">பொதுவாக கருடன் பாம்பையும், பூனை எலியையும், சிங்கம் யானையையும், நாய் முயலையும் வெல்லும். ஆனால் சித்திரை–ஆனியில் எலி, ஆடி–புரட்டாசியில் முயல், ஐப்பசி–மார்கழியில் யானை, தை–பங்குனியில் பாம்பு வெல்லும் {pg('233–235')}.</p>
      </details>
    </>
  )
}

