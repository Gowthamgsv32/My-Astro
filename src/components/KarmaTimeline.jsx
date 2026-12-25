import { useEffect, useMemo, useState } from 'react'
import { calculateChart, nakshatras, transitHits } from '../lib/astro.js'
import { SIGN_LORDS } from '../lib/tables.js'
import { LORD_HOUSE } from '../lib/varsha.js'
import { TA } from '../lib/nutpam.js'
import { TITHIS, WEEKDAYS, YOGAS } from '../lib/tables.js'
import { YOGA_PALAN } from '../lib/panchangaPalan.js'

const ROLE = {
  yogi: ['யோகி', 'g', 'பணம், வாய்ப்பு, உதவி கிடைக்கும் காலம் – முயற்சிகளைத் தொடங்கலாம்'],
  sahayogi: ['சகயோகி', 'g', 'யோகிக்குத் துணை – ஆதரவு, நல்ல தொடர்புகள்'],
  avayogi: ['அவயோகி', 'b', 'தடை, வீண் செலவு, ஏமாற்றம் – பெரிய முதலீடு, கடன், ஜாமீன் தவிர்க்கவும்'],
  mudakku: ['முடக்கு அதிபதி', 'k', 'பூர்வ கர்மம் வேலை செய்யும் காலம் – முடக்கு பாவ விஷயங்களில் தாமதம்; பரிகாரம் பலன் தரும்'],
  soonya: ['திதி சூன்ய அதிபதி', 'k', 'அந்தக் கிரக காரகத்துவத்தில் பலன் குறையும் – அதை நம்பி முடிவு எடுக்க வேண்டாம்'],
}
const dmy = (d) => (d ? d.slice(0, 10).split('-').reverse().join('-') : '')
const NOW = () => new Date().toISOString().slice(0, 10)
const mod = (x, m) => ((x % m) + m) % m
const ASPECTS = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10], Rahu: [5, 7, 9], Ketu: [5, 7, 9] }
const SIGNS = ['மேஷம்', 'ரிஷபம்', 'மிதுனம்', 'கடகம்', 'சிம்மம்', 'கன்னி', 'துலாம்', 'விருச்சிகம்', 'தனுசு', 'மகரம்', 'கும்பம்', 'மீனம்']
// வாடிக்கையாளர் அதிகம் கேட்கும் கேள்விகள் → பார்க்க வேண்டிய பாவங்கள்
const QUESTIONS = [
  ['marriage', 'திருமணம் ஏன் தாமதம்? எப்போது?', [7, 2], 'Venus'],
  ['job', 'வேலை / தொழில் எப்போது நிலைக்கும்?', [10, 6], 'Saturn'],
  ['money', 'பணம் ஏன் தங்கவில்லை? சேமிப்பு எப்போது?', [2, 11], 'Jupiter'],
  ['child', 'குழந்தை பாக்கியம் எப்போது?', [5, 9], 'Jupiter'],
  ['house', 'சொந்த வீடு / வாகனம் எப்போது?', [4, 11], 'Mars'],
  ['foreign', 'வெளிநாடு / வெளியூர் வாய்ப்பு உண்டா?', [12, 9], 'Rahu'],
  ['debt', 'கடன் / வழக்கு எப்போது தீரும்?', [6, 8], 'Saturn'],
  ['study', 'படிப்பு ஏன் தடைபடுகிறது?', [4, 5], 'Mercury'],
]

