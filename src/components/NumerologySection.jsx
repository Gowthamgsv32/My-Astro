import { useMemo, useState } from 'react'
import {
  ADOPT, COMPOUND, FAMOUS_STUDY, LOTTERY_NOTES, NAME_EXAMPLES, NUM_FAMOUS, NUM_LOTTERY, NUM_RACE, RACE_NOTES, EXAM_NOTE, HORA_NAME, HORA_USE, NUM_CAREER, NUM_DAY, NUM_EXAM, NUM_FRIENDS, NUM_GENDER, NUM_HEALTH_MIND, NUM_INCOME, NUM_INFO,
  NUM_PLACE, NUM_PLANET, NUM_ROLE, NUM_SOURCE, NUM_SPEECH, NUM_VEHICLE, NUM_ZERO, PLACE_NOTES, REL_TA, REL_TONE, TAMIL_MONTHS, VEHICLE_NOTES,
  chakraFor, destinyNumber, pyramid, lotteryPlan, ticketRoot, LOTTO_KINDS, TICKET_RE, horaClock, hourLabel, lottoExamples, initialSuggestions, judge, nameNumber, numerology, periodMatch, reduce, relation, sunPeriod, thirdHarmony,
} from '../lib/numerology.js'
import { RxAdd } from './RxSection.jsx'
import LottoPakshi from './LottoPakshi.jsx'

const WD = ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி']
const SYS = [['cheiro', 'சீரோ (ஆங்கில எழுத்து)'], ['tamil', 'தமிழ் எழுத்து முறை'], ['pyth', 'பித்தகோரஸ் (ஒப்பிட)']]
const Lock = () => <span className="nt-lock">🔒 ஜோதிடருக்கு மட்டும்</span>
const Num = ({ n, label, sub }) => <div className="num-chip"><b>{n}</b><span>{label}</span>{sub && <small>{sub}</small>}</div>
const Tone = ({ j }) => j?.t ? <p className={`num-verdict nt-${j.tone}`}>{j.tone === 'good' ? '✅' : j.tone === 'warn' ? '⚠️' : 'ℹ️'} {j.t}</p> : null
const Grid3 = ({ g, cls = '' }) => <table className={'num-chakra ' + cls}><tbody>{g.map((r, i) => <tr key={i}>{r.map((v, k) => <td key={k}>{v}</td>)}</tr>)}</tbody></table>

/** எண் சரிபார்ப்பு: பெயர் அல்லது எண் → மூல எண். */
function valueOf(text) {
  const t = (text || '').trim()
  if (!t) return null
  if (/^[\d\s/.-]+$/.test(t)) { const total = t.replace(/\D/g, '').split('').reduce((a, d) => a + +d, 0); return { total, num: reduce(total), how: 'இலக்கக் கூட்டு' } }
  const isTa = /[\u0B80-\u0BFF]/.test(t)
  const nn = nameNumber(t, isTa ? 'tamil' : 'cheiro')
  const digits = t.replace(/\D/g, '').split('').reduce((a, d) => a + +d, 0)
  const total = nn.total + digits
  return { total, num: reduce(total), how: isTa ? 'தமிழ் எழுத்து முறை' : 'சீரோ எழுத்து மதிப்பு' + (digits ? ' + இலக்கங்கள்' : '') }
}

/** ஊர் / வீடு / வாகனம்: பிறவி எண் பட்டியல் முதலில், பிறகு விதி எண் இசைவு. */
function placeVerdict(ok, num, birth, destiny, what) {
  if (birth === 5 && (num === 4 || num === 8)) return { tone: 'warn', t: `5-ம் எண்காரருக்கு 4, 8 தவிர எல்லாம் ஒத்துவரும் – இந்த ${what} (${num}) தவிர்க்கவும்` }
  if (birth === 8 && num === 8) return { tone: 'info', t: '8 ஏற்றதாக இருந்தாலும் நிம்மதி குறைவு – 1, 3, 5, 6 நல்லது' }
  if (ok.includes(num)) return { tone: 'good', t: `${birth}-ம் எண்காரருக்கு ஏற்ற ${what} (${num})` }
  const j = judge(num, birth, destiny)
  return j.tone === 'good' ? { tone: 'info', t: `பிறவி எண் பட்டியலில் இல்லை; ஆனால் ${j.t}` } : j
}

