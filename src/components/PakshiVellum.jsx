// ⚔️ வெல்லும் வழி: நூலின் தலைப்பு 109 (படுபட்சிகளின் கொடுமை, பக். 221–222), 111 (மந்திர முறையில் தன் பட்சியை வலுவாக்கல் –
// சாதகமாக்கல், பக். 222–226), 122 (எதிரிகளை மடக்கும் வகை, பக். 238–240) – ஒரே இடத்தில். Kept apart from the rest of the app.
import { ACT_RANK, BIRDS, PADU } from '../lib/pakshi/data.js'
import { locate } from '../lib/pakshi/calc.js'
import { PADU_REMEDY } from '../lib/pakshi/karaka.js'
import { sadhakaMantra } from '../lib/pakshi/rahasya.js'
import { SadhakaCard } from './PakshiRahasya.jsx'
import { Act, Bird, WD, pg } from './pakshiUi.jsx'

const PK = { P: 'வளர்பிறை', A: 'தேய்பிறை' }

const PADU_RULES = [
  [221, 'படுபட்சி நாள் என்பது பட்சி இறந்த நாள். அன்று உங்களுக்கு வலு கொஞ்சமும் இராது; நட்புப் பட்சிக்காரரும் உதவ மாட்டார், உதவவும் முடியாது.'],
  [221, 'அன்று எந்தக் காரியம் செய்தாலும் தடங்கல் (தவக்கம்) வரும்; வெற்றி பெறாது.'],
  [221, 'அன்று அரசு தொழிலில் உள்ள பட்சிக்காரர் உங்களுக்குக் "கொடிய பாம்பு" போல் இருப்பார் – அவரிடம் பகை வைக்காமல், அவர் பக்கம் போகாமல் விலகி இருக்கவும்.'],
  [222, 'நூலின் அறக் கட்டளை: உங்கள் பட்சி வலுத்திருக்கும்போது, படுபட்சி நாளில் உள்ளவர் மேல் எந்தத் தீச்செயலும் செய்யக்கூடாது – மனத்தாலும் எண்ணக்கூடாது. அன்று அவர் எளிதில் அடங்குவார்; அதனால்தான் அன்பு காட்ட வேண்டும் என்கிறது நூல். மீறினால் செய்தவர் குலமே கெடும்.'],
]

const VELLUM_RULES = [
  [238, 'எதிராளியின் பட்சி துயில் / சாவு செய்யும்போது, உங்கள் பட்சி அரசு / ஊண் செய்யும் நேரத்தில் அவருடன் பேச்சுவார்த்தை / வழக்கு / விவகாரம் வைத்தால் அவர் எதிர்நிற்க மாட்டார் – நழுவிப் போவார்.'],
  [238, 'எதிராளி நடையில் இருந்து நீங்கள் அரசு / ஊணில் இருந்தாலும் சாதகம்.'],
  [239, 'முக்கியத் தொழில் மட்டுமல்ல, அந்தரத் (சூக்கும) தொழிலும் ஊண் / அரசாக இருப்பது இன்னும் வலு.'],
  [239, 'நேரம் அமையாமல், எதிராளி பட்சியே ஓங்கியிருக்கும் கட்டாயச் சூழல் வந்தால்: அந்தப் பொழுதுக்குரிய மாற்றிய ஐந்தெழுத்தை (கீழே) உருவேற்றி வழிபட்டு ஈடுபட்டால் பகை நீங்கும் – அதே பகைவன் நண்பனாவான்.'],
  [240, 'இப்படி ஊண் / அரசில் ஈடுபட்டால் வழக்கு வெல்லும், செல்வம் சேரும், திருமணம் கூடும், நோய் நீங்கும் என்கிறது நூல்.'],
  [240, '"தருமமது தலைகிட்டும்" – நியாயமான காரியங்களுக்கு மட்டுமே இதைப் பயன்படுத்த வேண்டும் என்று சித்தர்களே சொல்கிறார்கள்.'],
]

/** Sub-periods of my plan from `from` where my main or sub activity is ஊண் / அரசு and the other bird's jaamam is low. */
function vellumTimes(plan, oplan, from) {
  const out = []
  for (const h of plan) for (const jm of h.jaamams) for (const s of jm.subs) {
    if (Date.parse(s.end) <= from) continue
    const mineHigh = 'AU'.includes(jm.main), subHigh = 'AU'.includes(s.act)
    if (!mineHigh && !subHigh) continue
    const mid = new Date((Date.parse(s.start) + Date.parse(s.end)) / 2)
    const o = locate(oplan, mid)
    if (!o || !'TSN'.includes(o.jaamam.main) || ACT_RANK[jm.main] <= ACT_RANK[o.jaamam.main] && !mineHigh) continue
    if (jm.main === o.jaamam.main) continue
    const score = (mineHigh ? 2 : 0) + (subHigh ? 1 : 0) + (o.jaamam.main === 'N' ? 0 : 2)
    out.push({ ...s, half: h.half, j: jm.j, main: jm.main, other: o.jaamam.main, otherSub: o.sub.act, score })
  }
  return out
}

