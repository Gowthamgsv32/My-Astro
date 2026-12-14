import { tithiLabel } from './BasicDetails.jsx'
import { nakName, pick, planetName, signName } from '../lib/i18n.js'
import { NITHYA_DEVIS, deviForTithi } from '../lib/nithya.js'
import { WEEKDAYS, YOGAS } from '../lib/tables.js'
import {
  DHUMAKETU_VINAYAGAR, NITHYA_BENEFIT, SOONYA_ALT_NOTE, SB_REMEDIES, SB_RULES, WEEKDAY_TITHI_BAD, WEEKDAY_TITHI_GOOD, soonyaBadhaka, tithiDhyana, trSource,
} from '../lib/tithiRules.js'
import { TS2_RULES, tithiSoonyaPdf, ts2Source } from '../lib/tithiSoonyaPdf.js'
import { soonyaTable } from '../lib/karma.js'
import VidhiTithiCard from './VidhiTithiCard.jsx'

const tithiName = (n) => ['', 'பிரதமை', 'துவிதியை', 'திருதியை', 'சதுர்த்தி', 'பஞ்சமி', 'சஷ்டி', 'சப்தமி', 'அஷ்டமி', 'நவமி', 'தசமி', 'ஏகாதசி', 'துவாதசி', 'திரயோதசி', 'சதுர்த்தசி', 'பௌர்ணமி'][n] || 'அமாவாசை'
const EXC = {
  malefic: (x, P) => `பாபருடன் (${x.map(P).join(', ')}) சேர்க்கை`,
  hidden: (h) => `${h}-ம் இடத்தில் மறைவு`,
  sign: (s) => `${signName('ta', s)} ராசியில்`,
  kataka: () => 'கடகத்தில் (ஒரு பக்கக் கருத்து)',
  debil: () => 'நீச்சம்',
  enemy: () => 'பகை வீடு',
  retro: () => 'வக்ரம்',
  combust: (d) => `அஸ்தங்கம் (சூரியனிலிருந்து ${d}°)`,
  dig: (h) => `திக்பலம் (${h}-ம் இடம்)`,
  fifth: () => '5-ம் அதிபதி',
}
const WHY = { soonya: 'சூன்ய ராசி', lord: 'சூன்யாதிபதி அமர்வு', badhaka: 'பாதகாதிபதி அமர்வு' }

