import { useEffect, useMemo, useState } from 'react'
import { nakName, planetName, signName } from '../lib/i18n.js'
import { panchangNow } from '../lib/astro.js'
import {
  AMIRTHA, DOCTOR_NOTE, NADI_SINGLE, HEALTH_SOURCE, ONSET_DAYS, ONSET_HARD, PLANET_BODY, SIGN_BODY, STAR_AGES, STAR_HEALTH,
  SURGERY_NOTE, TREAT_SPECIAL, TREAT_STARS, amirthaWindow, healthReading,
  GRAHA_SAKTHI, SAKTHI_CAUSES, SAKTHI_NOTE, SAKTHI_STEPS, weakForSakthi,
} from '../lib/health.js'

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
      </details>
      <small className="muted">ஆதாரம்: {HEALTH_SOURCE}. மரண நாள் / ஆயுள் முடிவு போன்ற கணிப்புகள் வேண்டுமென்றே சேர்க்கப்படவில்லை.</small>
    </section>
  )
}
