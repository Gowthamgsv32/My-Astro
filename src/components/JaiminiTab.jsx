import { useMemo, useState } from 'react'
import { planetName, signName } from '../lib/i18n.js'
import { fmtDay } from '../lib/when.js'
import { currentPeriod } from '../lib/dasa.js'
import { HOUSE_THEME, charaDasa, rasiAspects, signLord } from '../lib/charaDasa.js'
import { arudhaPadas, charaKarakas } from '../lib/jaimini.js'
import JaiminiBox from './JaiminiBox.jsx'

const N = (p) => planetName('ta', p)
const S = (s) => signName('ta', s)
const ALL = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu']
const VIEWS = [['dasa', '⏳ சர தசை'], ['karaka', '🧭 காரகர் & ஆரூடம்'], ['learn', '📘 கற்றுக்கொள்ள']]
const VIEW_KEY = 'jm.view'

/** Everything that colours one sign's period: house, occupants, aspects, karakas, padas, lord. */
function readSign(chart, s, ctx) {
  const asc = chart.ascSign
  const h = ((s - asc + 12) % 12) + 1
  const sg = (p) => chart.positions[p]?.sign
  const inside = ALL.filter((p) => sg(p) === s)
  const asp = rasiAspects(s)
  const aspecting = ALL.filter((p) => asp.includes(sg(p)))
  const kar = (ctx.kar || []).filter((k) => sg(k.planet) === s || asp.includes(sg(k.planet)))
  const pads = (ctx.pad || []).filter((x) => x.sign === s).map((x) => x.house)
  const lord = signLord(chart, s)
  const lordH = ((sg(lord) - asc + 12) % 12) + 1
  const cues = []
  const hasK = (role) => kar.some((k) => k.role === role && sg(k.planet) === s) // குறிப்புக்கு: காரகர் ராசிக்குள்ளேயே
  if (h === 7 || pads.includes(12) || hasK('தார காரகன்') || pads.includes(7)) cues.push(['💍', 'திருமணம் / கூட்டாளி விஷயங்கள் தூண்டப்படும் காலம் (7-ம் இடம் / உப பதம் / தார காரகன் இங்கே)'])
  if (h === 10 || hasK('அமாத்ய காரகன்') || pads.includes(10)) cues.push(['💼', 'தொழில், பதவி மாற்றம் / உயர்வு பற்றிப் பேசலாம் (10-ம் இடம் / அமாத்ய காரகன் இங்கே)'])
  if (h === 4 || hasK('மாத்ரு காரகன்') || pads.includes(4)) cues.push(['🏠', 'வீடு, வாகனம், இடமாற்றம், தாய் தொடர்பான விஷயங்கள்'])
  if (h === 5 || hasK('புத்ர காரகன்') || pads.includes(5)) cues.push(['👶', 'குழந்தை, கல்வி, படைப்பு, வழிபாட்டு விஷயங்கள்'])
  if (h === 11 || pads.includes(11) || pads.includes(2)) cues.push(['💰', 'வருமானம் / தன வரவு கூடும் வாய்ப்பு'])
  if (pads.includes(1)) cues.push(['🌟', 'ஆரூட லக்னம் இந்த ராசியில் – சமூகத்தில் பெயர், பிம்பம் மாறும் காலம்'])
  if (hasK('ஆத்ம காரகன்')) cues.push(['🕉️', 'ஆத்ம காரகன் இந்த ராசியில் – வாழ்க்கையின் முக்கியத் திருப்பம், ஆன்மிக ஈடுபாடு'])
  if ([6, 8, 12].includes(h) || hasK('ஞாதி காரகன்')) cues.push(['⚠️', 'கவனமாக இருக்க வேண்டிய காலம் – செலவு, போட்டி, உடல்நலம்; பரிகாரம் நல்லது'])
  if (inside.some((p) => ['Jupiter', 'Venus'].includes(p)) || aspecting.includes('Jupiter')) cues.push(['✨', 'குரு / சுக்கிரன் தொடர்பு – இந்தக் காலத்தின் பலனை நல்ல திசையில் திருப்பும்'])
  // விம்சோத்தரியுடன் ஒப்பீடு
  const agree = (ctx.vim || []).filter((p) => p && (sg(p) === s || asp.includes(sg(p)) || signLord(chart, s) === p))
  return { s, h, inside, aspecting, kar, pads, lord, lordH, cues, agree }
}

