import { useEffect, useMemo, useState } from 'react'
import { nakName, planetName, signName } from '../lib/i18n.js'
import { panchangNow } from '../lib/astro.js'
import {
  AMIRTHA, DOCTOR_NOTE, NADI_SINGLE, HEALTH_SOURCE, ONSET_DAYS, ONSET_HARD, PLANET_BODY, SIGN_BODY, STAR_AGES, STAR_HEALTH,
  SURGERY_NOTE, TREAT_SPECIAL, TREAT_STARS, amirthaWindow, healthReading,
  GRAHA_SAKTHI, SAKTHI_CAUSES, SAKTHI_NOTE, SAKTHI_STEPS, weakForSakthi,
} from '../lib/health.js'
import {
  CHILD_NOTE, CONCEIVE_AVOID, DOSHA_DAYS, GRADE_LAGNA, GRADE_MONTH, GRADE_STAR, GRADE_TITHI, GRADE_WEEKDAY, HD_SOURCE, MED_STARS, MOON_PHASE_NOTE,
  SURGERY_BOOK, bookHealthYogas, onsetToday, treatToday,
} from '../lib/healthDays.js'
import { WEEKDAYS } from '../lib/tables.js'
import { MUDRAS, MUDRA_DIET, MUDRA_RULES, MUDRA_NOTE, MUDRA_SIT, MUDRA_SOURCE } from '../lib/mudra.js'

const GRADE_CLS = { 'உ': 'good', 'ம': 'mid', 'அ': 'bad' }
const GRADE_TXT = { 'உ': 'உத்தமம்', 'ம': 'மத்திமம்', 'அ': 'அதமம்' }
const MONTHS = ['சித்திரை', 'வைகாசி', 'ஆனி', 'ஆடி', 'ஆவணி', 'புரட்டாசி', 'ஐப்பசி', 'கார்த்திகை', 'மார்கழி', 'தை', 'மாசி', 'பங்குனி']
const TITHI_N = ['பிரதமை', 'துவிதியை', 'திருதியை', 'சதுர்த்தி', 'பஞ்சமி', 'சஷ்டி', 'சப்தமி', 'அஷ்டமி', 'நவமி', 'தசமி', 'ஏகாதசி', 'துவாதசி', 'திரயோதசி', 'சதுர்த்தசி']

const N = (p) => planetName('ta', p)
const S = (s) => signName('ta', s)
const T = (d) => d.toLocaleTimeString('ta-IN', { hour: '2-digit', minute: '2-digit' })