/** எண் கணிதம் (சீரோ முறை): பிறவி எண், விதி எண், பெயர் எண், ஆண்டு / நாள் எண், பொருத்தம், ஓரை, சக்கரம். */
export default function NumerologySection({ chart }) {
  const r = useMemo(() => numerology(chart), [chart])
  const [name, setName] = useState(chart?.name || '')
  const [sys, setSys] = useState('cheiro')
  const [chk, setChk] = useState({ kind: 'house', text: '' })
  const [pt, setPt] = useState({ date: '', name: '' })
  const [tk, setTk] = useState('')
  const [lk, setLkRaw] = useState(() => { try { return LOTTO_KINDS[localStorage.getItem('lt-kind')] ? localStorage.getItem('lt-kind') : 'kerala' } catch { return 'kerala' } })
  const setLk = (k) => { setLkRaw(k); try { localStorage.setItem('lt-kind', k) } catch { /* ignore */ } }
  const lp = useMemo(() => (r ? lotteryPlan(r) : null), [r])
  if (!r) return null
  const { birth, destiny, dest, period, b } = r
  const info = NUM_INFO[birth]
  const dInfo = NUM_INFO[destiny]
  const nn = nameNumber(name, sys)
  const nj = judge(nn.num, birth, destiny)
  const sugg = sys === 'cheiro' && nn.total && nj.tone !== 'good' ? initialSuggestions(nn.total, birth, destiny) : []
  const cv = valueOf(chk.text)
  const lottoGood = lp ? (lp.best.length ? lp.best : lp.okB) : []
  const TONE_ORDER = { good: 0, info: 1, warn: 2 }
  const tickets = [...new Set(((tk || '').toUpperCase().match(TICKET_RE) || []).map((x) => x.replace(/\s+/g, ' ').trim()))].slice(0, 40).map((text) => {
    const t = ticketRoot(text)
    const tone = lottoGood.includes(t.num) ? 'good' : lp.okB.includes(t.num) || lp.okD.includes(t.num) ? 'info' : 'warn'
    const say = tone === 'good' ? 'வாங்கலாம்' : tone === 'info' ? (lp.okB.includes(t.num) ? 'பிறவி எண்ணுக்கு' : 'விதி எண்ணுக்கு') : 'வேண்டாம்'
    return { text, ...t, tone, say }
  }).sort((x, y) => TONE_ORDER[x.tone] - TONE_ORDER[y.tone])
  const tCount = { good: tickets.filter((t) => t.tone === 'good').length, info: tickets.filter((t) => t.tone === 'info').length }
  const today0 = lp?.list[0] && lp.list[0].date.toDateString() === new Date().toDateString() ? lp.list[0] : null
  const nextBest = lp ? (lp.list.find((x) => x.stars >= 2 && x !== today0) || lp.list.find((x) => x !== today0)) : null
  const topDays = lp ? lp.list.filter((x) => x.stars >= 2).slice(0, 6) : []
  const fmtDay = (x) => `${x.d}/${x.m} ${x.wd}`
  const kind = LOTTO_KINDS[lk]
  const pkDays = (() => { const t = new Date(); t.setHours(0, 0, 0, 0); const out = [t]; for (const x of topDays) if (x.date.toDateString() !== t.toDateString()) out.push(x.date); return out.slice(0, 5) })()
  const drawOk = (wd) => kind.draws.filter((h) => horaClock(birth, wd).includes(h))
  const todayWd = new Date().getDay()
  const buyHours = r ? horaClock(birth, todayWd).filter((h) => h >= 6 && h <= 21) : []
  const lExamples = r ? lottoExamples(lk, lottoGood, birth === destiny ? [birth] : [birth, destiny], r.b.d * 1000003 + r.b.m * 7919 + r.b.y) : []
  const src = NUM_SOURCE
  const rxText = `அதிர்ஷ்ட எண் ${birth}${destiny !== birth ? ` / விதி எண் ${destiny}` : ''}; நல்ல கிழமை ${NUM_DAY[birth]}${NUM_DAY[destiny] !== NUM_DAY[birth] ? `, ${NUM_DAY[destiny]}` : ''}; நிறம்: ${info.colours}; கல்: ${info.gems}`

  // partner match
  let pm = null
  const pd = /^(\d{4})-(\d{2})-(\d{2})$/.exec(pt.date)
  if (pd || pt.name.trim()) {
    pm = { lines: [] }
    if (pd) {
      const [y, m, d] = [+pd[1], +pd[2], +pd[3]]
      const pb = reduce(d); const pdn = destinyNumber(d, m, y).num; const pp = sunPeriod(m, d)
      Object.assign(pm, { pb, pdn, pp })
      pm.lines.push(periodMatch(period, pp))
      for (const [a, bb, lbl] of [[birth, pb, 'பிறவி எண்'], [destiny, pdn, 'விதி எண்']]) {
        const r1 = relation(a, bb); const r2 = relation(bb, a)
        const tone = r1 === 'e' || r2 === 'e' ? 'warn' : (REL_TONE[r1] === 'good' || REL_TONE[r2] === 'good') ? 'good' : 'info'
        pm.lines.push({ tone, t: `${lbl}: ${a} ↔ ${bb} – இவருக்கு அவர் ${REL_TA[r1]}; அவருக்கு இவர் ${REL_TA[r2]}` })
      }
      if (thirdHarmony(birth, pb)) pm.lines.push({ tone: 'good', t: `மூன்றாம் எண் இசைவு (${birth} – ${pb}) – அனுபவத்தில் இனிய தாம்பத்தியப் பொருத்தம்` })
      if ([1, 4].includes(birth) && [1, 4].includes(pb)) pm.lines.push({ tone: 'good', t: '1, 4 இணை – ஒருவரையொருவர் ஈர்க்கும்' })
      if ([2, 7].includes(birth) && [2, 7].includes(pb)) pm.lines.push({ tone: 'good', t: '2, 7 இணை – ஒருவரையொருவர் ஈர்க்கும் (கடகம் / சிம்மக் காலமெனில் இன்னும் நெருக்கம்)' })
    }
    if (pt.name.trim()) {
      const pn = nameNumber(pt.name, /[\u0B80-\u0BFF]/.test(pt.name) ? 'tamil' : 'cheiro')
      pm.pn = pn.num
      if (pn.num && nn.num) {
        const r1 = relation(nn.num, pn.num)
        pm.lines.push({ tone: REL_TONE[r1], t: `பெயர் எண்: ${nn.num} ↔ ${pn.num} – ${REL_TA[r1]}` })
      }
      if (pn.num) pm.lines.push({ ...judge(pn.num, birth, destiny), t: `அவர் பெயர் எண் ${pn.num} இவருக்கு: ${judge(pn.num, birth, destiny).t}` })
    }
  }

  return (
    <section id="sec-num" className="result-block numerology">
      <h2 className="result-title">🔢 எண் கணிதம் (நியூமராலஜி)</h2>
      <p className="hint">பிறந்த தேதி, பெயர் இவற்றின் எண்கள் – சீரோ முறை. பிறந்த தேதியையும் விதி எண்ணையும் மாற்ற முடியாது; பெயர், வீடு, வாகனம், தொழில் பெயர், நாள் இவற்றை விதி எண்ணுக்கு இசைவாக அமைத்துக்கொள்ளலாம்.</p>

      <details id="num-main" className="nt-card" open>
        <summary><b>🔢 முக்கிய எண்கள்</b> – பிறவி {birth} · விதி {destiny}{nn.num ? ` · பெயர் ${nn.num}` : ''}</summary>
        <div className="num-chips">
          <Num n={birth} label="பிறவி எண்" sub={r.compound ? `${r.compound} → ${birth}` : NUM_PLANET[birth]} />
          <Num n={destiny} label="விதி (அதிர்ஷ்ட) எண்" sub={`${reduce(b.d)} + ${reduce(b.m)} + ${reduce(b.y)} = ${dest.total}`} />
          {nn.num > 0 && <Num n={nn.num} label="பெயர் எண்" sub={`${nn.total} (${SYS.find((s) => s[0] === sys)[1].split(' ')[0]})`} />}
          <Num n={r.yearNo} label={`${r.year} ஆண்டு எண்`} />
          <Num n={r.todayNo} label="இன்றைய எண்" />
        </div>
        <ul className="nt-list">
          <li>பிறவி எண் {birth} – {NUM_PLANET[birth]}; கிழமை {NUM_DAY[birth]}; இயல்பு {NUM_GENDER[birth]} எண். விதி எண் {destiny} – {NUM_PLANET[destiny]}, கிழமை {NUM_DAY[destiny]}.</li>
          <li>பிறந்த காலம்: {period.sign} காலப்பகுதி – எண் {period.num}{period.dir ? ` (${period.dir}க் குணம்)` : ''}, {period.el} தத்துவம். நேர்குணம் செயலில் வெளிப்படும்; எதிர்குணம் மனத்தில் மட்டும் இருக்கும், செயலில் வெளிப்படாது.</li>
          {relation(destiny, birth) === 'e' && <li className="nt-warn">பிறவி எண்ணும் விதி எண்ணும் பகை – உள் முரண்பாடு; விதி எண்ணுக்கு இசைவான பெயர், நாள் தேர்வு மிக அவசியம்.</li>}
          {r.zeroFlags.length > 0 && <li className="nt-info">0 (சூன்யம்) சக்தி: {r.zeroFlags.join(', ')} – அடிப்படை எண்ணின் சக்தி பத்து மடங்கு; திடீர் திருப்பங்கள் (கீழே 0 குறிப்பு).</li>}
          {r.edge && <li className="nt-info">நள்ளிரவுக்கு அருகில் பிறந்ததால் ({b.h} மணி) {r.edge} தேதியின் சில குணங்களும் கலந்திருக்கலாம். தேதி நள்ளிரவில் மாறும் (சூரிய உதயத்தில் அல்ல).</li>}
          {r.tamil && <li>தமிழ் முறை: {TAMIL_MONTHS[r.tamil.month]} {r.tamil.day}, {r.tamil.year}-வது ஆண்டு → {r.tamil.day} + {r.tamil.month + 1} + {r.tamil.year} இலக்கக் கூட்டு {r.tamil.total} → {r.tamil.num}. {TAMIL_MONTHS[r.tamil.month]} மாத எண் {r.tamil.monthNum}.</li>}
        </ul>
      </details>

      <details id="num-nature" className="nt-card" open>
        <summary><b>🧭 பிறவி எண் {birth} – குணம், தொழில், அதிர்ஷ்டம்</b> <RxAdd chart={chart} item={{ id: 'num:lucky', title: 'எண் கணித அதிர்ஷ்டம்', text: rxText, src }} /></summary>
        <ul className="nt-list">{info.traits.map((t) => <li key={t}>{t}</li>)}</ul>
        {info.inverse && period.dir === 'எதிர்' && <><h4>எதிர்க் குணக் காலத்தில் பிறந்ததால்</h4><ul className="nt-list">{info.inverse.map((t) => <li key={t}>{t}</li>)}</ul></>}
        {r.compound && COMPOUND[r.compound] && <p><b>கூட்டு எண் {r.compound}:</b> {COMPOUND[r.compound]}</p>}
        <table className="giri-days"><tbody>
          <tr><th>தொழில்</th><td>{info.career}<br /><small>{NUM_CAREER[birth]}</small></td></tr>
          <tr><th>சமூகத்தில் பங்கு</th><td>{NUM_ROLE[birth]}</td></tr>
          {NUM_SPEECH[birth] && <tr><th>பேச்சுப் பாணி</th><td>{NUM_SPEECH[birth]}</td></tr>}
          <tr><th>வருமானம்</th><td>{NUM_INCOME[birth]}</td></tr>
          <tr><th>அதிர்ஷ்ட நாள்</th><td>{info.lucky}</td></tr>
          <tr><th>நிறம்</th><td>{info.colours}</td></tr>
          <tr><th>கல்</th><td>{info.gems}</td></tr>
          {info.worship && <tr><th>வழிபாடு</th><td>{info.worship}</td></tr>}
          {info.friends && <tr><th>நெருக்கம்</th><td>{info.friends}</td></tr>}
        </tbody></table>
        <p className="astro-only hint"><b>இந்த எண்ணில் புகழ்பெற்றோர்:</b> {NUM_FAMOUS[birth]}{r.zeroFlags.length > 0 ? ` · 0 வேகம்: ${NUM_FAMOUS[0]}` : ''} <Lock /></p>
        {destiny !== birth && dInfo && <>
          <h4>விதி எண் {destiny} ({NUM_PLANET[destiny]}) – வாழ்க்கைப் போக்கு</h4>
          <ul className="nt-list">{dInfo.traits.slice(0, 5).map((t) => <li key={t}>{t}</li>)}</ul>
          <p className="hint">அதிர்ஷ்டம்: {dInfo.lucky}. நிறம்: {dInfo.colours}.</p>
        </>}
        {(r.zeroFlags.length > 0) && <>
          <h4>0 (சூன்யம்) – {NUM_ZERO.who}</h4>
          <ul className="nt-list">{NUM_ZERO.traits.map((t) => <li key={t}>{t}</li>)}</ul>
          <p className="hint">தொழில்: {NUM_ZERO.career}. நிறம்: {NUM_ZERO.colours}; {NUM_ZERO.gems}. {NUM_ZERO.note}</p>
        </>}
      </details>

      <details id="num-friends" className="nt-card">
        <summary><b>🤝 நட்பு – பகை – சம எண்கள்</b></summary>
        <table className="giri-days num-ftab"><thead><tr><th>எண்</th><th>நட்பு</th><th>பகை</th><th>சமம்</th></tr></thead><tbody>
          {Object.entries(NUM_FRIENDS).map(([k, v]) => <tr key={k} className={+k === birth || +k === destiny ? 'me' : ''}><th>{k}</th><td>{v.f.join(', ')}</td><td>{v.e.join(', ') || '–'}</td><td>{v.n.join(', ')}</td></tr>)}
        </tbody></table>
        <ul className="nt-list">
          <li>1, 4 (தேதிகள் 1, 4, 10, 13, 19, 22, 28, 31) ஒருவரையொருவர் ஈர்ப்பர்; 2, 7 (2, 7, 11, 16, 20, 25, 29) அப்படியே.</li>
          <li>நண்பர்கள் – துணைக்கு; சம எண்காரர் – சாதாரணப் பழக்கத்துக்கு; பகை எண்காரருடன் முக்கியத் தொடர்பு வேண்டாம்.</li>
          <li>4, 8 எண்காரருக்கு 4, 8 எண் நபர்களும் தேதிகளும் பெரும்பாலும் விபரீதப் பலன் தரும்.</li>
          {ADOPT[birth] && <li className="nt-info">சலனம் தரும் {birth} எண்காரர் {ADOPT[birth]}-ன் குணபாவத்தை ({NUM_PLANET[ADOPT[birth]]}) மேற்கொண்டு பெருக்கினால் வாழ்வு வளம் பெறும்.</li>}
          <li>நூலில் 4-க்கு 9 நட்பிலும் பகையிலும் உள்ளது; இங்கே நட்பாகக் காட்டப்படுகிறது.</li>
        </ul>
      </details>

      <details id="num-name" className="nt-card" open>
        <summary><b>✍️ பெயர் எண் சரிபார்ப்பு</b></summary>
        <div className="num-form">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="பெயர் (இனிஷியலுடன், கையெழுத்திடுவது போல)" aria-label="பெயர்" />
          <select value={sys} onChange={(e) => setSys(e.target.value)} aria-label="முறை">{SYS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        </div>
        {nn.parts.length > 0 && <>
          <p className="num-letters">{nn.parts.map((p, i) => <span key={i}><b>{p.ch}</b>{p.v}</span>)} = <b>{nn.total}</b> → <b>{nn.num}</b></p>
          <Tone j={nj} />
          {COMPOUND[nn.total] && <p><b>கூட்டு எண் {nn.total}:</b> {COMPOUND[nn.total]}</p>}
          {nn.parts.length > 1 && nn.parts.length <= 30 && (() => { const pr = pyramid(nn.parts.map((x) => x.v)); const top = pr[pr.length - 1][0]; return (
            <details className="num-pyr">
              <summary>🔺 பிரமிட் முறை → <b>{top}</b> ({NUM_PLANET[top]}){top !== nn.num ? ` · கூட்டு முறையில் ${nn.num}` : ' – கூட்டு முறையும் இதே எண்'}</summary>
              <div className="pyr">{pr.map((r, i) => <div key={i}>{r.map((v, j) => <span key={j}>{v}</span>)}</div>)}</div>
              <p className="hint">எழுத்து எண்களை வரிசையாக எழுதி, அடுத்தடுத்த இரண்டைக் கூட்டி ஒற்றை இலக்கமாக்கி, ஒரு எண் வரும் வரை தொடரவும். உச்சி எண் பெயரின் உள் அதிர்வு; கூட்டு எண்ணுடன் இரண்டும் இசைந்தால் சிறப்பு.</p>
            </details>) })()}
          {sugg.length > 0 && <p className="nt-info">இனிஷியல் / முதல் எழுத்து சேர்த்தால்: {sugg.map((s) => `${s.letters.join(' / ')} → ${s.total} → ${s.n}`).join(';  ')}</p>}
        </>}
        {nn.skipped.length > 0 && <p className="hint">கணக்கில் சேராத எழுத்து: {nn.skipped.join(' ')} {sys === 'tamil' ? '(கிரந்த எழுத்துகளுக்கு நூலில் மதிப்பு இல்லை)' : '(தமிழ்ப் பெயருக்கு "தமிழ் எழுத்து முறை" தேர்வு செய்யவும், அல்லது ஆங்கிலத்தில் எழுதவும்)'}</p>}
        <ul className="nt-list hint">
          <li>பொதுவாக அழைக்கப்படும் / கையெழுத்திடும் வடிவையே கணக்கிடவும் (எ.கா. K.R.SWAMY – இனிஷியலும் சேரும்).</li>
          <li>பெயர் எண் பிறவி எண் அல்லது விதி எண்ணுக்கு இசைவாக இருந்தால் வாழ்க்கை மலரும்; முரண்பட்டால் இரு எதிர்க் குணப் போராட்டம்.</li>
          <li>குழந்தைப் பெயர், தொழில் பெயர், வீட்டுப் பெயர், வாழ்க்கைத் துணை தேர்விலும் இதே கணக்கு.</li>
          <li>9-க்கு எழுத்து இல்லை; ஒரு எழுத்தால் 9 அல்லது 0 சேர்க்க முடியாது – இரண்டு எழுத்துகள் தேவை.</li>
        </ul>
        <details className="astro-only num-sub"><summary>பெயர் மாற்ற உதாரணங்கள் (நூலிலிருந்து) <Lock /></summary><ul className="nt-list">{NAME_EXAMPLES.map((t) => <li key={t}>{t}</li>)}</ul></details>
      </details>

      <details id="num-time" className="nt-card">
        <summary><b>📅 ஆண்டு எண், மாத நல்ல தேதிகள்</b> – {r.year}: {r.yearNo}</summary>
        <table className="giri-days"><tbody>{r.years.map((x) => <tr key={x.y} className={x.y === r.year ? 'me' : ''}><th>{x.y}</th><td><b>{x.n}</b> ({NUM_PLANET[x.n]}) – விதி எண்ணுக்கு {REL_TA[x.rel]}{x.rel === 'e' ? ' ⚠️ கவனம்' : ['self', 'pair', 'f'].includes(x.rel) ? ' ✅' : ''}</td></tr>)}</tbody></table>
        <p className="hint">ஆண்டு எண் = பிறந்த நாள் + மாதம் + அந்த ஆண்டு. நாள் எண் = ஆண்டு எண் + மாதம் + தேதி. இன்றைய எண் {r.todayNo}: {REL_TA[relation(destiny, r.todayNo)]}.</p>
        <h4>{r.month}-ம் மாதத் தேதிகள்</h4>
        <div className="num-cal">{r.monthDays.map((x) => <span key={x.date} className={`nc-${x.j}${x.wd === 0 ? ' sun' : ''}`} title={`${WD[x.wd]} · எண் ${x.n}`}><b>{x.date}</b><small>{x.n}</small></span>)}</div>
        <p className="hint">🟩 இசைவு · ⬜ சமம் · 🟧 தவிர்க்க. முக்கிய காரியம் – இசைவான தேதி + {NUM_DAY[birth]}{NUM_DAY[destiny] !== NUM_DAY[birth] ? ` / ${NUM_DAY[destiny]}` : ''} கிழமை + தம் எண் ஓரை சேர்ந்தால் மிக விசேஷம்.</p>
      </details>

      <details id="num-grid" className="nt-card">
        <summary><b>🧩 பிறந்த தேதியின் மூன்று நிலைகள்</b> – {b.d}.{b.m}.{String(b.y).slice(-2)}</summary>
        <table className="num-lvl"><tbody>{r.grid.rows.map((row) => <tr key={row.name}><th>{row.name}</th>{row.cells.map((c) => <td key={c.n} className={c.k ? 'on' : ''} title={c.m}><b>{c.n}</b>{c.k > 1 && <sup>×{c.k}</sup>}<small>{c.m}</small></td>)}</tr>)}</tbody></table>
        <ul className="nt-list">{r.grid.notes.map((t) => <li key={t}>{t}</li>)}<li className="hint">நூற்றாண்டு இலக்கம், 0 சேராது. ஒளிரும் கட்டங்கள் இவர் தேதியில் உள்ள எண்கள்.</li></ul>
      </details>

      <details id="num-check" className="nt-card">
        <summary><b>🏠 ஊர், வீடு, வாகன எண் சரிபார்ப்பு</b></summary>
        <div className="num-form">
          <select value={chk.kind} onChange={(e) => setChk({ ...chk, kind: e.target.value })} aria-label="வகை"><option value="house">வீடு / ஊர் / கடை</option><option value="vehicle">வாகனப் பதிவு எண்</option><option value="biz">தொழில் / நிறுவனப் பெயர்</option></select>
          <input value={chk.text} onChange={(e) => setChk({ ...chk, text: e.target.value })} placeholder="எண் அல்லது பெயர் (எ.கா. 148 / CHENNAI / TN09AB1234)" aria-label="எண் அல்லது பெயர்" />
        </div>
        {cv && <>
          <p className="num-letters">{cv.how}: {cv.total} → <b>{cv.num}</b></p>
          {chk.kind === 'house' && <Tone j={placeVerdict(NUM_PLACE[birth].ok, cv.num, birth, destiny, 'ஊர் / வீடு')} />}
          {chk.kind === 'vehicle' && <Tone j={placeVerdict(NUM_VEHICLE[birth].ok, cv.num, birth, destiny, 'வாகன எண்')} />}
          {chk.kind === 'biz' && <Tone j={judge(cv.num, birth, destiny)} />}
        </>}
        <table className="giri-days"><tbody>
          <tr><th>ஊர் / வீடு</th><td>{NUM_PLACE[birth].t}</td></tr>
          <tr><th>வாகனம்</th><td>நிறம்: {NUM_VEHICLE[birth].c}; எண்கள்: {NUM_VEHICLE[birth].ok.join(', ')}{NUM_VEHICLE[birth].note ? ` – ${NUM_VEHICLE[birth].note}` : ''}</td></tr>
        </tbody></table>
        <ul className="nt-list hint">{[...PLACE_NOTES, ...VEHICLE_NOTES].map((t) => <li key={t}>{t}</li>)}</ul>
      </details>

      <details id="num-match" className="nt-card">
        <summary><b>💞 திருமணம் / கூட்டாளி எண் பொருத்தம்</b></summary>
        <div className="num-form">
          <label>மற்றவர் பிறந்த தேதி <input type="date" value={pt.date} onChange={(e) => setPt({ ...pt, date: e.target.value })} /></label>
          <input value={pt.name} onChange={(e) => setPt({ ...pt, name: e.target.value })} placeholder="மற்றவர் பெயர் (விருப்பம்)" aria-label="மற்றவர் பெயர்" />
        </div>
        {pm && <>
          {pm.pb && <p>மற்றவர்: பிறவி எண் <b>{pm.pb}</b>, விதி எண் <b>{pm.pdn}</b>, {pm.pp.sign} காலம் ({pm.pp.el}).</p>}
          <ul className="nt-list">{pm.lines.map((x, i) => <li key={i} className={`nt-${x.tone}`}>{x.t}</li>)}</ul>
        </>}
        <p className="hint">தம் பூதக் காலத்தில் (இவருக்கு {period.el}) பிறந்தவர் சிறந்த துணை; 7-ம் (எதிர்) காலத்தில் பிறந்தவரிடம் ஈர்ப்பு. ஏற்கெனவே மணமானவர்கள் ஒருவர் குணத்தை மற்றவர் புரிந்து, விட்டுக்கொடுத்து வாழ்வதே வழி.</p>
      </details>

      <details id="num-health" className="nt-card">
        <summary><b>🩺 ஆரோக்கியம், தேர்வு</b></summary>
        <table className="giri-days"><tbody>
          <tr><th>உடல்நலம்</th><td>{info.health}{NUM_HEALTH_MIND[birth] ? ` · ${NUM_HEALTH_MIND[birth]}` : ''}</td></tr>
          {info.foods && <tr><th>உணவு</th><td>{info.foods}</td></tr>}
          <tr><th>கவன வயதுகள்</th><td>{r.careAges.filter((a) => a >= r.age - 1).slice(0, 6).join(', ')} – தம் எண் வரும் வயது / ஆண்டுகளில் உடல்நலத்தில் விழிப்பு (இப்போது வயது {r.age})</td></tr>
          <tr><th>தேர்வு நிறம்</th><td>{NUM_EXAM[birth]}</td></tr>
        </tbody></table>
        <p className="hint">{EXAM_NOTE} உடல்நலக் குறிப்புகள் பொதுவானவை – நோய்க்கு மருத்துவரை அணுகவும்.</p>
      </details>

      <details id="num-hora" className="nt-card">
        <summary><b>⏰ அதிர்ஷ்ட ஓரை நேரம்</b> – {HORA_NAME[{ 4: 1, 7: 2 }[birth] || birth]} ஓரை</summary>
        <table className="giri-days"><thead><tr><th>கிழமை</th><th>பகல்</th><th>இரவு</th></tr></thead><tbody>
          {r.hours.map((h) => <tr key={h.wd} className={h.wd === new Date().getDay() ? 'me' : ''}><th>{WD[h.wd]}</th><td>{h.day.join(', ') || '–'}</td><td>{h.night.join(', ') || '–'}</td></tr>)}
        </tbody></table>
        <p>{HORA_USE[{ 4: 1, 7: 2 }[birth] || birth]}</p>
        <p className="hint">சூரிய உதயம் காலை 6 மணி எனக் கொண்ட நேரம் – உதயம் 6.20 என்றால் எல்லா நேரத்தையும் 20 நிமிடம் தள்ளிக்கொள்ளவும். துல்லியமான ஓரைக்குப் பஞ்சாங்கம் தாவலின் ஓரை அட்டவணையைப் பார்க்கவும்.</p>
      </details>

      <details id="num-chakra" className="nt-card">
        <summary><b>🔯 சக்தி தரும் சக்கரம்</b> – {r.chakra.planet} ({r.chakra.sum})</summary>
        <div className="num-chakras">
          <div><Grid3 g={r.chakra.grid} /><small>{r.chakra.planet} சக்கரம் – எல்லா வரிசையும் {r.chakra.sum}</small></div>
          {ADOPT[birth] && (() => { const c = chakraFor(ADOPT[birth]); return <div><Grid3 g={c.grid} cls="alt" /><small>{c.planet} சக்கரம் ({c.sum}) – {birth}-க்குத் துணை</small></div> })()}
          {destiny !== birth && r.destinyChakra.planet !== r.chakra.planet && <div><Grid3 g={r.destinyChakra.grid} cls="alt" /><small>விதி எண் – {r.destinyChakra.planet} ({r.destinyChakra.sum})</small></div>}
        </div>
        <p className="hint">தம் எண் கிரகத்தின் சக்கரத்தைச் சந்தனம் முதலியவற்றால் எழுதிப் பூஜித்து, அணிந்தோ வழிபட்டோ அந்த கிரக வேகத்தைப் பெருக்கலாம். 9 – பரமகுரு முருகனையும் குறிக்கும்.</p>
      </details>
      <details id="num-lotto" className="nt-card astro-only">
        <summary><b>🎟 லாட்டரி ஆலோசனை – ஜாதகர் கேட்டால்</b> <Lock /></summary>
        <div className="lt-kinds" role="group" aria-label="லாட்டரி வகை">{Object.entries(LOTTO_KINDS).map(([k, v]) => <button key={k} type="button" className={`lt-kind${lk === k ? ' on' : ''}`} aria-pressed={lk === k} onClick={() => setLk(k)}>{v.ta}</button>)}</div>
        <p className="hint lt-knote">{kind.note}</p>
        <div className={`lt-banner lt-${today0 ? (today0.stars >= 2 ? 'good' : 'info') : 'wait'}`}>
          <div className="lt-big">{today0 ? (today0.stars >= 2 ? '✅ இன்று வாங்க நல்ல நாள்' : '🟡 இன்று பரவாயில்லை') : '⏳ இன்று உகந்த நாள் இல்லை'}</div>
          <div>{nextBest && <>அடுத்த சிறந்த நாள்: <b>{fmtDay(nextBest)}</b> {'★'.repeat(Math.max(1, nextBest.stars))}</>}</div>
          {buyHours.length > 0 && <div>🕐 இன்று வாங்க நல்ல நேரம் (பிறவி எண் கிரக ஓரை): <b>{buyHours.map(hourLabel).join(', ')}</b>{kind.draws.length > 0 && <> · ஓரை ஒத்த குலுக்கல்: <b>{drawOk(todayWd).length ? drawOk(todayWd).map(hourLabel).join(', ') : 'இல்லை'}</b></>}</div>}
          <div className="lt-roots">சீட்டின் மூல எண் {lottoGood.map((n) => <b key={n} className="lt-n">{n}</b>)} ஆக இருக்கட்டும் <small>({lp.best.length ? 'பிறவி + விதி இரண்டுக்கும் பொது' : `பிறவி எண் ${birth}`})</small></div>
        </div>

        <h4>🔍 கடையில் உள்ள சீட்டுகளைச் சரிபார்க்க</h4>
        <div className="num-form lt-form">
          <textarea rows={2} value={tk} onChange={(e) => setTk(e.target.value)} placeholder={`சீட்டு எண்களை எழுத்துடன் இடவும் – எப்படிப் பிரித்தாலும் சரி (எ.கா. ${kind.fmt})`} aria-label="சீட்டு எண்" />
          {tk && <button type="button" className="lt-clear" onClick={() => setTk('')}>✕ அழி</button>}
        </div>
        {tickets.length > 0 && <>
          <p className="lt-sum">{tickets.length} சீட்டில் <b className="lt-g">✅ {tCount.good}</b> வாங்கலாம் · <b className="lt-i">🟡 {tCount.info}</b> பாதி · ❌ {tickets.length - tCount.good - tCount.info} வேண்டாம்</p>
          <div className="lt-tix">{tickets.map((t) => (
            <div key={t.text} className={`lt-tk lt-${t.tone}`}>
              <b>{t.text}</b>
              <span className="lt-root">{t.num}</span>
              <small>{t.letters ? `${t.letters} + ` : ''}{t.digits} = {t.total}</small>
              <em>{t.tone === 'good' ? '✅' : t.tone === 'info' ? '🟡' : '❌'} {t.say}</em>
            </div>))}</div>
        </>}

        <h4>📅 வாங்க நல்ல நாட்கள்</h4>
        <p className="num-months">{lp.months.map((m) => <span key={m.m} className={`num-mon nm-${m.tone}`}>{m.m}/{m.y}: {m.tone === 'good' ? 'சாதக மாதம்' : m.tone === 'warn' ? 'பாதக மாதம்' : 'சம மாதம்'} ({m.n})</span>)}</p>
        {topDays.length > 0 && <div className="lt-days">{topDays.map((x) => <span key={x.date.toISOString()} className="lt-day"><b>{x.d}/{x.m}</b><small>{x.wd}</small><i>{'★'.repeat(x.stars)}</i>{drawOk(x.date.getDay()).length > 0 && <em className="lt-draw">🕐 {drawOk(x.date.getDay()).map(hourLabel).join(', ')}</em>}</span>)}</div>}
        {kind.draws.length > 0 && <p className="hint">🕐 = அன்று பிறவி எண் கிரக ஓரையில் நடக்கும் குலுக்கல் ({kind.draws.map(hourLabel).join(' / ')} குலுக்கல்களில்). உதயம் காலை 6 மணி எனக் கொண்ட ஓரை – உதயம் தள்ளிப்போனால் குலுக்கல் நேரம் ஓரையின் விளிம்பில் இருக்கலாம்; வாங்கும் நேரமாகவே கொள்வது நல்லது.</p>}
        <details className="lt-more">
          <summary>எல்லா நாட்களும் (அடுத்த 45 நாள், {lp.list.length})</summary>
          <table className="giri-days num-lotto-days"><tbody>{lp.list.map((x) => (
            <tr key={x.date.toISOString()} className={x.stars >= 2 ? 'me' : ''}>
              <th>{fmtDay(x)}</th>
              <td>{'★'.repeat(Math.max(1, x.stars))} {x.onDate && x.onDay ? 'தேதியும் கிழமையும்' : x.onDate ? 'அதிர்ஷ்டத் தேதி' : 'அதிர்ஷ்டக் கிழமை'}{x.month.tone === 'warn' ? ' · ⚠️ பாதக மாதம்' : x.month.tone === 'good' ? ' · சாதக மாதம்' : ''}</td>
            </tr>))}</tbody></table>
          <p className="hint">நூல்: தேதிகள் {NUM_LOTTERY[birth].dates}; கிழமை {NUM_LOTTERY[birth].day}. மாதம் = ஆண்டு எண் + மாதம் (நூலின் நாள் எண் முறையில்).</p>
        </details>

        <LottoPakshi chart={chart} days={pkDays} draws={kind.draws} hourLabel={hourLabel} />

        <h4>💡 சொல்லக்கூடிய உதாரண எண்கள் <small className="hint">– தொட்டால் நகலாகும்</small></h4>
        <div className="lt-ex">{lExamples.map((e) => <button type="button" key={e} title="நகலெடு" onClick={() => navigator.clipboard?.writeText(e).catch(() => {})}>{e}</button>)}</div>
        <p className="hint">கூட்ட முடியாவிட்டால் <b>{birth === destiny ? birth : `${birth} அல்லது ${destiny}`}</b>-ல் முடியும் / தொடங்கும் சீட்டு. உதாரண எண்கள் {kind.ta} வடிவில், எழுத்தும் சேர்த்து சரியான மூல எண் தருபவை – கடையில் உள்ள வரிசை எழுத்து வேறுபடும் என்பதால் வழிகாட்டி மட்டுமே; கடைச் சீட்டை மேலே சரிபார்க்கவும்.</p>

        <p className="nt-warn">⚠️ பரிசு உறுதி இல்லை. சிறு தொகை, "வந்தால் லாபம்" என்ற அளவில் மட்டும்; கடன் வாங்கி வாங்க வேண்டாம். (தமிழ்நாட்டில் லாட்டரி தடை.)</p>
        <details className="lt-more">
          <summary>நூலின் விதிகள், சோதனை முடிவு</summary>
          <p>பிறவி எண் {birth}: {lp.okB.join(', ')}{destiny !== birth ? ` · விதி எண் ${destiny}: ${lp.okD.join(', ')}` : ''}</p>
          <ul className="nt-list hint">{LOTTERY_NOTES.map((t) => <li key={t}>{t}</li>)}</ul>
          <p className="hint">நம் சோதனை: கேரளா 30 குலுக்கல்கள் (நவ–டிச 2026), Dear 251 குலுக்கல்கள் (ஜூன், ஜூலை–அக் 2026). நூலின் தேதி, கிழமை, ஓரை விதிகள் எதற்கும் வெற்றிச் சீட்டுடன் தற்செயலைவிட (44%) அதிகப் பொருத்தம் இல்லை – Dear-ல் எல்லா விதியும் சேர்ந்த நாட்களிலும் 45% தான்.</p>
        </details>
      </details>
      <details id="num-astro" className="nt-card astro-only">
        <summary><b>🔒 ஜோதிடருக்கு மட்டும் – பந்தயம், பிரபலமானவர் ஆய்வு</b> <Lock /></summary>
        <h4>🏇 குதிரைப் பந்தயம்</h4>
        <p>அதிர்ஷ்டத் தேதிகள் (எண் {birth}): <b>{NUM_RACE[birth]}</b>{destiny !== birth ? `; விதி எண் ${destiny}: ${NUM_RACE[destiny]}` : ''}</p>
        <ul className="nt-list hint">{RACE_NOTES.map((t) => <li key={t}>{t}</li>)}</ul>
        <p className="nt-warn">⚠️ சூதாட்டம் பண இழப்பு, கடன் தரலாம் – ஜாதகருக்கு எச்சரிக்கையுடன் மட்டும் சொல்லவும்.</p>
        <h4>⭐ பிரபலமானவர் பிறந்த தேதி ஆய்வு (நூலிலிருந்து)</h4>
        <table className="giri-days"><tbody>{FAMOUS_STUDY.map(([n, d, t]) => { const [dd, mm, yy] = d.split(' ')[0].split('.').map(Number); const bn = reduce(dd); const dn = destinyNumber(dd, mm, yy).num; return <tr key={n} className={bn === birth || dn === destiny ? 'me' : ''}><th>{n}<br /><small>{d} · பிறவி {bn} · விதி {dn}</small></th><td>{t}</td></tr> })}</tbody></table>
        <p className="hint">நிறமிட்ட வரிசை – இந்த ஜாதகருக்கு அதே பிறவி / விதி எண். எந்தத் தேதியில் பிறந்தவரும் பிற அமைப்புகளின் துணையால் புகழ் பெறலாம். பழைய மரபில் 888 தெய்வீக எண், 666 ஆசைகளால் இயங்கும் மனித எண்.</p>
        <h4>எண் வாரியாகப் புகழ்பெற்றோர்</h4>
        <table className="giri-days"><tbody>{Object.entries(NUM_FAMOUS).map(([k, v]) => <tr key={k} className={+k === birth || +k === destiny ? 'me' : ''}><th>{k}</th><td>{v}</td></tr>)}</tbody></table>
      </details>
      <p className="hint">ஆதாரம்: {src}. 🔒 பகுதி அச்சு / அறிக்கையில் வராது.</p>
    </section>
  )
}