function SignReading({ r, title, chart }) {
  const chartSign = (p) => chart.positions[p]?.sign
  return (
    <div className="cd-read">
      <h4>{title}: <b>{S(r.s)}</b> – லக்னத்துக்கு {r.h}-ம் இடம்</h4>
      <p className="cd-theme">இந்தக் காலத்தின் மையம்: <b>{HOUSE_THEME[r.h - 1]}</b></p>
      <ul className="vg-list">
        <li>ராசியில் உள்ள கிரகம்: {r.inside.length ? r.inside.map(N).join(', ') : 'இல்லை'}</li>
        <li>ஜைமினி ராசிப் பார்வை தரும் கிரகங்கள்: {r.aspecting.length ? r.aspecting.map(N).join(', ') : 'இல்லை'}</li>
        <li>ராசி அதிபதி {N(r.lord)} – லக்னத்துக்கு {r.lordH}-ம் இடத்தில் ({HOUSE_THEME[r.lordH - 1].split(',')[0]} வழியே பலன் வரும்)</li>
        {r.kar.length > 0 && <li>காரகர் தொடர்பு: {r.kar.map((k) => `${k.role} (${N(k.planet)}${chartSign(k.planet) === r.s ? ' – இங்கே' : ' – பார்வை'})`).join(', ')}</li>}
        {r.pads.length > 0 && <li>இங்கு விழும் ஆரூட பதம்: {r.pads.map((x) => (x === 1 ? 'ஆரூட லக்னம் (AL)' : x === 12 ? 'உப பதம் (UL)' : `${x}-ம் பாவ பதம்`)).join(', ')}</li>}
      </ul>
      {r.cues.length > 0 && <ul className="cd-cues">{r.cues.map(([i, t]) => <li key={t}><span aria-hidden="true">{i}</span> {t}</li>)}</ul>}
      {r.agree.length > 0
        ? <p className="cd-agree">✅ விம்சோத்தரியுடன் ஒத்துப்போகிறது: இப்போது நடக்கும் {r.agree.map(N).join(' / ')} இந்த ராசியுடன் தொடர்பு – இந்தப் பலனை நம்பிக்கையுடன் சொல்லலாம்.</p>
        : <p className="hint">விம்சோத்தரி தசா / புக்தி நாதர் இந்த ராசியுடன் நேரடித் தொடர்பில் இல்லை – இதை இரண்டாம் கருத்தாக மட்டும் எடுக்கவும்.</p>}
    </div>
  )
}

