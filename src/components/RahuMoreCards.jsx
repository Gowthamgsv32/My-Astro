import { useEffect, useMemo, useState } from 'react'
import { nakshatras, rahuStarsAndHits, signs, upcomingEclipses } from '../lib/astro.js'
import { DASA_ORDER, SIGN_LORDS } from '../lib/tables.js'
import { LORD_HOUSE } from '../lib/varsha.js'
import { TA } from '../lib/nutpam.js'

const TARA = [
  ['ஜன்ம', 'b', 'மனக் குழப்பம், உடல் நலத்தில் கவனம்'], ['சம்பத்', 'g', 'பண வரவு, வாய்ப்புகள்'], ['விபத்', 'b', 'தடை, எதிர்பாராத சிக்கல் – பெரிய முடிவுகளில் கவனம்'],
  ['க்ஷேம', 'g', 'நலம், பாதுகாப்பு'], ['ப்ரத்யக்', 'b', 'எதிர்ப்பு, முயற்சியில் தடை'], ['சாதக', 'g', 'காரிய சித்தி, முயற்சி வெற்றி'],
  ['நைதன (வதை)', 'b', 'மிகக் கவனம் – உடல் நலம், பயணம், வாக்குவாதம் தவிர்க்கவும்'], ['மித்ர', 'g', 'நண்பர் உதவி, சுமுகம்'], ['பரம மித்ர', 'g', 'பெரியோர் ஆதரவு, நல்ல திருப்பம்'],
]
const KIND = { solar: 'சூரிய கிரகணம்', lunar: 'சந்திர கிரகணம்' }
const TYPE = { total: 'முழு', annular: 'கங்கண (வளைய)', hybrid: 'கலப்பு', partial: 'பகுதி', penumbral: 'நிழல் (புறநிழல்)' }
const mod = (x, m) => ((x % m) + m) % m
const dmy = (d) => (d ? d.slice(0, 10).split('-').reverse().join('-') : '—')
const readLoc = () => { try { return JSON.parse(localStorage.getItem('astro.todayLoc')) || null } catch { return null } }
const CHENNAI = { lat: 13.0827, lon: 80.2707, timeZone: 'Asia/Kolkata', label: 'சென்னை' }
const tm = (iso, tz) => (iso ? new Date(iso).toLocaleString('ta-IN', { timeZone: tz || 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '—')

/** கோச்சார ராகு – நட்சத்திரப் பெயர்ச்சி, தாரை, ஜனன கிரகம் மேல் சரியான தேதிகள், கிரகணங்கள். */
export default function RahuMoreCards({ chart, date }) {
  const [d, setD] = useState(null)
  const [ecl, setEcl] = useState(null)
  const loc = useMemo(() => readLoc() || CHENNAI, [])
  const targets = useMemo(() => {
    const p = chart.positions
    const t = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].filter((k) => p[k]?.longitude != null).map((k) => ({ key: k, lon: p[k].longitude }))
    if (chart.asc != null) t.push({ key: 'Lagna', lon: chart.asc })
    return t
  }, [chart])
  useEffect(() => {
    let live = true
    rahuStarsAndHits(date, 4, targets, 3).then((r) => live && setD(r)).catch(() => live && setD(null))
    return () => { live = false }
  }, [date, targets])
  useEffect(() => {
    let live = true
    upcomingEclipses(loc, new Date(date + 'T00:00:00'), 6).then((r) => live && setEcl(r)).catch(() => live && setEcl([]))
    return () => { live = false }
  }, [date, loc])
  const birthNak = nakshatras.indexOf(chart.positions?.Moon?.nakshatra)
  const moonSign = chart.positions?.Moon?.sign
  const house = (p) => mod(chart.positions[p].sign - chart.ascSign, 12) + 1
  const ruled = (p) => [...Array(12).keys()].filter((h) => SIGN_LORDS[mod(chart.ascSign + h, 12)] === p).map((h) => h + 1)
  const name = (k) => (k === 'Lagna' ? 'லக்னம்' : TA[k])
  if (!d) return null
  const cur = d.stars[0]
  const lord = DASA_ORDER[cur.nakshatra % 9]
  const tara = birthNak >= 0 ? TARA[mod(cur.nakshatra - birthNak, 9)] : null
  return (
    <div className="rahu-cards rahu-xtra">
      <details className="rahu-card" open>
        <summary><b>⭐ ராகு நட்சத்திரப் பெயர்ச்சி – இப்போது {nakshatras[cur.nakshatra]}</b><small>{dmy(cur.start)} → {dmy(cur.end)}</small></summary>
        <ul>
          <li><b>நட்சத்திர அதிபதி {TA[lord]}</b>{lord !== 'Rahu' && lord !== 'Ketu' && chart.positions[lord] ? <> – ஜனனத்தில் {house(lord)}-ம் இடம்{ruled(lord).length ? `, ${ruled(lord).join(', ')}-ம் வீட்டு அதிபதி` : ''}. இந்தக் காலத்தில் ராகு அந்த வீடுகளின் விஷயங்களைத் தூண்டும்: {[...new Set([house(lord), ...ruled(lord)])].map((h) => LORD_HOUSE[h]).join('; ')}.</> : ' – ராகு / கேது நட்சத்திரம்: திடீர் மாற்றம், வெளிநாட்டு / புதிய தொடர்பு.'}</li>
          {tara && <li className={tara[1] === 'g' ? 'ok' : 'warn'}><b>ஜன்ம நட்சத்திரத்திலிருந்து {mod(cur.nakshatra - birthNak, 27) === 9 ? 'அனு ஜன்ம' : mod(cur.nakshatra - birthNak, 27) === 18 ? 'திரி ஜன்ம' : tara[0]} தாரை</b> – {tara[2]}.</li>}
          {cur.nakshatra === birthNak && <li className="warn"><b>ராகு ஜன்ம நட்சத்திரத்திலேயே</b> – மன அழுத்தம், குழப்பம்; ராகு காலத்தில் துர்க்கை வழிபாடு நல்லது.</li>}
        </ul>
        <h4>அடுத்த நட்சத்திரங்கள்</h4>
        <ul>{d.stars.slice(1).map((s) => { const t = birthNak >= 0 ? TARA[mod(s.nakshatra - birthNak, 9)] : null; return <li key={s.start}>{dmy(s.start)} → {nakshatras[s.nakshatra]} ({TA[DASA_ORDER[s.nakshatra % 9]]} நட்சத்திரம்){t ? ` – ${t[0]} தாரை` : ''}</li> })}</ul>
      </details>

      {d.hits.length > 0 && (
        <details className="rahu-card" open>
          <summary><b>🎯 ஜனன கிரகங்கள் மேல் ராகு / கேது – சரியான தேதிகள் (3 ஆண்டு)</b><small>முதல்: {name(d.hits[0].key)} – {dmy(d.hits[0].date)}</small></summary>
          <ul>{d.hits.map((h) => <li key={h.key + h.node + h.date}><b>{dmy(h.date)}</b> – {h.node === 'Rahu' ? 'ராகு' : 'கேது'} ஜனன <b>{name(h.key)}</b> பாகையில்{h.key === 'Moon' ? ' (மனம், தாய் – கவனம்)' : h.key === 'Lagna' ? ' (உடல், சுய முடிவுகள் – திருப்பம்)' : h.key === 'Sun' ? ' (தந்தை, அரசு, மதிப்பு)' : ''}</li>)}</ul>
          <p className="hint">இந்தத் தேதிக்கு ±1 மாதம் அந்தக் கிரகத்தின் காரகத்துவமும் அது ஆளும் வீடுகளும் தீவிரமாக வேலை செய்யும் – மேலே உள்ள "ஜனன … மேல் ராகு" பலனுடன் சேர்த்துச் சொல்லுங்கள்.</p>
        </details>
      )}

      {ecl && ecl.length > 0 && (
        <details className="rahu-card" open>
          <summary><b>🌑 வரும் கிரகணங்கள்</b><small>{loc.label || 'சேமித்த ஊர்'} கணக்கு</small></summary>
          <ul className="eclipse-list">
            {ecl.map((e) => {
              const n = e.nakshatra, prim = [mod(n - 1, 27), n, mod(n + 1, 27)], tri = [mod(n + 9, 27), mod(n + 18, 27)]
              const mine = birthNak >= 0 && (prim.includes(birthNak) ? 'p' : tri.includes(birthNak) ? 't' : null)
              const fromMoon = Number.isInteger(moonSign) ? mod(e.sign - moonSign, 12) + 1 : null
              return (
                <li key={e.max} className={mine === 'p' ? 'warn' : ''}>
                  <b>{dmy(e.max)} – {TYPE[e.type]} {KIND[e.kind]}</b> · {signs[e.sign]}, {nakshatras[n]} ({e.node === 'Rahu' ? 'ராகு' : 'கேது'} கிரகணம்)
                  <br /><small>{e.local.visible ? `${loc.label || 'இங்கு'} தெரியும்: ${tm(e.local.begin, loc.timeZone)} – ${tm(e.local.end, loc.timeZone)} (உச்சம் ${tm(e.local.max, loc.timeZone)})` : 'இங்கு தெரியாது – பொதுவாக சாஸ்திரக் கட்டுப்பாடு தேவையில்லை'}{e.type === 'penumbral' ? ' · நிழல் கிரகணம் – பெரும்பாலும் கணக்கில் எடுப்பதில்லை' : ''}</small>
                  <br /><small>தோஷ நட்சத்திரங்கள்: <b>{prim.map((x) => nakshatras[x]).join(', ')}</b>; கூடுதலாக {tri.map((x) => nakshatras[x]).join(', ')}</small>
                  {mine && <><br /><small className="eclipse-mine">⚠ இந்த ஜாதகரின் நட்சத்திரம் ({nakshatras[birthNak]}) {mine === 'p' ? 'நேரடியாகப் பாதிக்கப்படும் நட்சத்திரம்' : 'திரிகோண நட்சத்திரம்'} – கிரகண நேரத்தில் ஜபம், பிறகு நீராடி கோவில் தரிசனம், தானம்.</small></>}
                  {fromMoon && <><br /><small>ராசிக்கு {fromMoon}-ம் இடத்தில் – {[3, 6, 10, 11].includes(fromMoon) ? 'நன்மை / பாதிப்பு இல்லை' : [1, 8, 12].includes(fromMoon) ? 'கவனம் தேவை' : 'மத்திமம்'}</small></>}
                </li>
              )
            })}
          </ul>
          <p className="hint">பாரம்பரியம்: சந்திர கிரகணத்துக்கு சுமார் 9 மணி நேரம், சூரிய கிரகணத்துக்கு 12 மணி நேரம் முன்பிருந்து உணவு தவிர்ப்பது வழக்கம் (குழந்தை, முதியோர், நோயாளி, கர்ப்பிணிகளுக்கு விலக்கு). கிரகண நேரத்தில் ஜபம், தியானம் – முடிந்ததும் நீராடல், தானம்.</p>
        </details>
      )}
    </div>
  )
}
