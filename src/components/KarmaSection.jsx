import { useEffect, useState } from 'react'
import { tithiLabel } from './BasicDetails.jsx'
import NithyaDeviCard from './NithyaDeviCard.jsx'
import KarmaAxisCard from './KarmaAxisCard.jsx'
import TarpanamDays from './TarpanamDays.jsx'
import KarmaTimeline from './KarmaTimeline.jsx'
import ParikaraPlanCard from './ParikaraPlanCard.jsx'
import { panchangOnDate } from '../lib/astro.js'
import { currentPeriod } from '../lib/dasa.js'
import { fmtDate, nakName, pick, planetName, signName } from '../lib/i18n.js'
import { KARMA_PAGES as PG, KARMA_SOURCE, MEDICAL_TEXT, MUDAKKU_ALSO_SRC, MUDAKKU_TIPS, karmaAnalysis, tithiGuide } from '../lib/karma.js'
import { NITHYA_DEVIS, deviForTithi, deviPhoto } from '../lib/nithya.js'
import { tithiTemple, tithiToday, trSource } from '../lib/tithiRules.js'
import { CHILD_STAR_NOTE, TS_SOURCE, YOGA_SECRET, starsOf, tithiSecret } from '../lib/tithiSecrets.js'
import { MK_GROUPS, MK_SOURCE, MUDAKKU_TEMPLES, mudakkuTemples } from '../lib/mudakkuTemples.js'
import { YN_RULES, YN_SOURCE, yogiNama } from '../lib/yogiNama.js'
import { DASA_ORDER, SIGN_LORDS, TAMIL_MONTHS, TITHIS, WEEKDAYS, YOGAS } from '../lib/tables.js'

const today = () => new Date().toISOString().slice(0, 10)
const tithiName = (n) => (n === 15 ? 'பௌர்ணமி' : n === 30 ? 'அமாவாசை' : TITHIS[n - 1][0])
const DIR = {
  up: ['ஆரோகணம் ↑', 'Ascending ↑', 'uttamam'],
  down: ['அவரோகணம் ↓', 'Descending ↓', 'none'],
  exalt: ['உச்சம்', 'Exalted', 'uttamam'],
  debil: ['நீச்சம்', 'Debilitated', 'none'],
}