function DasaView({ chart }) {
  const cd = useMemo(() => charaDasa(chart), [chart])
  const ctx = useMemo(() => {
    const cp = currentPeriod(chart.dasa)
    return { kar: charaKarakas(chart), pad: arudhaPadas(chart), vim: cp ? [cp.dasa, cp.bhukti] : [], cp }
  }, [chart])
  if (!cd) return <p className="hint">சர தசைக்கு லக்னமும் பிறந்த நேரமும் தேவை.</p>
  const tz = chart.timeZone
  const now = Date.now()
  const birth = +new Date(chart.utc)
  const age = (iso) => (+new Date(iso) - birth) / (365.25 * 86400000)
  const cur = cd.list.find((x) => +new Date(x.start) <= now && now < +new Date(x.end))
  const sub = cur?.subs.find((x) => +new Date(x.start) <= now && now < +new Date(x.end))
  return (
    <>
      {cur && (
        <article className="cd-now">
          <h3>இப்போது: {S(cur.sign)} தசை{sub ? ` · ${S(sub.sign)} புக்தி` : ''}</h3>
          <p className="hint">தசை {fmtDay(cur.start, tz)} – {fmtDay(cur.end, tz)} ({cur.years} ஆண்டு){sub ? ` · புக்தி ${fmtDay(sub.start, tz)} – ${fmtDay(sub.end, tz)}` : ''}{ctx.cp ? ` · விம்சோத்தரி: ${N(ctx.cp.dasa)} தசை, ${N(ctx.cp.bhukti)} புக்தி` : ''}</p>
          <SignReading chart={chart} r={readSign(chart, cur.sign, ctx)} title="தசா ராசி" />
          {sub && <SignReading chart={chart} r={readSign(chart, sub.sign, ctx)} title="புக்தி ராசி" />}
          <p className="hint">எப்படிச் சொல்வது: தசா ராசி "பெரிய தலைப்பு", புக்தி ராசி "இப்போது நடக்கும் விஷயம்". இரண்டிலும் ஒரே குறிப்பு (💍 / 💼 …) வந்தால் அந்த நிகழ்வு இந்தப் புக்தியில் நடக்க வாய்ப்பு அதிகம்.</p>
        </article>
      )}
      <article>
        <h3>சர தசை வரிசை ({cd.forward ? 'நேர் வரிசை' : 'தலைகீழ் வரிசை'})</h3>
        <ol className="ad-list cd-list">
          {cd.list.map((x) => {
            const on = x === cur
            const h = ((x.sign - chart.ascSign + 12) % 12) + 1
            return (
              <li key={x.start} className={on ? 'on' : +new Date(x.end) < now ? 'past' : ''}>
                <details open={on}>
                  <summary><b>{S(x.sign)}</b> ({h}-ம் இடம்) · {x.years} ஆ · {fmtDay(x.start, tz)} – {fmtDay(x.end, tz)} <small>(வயது {Math.max(0, Math.floor(age(x.start)))}–{Math.floor(age(x.end))}{x.cycle > 1 ? ` · ${x.cycle}-ம் சுற்று` : ''})</small></summary>
                  <p className="hint">{HOUSE_THEME[h - 1]}</p>
                  <ul>{x.subs.map((y) => <li key={y.start} className={y === sub ? 'on' : ''}>{S(y.sign)} புக்தி ({((y.sign - chart.ascSign + 12) % 12) + 1}): {fmtDay(y.start, tz)} – {fmtDay(y.end, tz)}</li>)}</ul>
                </details>
              </li>
            )
          })}
        </ol>
        <p className="hint">கணக்கு: கே.என். ராவ் முறை. மென்பொருள்களுக்கிடையே தேதிகள் சற்று மாறலாம் (புக்தி வரிசை, இரட்டை அதிபதி விதி வேறுபாடு). பலன் சொல்லும்போது விம்சோத்தரியே முதன்மை; இது உறுதிப்படுத்தும் இரண்டாம் கருவி.</p>
      </article>
    </>
  )
}

