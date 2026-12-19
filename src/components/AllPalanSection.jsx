import { JT_SOURCE } from '../lib/jothidaTips.js'
import { useEffect, useMemo, useState } from 'react'
import { rahuTransit } from '../lib/astro.js'
import { combinedPalan, rahuLayer } from '../lib/combinedPalan.js'
import { LAGNA_BHAVA } from '../lib/lagnaBhava.js'
import { goldenPoints } from '../lib/goldenPoints.js'
import { varudaGochara } from '../lib/varudaGochara.js'
import { suyaPalan } from '../lib/suyaPalan.js'
import { starPalan } from '../lib/suyaStar.js'
import { parikaraGuide } from '../lib/parikaraGuide.js'
import { speechStyle } from '../lib/speechStyle.js'
import { natalRahuKetu } from '../lib/rahuKetuDialogue.js'
import { gocharaReport } from '../lib/gochara.js'
import { nakName, pick, planetName, signName } from '../lib/i18n.js'
import { karmaAnalysis } from '../lib/karma.js'
import { mudakkuTemples } from '../lib/mudakkuTemples.js'
import { MARRIAGE_SOURCE, REL_SOURCE, HOUSE_RELATIVES, seventhLordMarriage } from '../lib/relations.js'
import { WEEKDAYS, YOGAS } from '../lib/tables.js'
import { soonyaBadhaka, soonyaBadhakaSummary } from '../lib/tithiRules.js'
import { tithiLabel } from './BasicDetails.jsx'
import Go from './Go.jsx'
import { useLiveTransit } from './SouthIndianChart.jsx'
import { templesFor } from './TempleGuideSection.jsx'

const N = (p) => planetName('ta', p)
const S = (s) => signName('ta', s)
const age = (chart) => (chart.utc ? Math.floor((Date.now() - Date.parse(chart.utc)) / 31557600000) : undefined)
const first = (t) => (t || '').split(/(?<=[.;])\s/)[0]