/** பூர்வ ஜென்ம கர்மா: முடக்கு, திதி சூன்யம், யோகி / அவயோகி, ஆரோகணம், பரிகாரம், திதி வழிகாட்டி. */
export default function KarmaSection({ chart, lang }) {
  const en = lang === 'en'
  const k = karmaAnalysis(chart)
  const [devi, setDevi] = useState(() => deviForTithi(chart.panchang?.tithi ?? 0))
  if (!k) return null
  const { mudakku: m, soonya: s, yogi: y, remedy: r, birth: b } = k
  const P = (p) => planetName(lang, p)
  const S = (x) => signName(lang, x)
  const list = (ps) => (ps.length ? ps.map(P).join(', ') : en ? 'none' : 'இல்லை')
  const pg = (x) => <span className="page">({en ? 'p.' : 'பக்கம்'} {x})</span>
  const now = chart.dasa ? currentPeriod(chart.dasa) : null
  const yn = yogiNama(chart, k, now)
  const mDasas = chart.dasa ? chart.dasa.dasas.filter((d) => m.dasaLords.includes(d.lord)) : []

  return (
    <section id="sec-karma" className="result-block karma">
      <h2 className="result-title">{en ? 'Past-birth karma – Mudakku & Tithi Soonyam' : 'பூர்வ ஜென்ம கர்மா – முடக்கு, திதி சூன்யம்'}</h2>
      {en && <p className="hint">The rules are shown in Tamil, as written in the source PDF.</p>}

      <div className="karma-facts">
        <Fact k={en ? "Sun's star" : 'சூரியன் நட்சத்திரம்'} v={nakName(lang, m.sunNak)} />
        <Fact k={en ? 'Mudakku rasi' : 'முடக்கு ராசி'} v={`${S(m.sign)} · ${m.house}${en ? 'th house' : 'ம் பாவம்'}`} tone="bad" />
        <Fact k={en ? 'Mudakku lord' : 'முடக்கு அதிபதி'} v={`${P(m.lord)}${m.strength.pct ? ` · ${m.strength.pct}%` : ''}`} />
        <Fact k={en ? 'Tithi soonya rasi' : 'திதி சூன்ய ராசி'} v={s.signs.map(S).join(', ')} tone="bad" />
        <Fact k={en ? 'Yogi / Avayogi' : 'யோகி / அவயோகி'} v={`${P(y.yogi)} (${nakName(lang, y.nak)}) / ${P(y.avayogi)} (${nakName(lang, y.avayogiNak)})`} />
        <Fact k={en ? 'Vainasika star' : 'வைநாசிக நட்சத்திரம்'} v={nakName(lang, y.vainasika)} />
      </div>

      {!en && chart.panchang && (() => {
        const ts = tithiSecret(chart.panchang.tithi)
        const ys = YOGA_SECRET[chart.panchang.yoga]
        const kids = [['முடக்கு நட்சத்திரம்', [m.pointing]], [`சூன்யாதிபதி ${P(s.primaryLord)} நட்சத்திரங்கள்`, starsOf(s.primaryLord)], ['அவயோகி நட்சத்திரம்', [y.avayogiNak]], ['22-வது வைநாசிக நட்சத்திரம்', [y.vainasika]]]
        return (
          <details id="k-secret" className="palan-card astro-only">
            <summary>🔒 திதி / யோக ரகசியம் & குடும்பக் குழந்தை நட்சத்திரம் – ஜோதிடருக்கு மட்டும்</summary>
            <p><b>பிறந்த திதி {ts[0]}:</b> {ts[1]}</p>
            {ys && <p><b>நாமயோகம்:</b> {ys}</p>}
            <p><b>இந்தக் குடும்பத்தில் குழந்தைகள் பெரும்பாலும் பிறக்கும் நட்சத்திரங்கள்:</b></p>
            <ul>{kids.map(([k2, ns]) => <li key={k2}>{k2}: <b>{ns.map((n) => nakName(lang, n)).join(', ')}</b></li>)}</ul>
            <p className="muted">{CHILD_STAR_NOTE}</p>
            <p className="page">({TS_SOURCE}; இவை நேரடியான ஒரு-வரிக் குறிப்புகள் – வாடிக்கையாளரிடம் மென்மையாக, பரிகாரத்துடன் சொல்லவும்.)</p>
          </details>
        )
      })()}

      {!en && chart.dasa && <KarmaTimeline chart={chart} k={k} />}
      {!en && <ParikaraPlanCard chart={chart} />}

      <div id="k-mudakku" className="palan-card bad">
        <h3>{en ? 'Mudakku (past-birth block)' : 'முடக்கு'} {pg(PG.mudakku)}</h3>
        <ol className="karma-steps">
          <li>சூரியன் நின்ற நட்சத்திரம்: <b>{nakName(lang, m.sunNak)}</b></li>
          <li>குறிகாட்டும் நட்சத்திரம் (மூலம் வரை எண்ணி, பூராடம் முதல் எண்ணியது): <b>{nakName(lang, m.pointing)}</b> {pg(3)}</li>
          <li>முடக்கு ராசி: <b>{S(m.sign)}</b> – லக்னத்திலிருந்து <b>{m.house}-ம் பாவம்</b></li>
          <li>முடக்கு அதிபதி (நிவர்த்தி நாதன்): <b>{P(m.lord)}</b> – {m.lordHouse}-ம் பாவத்தில் ({S(chart.positions[m.lord].sign)})</li>
        </ol>
        <h4>{m.house}-ம் இடம் முடக்கு – இப்பிறவியில் கர்ம பலன் {pg(m.houseInfo.page)}</h4>
        <p>{m.houseInfo.text}</p>
        {m.also && <p className="muted">மற்றொரு பார்வை: {m.also} <small>({MUDAKKU_ALSO_SRC})</small></p>}
        {m.double.length > 0 && <p className="mk-double">⚠️ இரட்டிப்பு முடக்கு: {m.double.map(P).join(', ')} {m.double.length > 1 ? 'இருவரும்' : ''} புனர்பூசம் / விசாகம் / பூரட்டாதி நட்சத்திரத்தில் – இரண்டு மடங்கு சோதனைகள் வரலாம்; பொறுமையும் பரிகாரமும் தேவை. இந்நிலையில் வியதிபாதன் உபகிரகம் இயங்கும்; திருச்செங்கோடு அர்த்தநாரீஸ்வரர் வழிபாடு உகந்தது. <small>({MUDAKKU_ALSO_SRC})</small></p>}
        {m.houseInfo.cause && (
          <>
            <h4>பூர்வ ஜென்ம காரணம் {pg(5)}</h4>
            <p>{m.houseInfo.cause}</p>
          </>
        )}
        <MudakkuTemple chart={chart} m={m} S={S} />
        {m.severe && <p className="muted">1, 5, 9, 10, 11 பாவங்கள் முடக்கு ராசியானால் அதிக பாதிப்பு – அந்த பாவாதிபதிகள் வலுப்பெற்றாலும் சுப பலன் தராது; பஞ்ச மகா புருஷ பாதக தோஷம் இருந்தால் மட்டுமே இவை முழுமையாகப் பாதிக்கும். {pg('4–5')}</p>}

        <h4>முடக்கின் வீரியம் {pg('8–9')}</h4>
        <ul>
          <li>{m.strength.note}</li>
          <li>முடக்கு அதிபதியின் நட்சத்திரக் காலில் உள்ள கிரகங்கள்: <b>{list(m.inLordStars)}</b>
            {m.grade1.length > 0 && <> – <span className="pill none">முதல்தர பாதிப்பு</span> 1/5/9 அதிபதி {list(m.grade1)}</>}
            {m.grade2.length > 0 && <> – <span className="pill madhyamam">இரண்டாம் தர பாதிப்பு</span> 1/4/7/10 அதிபதி {list(m.grade2)}</>}
            {!m.grade1.length && !m.grade2.length && ' – 1/5/9, 1/4/7/10 அதிபதிகள் மாட்டவில்லை (நலம்).'}
          </li>
          <li>முடக்கு அதிபதியுடன் சேர்ந்த கிரகங்கள்: <b>{list(m.conjunct)}</b></li>
          <li>முடக்கு அதிபதியின் பார்வை 8-ம் வீட்டில்: {m.aspects8 ? <span className="pill none">உண்டு – நல்லதல்ல</span> : <span className="pill uttamam">இல்லை</span>}</li>
          {m.navExalted && <li>முடக்கு அதிபதி நவாம்சத்தில் உச்சம் – அதிகமான முடக்கத்தைத் தருவார். {pg(10)}</li>}
          {m.kumbhaGood.length > 0 && <li>கும்பத்தில் {list(m.kumbhaGood)} – நல்ல பலனைக் கொடுப்பார்கள். {pg(9)}</li>}
          {m.nivarthi.length > 0 && <li><b>நிவர்த்தி:</b> யோகி நட்சத்திரக் காலில் உள்ள {list(m.nivarthi)} முடக்கு அதிபதியைப் பார்ப்பதால் / சேர்வதால் முடக்கு இயற்கையாக நிவர்த்தி ஆகும். {pg(12)}</li>}
        </ul>

        <h4>எப்போது வேலை செய்யும்</h4>
        <ul>
          <li>முடக்கு அதிபதி {P(m.lord)}{m.dasaLords.length > 1 && <>, முடக்கு ராசியில் உள்ள {list(m.dasaLords.slice(1))}</>} – இவர்களின் தசா புத்தியில் முடக்கு பலன் நடைபெறும். {pg(8)}
            {mDasas.length > 0 && (
              <div className="karma-dasas">
                {mDasas.map((d) => (
                  <span key={d.lord} className={now?.dasa === d.lord ? 'now' : ''}>{P(d.lord)} தசா: {fmtDate(d.start, chart)} – {fmtDate(d.end, chart)}{now?.dasa === d.lord ? ' (இப்போது)' : ''}</span>
                ))}
              </div>
            )}
            {now && m.dasaLords.includes(now.bhukti) && <div><span className="pill madhyamam">இப்போது {P(now.bhukti)} புத்தி – முடக்கு காலம்</span></div>}
          </li>
          <li>முடக்கு ராசிக்கு 5, 9-ல் கோச்சார சூரியன் வரும் <b>{m.goodTransit.map((x) => pick(lang, TAMIL_MONTHS[x])).join(', ')}</b> மாதங்களில் பரிகாரம் செய்தால் திருமணம், குழந்தை, தொழில், வாகனம், படிப்பு, வெளிநாடு போன்ற சுபத் தன்மைகள் கிடைக்கும். {pg(4)}</li>
        </ul>
        <h4>டிப்ஸ் {pg(8)}</h4>
        <ul>{MUDAKKU_TIPS.map((x) => <li key={x}>{x}</li>)}</ul>
      </div>

      <div id="k-soonya" className="palan-card bad">
        <h3>{en ? 'Tithi Soonyam' : 'திதி சூன்யம்'}: {tithiLabel(lang, s.tithi)} {pg(PG.soonya)}</h3>
        <p>நித்ய தேவி: <a href="#nithya-card" onClick={() => setDevi(deviForTithi(s.tithi))}><b>{s.nithya}</b></a> – படம், மந்திரம் கீழே {pg(32)}</p>
        <div className="table-scroll">
          <table className="karma-table">
            <thead><tr><th>சூன்ய ராசி</th><th>கால புருஷ பாவம்</th><th>லக்னத்திலிருந்து</th><th>அதிபதி</th></tr></thead>
            <tbody>
              {s.houses.map((h) => (
                <tr key={h.sign} className={s.primary.includes(h.sign) ? 'hi' : ''}>
                  <td>{S(h.sign)}{s.primary.includes(h.sign) && s.signs.length > 1 ? ` (${s.shukla ? 'வளர்பிறை' : 'தேய்பிறை'})` : ''}</td>
                  <td>{h.kp}</td><td>{h.house}-ம் பாவம்</td><td>{P(SIGN_LORDS[h.sign])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>{s.text.text} {pg(s.text.page)}</p>
        <ul>
          <li>சூன்யாதிபதிகளின் ({list(s.lords)}) நட்சத்திர சாரம் வாங்கி நிற்கும் கிரகங்கள் நல்லது செய்வது மிகக் குறைவு: <b>{list(s.inSoonyaStars)}</b> {pg(24)}</li>
          {s.lordPlaces.map((l) => (
            <li key={l.lord}>{P(l.lord)} – {l.house}-ம் பாவம் ({S(l.sign)})
              {l.rajaYoga ? <> – <span className="pill uttamam">ராஜ யோகம்</span> 3/6/8/12-ல் பகை வீட்டில் சூன்யாதிபதி {pg(12)}</>
                : l.dusthana ? ' – 3/6/8/12-ல் உள்ளார் (பகை வீடானால் ராஜ யோகம்; இங்கு பகை வீடு அல்ல).' : ''}
            </li>
          ))}
        </ul>
      </div>

      <div className="palan-grid">
        <div id="k-yogi" className="palan-card">
          <h3>{en ? 'Yogi / Avayogi' : 'யோகி / அவயோகி'} {pg(PG.yogi)}</h3>
          <ul>
            <li>யோகி புள்ளி: {S(Math.floor(y.point / 30))} {(y.point % 30).toFixed(2)}° – {nakName(lang, y.nak)}</li>
            <li>யோகி: <b>{P(y.yogi)}</b> · சகயோகி: <b>{P(y.sahayogi)}</b> · உபயோகி: <b>{P(y.upayogi)}</b></li>
            <li>அவயோகி புள்ளி: {S(Math.floor(y.avayogiPoint / 30))} {(y.avayogiPoint % 30).toFixed(2)}° – அவயோகி: <b>{P(y.avayogi)}</b> ({nakName(lang, y.avayogiNak)}){y.avayogiOwnStar && <> – <span className="pill none">சுய சாரம்: இரட்டிப்பு தீய பலன்</span></>}</li>
            <li>யோகி நட்சத்திரக் காலில் உள்ள கிரகங்கள் (தசையில் நல்ல பலன்): <b>{list(y.inYogiStars)}</b></li>
            <li>உபயோகி நட்சத்திரக் காலில் உள்ளவர்கள் (தசா புத்தியில் நல்ல பலன்): <b>{list(y.inUpayogiStars)}</b></li>
            <li>வைநாசிக நட்சத்திரம் (ஜென்ம நட்சத்திரத்திலிருந்து 22வது): <b>{nakName(lang, y.vainasika)}</b> – அதிபதி {P(DASA_ORDER[y.vainasika % 9])}</li>
            <li>88-வது பாதம் (திருமணப் பொருத்தத்திற்கு மட்டும்): <b>{nakName(lang, Math.floor(y.pada88 / 4))} {(y.pada88 % 4) + 1}-ம் பாதம்</b></li>
          </ul>
          <p className="muted">யோகி புள்ளி = சூரியன் + சந்திரன் + 93°20′; அவயோகி புள்ளி = யோகி புள்ளி + 186°40′ (சூரியன் + சந்திரன் + 280°). சகயோகி = யோகி புள்ளி உள்ள ராசி அதிபதி. உபயோகி = விம்சோத்தரி வரிசையில் யோகிக்கு 4-வது கிரகம் (சுக்ல பட்சம்; கிருஷ்ண பட்சத்துக்குக் கீழே உள்ள அட்டையைப் பார்க்கவும்).</p>
        </div>

        {yn && (
          <div id="k-yogi-nama" className="palan-card yn-card">
            <h3>யோகி – அவயோகி நுட்பம் ({yn.shukla ? 'சுக்ல' : 'கிருஷ்ண'} பட்சம்)</h3>
            <ul>
              <li>அனுயோகி (யோகி புள்ளி ராசி அதிபதி): <b>{P(yn.anuyogi)}</b> · பட்சப்படி உப யோகி: <b>{P(yn.upayogi)}</b> · உப அவயோகி: <b>{P(yn.upaAvayogi)}</b></li>
              {yn.group.length > 0 && <li>யோகி குழு – இவர்களும் உதவுவர்: <b>{list(yn.group)}</b></li>}
              <li>அனுபவிப்பது (யோகி {P(yn.yogi)}): {yn.karaka[yn.yogi]}</li>
              <li>சுமக்க வேண்டியது (அவயோகி {P(yn.avayogi)}): {yn.karaka[yn.avayogi]}</li>
              <li className="yn-stars">நட்சத்திரங்கள் – யோகி: {yn.starsOf.yogi.join(', ')} · அவயோகி: {yn.starsOf.avayogi.join(', ')} · உப யோகி: {yn.starsOf.upayogi.join(', ')} · உப அவயோகி: {yn.starsOf.upaAvayogi.join(', ')}</li>
              <li className="muted">பலன் தரும் வரிசை: யோகி → யோகி நட்சத்திரக் கிரகங்கள் → அனுயோகி (சுமார் 70%).</li>
            </ul>
            {yn.now.length > 0 && (
              <p className="yn-now">இப்போது: {yn.now.map((n) => (
                <span key={n.w} className={`pill yn-${n.tone}`}>{n.w} {P(n.lord)}{n.roles.length ? ` – ${n.roles.join(', ')}` : ' – நடுநிலை'}</span>
              ))}</p>
            )}
            {yn.both && <p className="yn-now"><span className="pill yn-good">தசை, புக்தி இரண்டும் யோகத் தொடர்பு – வெற்றிக் காலம்</span></p>}
            {yn.good.length > 0 && <><h4>✅ யோகி முழுமையாகச் செய்யும் காரணங்கள்</h4><ul>{yn.good.map((x) => <li key={x}>{x}</li>)}</ul></>}
            {yn.weak.length > 0 && <><h4>• யோகி நன்மை குறையும் காரணங்கள் (கெடுதல் இல்லை)</h4><ul>{yn.weak.map((x) => <li key={x}>{x}</li>)}</ul></>}
            {yn.harm.length > 0 && <><h4>⚠️ அவயோகி கெடுதலைக் கூட்டுவது</h4><ul>{yn.harm.map((x) => <li key={x}>{x}</li>)}</ul></>}
            {yn.safe.length > 0 && <><h4>🛡 அவயோகி கெடுதல் குறைவது</h4><ul>{yn.safe.map((x) => <li key={x}>{x}</li>)}</ul></>}
            {yn.vip.length > 0 && <><h4>⭐ உயர் யோக அமைப்புச் சோதனை</h4><ul>{yn.vip.map((x) => <li key={x}>{x}</li>)}</ul></>}
            {yn.inAva.length > 0 && <p>அவயோகி நட்சத்திரத்தில் உள்ள கிரகங்கள் (தசா புக்தியில் கவனம்): <b>{list(yn.inAva)}</b>{yn.inAvaExa.length > 0 && <> – உச்சம் பெற்றும் மகிழ்ச்சி தராது: {list(yn.inAvaExa)}</>}</p>}
            <details className="yn-rules">
              <summary>நூல் விதிகள் ({YN_RULES.length})</summary>
              <ul>{YN_RULES.map((x) => <li key={x}>{x}</li>)}</ul>
            </details>
            <small className="muted">ஆதாரம்: {YN_SOURCE}</small>
          </div>
        )}

        <div className="palan-card good">
          <h3>{en ? 'Remedies' : 'பரிகாரம்'} {pg(PG.remedy)}</h3>
          <ul>
            <li>திதி தோஷ நிவர்த்தி ஸ்தலம் ({s.shukla ? 'வளர்பிறை' : 'தேய்பிறை'} {tithiName(s.n)}): <b>{tithiTemple(chart.panchang.tithi)[1]}</b> – அதிதேவதை {tithiTemple(chart.panchang.tithi)[0]}</li>
            <li>சூன்யாதிபதி {P(s.primaryLord)} நிற்கும் {nakName(lang, s.lordStar)} நட்சத்திரத்திற்குப் பரிகார ஸ்தலம்: <b>{r.starTemple}</b></li>
            <li>{s.shukla ? 'வளர்பிறையில்' : 'தேய்பிறையில்'} பிறந்தவர் <b>{r.when}யில்</b> சென்று பரிகாரம் செய்ய வேண்டும். {pg(25)}</li>
            <li>மாதம் 4 நாட்கள் – அமாவாசை, தமிழ் மாதப் பிறப்பு, வியதீபாத யோகம், வைதிருதி யோகம் – வருடத்திற்கு 48 தர்ப்பணங்கள் கொடுத்து வந்தால் முடக்கு, திதி சூன்ய பாதிப்பு இருக்காது. {pg('23–24')}<TarpanamDays /></li>
          </ul>
        </div>

        <div className="palan-card">
          <h3>{en ? 'Aarohanam / Avarohanam' : 'ஆரோகணம் / அவரோகணம்'} {pg(PG.aroha)}</h3>
          <div className="table-scroll">
            <table className="karma-table">
              <thead><tr><th>கிரகம்</th><th>ராசி</th><th>நவாம்சம்</th><th>சுப நிலை</th></tr></thead>
              <tbody>
                {k.aroha.map((a) => (
                  <tr key={a.planet}>
                    <td>{P(a.planet)}</td>
                    <td><span className={`pill ${DIR[a.rasi][2]}`}>{pick(lang, DIR[a.rasi])}</span></td>
                    <td><span className={`pill ${DIR[a.navamsa][2]}`}>{pick(lang, DIR[a.navamsa])}</span></td>
                    <td>{a.good ? '✓' : '–'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="muted">நீச்ச வீட்டிலிருந்து 4, 5, 7-ல் அல்லது உச்ச வீட்டிலிருந்து 3, 6, 8-ல் இருந்தால் சுப பலன் (✓). நவாம்ச நிலையைத் தசா புத்தி காலங்களில் பார்க்கவும்.</p>
        </div>

        <div className="palan-card">
          <h3>{en ? 'Birth day & tithi' : 'பிறந்த கிழமை, திதி'} {pg(37)}</h3>
          <ul>
            <li>{pick(lang, WEEKDAYS[b.weekday])}: {b.weekdayNature}</li>
            <li>{tithiName(s.n)}: {b.tithiNature}</li>
            <li>தவிர்க்க வேண்டிய திதிகள்: <b>{b.avoid.map(tithiName).join(', ')}</b> {pg(33)}</li>
            {b.conception && <li>கருவில் உயிர் ஏற்பட்ட நாள் (பிறந்த நாளிலிருந்து {b.female ? 253 : 242} நாட்கள் முன்): <b>{fmtDate(b.conception.toISOString(), chart)}</b> {pg(1)}</li>}
          </ul>
        </div>
      </div>

      {lang !== 'en' && <KarmaAxisCard chart={chart} />}
      <NithyaDeviCard chart={chart} devi={devi} setDevi={setDevi} />
      <TithiGuide chart={chart} lang={lang} onDevi={setDevi} />
      <p className="hint">இவை நூலில் உள்ள பொதுவான விதிகள்; முழு ஜாதகத்தையும் சேர்த்துப் பார்க்கவும். — {KARMA_SOURCE}</p>
    </section>
  )
}

function Fact({ k, v, tone }) {
  return <div className={`karma-fact${tone ? ' ' + tone : ''}`}><span>{k}</span><b>{v}</b></div>
}


/** Tithi guide for any date at the birth place (pages 17–20, 30, 33–41). */
function TithiGuide({ chart, lang, onDevi }) {
  const en = lang === 'en'
  const [date, setDate] = useState(today)
  const [day, setDay] = useState(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    let live = true
    if (!date) return undefined
    panchangOnDate(date, { lat: chart.lat, lon: chart.lon, timeZone: chart.timeZone, utcOffset: chart.utcOffset })
      .then((d) => { if (live) { setDay(d); setErr('') } })
      .catch((e) => { if (live) setErr(e.message) })
    return () => { live = false }
  }, [date, chart.lat, chart.lon, chart.timeZone, chart.utcOffset])
  const g = day ? tithiGuide(day, chart.panchang?.tithi) : null
  const td = day ? tithiToday(day, chart) : null

  return (
    <div className="palan-card tithi-guide">
      <h3>{en ? 'Tithi guide for a day' : 'திதி வழிகாட்டி – நாள் பார்க்க'}</h3>
      <label className="inline">{en ? 'Date' : 'தேதி'} <input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
      {err && <p className="error">{err}</p>}
      {g && (
        <>
          <p className="tg-head">
            <b>{tithiLabel(lang, day.tithi)}</b> · {pick(lang, WEEKDAYS[day.weekday])} · {pick(lang, YOGAS[day.yoga])} · {nakName(lang, day.nakshatra)}
            <span className="muted"> ({en ? 'at sunrise' : 'சூரிய உதயத்தில்'})</span>
          </p>
          <div className="tg-badges">
            {g.avoidForNative && <span className="pill none">இந்த ஜாதகருக்கு விலக்க வேண்டிய திதி</span>}
            {g.noSubha && <span className="pill none">சுப காரியம் தவிர்க்கவும்</span>}
            {g.special && <span className="pill uttamam">சிறப்பான சுப திதி</span>}
            {g.likeShukla && <span className="pill madhyamam">தேய்பிறை பஞ்சமி வரை – வளர்பிறை போல் பலன்</span>}
            {g.groupDayMatch && <span className="pill uttamam">{g.group} திதி + {pick(lang, WEEKDAYS[g.groupDay])} – சுபம்</span>}
            {g.tharpanam.length > 0 && <span className="pill madhyamam">தர்ப்பண நாள்: {g.tharpanam.join(', ')}</span>}
            {td.cautionMoon && <span className="pill none">உங்கள் ராசிக்குக் கவனம் தேவையான திதி</span>}
            {td.cautionLagna && <span className="pill none">உங்கள் லக்னத்திற்குக் கவனம் தேவையான திதி</span>}
            {td.goodDay && <span className="pill uttamam">கிழமை + திதி – நற்பலன் தரும் நாள்</span>}
            {td.badDay && <span className="pill none">கிழமை + திதி – சுப காரியத்திற்குக் கூடாது</span>}
          </div>
          <ul>
            <li className="tg-devi">
              <img src={deviPhoto(deviForTithi(day.tithi))} alt="" />
              <span>நித்ய தேவி: <b>{NITHYA_DEVIS[deviForTithi(day.tithi)].name}</b> – {NITHYA_DEVIS[deviForTithi(day.tithi)].mantra.join(' ')}</span>
              <a href="#nithya-card" onClick={() => onDevi(deviForTithi(day.tithi))}>அனுப்ப ↗</a>
            </li>
            <li>அதிதேவதை: <b>{g.day[0]}</b> – {g.day[1]} <span className="page">(பக்கம் 18–20)</span></li>
            <li>{g.shukla ? 'வளர்பிறை' : 'தேய்பிறை'} – கடவுள் {g.paksha[0]}{g.paksha[1] && <>; செய்யக் கூடியவை: <b>{g.paksha[1]}</b></>}{g.paksha[2] && <>; கூடாதவை: <b>{g.paksha[2]}</b></>} <span className="page">(பக்கம் 38–39)</span></li>
            <li>திதி அதிபதி: <b>{td.info.lord}</b> · திதி தெய்வம்: <b>{td.god}</b> · வழிபாடு: {td.info.worship}; செய்யத் தக்கவை: {td.info.work} <span className="page">({trSource('tithi', td.info.page)})</span></li>
            <li>திதி வகை: {g.group} (ஏற்ற கிழமை {pick(lang, WEEKDAYS[g.groupDay])}) <span className="page">(பக்கம் 40)</span></li>
            <li>வைத்தியம் செய்ய: <b>{MEDICAL_TEXT[g.medical]}</b> <span className="page">(பக்கம் 41)</span></li>
            <li>விவசாயம்: {g.farming} <span className="page">(பக்கம் 36)</span></li>
          </ul>
          <p className="muted">சதுர்த்தி, அஷ்டமி, நவமி, சதுர்த்தசி, அமாவாசை, பௌர்ணமி – இந்த ஆறு திதிகளில் சுப காரியங்கள் ஆகாது (பக்கம் 30).</p>
        </>
      )}
    </div>
  )
}

/** A temple: the 12-page PDF's name, "/ the table's other temple" in another colour, and the table's note. */
const MkCell = ({ x, small }) => (
  <>
    <span className="mk-pdf">{x.t}</span>
    {x.alt && <> / <span className="mk-or">{x.alt}</span></>}
    {x.tbl && (small ? <small className="mk-alt"><br />({x.tbl})</small> : <span className="mk-alt"> ({x.tbl})</span>)}
  </>
)

/** முடக்கு ராசி பரிகாரக் கோவில் (by பாவம் + ராசி), ராகு / கேது in the முடக்கு ராசி, and the full table to check. */
function MudakkuTemple({ chart, m, S }) {
  const t = mudakkuTemples(chart, m)
  if (!t) return null
  const src = <span className="page">({MK_SOURCE})</span>
  return (
    <div id="mk-temple" className="mk-temple">
      <h4>🛕 முடக்கு பரிகாரக் கோவில் {src}</h4>
      <p>முடக்கு ராசி {S(t.sign)} – {t.house}-ம் பாவம்{t.house > 1 ? ` (${t.group})` : ' (லக்னமே முடக்கு – எல்லா ராசிக்கும்)'}: <b><MkCell x={t.temple} /></b></p>
      {t.rahu && <p>முடக்கு ராசியில் ராகு இருப்பதால்: <b><MkCell x={t.rahu} /></b></p>}
      {t.ketu && <p>முடக்கு ராசியில் கேது இருப்பதால்: <b><MkCell x={t.ketu} /></b></p>}
      <details className="mk-all">
        <summary>12 பாவங்களுக்கும் முடக்கு கோவில் – சரிபார்க்கும் அட்டவணை</summary>
        <div className="table-scroll">
          <table className="karma-table mk-table">
            <thead><tr><th>பாவம்</th>{MK_GROUPS.map(([, n]) => <th key={n}>{n}</th>)}<th>ராகு இருந்தால்</th><th>கேது இருந்தால்</th></tr></thead>
            <tbody>
              {Object.entries(MUDAKKU_TEMPLES).map(([h, r]) => {
                const mine = +h === t.house
                const g = MK_GROUPS.findIndex(([s]) => s.includes(t.sign))
                if (+h === 1) {
                  return (
                    <tr key={h} className={mine ? 'hi' : ''}>
                      <td>1</td><td colSpan={7} className={mine ? 'me' : ''}>{r.signs[0].t}</td>
                      <td className={mine && t.rahu ? 'me' : ''}>{r.rahu.t}</td><td className={mine && t.ketu ? 'me' : ''}>{r.ketu.t}</td>
                    </tr>
                  )
                }
                return (
                  <tr key={h} className={mine ? 'hi' : ''}>
                    <td>{h}</td>
                    {r.signs.map((x, i) => <td key={i} className={mine && i === g ? 'me' : ''}><MkCell x={x} small /></td>)}
                    <td className={mine && t.rahu ? 'me' : ''}><MkCell x={r.rahu} small /></td>
                    <td className={mine && t.ketu ? 'me' : ''}><MkCell x={r.ketu} small /></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="hint">பாவம் = லக்னத்திலிருந்து முடக்கு ராசி விழும் இடம். <span className="mk-pdf">இந்த நிறம்</span> = 12 பக்க PDF; <span className="mk-or">இந்த நிறம்</span> = ஒரு பக்க அட்டவணை (இரண்டும் வேறுபடும் இடங்களில் " / " போட்டு இரண்டும்). அடைப்புக்குறிக்குள் = அட்டவணையின் கூடுதல் குறிப்பு.</p>
      </details>
    </div>
  )
}