function LearnView() {
  return (
    <article className="cd-learn">
      <h3>ஜைமினி சர தசை – எளிய அறிமுகம்</h3>
      <h4>1. இது என்ன?</h4>
      <p>விம்சோத்தரி <b>கிரகங்களின்</b> தசை (சந்திர நட்சத்திரத்திலிருந்து). சர தசை <b>ராசிகளின்</b> தசை – லக்ன ராசியிலிருந்து தொடங்கி 12 ராசிகளும் வரிசையாக வரும். ஒவ்வொரு ராசிக்கும் 1 முதல் 12 ஆண்டு. ஒவ்வொரு தசைக்குள்ளும் 12 புக்திகள் (ராசிகள்).</p>
      <h4>2. ஒரு வரியில் பலன் எடுக்கும் முறை</h4>
      <ol>
        <li><b>தசா ராசி லக்னத்துக்கு எத்தனையாவது இடம்?</b> – அதுவே அந்தக் காலத்தின் தலைப்பு (10 = தொழில், 7 = திருமணம், 4 = வீடு …). ஆப் இதைத் தானாகக் காட்டும்.</li>
        <li><b>அந்த ராசியில் / அதைப் பார்க்கும் கிரகங்கள் யார்?</b> – சுபர் (குரு, சுக்கிரன், வளர்பிறைச் சந்திரன், புதன்) = நல்ல பலன்; பாபர் (சனி, செவ்வாய், ராகு, கேது, சூரியன்) = முயற்சி, தடை, பிறகு பலன்.</li>
        <li><b>காரகர் / ஆரூடம் அங்கு இருக்கிறதா?</b> – தார காரகன் / உப பதம் = திருமணம்; அமாத்ய காரகன் = தொழில்; ஆரூட லக்னம் = புகழ், பெயர்.</li>
        <li><b>புக்தி ராசியையும் அதே மாதிரிப் பாருங்கள்</b> – தசை பெரிய தலைப்பு; புக்தி அந்தத் தலைப்பில் இப்போது நடக்கும் பகுதி.</li>
        <li><b>விம்சோத்தரியுடன் ஒப்பிடுங்கள்</b> – இரண்டும் ஒரே விஷயத்தைக் காட்டினால் (✅ குறி) உறுதியாகச் சொல்லலாம். ஒத்துப்போகவில்லை என்றால் விம்சோத்தரியையே நம்புங்கள்.</li>
      </ol>
      <h4>3. ஜைமினி ராசிப் பார்வை (கிரகப் பார்வையிலிருந்து வேறு)</h4>
      <ul>
        <li><b>சர ராசி</b> (மேஷம், கடகம், துலாம், மகரம்) → ஸ்திர ராசிகளைப் பார்க்கும், பக்கத்து ராசியைத் தவிர.</li>
        <li><b>ஸ்திர ராசி</b> (ரிஷபம், சிம்மம், விருச்சிகம், கும்பம்) → சர ராசிகளைப் பார்க்கும், பக்கத்து ராசியைத் தவிர.</li>
        <li><b>உபய ராசி</b> (மிதுனம், கன்னி, தனுசு, மீனம்) → மற்ற மூன்று உபய ராசிகளையும் பார்க்கும்.</li>
        <li>ஒரு ராசியைப் பார்த்தால் அதில் உள்ள கிரகங்களும் அந்தப் பார்வையைப் பெறும்.</li>
      </ul>
      <h4>4. எடுத்துக்காட்டு – இப்படிச் சொல்லலாம்</h4>
      <p className="cd-eg">"இப்போது உங்களுக்குத் துலாம் தசை நடக்கிறது; இது லக்னத்துக்கு 10-ம் இடம், அதனால் இந்தக் காலம் முழுவதும் தொழிலே மையம். புக்தி கடகம் – 7-ம் இடம், அங்கே தார காரகன் இருக்கிறார்; அதனால் இந்தப் புக்தியில் திருமணப் பேச்சு வரும். விம்சோத்தரியிலும் 7-ம் அதிபதி புக்தி நடப்பதால் வாய்ப்பு அதிகம்."</p>
      <h4>5. கவனிக்க</h4>
      <ul>
        <li>லக்னம் சரியாக இருந்தால் மட்டுமே சர தசை சரியாக வரும் – பிறந்த நேரம் உறுதியா என்று முதலில் பாருங்கள்.</li>
        <li>தமிழ்நாட்டு வழக்கில் விம்சோத்தரியே முதன்மை; சர தசையை "இரண்டாவது கருத்து" ஆக மட்டும் பயன்படுத்துங்கள்.</li>
        <li>கணக்கு முறைகள் பல உண்டு; இங்கு கே.என். ராவ் முறை.</li>
        <li>காரகர், ஆரூட பதம் பற்றிய விவரம் "🧭 காரகர் & ஆரூடம்" பகுதியில் உள்ளது.</li>
      </ul>
    </article>
  )
}

/** ஜைமினி – சர தசை, காரகர் / ஆரூடம், அறிமுகக் குறிப்புகள். */
export default function JaiminiTab({ hidden, chart }) {
  const [view, setView] = useState(() => { try { return localStorage.getItem(VIEW_KEY) || 'dasa' } catch { return 'dasa' } })
  const pick = (v) => { setView(v); try { localStorage.setItem(VIEW_KEY, v) } catch { /* private */ } }
  return (
    <section id="jaimini" className={`tab jm-tab${hidden ? ' hidden' : ''}`}>
      <article className="jm-head">
        <h2>🧭 ஜைமினி – சர தசை, காரகர், ஆரூடம்</h2>
        <p className="hint">{chart?.name ? `${chart.name} – ` : ''}ராசி அடிப்படையிலான ஜைமினி முறை. விம்சோத்தரி பலனை உறுதிப்படுத்த உதவும். புதிதாக இருந்தால் முதலில் "📘 கற்றுக்கொள்ள" பாருங்கள்.</p>
        <div className="jg-tabs" role="tablist">
          {VIEWS.map(([k, t]) => <button key={k} type="button" role="tab" aria-selected={view === k} className={view === k ? 'on' : ''} onClick={() => pick(k)}>{t}</button>)}
        </div>
      </article>
      {!chart?.positions || !Number.isInteger(chart.ascSign)
        ? (view === 'learn' ? <LearnView /> : <article><p className="hint">முதலில் "ஜாதகம்" டேபில் பிறப்பு விவரம் கொடுத்து ஜாதகம் கணக்கிடுங்கள்.</p></article>)
        : view === 'dasa' ? <DasaView chart={chart} /> : view === 'karaka' ? <article><JaiminiBox chart={chart} /></article> : <LearnView />}
    </section>
  )
}