/** முழு பலன் – ஒரே இடத்தில்: every palan of the chart in short, each linking to its full section. */
export default function AllPalanSection({ chart }) {
  const transit = useLiveTransit(true)
  const [rt, setRt] = useState(null)
  useEffect(() => {
    let live = true
    rahuTransit(new Date().toISOString().slice(0, 10)).then((t) => live && setRt(t)).catch(() => {})
    return () => { live = false }
  }, [])
  const k = useMemo(() => karmaAnalysis(chart), [chart])
  const r = useMemo(() => combinedPalan(chart, null), [chart])
  const sb = useMemo(() => (Number.isInteger(chart.ascSign) && chart.panchang ? soonyaBadhaka(chart) : null), [chart])
  const go = useMemo(() => gocharaReport(chart, transit, { age: age(chart) }), [chart, transit])
  const rk = useMemo(() => natalRahuKetu(chart), [chart])
  const gp = useMemo(() => goldenPoints(chart).filter((p) => p.src !== JT_SOURCE), [chart])
  const vg = useMemo(() => varudaGochara(chart, transit), [chart, transit])
  const sp = useMemo(() => suyaPalan(chart, transit), [chart, transit])
  const star = useMemo(() => starPalan(chart), [chart])
  const pg = useMemo(() => parikaraGuide(chart).filter((g) => g.id !== 'kula'), [chart])
  const speech = useMemo(() => speechStyle(chart), [chart])
  const rahu = useMemo(() => (rt ? rahuLayer(chart, rt, { age: age(chart) }) : null), [chart, rt])
  const temples = useMemo(() => templesFor(chart), [chart])
  if (!Number.isInteger(chart.ascSign) || !chart.panchang) return null
  const P = chart.panchang
  const moon = chart.positions.Moon?.sign
  const mk = k ? mudakkuTemples(chart, k.mudakku) : null
  const mar = seventhLordMarriage(chart)
  const sbLines = soonyaBadhakaSummary(sb)

  // Relatives touched by the முடக்கு / திதி சூன்யம் / பாதகம் houses.
  const touched = {}
  const add = (h, why) => { (touched[h] ||= new Set()).add(why) }
  if (k) add(k.mudakku.house, 'முடக்கு')
  sb?.houses.filter((h) => !h.mild).forEach((h) => add(h.house, h.why.includes('badhaka') ? 'பாதகம்' : 'சூன்யம்'))
  const rel = Object.keys(touched).map(Number).sort((a, b) => a - b)

  return (
    <section id="sec-all" className="result-block all-palan">
      <h2 className="result-title">முழு பலன் – ஒரே இடத்தில்</h2>
      <p className="hint">ஜாதகத்தின் எல்லாப் பலன்களும் சுருக்கமாக. ஒவ்வொரு தலைப்பையும் (<span className="go-link">நீல எழுத்து ›</span>) தொட்டால் அந்த முழுப் பகுதிக்குச் செல்லும்; மேலே "← முந்தைய" மூலம் திரும்பலாம்.</p>

      <div className="ap-grid">
        <div className="cp-box now">
          <h3>ஜாதக அடிப்படை</h3>
          <p>
            லக்னம் <Go sec="sec-charts">{S(chart.ascSign)}</Go> · ராசி <Go sec="sec-charts">{Number.isInteger(moon) ? S(moon) : '—'}</Go> · நட்சத்திரம் <Go sec="sec-nakw">{nakName('ta', P.nakshatra)} {P.pada + 1}-ம் பாதம்</Go>
          </p>
          <p>
            திதி <Go sec="sec-tithi">{tithiLabel('ta', P.tithi)}</Go> · யோகம் <Go sec="sec-karma" anchor="k-yogi">{pick('ta', YOGAS[P.yoga])}</Go>
            {Number.isInteger(P.weekday) && <> · {pick('ta', WEEKDAYS[P.weekday])}</>}
          </p>
          {r?.period && <p>நடப்பு: <Go sec="sec-dasa">{N(r.period.dasa)} தசை · {N(r.period.bhukti)} புத்தி</Go></p>}
          {r?.now.map((x) => <p key={x.planet}><b>{N(x.planet)}:</b> {x.palan[0].text}</p>)}
        </div>

        {rahu && (
          <div className="cp-box rahu">
            <h3><Go sec="sec-rahu">கோச்சார ராகு – இப்போது</Go></h3>
            <p className="cp-sub">{S(rahu.transit.sign)} · லக்னத்திலிருந்து {rahu.house.house}-ம் இடம்</p>
            <p><b>{rahu.house.headline}</b></p>
            <ul>{rahu.house.items.slice(0, 3).map((l) => <li key={l.text}>{l.text}</li>)}</ul>
          </div>
        )}

        {LAGNA_BHAVA[chart.ascSign] && (
          <div className="cp-box">
            <h3><Go sec="sec-bhava" anchor="bh-1">{S(chart.ascSign)} லக்னம் – குணம்</Go></h3>
            <ul>{LAGNA_BHAVA[chart.ascSign].h[1].slice(0, 5).map((t) => <li key={t}>{t}</li>)}</ul>
            {rel.length > 0 && <p className="cp-sub">முடக்கு / சூன்யம் / பாதக பாவங்கள்:</p>}
            <ul>{rel.slice(0, 3).filter((h) => LAGNA_BHAVA[chart.ascSign].h[h]?.length).map((h) => <li key={h}><Go sec="sec-bhava" anchor={`bh-${h}`}>{h}-ம் பாவம்</Go>: {LAGNA_BHAVA[chart.ascSign].h[h][0]}</li>)}</ul>
            <p><Go sec="sec-bhava" anchor="lb-extra">அதிர்ஷ்ட நிறம், எண், பெயர்கள் ›</Go></p>
          </div>
        )}

        {vg.length > 0 && (
          <div className="cp-box">
            <h3><Go sec="sec-golden" anchor="gp-vg">வருட கிரகம் → ஜனன கிரகம்</Go></h3>
            <ul>{vg.slice(0, 4).map((x) => <li key={x.t + x.n} className={x.t === 'Jupiter' ? 'ap-good' : 'ap-bad'}><b>{N(x.t)} → {N(x.n)}:</b> {first(x.text)}</li>)}</ul>
          </div>
        )}

        {star && (star.pada_ || star.rasi) && (
          <div className="cp-box">
            <h3><Go sec="sec-suya" anchor="suya-star">குணம் – {nakName('ta', star.nak)} {star.pada}-ம் பாதம் · {signName('ta', star.sign)} ராசி</Go></h3>
            <ul>
              {star.pada_?.[0] && <li className="ap-good"><b>பாதம்:</b> {star.pada_[0]}</li>}
              {star.pada_?.[1] && <li className="ap-bad"><b>பாதம் – கவனிக்க:</b> {star.pada_[1]}</li>}
              {star.rasi?.[0] && <li className="ap-good"><b>ராசி:</b> {star.rasi[0]}</li>}
              {star.rasi?.[1] && <li className="ap-bad"><b>ராசி – கவனிக்க:</b> {star.rasi[1]}</li>}
            </ul>
          </div>
        )}

        {gp.length > 0 && (
          <div className="cp-box">
            <h3><Go sec="sec-golden" anchor="gp-points">நெத்தியடி பலன்கள் ({gp.filter((p) => p.cat !== 'அந்தரங்கம்').length})</Go></h3>
            <ul>{gp.filter((p) => p.cat === 'குணம்').slice(0, 8).concat(gp.filter((p) => p.cat !== 'குணம்' && p.cat !== 'கவனம்' && p.cat !== 'அந்தரங்கம்').slice(0, 4)).map((p) => <li key={p.n + p.text}>{p.cat === 'குணம்' && <b>குணம்: </b>}{p.text}</li>)}</ul>
          </div>
        )}

        {sp && (
          <div className="cp-box">
            <h3><Go sec="sec-suya" anchor="suya-db">சுய பலன் & பரிகாரம்</Go></h3>
            <ul>
              {sp.db?.palan && <li className={sp.db.palan[0] === 'g' ? 'ap-good' : sp.db.palan[0] === 'b' ? 'ap-bad' : ''}><b>{N(sp.db.dasa)} – {N(sp.db.bhukti)}:</b> {sp.db.palan[1]}</li>}
              {sp.gochara.filter((g) => ['Jupiter', 'Saturn', 'Rahu', 'Ketu'].includes(g.p)).map((g) => <li key={g.p} className={g.tone === 'g' ? 'ap-good' : g.tone === 'b' ? 'ap-bad' : ''}><b>{N(g.p)} ராசிக்கு {g.h}:</b> {first(g.text)}</li>)}
              {speech.length > 0 && <li><Go sec="sec-suya" anchor="suya-speech">பேச்சு: {speech.slice(0, 3).map((x) => x.text).join(' · ')} ›</Go></li>}
              {pg.length > 0 && <li><Go sec="sec-suya" anchor="suya-parikara">பரிகாரம்: {pg.slice(0, 4).map((g) => g.title).join(' · ')} ›</Go></li>}
            </ul>
          </div>
        )}

        {rk && (
          <div className="cp-box">
            <h3><Go sec="sec-rahu" anchor="rk-dialogue">ராகு – கேது: ஆசை / பற்றின்மை</Go></h3>
            <p className="cp-sub">ஜனன ராகு {rk.rahuHouse}-ம் பாவம் · கேது {rk.ketuHouse}-ம் பாவம்</p>
            <ul>
              {rk.rahu.slice(0, 2).map((t) => <li key={'r' + t.n}><b>ராகு – {t.title}:</b> {t.rahu}</li>)}
              {rk.ketu.slice(0, 2).map((t) => <li key={'k' + t.n}><b>கேது – {t.title}:</b> {t.ketu}</li>)}
            </ul>
          </div>
        )}

        {go && (
          <div className="cp-box">
            <h3><Go sec="sec-gochara">இன்றைய கோச்சாரம்</Go></h3>
            <ul>{go.alerts.filter(Boolean).map((a) => <li key={a.key} className={a.tone === 'bad' ? 'ap-bad' : a.tone === 'good' ? 'ap-good' : ''}>{a.text}</li>)}</ul>
          </div>
        )}

        {k && (
          <div className="cp-box bad">
            <h3><Go sec="sec-karma" anchor="k-mudakku">முடக்கு</Go></h3>
            <p className="cp-sub">முடக்கு ராசி <Go sec="sec-karma" anchor="k-mudakku">{S(k.mudakku.sign)}</Go> · {k.mudakku.house}-ம் பாவம் · அதிபதி {N(k.mudakku.lord)}</p>
            <p>{first(k.mudakku.houseInfo?.text)}</p>
            {mk && <p>🛕 <Go sec="sec-karma" anchor="mk-temple">{mk.temple.t}{mk.temple.alt ? ` / ${mk.temple.alt}` : ''}</Go></p>}
          </div>
        )}

        {sb && (
          <div className="cp-box sb">
            <h3><Go sec="sec-tithi">திதி சூன்யம் & பாதகம்</Go></h3>
            <p className="cp-sub">சூன்ய ராசி {sb.signs.map(S).join(', ')} · பாதகாதிபதி {N(sb.badhaka.lord)}</p>
            <ul>{sbLines.slice(0, 3).map((l) => <li key={l.text}>{l.planet && <b>{N(l.planet)}: </b>}{l.text}</li>)}</ul>
          </div>
        )}

        {k && (
          <div className="cp-box good">
            <h3><Go sec="sec-karma" anchor="k-yogi">யோகி / அவயோகி</Go></h3>
            <p>யோகி <b>{N(k.yogi.yogi)}</b> ({nakName('ta', k.yogi.nak)}) – இவர் தசை / நட்சத்திர நாள் நன்மை.</p>
            <p>அவயோகி <b>{N(k.yogi.avayogi)}</b> ({nakName('ta', k.yogi.avayogiNak)}) – கவனம்.</p>
          </div>
        )}

        {mar && (
          <div className="cp-box">
            <h3><Go sec="sec-bhava" anchor="bh-marriage">திருமணம் – உறவிலா, அந்நியத்திலா?</Go></h3>
            <p>7-ம் அதிபதி {N(mar.lord)} {mar.house}-ம் பாவத்தில்: <b>{mar.text}</b></p>
            <small className="muted">{MARRIAGE_SOURCE}</small>
          </div>
        )}

        {rel.length > 0 && (
          <div className="cp-box">
            <h3><Go sec="sec-bhava">கவனிக்க வேண்டிய உறவுகள்</Go></h3>
            <ul>{rel.map((h) => <li key={h}><Go sec="sec-bhava" anchor={`bh-${h}`}>{h}-ம் பாவம்</Go> ({[...touched[h]].join(', ')}): {HOUSE_RELATIVES[h].slice(0, 4).join(', ')}</li>)}</ul>
            <small className="muted">{REL_SOURCE}</small>
          </div>
        )}

        {r && (
          <div className="cp-box bad">
            <h3><Go sec="sec-combined">முக்கிய பிரச்சனை</Go></h3>
            {r.problems.length ? r.problems.slice(0, 3).map((x) => <p key={x.planet}><b>{N(x.planet)}:</b> {x.problems[0]}</p>) : <p>பெரிய பாதிப்பு தரும் கிரக நிலை இல்லை.</p>}
            <p><Go sec="sec-solve">பிரச்சனை → தீர்வு ›</Go></p>
          </div>
        )}

        {r && (
          <div className="cp-box good">
            <h3><Go sec="sec-combined">சாதகமான அம்சம்</Go></h3>
            {r.goods.length ? r.goods.slice(0, 3).map((x) => <p key={x.planet}><b>{N(x.planet)}:</b> {x.palan[0].text}</p>) : <p className="muted">பெரும்பாலான கிரகங்கள் கலவையான நிலையில்.</p>}
          </div>
        )}

        {temples.length > 0 && (
          <div className="cp-box remedy">
            <h3><Go sec="sec-temple">கோவில்கள் & பரிகாரம்</Go></h3>
            <ul>{temples.filter((t) => t.temple).slice(0, 6).map((t) => <li key={t.id}><b>{t.kind}:</b> {t.temple}</li>)}</ul>
            <p><Go sec="sec-rx">பரிகார சீட்டு ›</Go> · <Go sec="sec-remedy">எளிய பரிகாரம் ›</Go></p>
          </div>
        )}
      </div>
    </section>
  )
}