/** திதி சூன்யம் + பாதகாதிபதி, பிறந்த திதி, யோக / கரண / வைநாசிக கோவில்கள் (the user's tithi PDFs). */
export default function TithiSoonyaSection({ chart, lang }) {
  const en = lang === 'en'
  const sb = soonyaBadhaka(chart)
  if (!sb) return null
  const P = (p) => planetName(lang, p)
  const S = (x) => signName(lang, x)
  const src = (f, p) => <span className="page">({trSource(f, p)})</span>
  const { badhaka: b, birth, temples: t } = sb
  const devi = deviForTithi(chart.panchang.tithi)
  const wd = chart.panchang.weekday
  const k = t.karana
  const dhyana = tithiDhyana(chart.panchang.tithi)
  const ts2 = tithiSoonyaPdf(chart)
  const src2 = (p) => <span className="page">({ts2Source(p)})</span>
  const pg = (p) => <span className="page">(பக். {p})</span>

  return (
    <section id="sec-tithi" className="result-block karma tithi-sb">
      <h2 className="result-title">{en ? 'Tithi Soonyam & Badhaka lord' : 'திதி சூன்யம் & பாதகாதிபதி'}</h2>
      {en && <p className="hint">The rules are shown in Tamil, as written in the source PDFs.</p>}

      <div className="karma-facts">
        <Fact k={en ? 'Birth tithi' : 'பிறந்த திதி'} v={tithiLabel(lang, chart.panchang.tithi)} />
        <Fact k={en ? 'Soonya rasi' : 'சூன்ய ராசி'} v={sb.signs.map(S).join(', ')} tone="bad" />
        <Fact k={en ? 'Badhaka house' : 'பாதக ஸ்தானம்'} v={`${b.house}${en ? 'th' : '-ம் இடம்'} · ${S(b.sign)}`} tone="bad" />
        <Fact k={en ? 'Badhaka lord' : 'பாதகாதிபதி'} v={`${P(b.lord)} · ${b.lordHouse}${en ? 'th' : '-ம் இடத்தில்'}`} />
        <Fact k={en ? 'Tithi deity' : 'திதி அதிபதி'} v={birth.lord} />
        <Fact k={en ? 'Worship' : 'வழிபட வேண்டியது'} v={birth.worship} />
      </div>

      <details className="sb-all">
        <summary>{en ? 'Soonya rasi for every tithi (check table)' : 'எல்லா திதிகளுக்கும் சூன்ய ராசி – சரிபார்க்கும் அட்டவணை'}</summary>
        <div className="table-scroll">
          <table className="karma-table">
            <thead><tr><th>திதி</th><th>வளர்பிறை (சுக்ல)</th><th>தேய்பிறை (கிருஷ்ண)</th></tr></thead>
            <tbody>
              {soonyaTable().map((r) => {
                const mine = sb.tithi === r.n
                const cell = (v, on) => <td className={on ? 'me' : ''}>{v ? v.map(S).join(', ') : '–'}</td>
                return (
                  <tr key={r.n} className={mine ? 'hi' : ''}>
                    <td>{tithiName(r.n)}</td>
                    {cell(r.shukla, mine && sb.shukla)}
                    {cell(r.krishna, mine && !sb.shukla)}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="hint">ஈசன் மைய PDF-ன்படி. உங்கள் பிறந்த திதி வரி தடித்து, உரிய பக்ஷக் கட்டம் குறிக்கப்பட்டுள்ளது. தேய்பிறை திரயோதசி PDF-ல் இல்லை – பழைய புத்தகப்படி சிம்மம்.</p>
      </details>

      <VidhiTithiCard chart={chart} />

      <div className="palan-card bad">
        <h3>{en ? 'Soonya lords and the Badhaka lord' : 'சூன்யாதிபதிகள் + பாதகாதிபதி'} {src('lesson', '27–31, 41')}</h3>
        <p>
          {b.house === 11 ? 'சர' : b.house === 9 ? 'ஸ்திர' : 'உபய'} லக்னம் ({S(chart.ascSign)}) – பாதக ஸ்தானம் <b>{b.house}-ம் இடம்</b> ({S(b.sign)}), பாதகாதிபதி <b>{P(b.lord)}</b>.
          {b.inBadhaka.length > 0 && <> பாதக ஸ்தானத்தில் உள்ள கிரகங்கள்: <b>{b.inBadhaka.map(P).join(', ')}</b> – பாதகாதிபதியை விட இவர்கள் அதிகத் தீமை செய்வர் {src('lesson', 29)}.</>}
          {b.yogaLord && <> சிம்மம் / கும்ப லக்னத்திற்கு யோகாதிபதியே பாதகாதிபதி {src('lesson', 31)}.</>}
        </p>
        <div className="table-scroll">
          <table className="karma-table">
            <thead><tr><th>சூன்யாதிபதி</th><th>இருப்பு</th><th>பாதகாதிபதி தொடர்பு</th><th>விதிவிலக்கு (சூன்யம் வேலை செய்யாது)</th></tr></thead>
            <tbody>
              {sb.lords.map((l) => (
                <tr key={l.lord} className={l.badhaka && !l.exceptions.length ? 'hi' : ''}>
                  <td><b>{P(l.lord)}</b>{l.ownHouses.length > 0 && <small> ({l.ownHouses.join(', ')}-ம் அதிபதி)</small>}</td>
                  <td>{S(l.sign)} · {l.house}-ம் இடம்</td>
                  <td>
                    {l.badhaka === 'same' ? <span className="pill none">தானே பாதகாதிபதி</span> : l.badhaka ? <span className="pill none">சேர்க்கை / பார்வை</span> : <span className="pill uttamam">இல்லை</span>}
                    {l.vraya && <> <span className="pill madhyamam">விரயாதிபதி {P(sb.lord12)} தொடர்பு</span></>}
                  </td>
                  <td>{l.exceptions.length ? l.exceptions.map(([kk, x]) => EXC[kk](x, P)).join(', ') : '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul>
          {sb.lords.filter((l) => l.badhaka && l.effect).map((l) => (
            <li key={l.lord}><b>{P(l.lord)}</b> – {l.effect.text}{l.exceptions.length > 0 && <span className="muted"> (விதிவிலக்கு உள்ளதால் பாதிப்பு குறையும்)</span>} {src('lesson', l.effect.page)}</li>
          ))}
          {sb.dusLords.length > 0 && <li>{sb.dusLords.map(([h, L]) => `${h}-ம் அதிபதி ${P(L)}`).join(', ')} – சூன்யாதிபதியாகவோ பாதக ஸ்தானத்திலோ உள்ளதால் பாதிப்பு அதிகம். {src('lesson', 29)}</li>}
          {sb.planetsInSoonya.length > 0 && <li>சூன்ய ராசியில் உள்ள கிரகங்கள்: <b>{sb.planetsInSoonya.map(P).join(', ')}</b> – யோகரானாலும் தசா புத்தியில் முழு யோகம் தருவதில்லை. {src('lesson', 29)}</li>}
          {sb.notes.map(([text, page]) => <li key={text}>{text} {src('lesson', page)}</li>)}
          {(sb.tithi === 15 || sb.tithi === 30) && <li className="muted">{SOONYA_ALT_NOTE} {src('tithi', 6)}</li>}
        </ul>
      </div>

      <div className="palan-card">
        <h3>{en ? 'Houses affected' : 'பாதிக்கப்படும் பாவங்கள்'} {src('lesson', '29–46')}</h3>
        <ul className="sb-houses">
          {sb.houses.map((h) => (
            <li key={h.house}>
              <b>{h.house}-ம் பாவம்</b> <small>({h.why.map((w) => WHY[w]).join(', ')})</small>{h.mild && <span className="pill uttamam">பாதிப்பு குறைவு</span>}
              <div>{h.info.text}{h.subs.map((x) => ' ' + x).join('')} {src('lesson', h.info.page)}</div>
            </li>
          ))}
        </ul>
      </div>

      {ts2 && (
        <div className="palan-card ts2">
          <h3>{en ? 'Detailed effects (Tithi Soonyam lesson)' : 'விரிவான பலன் – திதி சூன்யம் பாடம்'} <span className="page">(பக்க எண்கள் இந்தப் பாடத்தின்)</span></h3>
          {ts2.checks.length > 0 && (
            <>
              <h4>ஜாதகத்தில் பொருந்தும் விதிகள்</h4>
              <ul className="ts2-checks">
                {ts2.checks.map((c) => <li key={c.text} className={c.tone}>{c.tone === 'good' ? '✅' : c.tone === 'bad' ? '⚠️' : '•'} {c.text} {pg(c.page)}</li>)}
              </ul>
            </>
          )}
          {ts2.vayathottam && <p className={`ts2-vt${ts2.vayathottam.soonya ? ' hi' : ''}`}>🕰️ வயதோட்டம்: {ts2.vayathottam.text} {pg(ts2.vayathottam.page)}</p>}
          {ts2.houses.map((h, i) => (
            <details key={h.house} className="ts2-house" open={i === 0}>
              <summary>
                <b>{h.house}-ம் பாவம்</b> · {S(h.sign)} <small>({h.benefic ? 'சுபர் வீடு' : 'பாவி வீடு'}{h.inSign.length > 0 && <> · உள்ளே: {h.inSign.map(P).join(', ')}</>})</small> {pg(h.page)}
              </summary>
              {h.conds.length > 0 && <ul className="ts2-conds">{h.conds.map((c) => <li key={c.text}>📌 {c.text} {pg(c.page)}</li>)}</ul>}
              <ul>{h.lines.map((l) => <li key={l.text}>{l.text} {pg(l.page)}</li>)}</ul>
              {h.remedy.length > 0 && <ul className="ts2-remedy">{h.remedy.map((r) => <li key={r.text}>🙏 பரிகாரம்: {r.text} {pg(r.page)}</li>)}</ul>}
            </details>
          ))}
          <p className="hint">“சரிபார்க்கவும்” என்று உள்ளவை – ஜாதகரிடம் கேட்டு உறுதி செய்தால் நம்பிக்கை கூடும். ஒரே பாவத்துக்கு எல்லா வரிகளும் நடக்கும் என்று சொல்ல வேண்டாம்; தசா புத்தி, கோச்சாரம் சேர்த்துப் பார்க்கவும்.</p>
        </div>
      )}

      <div className="palan-grid">
        <div className="palan-card">
          <h3>{en ? 'Birth tithi' : 'பிறந்த திதி'}: {tithiName(sb.tithi)} {src('tithi', birth.page)}</h3>
          <ul>
            <li>அதிபதி: <b>{birth.lord}</b> · திதி தெய்வம்: <b>{sb.god}</b> {src('lesson', '25–27')}</li>
            <li>குணம்: {birth.nature}</li>
            <li>இத்திதியில் செய்யத் தக்கவை: {birth.work}</li>
            {birth.caution.length > 0 && <li>இத்திதி நாட்களில் கவனமாக இருக்க வேண்டிய ராசி / லக்னம்: <b>{birth.caution.map(S).join(', ')}</b></li>}
            <li>வழிபாடு: <b>{birth.worship}</b></li>
            {dhyana && <li>திதி தேவதை தியான ஸ்லோகம் – <b>{dhyana[0]}</b> {src('tithi', '7–8')}<div className="dhyana">{dhyana[1].split(' / ').map((l) => <span key={l}>{l}</span>)}</div></li>}
            <li>{pick(lang, WEEKDAYS[wd])} + <b>{tithiName(WEEKDAY_TITHI_GOOD[wd])}</b> – நற்பலன்; {pick(lang, WEEKDAYS[wd])} + <b>{tithiName(WEEKDAY_TITHI_BAD[wd])}</b> – சுப காரியத்திற்குக் கூடாது. {src('tithi', 7)}</li>
          </ul>
        </div>

        <div className="palan-card good">
          <h3>{en ? 'Remedies' : 'பரிகாரம்'}</h3>
          <ul>
            <li>நித்யா தேவி <b>{NITHYA_DEVIS[devi].name}</b> – வழிபடு பலன்: {NITHYA_BENEFIT[devi]} {src('lesson', '10–25')}</li>
            {SB_REMEDIES.map(([text, page]) => <li key={text}>{text} {src('lesson', page)}</li>)}
          </ul>
        </div>

        <div className="palan-card">
          <h3>{en ? 'Yoga, Karana & Vainasika temples' : 'யோக, கரண, வைநாசிக கோவில்கள்'}</h3>
          <ul>
            {t.yoga && (t.yoga.pair
              ? <li>நாம யோகம் <b>{pick(lang, YOGAS[t.yoga.yoga])}</b> – யோகி ஸ்தலம்: <b>{t.yoga.pair[0]}</b>; அவயோகி ஸ்தலம்: <b>{t.yoga.pair[1]}</b> {src('temple', t.yoga.page)}</li>
              : <li>நாம யோகம் <b>{pick(lang, YOGAS[t.yoga.yoga])}</b> – இந்த யோகத்திற்கு PDF அட்டவணையில் கோவில் இல்லை.</li>)}
            {k && <li>கரணம் <b>{k[0]}</b> ({k[2]}, காலம் {k[1]}) – கரணநாதர் கோயில்: <b>{k[3]}</b> {src('temple', 11)}<div className="muted">{k[4]} {src('tithi', '13–15')}</div></li>}
            <li>ஜென்ம நட்சத்திரம் <b>{nakName(lang, t.vainasika.nak)}</b> (வைநாசிக நட்சத்திரம் {nakName(lang, t.vainasika.star22)}) – வைநாசிக தோஷத்திற்கான கோவில்: <b>{t.vainasika.temple}</b> {src('temple', t.vainasika.page)}</li>
            {t.rahuKetu && <li>லக்னமே முடக்கு ராசியாகி ராகு / கேது நிற்பதால் – ராகுவுக்கு <b>{t.rahuKetu.Rahu}</b>, கேதுவுக்கு <b>{t.rahuKetu.Ketu}</b> {src('temple', 16)}</li>}
            {!t.rahuKetu && t.mudakkuLagna && <li>லக்னமே முடக்கு ராசி (ராகு / கேது லக்னத்தில் இல்லை).</li>}
          </ul>
          <details>
            <summary>16 தூமகேது விநாயகர் ஆலயங்கள் {src('temple', 14)}</summary>
            <ol>{DHUMAKETU_VINAYAGAR.map((x) => <li key={x}>{x}</li>)}</ol>
          </details>
        </div>
      </div>

      <details className="palan-card sb-rules">
        <summary>{en ? 'All rules of the lesson' : 'பாடத்தின் பொது விதிகள்'} ({SB_RULES.length})</summary>
        <ul>{SB_RULES.map(([text, page]) => <li key={text}>{text} {src('lesson', page)}</li>)}</ul>
      </details>
      <details className="palan-card sb-rules">
        <summary>திதி சூன்யம் பாடம் – பொது விதிகள் ({TS2_RULES.length})</summary>
        <ul>{TS2_RULES.map(([text, page]) => <li key={text}>{text} {src2(page)}</li>)}</ul>
      </details>
      <p className="hint">இவை PDF-களில் உள்ள பொதுவான விதிகள் (OCR மூலம் எடுக்கப்பட்டவை); முழு ஜாதகத்தையும் சேர்த்துப் பார்க்கவும்.</p>
    </section>
  )
}

function Fact({ k, v, tone }) {
  return <div className={`karma-fact${tone ? ' ' + tone : ''}`}><span>{k}</span><b>{v}</b></div>
}