/** கர்ம காலக் கோடு: யோகி / அவயோகி / முடக்கு / சூன்ய அதிபதி தசா-புத்திகள், கோச்சாரத் தேதிகள், வாடிக்கையாளர் சுருக்கம். */
export default function KarmaTimeline({ chart, k }) {
  const [hits, setHits] = useState(null)
  const [copied, setCopied] = useState(false)
  const [q, setQ] = useState('marriage')
  const [tr, setTr] = useState(null)
  const { mudakku: m, soonya: s, yogi: y } = k
  const roles = useMemo(() => {
    const r = {}
    const add = (p, role) => { if (p) (r[p] ||= []).push(role) }
    add(y.yogi, 'yogi'); add(y.sahayogi, 'sahayogi'); add(y.avayogi, 'avayogi'); add(m.lord, 'mudakku'); add(s.primaryLord, 'soonya')
    return r
  }, [y, m, s])
  useEffect(() => {
    let live = true
    transitHits(NOW(), ['Jupiter', 'Saturn', 'Rahu'], [{ key: 'yogi', lon: y.point }, { key: 'avayogi', lon: y.avayogiPoint }], 12)
      .then((h) => {
        // the first pass of each planet over each point, with its retrograde repeats (within ~14 months)
        const first = {}
        const keep = h.filter((x) => { const id = x.planet + x.key; first[id] ||= Date.parse(x.date); return Date.parse(x.date) - first[id] < 430 * 86400000 })
        if (live) setHits(keep)
      }).catch(() => live && setHits([]))
    return () => { live = false }
  }, [y.point, y.avayogiPoint])

  useEffect(() => {
    let live = true
    const d = new Date(), pad = (n) => String(n).padStart(2, '0')
    calculateChart({ date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, time: '12:00', tz: 'Asia/Kolkata', lat: 13.08, lon: 80.27 })
      .then((c) => live && setTr(c.positions)).catch(() => {})
    return () => { live = false }
  }, [])

  const today = Date.now(), until = today + 20 * 365.25 * 86400000
  const rows = []
  for (const d of chart.dasa?.dasas || []) {
    if (Date.parse(d.end) < today || Date.parse(d.start) > until) continue
    for (const b of d.bhuktis) {
      if (Date.parse(b.end) < today || Date.parse(b.start) > until) continue
      const rd = roles[d.lord] || [], rb = roles[b.lord] || []
      if (!rb.length) continue // the bhukti lord decides; the dasa role is shown alongside
      const all = [...rd, ...rb]
      const tone = all.some((x) => ROLE[x][1] === 'g') && !all.some((x) => ROLE[x][1] === 'b') ? 'g' : all.some((x) => ROLE[x][1] === 'b') && !all.some((x) => ROLE[x][1] === 'g') ? 'b' : 'k'
      rows.push({ d: d.lord, b: b.lord, start: b.start, end: b.end, rd, rb, tone, now: Date.parse(b.start) <= today && today < Date.parse(b.end) })
    }
  }
  const P = (p) => TA[p] || p
  const tag = (list) => list.map((x) => ROLE[x][0]).join(' + ')
  const cur = rows.find((r) => r.now)
  const nextGood = rows.find((r) => !r.now && r.tone === 'g')

  const asc = chart.ascSign
  const signOfHouse = (h) => mod(asc + h - 1, 12)
  const soonyaHouses = s.houses.map((x) => x.house)
  const mSignL = chart.positions[m.lord]?.sign
  const mSigns = Number.isInteger(mSignL) ? [...new Set([mSignL, ...(ASPECTS[m.lord] || [7]).map((a) => mod(mSignL + a - 1, 12))])] : []
  const mTransit = tr ? ['Saturn', 'Rahu', 'Ketu', 'Mars'].filter((p) => mSigns.includes(tr[p]?.sign)) : []
  const QQ = QUESTIONS.find((x) => x[0] === q)
  const qa = (() => {
    const [, , houses, karaka] = QQ
    const why = [], help = []
    for (const h of houses) {
      const lord = SIGN_LORDS[signOfHouse(h)]
      if (m.house === h) why.push(`${h}-ம் பாவம் முடக்கு ராசி – பூர்வ கர்மத்தால் இந்த விஷயத்தில் தாமதம்; முடக்கு பரிகாரக் கோவில் வழிபாடு முதலில்.`)
      if (soonyaHouses.includes(h)) why.push(`${h}-ம் பாவம் திதி சூன்ய ராசி – முயற்சி அதிகம், பலன் குறைவு; ${s.shukla ? 'தேய்பிறை' : 'வளர்பிறை'}யில் பரிகாரம்.`)
      const r = roles[lord] || []
      if (r.includes('avayogi')) why.push(`${h}-ம் அதிபதி ${P(lord)} அவயோகி – அவர் புத்தியில் ஏமாற்றம் / தடை; அந்தக் காலத்தில் இந்த முடிவை எடுக்க வேண்டாம்.`)
      if (r.includes('mudakku')) why.push(`${h}-ம் அதிபதி ${P(lord)} முடக்கு அதிபதி – கர்ம வினையால் தாமதம், ஆனால் பரிகாரத்துக்குப் பின் பலன்.`)
      if (r.includes('soonya')) why.push(`${h}-ம் அதிபதி ${P(lord)} திதி சூன்ய அதிபதி – இவர் மூலம் வரும் வாய்ப்பில் பலம் குறைவு.`)
      if (r.includes('yogi') || r.includes('sahayogi')) help.push(`${h}-ம் அதிபதி ${P(lord)} ${r.includes('yogi') ? 'யோகி' : 'சகயோகி'} – இந்த விஷயத்தில் நல்ல பலன் உறுதி; அவர் புத்தியில் நடக்கும்.`)
      if (Math.floor(y.point / 30) === signOfHouse(h)) help.push(`யோகி புள்ளி ${h}-ம் பாவத்தில் – இந்த விஷயம் வாழ்க்கையில் அதிர்ஷ்டம் தரும்.`)
      if (Math.floor(y.avayogiPoint / 30) === signOfHouse(h)) why.push(`அவயோகி புள்ளி ${h}-ம் பாவத்தில் – இந்த விஷயத்தில் அவசர முடிவு வேண்டாம்.`)
    }
    const kr = roles[karaka] || []
    if (kr.includes('avayogi') || kr.includes('soonya') || kr.includes('mudakku')) why.push(`காரகன் ${P(karaka)} ${tag(kr)} – காரக பலம் குறைவு; ${P(karaka)} வழிபாடு உதவும்.`)
    if (kr.includes('yogi') || kr.includes('sahayogi')) help.push(`காரகன் ${P(karaka)} ${tag(kr)} – நல்ல ஆதரவு.`)
    const lords = [...new Set(houses.map((h) => SIGN_LORDS[signOfHouse(h)]).concat(karaka))]
    const good = []
    for (const d of chart.dasa?.dasas || []) for (const b of d.bhuktis) {
      if (Date.parse(b.end) < today || good.length >= 3) continue
      const rb = roles[b.lord] || [], rd = roles[d.lord] || []
      if (rb.includes('avayogi') || rd.includes('avayogi') || rb.includes('soonya') || rb.includes('mudakku')) continue
      const yogiAlso = rb.includes('yogi') || rb.includes('sahayogi') || rd.includes('yogi') || rd.includes('sahayogi')
      if (lords.includes(b.lord) || (yogiAlso && lords.includes(d.lord))) good.push(`${dmy(b.start)} – ${dmy(b.end)}: ${P(d.lord)} திசை ${P(b.lord)} புத்தி${yogiAlso ? ' (யோகி பலம்)' : ''}`)
    }
    return { why, help, good, houses, lords }
  })()

  const P_ = chart.panchang || {}
  const tn = P_.tithi
  const yp = YOGA_PALAN[P_.yoga]
  const summary = [
    `பிறப்பு: ${WEEKDAYS[P_.weekday]?.[0] || ''} கிழமை, ${tn != null ? `${tn < 15 ? 'வளர்பிறை' : 'தேய்பிறை'} ${tn === 14 ? 'பௌர்ணமி' : tn === 29 ? 'அமாவாசை' : TITHIS[tn % 15]?.[0] || ''}` : ''}, ${YOGAS[P_.yoga]?.[0] || ''} யோகம், ${nakshatras[P_.nakshatra] || chart.positions?.Moon?.nakshatra || ''} நட்சத்திரம்.`,
    yp?.[0] ? `யோக இயல்பு: ${yp[1].split('.').slice(0, 2).join('.')}.` : '',
    `உங்களுக்கு உதவும் கிரகம் (யோகி): ${P(y.yogi)}${y.sahayogi && y.sahayogi !== y.yogi ? `, துணை ${P(y.sahayogi)}` : ''}. கவனிக்க வேண்டிய கிரகம் (அவயோகி): ${P(y.avayogi)}.`,
    `பூர்வ கர்ம முடக்கு: ${m.house}-ம் பாவம் (அதிபதி ${P(m.lord)}). திதி சூன்ய அதிபதி: ${P(s.primaryLord)}.`,
    cur ? `இப்போது ${P(cur.d)} திசை ${P(cur.b)} புத்தி (${dmy(cur.end)} வரை) – ${[...new Set([...cur.rd, ...cur.rb])].map((x) => `${ROLE[x][0]}: ${ROLE[x][2]}`).join('; ')}.` : 'இப்போதைய புத்தி யோகி / அவயோகி / முடக்கு கிரகத்தினுடையது அல்ல – சாதாரண காலம்.',
    nextGood ? `அடுத்த நல்ல காலம்: ${dmy(nextGood.start)} முதல் ${P(nextGood.d)} திசை ${P(nextGood.b)} புத்தி.` : '',
  ].filter(Boolean)
  const copy = async () => { try { await navigator.clipboard.writeText(summary.join('\n')); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { /* blocked */ } }

  return (
    <div className="karma-tl">
      <details className="nt-card" open>
        <summary><b>🧭 கர்ம காலக் கோடு – யோகி / அவயோகி / முடக்கு எப்போது வேலை செய்யும்</b> (20 ஆண்டு)</summary>
        <p className="hint">{Object.entries(roles).map(([p, r]) => `${P(p)} = ${tag(r)}`).join(' · ')}</p>
        <ul className="karma-tl-list">
          {rows.map((r) => (
            <li key={r.start} className={`t-${r.tone}${r.now ? ' now' : ''}`}>
              <b>{dmy(r.start)} – {dmy(r.end)}</b> · {P(r.d)} திசை {P(r.b)} புத்தி{r.now ? ' (இப்போது)' : ''}
              <br /><small>{r.rd.length > 0 && `திசை: ${tag(r.rd)}`}{r.rd.length > 0 && r.rb.length > 0 && ' · '}{r.rb.length > 0 && `புத்தி: ${tag(r.rb)}`} – {ROLE[r.rb[0]][2]}</small>
            </li>
          ))}
        </ul>
        <p className="hint">விதி: திசை நாதனை விட புத்தி நாதனின் பங்கு உடனடியாகத் தெரியும். யோகி திசையில் அவயோகி புத்தி வந்தால் நன்மையில் தடை; அவயோகி திசையில் யோகி புத்தி வந்தால் சிரமத்தில் ஆறுதல்.</p>
      </details>

      {hits && hits.length > 0 && (
        <details className="nt-card" open>
          <summary><b>🪐 யோகி / அவயோகி புள்ளியை கோச்சார குரு, சனி, ராகு கடக்கும் நாட்கள் (அடுத்த முறை)</b></summary>
          <p className="hint">யோகி புள்ளி {nakshatras[y.nak]} ({(y.point % 30).toFixed(1)}°) · அவயோகி புள்ளி {nakshatras[y.avayogiNak]} ({(y.avayogiPoint % 30).toFixed(1)}°)</p>
          <ul>
            {hits.map((h) => (
              <li key={h.planet + h.key + h.date} className={h.key === 'yogi' && h.planet === 'Jupiter' ? 't-g' : h.key === 'avayogi' && h.planet !== 'Jupiter' ? 't-b' : ''}>
                <b>{dmy(h.date)}</b> – கோச்சார {P(h.planet)} {h.key === 'yogi' ? 'யோகி' : 'அவயோகி'} புள்ளியில்
                {h.key === 'yogi' ? (h.planet === 'Jupiter' ? ' – அதிர்ஷ்டம், புதிய வாய்ப்பு' : h.planet === 'Saturn' ? ' – உழைப்பால் நிலையான பலன், தாமதம்' : ' – திடீர் வாய்ப்பு, அந்நியர் மூலம் லாபம்') : (h.planet === 'Jupiter' ? ' – அவயோகி தீமை குறையும்' : h.planet === 'Saturn' ? ' – நஷ்டம், கடன் – கவனம்' : ' – ஏமாற்றம், குழப்பம் – புதிய முயற்சி தவிர்க்கவும்')}
              </li>
            ))}
          </ul>
        </details>
      )}

      <details className="nt-card karma-qa" open>
        <summary><b>❓ வாடிக்கையாளர் கேள்வி – கர்மக் காரணம் & நேரம்</b></summary>
        <select value={q} onChange={(e) => setQ(e.target.value)} aria-label="கேள்வி">
          {QUESTIONS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
        <p className="hint">பார்க்கும் பாவங்கள்: {qa.houses.map((h) => `${h} (${LORD_HOUSE[h]?.split(',')[0]})`).join(', ')} · அதிபதி / காரகன்: {qa.lords.map(P).join(', ')}</p>
        {qa.why.length > 0 ? <><h4>⏳ தடைக்கான கர்மக் காரணம்</h4><ul>{qa.why.map((t) => <li key={t} className="t-b">{t}</li>)}</ul></> : <p className="t-g">இந்த விஷயத்துக்கு முடக்கு / சூன்யம் / அவயோகி தடை இல்லை – தாமதம் இருந்தால் தசா-புத்தி, கோச்சாரத்தைப் பாருங்கள்.</p>}
        {qa.help.length > 0 && <><h4>✅ சாதகமானவை</h4><ul>{qa.help.map((t) => <li key={t} className="t-g">{t}</li>)}</ul></>}
        {qa.good.length > 0 && <><h4>📅 எதிர்பார்க்கக்கூடிய காலம்</h4><ul>{qa.good.map((t) => <li key={t}>{t}</li>)}</ul></>}
        <p className="hint">இது கர்மா பகுதியின் விதிகளை மட்டும் வைத்த பதில். இறுதி முடிவுக்கு தசா, கோச்சாரம், பாவ பலத்துடன் சேர்த்துப் பாருங்கள்.</p>
      </details>

      {mSigns.length > 0 && (
        <details className="nt-card">
          <summary><b>🚧 முடக்கு கோச்சார எச்சரிக்கை</b>{tr ? (mTransit.length ? ` – இப்போது ${mTransit.map(P).join(', ')}` : ' – இப்போது இல்லை') : ''}</summary>
          <p>முடக்கு அதிபதி {P(m.lord)} நின்ற / பார்க்கும் ராசிகள்: <b>{mSigns.map((x) => SIGNS[x]).join(', ')}</b>. இவற்றில் சனி, ராகு, கேது, செவ்வாய் சஞ்சரிக்கும்போது நல்ல காரியங்கள் முடங்கும் – அந்த பாவ விஷயங்களில் புதிய முயற்சியைத் தள்ளிப்போடவும்.</p>
          {tr && (mTransit.length > 0
            ? <ul>{mTransit.map((p) => <li key={p} className="t-b">கோச்சார {P(p)} இப்போது {SIGNS[tr[p].sign]} – லக்னத்துக்கு {mod(tr[p].sign - asc, 12) + 1}-ம் பாவம் ({LORD_HOUSE[mod(tr[p].sign - asc, 12) + 1]}) – கவனம்.</li>)}</ul>
            : <p className="t-g">இப்போது இந்த ராசிகளில் பாப கிரகம் இல்லை – காரியங்களைத் தொடங்கலாம்.</p>)}
          <p className="hint">ராகு = கடந்த பிறவியில் நிறைவேறாத ஆசைகள்; கேது = கடந்த பிறவியில் செய்யத் தவறிய கடமைகள் – இவை நின்ற பாவங்களின் வேலைகளை ஜாதகர் திறம்படச் செய்வார்.</p>
        </details>
      )}

      <details className="nt-card" open>
        <summary><b>📝 வாடிக்கையாளருக்கு அனுப்ப – கர்மா சுருக்கம்</b></summary>
        <ul>{summary.map((t) => <li key={t}>{t}</li>)}</ul>
        <button type="button" className="secondary" onClick={copy}>{copied ? 'Copy ஆனது ✓' : '📋 Copy'}</button>
      </details>
    </div>
  )
}
