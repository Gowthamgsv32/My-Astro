import { useEffect, useMemo, useState } from 'react'
import { nakshatras, transitHits } from '../lib/astro.js'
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

/** கர்ம காலக் கோடு: யோகி / அவயோகி / முடக்கு / சூன்ய அதிபதி தசா-புத்திகள், கோச்சாரத் தேதிகள், வாடிக்கையாளர் சுருக்கம். */
export default function KarmaTimeline({ chart, k }) {
  const [hits, setHits] = useState(null)
  const [copied, setCopied] = useState(false)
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

      <details className="nt-card" open>
        <summary><b>📝 வாடிக்கையாளருக்கு அனுப்ப – கர்மா சுருக்கம்</b></summary>
        <ul>{summary.map((t) => <li key={t}>{t}</li>)}</ul>
        <button type="button" className="secondary" onClick={copy}>{copied ? 'Copy ஆனது ✓' : '📋 Copy'}</button>
      </details>
    </div>
  )
}