/** மருத்துவ ஜோதிடம்: நோய் எதிர்ப்பு, உடல் பாகம், கிரகச் சேர்க்கை, தசா நேரம், இன்றைய மருந்து நேரம். */
export default function HealthSection({ chart }) {
  const r = useMemo(() => healthReading(chart), [chart])
  const [today, setToday] = useState(null)
  useEffect(() => {
    let live = true
    panchangNow({ lat: chart.lat, lon: chart.lon, timeZone: chart.timeZone }).then((p) => live && setToday(p)).catch(() => {})
    return () => { live = false }
  }, [chart])
  if (!r) return null
  const moonNak = chart.panchang?.nakshatra
  const star = Number.isInteger(moonNak) ? STAR_HEALTH[moonNak] : null
  const amr = today ? amirthaWindow(today.nakshatra, today.sunrise) : null
  const ro = r.roga
  const weak = weakForSakthi(chart)
  const bk = bookHealthYogas(chart)
  const on = today ? onsetToday(today, chart) : null
  const tr = today ? treatToday(today, chart) : null
  const sugar = [...(r.combos || []), ...(r.points || []), ...(r.planetLines || [])].some((x) => /நீரிழிவு|சர்க்கரை/.test(x.text || x.line || ''))
  return (
    <section id="sec-health" className="result-block golden health">
      <h2 className="result-title">ஆரோக்கியம் – மருத்துவ ஜோதிடம்</h2>
      <p className="hl-doc">⚕️ {DOCTOR_NOTE}</p>

      <div id="hl-main" className="gp-box">
        <h3>உடல் உறுதி & நோய் எதிர்ப்பு</h3>
        <ul className="vg-list">
          {r.points.map((x) => <li key={x.src + x.text} className={x.tone}>{x.text}</li>)}
          {!r.points.length && <li>குறிப்பிடத்தக்க தனி அமைப்பு இல்லை; பொது ஜாதக பலம் பார்க்கவும்.</li>}
        </ul>
      </div>

      <div id="hl-roga" className="gp-box">
        <h3>ரோக ஸ்தானம் (6) & ஆயுள் ஸ்தானம் (8)</h3>
        <ul className="vg-list">
          <li>6-ம் வீடு {S(ro.sign6)} ({SIGN_BODY[ro.sign6][0]}) · {r.sixthKind}</li>
          <li>6-ம் அதிபதி {N(ro.L6)} → {S(ro.L6sign)} ({ro.L6house}-ம் பாவம்): இவர் தசா / புக்தியில் <b>{SIGN_BODY[ro.L6sign]?.[3]}</b> கவனம்.</li>
          <li>6-ம் அதிபதி {N(ro.L6)} காரகத்துவம்: {PLANET_BODY[ro.L6][2]}.</li>
          {ro.in6.length > 0 && <li>6-ல்: {ro.in6.map((p) => `${N(p)} (${PLANET_BODY[p][2]})`).join(' · ')}</li>}
          {ro.in8.length > 0 && <li className="bad">8-ல் (நாள்பட்ட / பரம்பரை): {ro.in8.map((p) => `${N(p)} (${PLANET_BODY[p][1]})`).join(' · ')}</li>}
          <li>8-ம் வீடு {S(ro.sign8)}: {SIGN_BODY[ro.sign8][0]} – பரம்பரை, பூர்வ ஜென்ம நோய் இடம்.</li>
        </ul>
      </div>

      <div id="hl-body" className="gp-box">
        <h3>கிரகம் இருக்கும் ராசி → உடல் பாகம்</h3>
        <ul className="vg-list">
          {r.body.map((b) => <li key={b.p} className={['Mars', 'Saturn'].includes(b.p) ? 'bad' : 'mid'}><b>{N(b.p)}</b> {S(b.sign)} ({b.house}) – {b.part}: {b.why}</li>)}
        </ul>
        {r.planetLines.length > 0 && (
          <>
            <h4>கிரகம் நின்ற பாவப்படி</h4>
            <ul className="vg-list">{r.planetLines.map((x) => <li key={x.p}><b>{N(x.p)} {x.house}-ல்:</b> {x.line}</li>)}</ul>
          </>
        )}
        <small className="muted">ராசியும் கிரகமும் சேரும் பொதுப் பாகமே துல்லியம் (எ.கா. ரிஷபத்தில் சூரியன் = கண்; ஆணுக்கு வலது, பெண்ணுக்கு இடது).</small>
      </div>

      {r.combos.length > 0 && (
        <div id="hl-combo" className="gp-box">
          <h3>கிரகச் சேர்க்கை நோய் (நாடி முறை)</h3>
          <ul className="vg-list">{r.combos.map((x) => <li key={x.ps.join()} className="bad"><b>{x.ps.map(N).join(' + ')}</b> ({x.house}-ம் பாவம்): {x.text}</li>)}</ul>
        </div>
      )}
      {(r.saaram?.length > 0 || r.worship?.length > 0) && (
        <div className="gp-box">
          <h3>சாரப்படி உடல் போக்கு (பஞ்ச அம்ச நாடி)</h3>
          {r.saaram.length > 0 && <ul className="vg-list">{r.saaram.map((x) => <li key={x.p + x.l} className={x.tone}><b>{N(x.p)}</b> {N(x.l)} சாரத்தில் (நட்சத்திரத்தில்): {x.text}</li>)}</ul>}
          {r.worship.length > 0 && <><h4>🙏 சேர்க்கைக்கு ஏற்ற வழிபாடு</h4><ul className="vg-list">{r.worship.map((x) => <li key={x.ps.join()} className="good"><b>{x.ps.map(N).join(' + ')}</b>: {x.text}</li>)}</ul></>}
        </div>
      )}
      {r.treat?.length > 0 && <p className="hl-doc">🌿 நாடி முறைப்படி துணை சிகிச்சை: {r.treat.map(([p, t]) => `${N(p)} 6-ம் இட சம்பந்தம் → ${t}`).join(' · ')} (முக்கிய மருத்துவத்துடன் சேர்த்து, மருத்துவர் ஆலோசனைப்படி).</p>}

      <div id="hl-time" className="gp-box">
        <h3>நோய் வரும் / விலகும் காலம்</h3>
        <p>6-ம் அதிபதி <b>{N(r.lords.sick)}</b> புக்தியில் வரும் உபாதை, 8-ம் அதிபதி <b>{N(r.lords.worse)}</b> புக்தியில் அதிகமாகி, 5-ம் அதிபதி <b>{N(r.lords.heal)}</b> புக்தியில் விலகும்.</p>
        {r.timing.length > 0 && (
          <ul className="vg-list">
            {r.timing.map((t) => <li key={t.who} className={t.tags.some((x) => x.includes('நிவாரண')) ? 'good' : t.tags.length ? 'bad' : ''}>இப்போது {t.who}: <b>{N(t.p)}</b>{t.tags.length ? ` – ${t.tags.join(', ')}` : ' – ரோக சம்பந்தம் இல்லை'}{t.tags.length && !t.tags.some((x) => x.includes('நிவாரண')) ? ` → ${PLANET_BODY[t.p][1]} கவனம்` : ''}</li>)}
          </ul>
        )}
        <small className="muted">கோச்சாரத்தில்: 6, 8 அதிபதிகள் நின்ற ராசி / அதன் திரிகோணத்தில் குரு அல்லது சனி வரும்போதும், லக்னம் / லக்னாதிபதி ராசியின் திரிகோணத்தில் ராகு வரும்போதும் கவனம். குருவுக்கு 6, 8-ல் நிற்கும் கிரக தசையிலும் கவனம்.</small>
      </div>

      {star && (
        <div id="hl-star" className="gp-box">
          <h3>ஜன்ம நட்சத்திரம் {nakName('ta', moonNak)} – உடல் போக்கு</h3>
          <ul className="vg-list">
            <li>{star[0]}</li>
            {star[1] && chart.gender !== 'male' && <li><b>பெண்களுக்கு:</b> {star[1]}</li>}
          </ul>
          <details className="astro-only">
            <summary>🔒 கவனம் வேண்டிய வயதுகள் – ஜோதிடருக்கு மட்டும்</summary>
            <p>{STAR_AGES[moonNak]}</p>
            <small className="muted">பாரம்பரியக் குறிப்பு; ஜாதகரைப் பயமுறுத்தாமல், அந்த வயதில் முன்னெச்சரிக்கையாக மட்டும் சொல்லவும். அச்சில் வராது.</small>
          </details>
        </div>
      )}

      {r.spouse.length > 0 && (
        <div id="hl-spouse" className="gp-box">
          <h3>வாழ்க்கைத் துணையின் உடல் நலம்</h3>
          <ul className="vg-list">{r.spouse.map((x) => <li key={x} className="bad">{x}</li>)}</ul>
        </div>
      )}

      {r.private.length > 0 && (
        <details className="astro-only">
          <summary>🔒 அந்தரங்க உடல் நலம் – ஜோதிடருக்கு மட்டும் ({r.private.length})</summary>
          <ul className="vg-list">{r.private.map((x) => <li key={x} className="bad">{x}</li>)}</ul>
          <small className="muted">ஆண் / பெண் ஜாதகத்துக்குப் பொருந்தும் வரிகளை மட்டும் எடுக்கவும்; மருத்துவரைப் பார்க்கச் சொல்லவும். அச்சில் வராது.</small>
        </details>
      )}

      {bk && (
        <div id="hl-book" className="gp-box">
          <h3>நூல் நோய் யோகம் (மருத்துவமும் சோதிடமும்)</h3>
          <ul className="vg-list">
            {bk.points.map((x) => <li key={x} className="bad">{x}</li>)}
            {!bk.points.length && <li>நூலின் நோய் யோகங்களில் எதுவும் இந்த ஜாதகத்தில் பொருந்தவில்லை.</li>}
            <li className="mid">6-ம் வீடு {S((chart.ascSign + 5) % 12)}: {bk.cure} (6-ம் அதிபதி {N(bk.L6)}).</li>
          </ul>
          {(bk.private.length > 0 || bk.child.length > 0) && (
            <details className="astro-only">
              <summary>🔒 அந்தரங்கம் / குழந்தைப் பேறு – ஜோதிடருக்கு மட்டும் ({bk.private.length + bk.child.length})</summary>
              {bk.private.length > 0 && <ul className="vg-list">{bk.private.map((x) => <li key={x} className="bad">{x}</li>)}</ul>}
              {bk.child.length > 0 && <><h4>குழந்தைப் பேறு</h4><ul className="vg-list">{bk.child.map((x) => <li key={x} className="mid">{x}</li>)}</ul><small className="muted">{CHILD_NOTE}</small></>}
              <p><small>கருத்தரிப்புக்குத் தவிர்க்க வேண்டிய நட்சத்திரங்கள்: {CONCEIVE_AVOID.flat().map((n) => nakName('ta', n)).join(', ')}. அச்சில் வராது.</small></p>
            </details>
          )}
        </div>
      )}

      <div id="hl-today" className="gp-box">
        <h3>இன்று – மருந்து & சிகிச்சை நேரம்</h3>
        {!today && <p className="muted">கணக்கிடுகிறது…</p>}
        {today && (
          <ul className="vg-list">
            <li>இன்றைய நட்சத்திரம் <b>{nakName('ta', today.nakshatra)}</b>{amr && <> · 🌿 அமிர்த நாழிகை (மருந்து உண்ண): <b>{T(amr.from)} – {T(amr.to)}</b> (உதயத்திலிருந்து {amr.n[0]}–{amr.n[1]} நாழிகை)</>}</li>
            <li className={TREAT_STARS.includes(today.nakshatra) ? 'good' : 'mid'}>
              சிகிச்சை தொடங்க: {TREAT_STARS.includes(today.nakshatra) ? 'உகந்த நட்சத்திரம்' : 'சாதாரணம் (அவசரம் இல்லையெனில் உகந்த நாள் பார்க்கலாம்)'}
              {TREAT_SPECIAL[today.nakshatra] ? ` · சிறப்பு: ${TREAT_SPECIAL[today.nakshatra]}` : ''}
            </li>
            <li className={ONSET_HARD.includes(today.nakshatra) ? 'bad' : ''}>இன்று தொடங்கும் உபாதை: {ONSET_DAYS[today.nakshatra]}{ONSET_HARD.includes(today.nakshatra) ? ' – இந்த நட்சத்திரத்தில் தொடங்கும் நோய் அதிகம் வருத்தும்; உடனே மருத்துவம்.' : ''}</li>
            {Number.isInteger(today.pada) && (() => { const ms = Math.floor((today.nakshatra * 4 + today.pada) / 9); return <li>இன்று சந்திரன் {S(ms)}: {SIGN_BODY[ms][0]} – இந்த பாகத்துக்குத் திட்டமிட்ட அறுவை இன்று வேண்டாம்.</li> })()}
            {on && <li className={on.pada?.startsWith('தீவிர') ? 'bad' : 'mid'}>இன்று ({nakName('ta', today.nakshatra)} பாதம் {Number.isInteger(today.pada) ? today.pada + 1 : '—'}) தொடங்கும் நோய்: {on.pada || 'நூல் குறிப்பு இல்லை'} · நட்சத்திரப்படி {on.cure2}.</li>}
            {on?.notes.map((x) => <li key={x} className="bad">{x}</li>)}
            {tr && (
              <li className={tr.overall}>
                சிகிச்சை நாள் தரம்: {tr.grades.map(([k, g]) => <span key={k} className={`hl-chip ${GRADE_CLS[g]}`}>{k} {GRADE_TXT[g]}</span>)}
              </li>
            )}
            {tr && <li className={tr.med ? 'good' : 'mid'}>மருந்து உண்ணத் தொடங்க: {tr.med ? 'நூல்படி உகந்த நாள்' : 'நூல்படி சாதாரணம்'}{tr.dosha.length ? ` · இன்று சிறப்பு: ${tr.dosha.join(', ')} மருந்து` : ''}.</li>}
            {tr && <li className={tr.oil}>🛢️ எண்ணெய்க் குளியல்: {tr.oil === 'good' ? 'உகந்த நாள்' : tr.oil === 'bad' ? 'இன்று வேண்டாம்' : 'சாதாரணம்'} · நோய் தேறியவர் முதல் குளியல்: {tr.bath ? 'உகந்த நாள்' : 'வேறு நாள் நல்லது'}.</li>}
            {tr?.phase && <li className="bad">🌗 {MOON_PHASE_NOTE}</li>}
          </ul>
        )}
        <small className="muted">{SURGERY_NOTE} அவசர நிலையில் (பாம்புக்கடி, விபத்து) அமிர்த நாழிகைக்குக் காத்திருக்க வேண்டாம்; உடனே மருத்துவம்.</small>
      </div>

      <details id="hl-sakthi" className="gp-box">
        <summary>🧘 கிரக சக்தி தியானம் – துணை முறை{weak.length ? ` (பலம் குறைந்த கிரகம் [${weak.length}])` : ''}</summary>
        <p className="hl-doc">⚕️ {SAKTHI_NOTE}</p>
        {weak.length > 0 ? (
          <table className="hl-table">
            <thead><tr><th>கிரகம்</th><th>ஏன்</th><th>தொடர்புடைய உறுப்பு</th><th>விரல்</th></tr></thead>
            <tbody>{weak.map((w) => <tr key={w.planet}><th>{N(w.planet)}</th><td>{w.why.join(', ')}</td><td>{GRAHA_SAKTHI[w.planet][0]}</td><td>{GRAHA_SAKTHI[w.planet][2]}</td></tr>)}</tbody>
          </table>
        ) : <p>லக்னப்படி நீசம் / அஸ்தமனம் / 6-8-12 கிரகம் இல்லை.</p>}
        <p><b>நூல் சொல்லும் காரணம்:</b> {SAKTHI_CAUSES.join(' · ')}.</p>
        <p><b>செய்முறை:</b></p>
        <ol>{SAKTHI_STEPS.map((x) => <li key={x}>{x}</li>)}</ol>
        <table className="hl-table">
          <thead><tr><th>கிரகம்</th><th>உறுப்பு</th><th>பலன்</th><th>விரல்</th></tr></thead>
          <tbody>{Object.entries(GRAHA_SAKTHI).map(([p, v]) => <tr key={p}><th>{p === 'Rahu' ? 'ராகு / கேது' : N(p)}</th><td>{v[0]}</td><td>{v[1]}</td><td>{v[2]}</td></tr>)}</tbody>
        </table>
      </details>

      <details className="gp-box">
        <summary>அடிப்படை: ராசி, கிரகம் → உடல் பாகம் & நோய் (குறிப்பு அட்டவணை)</summary>
        <table className="hl-table">
          <tbody>
            {SIGN_BODY.map((s, i) => <tr key={i}><th>{S(i)}</th><td>{s[0]}</td><td>{s[1]} · {s[2]}</td></tr>)}
          </tbody>
        </table>
        <table className="hl-table">
          <tbody>
            {Object.entries(PLANET_BODY).map(([p, v]) => <tr key={p}><th>{N(p)}</th><td>{v[0]}</td><td>{v[1]}<br /><small>நாடி: {NADI_SINGLE[p]}</small></td><td>💎 {v[3]}</td></tr>)}
          </tbody>
        </table>
        <p>ரோகாதிபதி ரத்தினம் (இந்த லக்னத்துக்கு): <b>{ro.gem}</b> – நோய் தந்த கிரக ரத்தினத்துடன் சேர்த்து, ஜோதிட ஆலோசனைப்படி மட்டும்; நோய் தணிந்ததும் கழற்றலாம் என்பது மரபு.</p>
        <p className="muted">அமிர்த நாழிகை அட்டவணை (27): {AMIRTHA.map((w, i) => `${nakName('ta', i)} ${w[0]}–${w[1]}`).join(' · ')}</p>
        <h4>சிகிச்சை நாள் தர அட்டவணை (உ உத்தமம் · ம மத்திமம் · அ அதமம்)</h4>
        <table className="hl-table">
          <tbody>
            <tr><th>கிழமை</th><td>{WEEKDAYS.map((w, i) => `${w[0]} ${GRADE_WEEKDAY[i]}`).join(' · ')}</td></tr>
            <tr><th>திதி</th><td>{TITHI_N.map((t, i) => `${t} ${GRADE_TITHI[i]}`).join(' · ')} · பௌர்ணமி ம · அமாவாசை அ</td></tr>
            <tr><th>நட்சத்திரம்</th><td>{[...GRADE_STAR].map((g, i) => `${nakName('ta', i)} ${g}`).join(' · ')}</td></tr>
            <tr><th>லக்னம்</th><td>{[...GRADE_LAGNA].map((g, i) => `${S(i)} ${g}`).join(' · ')}</td></tr>
            <tr><th>மாதம்</th><td>{[...GRADE_MONTH].slice(0, 12).map((g, i) => `${MONTHS[i]} ${g}`).join(' · ')}</td></tr>
          </tbody>
        </table>
        <p>மருந்து உண்ணத் தொடங்க உகந்த நட்சத்திரம்: {MED_STARS.map((n) => nakName('ta', n)).join(', ')} (ரிக்தை திதி தவிர).</p>
        <p>நோய் வாரியாக: {DOSHA_DAYS.map(([k, st]) => `${k} – ${st.map((n) => nakName('ta', n)).join(', ')}`).join(' · ')}</p>
        <p>{SURGERY_BOOK}</p>
      </details>
      <details id="hl-mudra" className={`gp-box hl-mudra${sugar ? ' on' : ''}`} open={sugar}>
        <summary><b>🙏 சர்க்கரை நோய்க்கு முத்திரைகள்</b>{sugar ? ' – இந்த ஜாதகத்தில் நீரிழிவுக் குறிப்பு உள்ளது' : ' (பொது)'}</summary>
        <p className="hl-doc">⚕️ {MUDRA_NOTE}</p>
        <p>{MUDRA_SIT}</p>
        <table className="hl-table">
          <tbody>{MUDRAS.map(([n, how, when, use]) => <tr key={n}><th>{n}</th><td>{how}</td><td>{when}</td><td>{use}</td></tr>)}</tbody>
        </table>
        <ul>{MUDRA_RULES.map((t) => <li key={t}>{t}</li>)}</ul>
        <p>{MUDRA_DIET}</p>
        <small className="muted">ஆதாரம்: {MUDRA_SOURCE}</small>
      </details>
      <small className="muted">ஆதாரம்: {HEALTH_SOURCE}; {HD_SOURCE}. மரண நாள் / ஆயுள் முடிவு போன்ற கணிப்புகள் வேண்டுமென்றே சேர்க்கப்படவில்லை.</small>
    </section>
  )
}