export function VellumView({ b, birthPk, day, plan, oplan, other, otherForm, T, now, isToday }) {
  if (b == null) return <div className="pp-card pp-empty">பட்சி கண்டறிய மேலே ஜாதகம் / நட்சத்திரம் / பெயர் கொடுக்கவும்.</div>
  if (!day || !plan) return <div className="pp-card pp-empty">கணிக்கிறது…</div>
  const at = locate(plan, isToday ? now : new Date(Date.parse(day.sunrise) + 1000))
  const pkNow = (at ? at.half.mode : plan[0].mode)[0]
  const paduBird = PADU[pkNow][day.weekday]
  const myPadu = paduBird === b
  const from = isToday ? now.getTime() : -Infinity
  const times = oplan ? vellumTimes(plan, oplan, from) : []
  const best = times.filter((t) => t.score >= 4), good = times.filter((t) => t.score < 4)
  const mode = at ? at.half.mode : plan[0].mode
  const m = sadhakaMantra(mode)
  return (
    <>
      <div className="pp-card pp-vellum">
        <h3>☠️ படுபட்சி நாளின் கொடுமை <small>நூல் தலைப்பு 109 · {pg('221–222')}</small></h3>
        <p className={myPadu ? 'pp-warn' : 'pp-ok'}>
          {isToday ? 'இன்று' : 'அன்று'} {WD[day.weekday]} · {PK[pkNow]} – படுபட்சி: <Bird b={paduBird} small />.{' '}
          {myPadu ? <b>இது உங்கள் பட்சியின் படுபட்சி நாள் – புதிய / முக்கியக் காரியம் வேண்டாம்; மோதல் தவிர்க்கவும்.</b> : <>உங்கள் பட்சி {BIRDS[b]}க்கு இது படுபட்சி நாள் அல்ல.</>}
        </p>
        <div className="pp-facts">
          <div><span>உங்கள் படுபட்சி நாட்கள் – வளர்பிறை</span><b>{WD.filter((_, i) => PADU.P[i] === b).join(', ')}</b></div>
          <div><span>தேய்பிறை</span><b>{WD.filter((_, i) => PADU.A[i] === b).join(', ')}</b></div>
          <div><span>பிறப்பு பட்சம்</span><b>{birthPk ? PK[birthPk] : '–'}</b></div>
        </div>
        <ul className="pp-rules">{PADU_RULES.map(([p, t]) => <li key={t}>{t} {pg(p)}</li>)}</ul>
        <p className="pp-note">🙏 {PADU_REMEDY}</p>
      </div>

      <SadhakaCard b={b} day={day} plan={plan} T={T} now={isToday ? now : new Date(Date.parse(day.sunrise) + 1000)} />

      <div className="pp-card pp-vellum">
        <h3>⚔️ எதிரிகளை மடக்கும் வகை <small>நூல் தலைப்பு 122 · {pg('238–240')}</small></h3>
        <p className="pp-note">எதிராளி / வழக்கு எதிர்தரப்பு / பேச்சுவார்த்தை நபரின் நட்சத்திரம் அல்லது பெயர் எழுத்தைக் கொடுக்கவும்.</p>
        {otherForm}
        {other == null ? <p className="pp-note">எதிராளியின் பட்சி கொடுத்தால் நேரங்கள் வரும்.</p> : (
          <>
            <p>எதிராளி பட்சி: <Bird b={other} small /> {other === b && '(உங்களுடைய அதே பட்சி – தொழிலைக் கொண்டு மட்டுமே வேறுபடும்)'}</p>
            <h4>⭐ மிகச் சிறந்தது – நீங்கள் அரசு / ஊண், அவர் துயில் / சாவு</h4>
            {best.length === 0 ? <p className="pp-note">{isToday ? 'இன்று இனி' : 'அன்று'} அப்படி நேரம் இல்லை.</p> : (
              <ul className="pp-best">{best.map((s) => <li key={s.start}><b>{T(s.start)} – {T(s.end)}</b> {s.half === 'day' ? 'பகல்' : 'இரவு'} · நீங்கள் <Act a={s.main} />ல் <Act a={s.act} /> · அவர் <Act a={s.other} /></li>)}</ul>
            )}
            <h4>✔️ நல்லது – மற்றச் சாதக நேரங்கள்</h4>
            {good.length === 0 ? <p className="pp-note">இல்லை.</p> : (
              <ul className="pp-best">{good.slice(0, 12).map((s) => <li key={s.start}><b>{T(s.start)} – {T(s.end)}</b> {s.half === 'day' ? 'பகல்' : 'இரவு'} · நீங்கள் <Act a={s.main} />ல் <Act a={s.act} /> · அவர் <Act a={s.other} /></li>)}</ul>
            )}
          </>
        )}
        <h4>நேரம் அமையாவிட்டால் – இந்தப் பொழுதின் மாற்றிய ஐந்தெழுத்து {pg(239)}</h4>
        <div className="pp-mantra">
          <div><small>சைவம்</small><b>{m.saiva}</b></div>
          <div><small>வைணவம்</small><b>{m.vaishnava}</b></div>
        </div>
        <ul className="pp-rules">{VELLUM_RULES.map(([p, t]) => <li key={t}>{t} {pg(p)}</li>)}</ul>
        <p className="pp-src">நூலின் கடைசி வரியில் சொல்லப்படும் மூலிகை வேர் அட்டகன்மத்தை உரையாசிரியரே "உபதேச முறையில் வர வேண்டியது" என்று விளக்கவில்லை – அதனால் இங்கும் இல்லை.</p>
      </div>
    </>
  )
}
