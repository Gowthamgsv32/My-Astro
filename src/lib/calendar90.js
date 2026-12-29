// 90 நாள் நாள்காட்டி: for each day, the person's தாரா பலம் and சந்திர பலம் from the Moon's star and
// sign at sunrise, சந்திராஷ்டமம், அமாவாசை / பௌர்ணமி; plus the dated events of the window – புத்தி /
// அந்தர மாற்றம், planets changing sign (counted from the janma rasi) and the birthday.
import { names, signs, nakshatras, signIngresses, sunriseDays } from './astro.js'
import { subPeriods } from './dasa.js'
import { GOOD_HOUSES } from './gochara.js'
import { taraOf } from './nakshatraWorship.js'
import { ashtakavarga } from './jathagaGanitham.js'

const TARA = ['ஜென்ம', 'சம்பத்து', 'விபத்து', 'ஷேம', 'பிரத்யக்', 'சாதக', 'வதை', 'மைத்ர', 'பரம மைத்ர']
const TARA_GOOD = new Set([2, 4, 6, 8, 9])
const TARA_BAD = new Set([3, 5, 7])
const DAY = 86400000
const iso = (t) => new Date(t).toISOString().slice(0, 10)
const house = (from, to) => ((to - from + 12) % 12) + 1

/** Birth star and Moon sign of a chart (works for a manual chart too). */
export function natalMoon(chart) {
  const m = chart?.positions?.Moon
  if (!m || !Number.isInteger(m.sign)) return null
  const nak = Number.isInteger(chart.panchang?.nakshatra) ? chart.panchang.nakshatra : Math.floor(m.longitude / (360 / 27)) % 27
  return { nak, sign: m.sign }
}

/** One day's quality for the person: { tara, taraName, moonHouse, chandrashtamam, score, tone, why[] }. */
export function dayQuality(natal, day) {
  const nak = day.rise.nakshatra
  const tara = taraOf(natal.nak, nak)
  const mh = house(natal.sign, day.rise.moonSign)
  const why = []
  let score = 0
  if (TARA_GOOD.has(tara)) { score += 1; why.push(`${TARA[tara - 1]} தாரை – சாதகம்`) }
  else if (TARA_BAD.has(tara)) { score -= 1; why.push(`${TARA[tara - 1]} தாரை – கவனம்`) }
  else why.push('ஜென்ம தாரை – புதிய முயற்சி தவிர்த்து, வழக்கமான வேலைகள்')
  const ashtamam = mh === 8
  if (ashtamam) { score -= 2; why.push('சந்திராஷ்டமம் – முக்கிய முடிவு, பயணம், வாக்குவாதம் தவிர்க்கவும்') }
  else if (GOOD_HOUSES.Moon.includes(mh)) { score += 1; why.push(`சந்திரன் ராசிக்கு ${mh}-ல் – சந்திர பலம் உண்டு`) }
  else why.push(`சந்திரன் ராசிக்கு ${mh}-ல் – சந்திர பலம் குறைவு`)
  const tone = ashtamam ? 'bad' : score >= 2 ? 'good' : score < 0 ? 'warn' : 'mid'
  return { tara, taraName: `${TARA[tara - 1]} தாரை`, moonHouse: mh, chandrashtamam: ashtamam, score, tone, why }
}

/** அந்தரம் (and so புத்தி / தசை) starts between two instants. */
export function periodChanges(dasa, fromMs, toMs) {
  const out = []
  for (const d of dasa?.dasas || []) {
    if (Date.parse(d.end) < fromMs || Date.parse(d.start) > toMs) continue
    for (const b of d.bhuktis) {
      if (Date.parse(b.end) < fromMs || Date.parse(b.start) > toMs) continue
      for (const a of subPeriods(b.lord, b.start, b.end)) {
        const s = Date.parse(a.start)
        if (s < fromMs || s > toMs) continue
        const lvl = a.start === d.start ? 'dasa' : a.start === b.start ? 'bhukti' : 'antara'
        const text = lvl === 'dasa' ? `${names[d.lord]} மகா தசை ஆரம்பம்`
          : lvl === 'bhukti' ? `${names[d.lord]} தசை – ${names[b.lord]} புத்தி ஆரம்பம்`
            : `${names[b.lord]} புத்தி – ${names[a.lord]} அந்தரம் ஆரம்பம்`
        out.push({ date: iso(s), kind: 'dasa', level: lvl, text, tone: lvl === 'antara' ? 'mid' : 'key' })
      }
    }
  }
  return out
}

const SLOW = ['Sun', 'Mars', 'Mercury', 'Venus', 'Jupiter', 'Saturn', 'Rahu']

/** Builds the calendar: { days: [{ date, weekday, star, …quality, events[] }], events[] } */
export async function calendar90(chart, loc, start = iso(Date.now() + 5.5 * 3600000), days = 90) {
  const natal = natalMoon(chart)
  if (!natal) return null
  const [raw, ingress] = await Promise.all([
    sunriseDays(start, days, loc),
    signIngresses(start, SLOW, days / 365.25),
  ])
  const fromMs = Date.parse(start + 'T00:00:00Z')
  const toMs = fromMs + days * DAY
  const events = []
  const av = Number.isInteger(chart.ascSign) ? ashtakavarga(chart) : null
  for (const e of ingress) {
    const h = house(natal.sign, e.sign)
    const good = GOOD_HOUSES[e.planet].includes(h)
    // With the chart's own bindus (5+ softens a bad house, 0–3 weakens a good one).
    const b = av?.[e.planet]?.[e.sign]
    const tone = b == null ? (good ? 'good' : 'warn') : b >= 5 ? 'good' : b <= 3 ? 'warn' : good ? 'good' : 'warn'
    const tag = b == null ? (good ? 'சாதகம்' : 'கவனம்') : `${good ? 'சாதக இடம்' : 'சாதகமில்லாத இடம்'}, ${b} பரல்`
    events.push({ date: e.date, kind: 'transit', tone, text: `${names[e.planet]} ${signs[e.sign]} ராசிக்கு மாறுகிறார் – உங்கள் ராசிக்கு ${h}-ம் இடம் (${tag})` })
    if (e.planet === 'Rahu') {
      const ks = (e.sign + 6) % 12
      const kh = house(natal.sign, ks)
      events.push({ date: e.date, kind: 'transit', tone: GOOD_HOUSES.Ketu.includes(kh) ? 'good' : 'warn', text: `${names.Ketu} ${signs[ks]} ராசிக்கு – ${kh}-ம் இடம்` })
    }
  }
  events.push(...periodChanges(chart.dasa, fromMs, toMs))
  const dob = chart.utc ? new Date(Date.parse(chart.utc) + 5.5 * 3600000) : null
  const out = raw.map((d) => {
    const q = dayQuality(natal, d)
    const ev = []
    if (d.rise.tithi === 14) ev.push({ kind: 'moon', tone: 'mid', text: '🌕 பௌர்ணமி' })
    if (d.rise.tithi === 29) ev.push({ kind: 'moon', tone: 'mid', text: '🌑 அமாவாசை – முன்னோர் வழிபாடு' })
    if (d.rise.nakshatra === natal.nak) ev.push({ kind: 'bday', tone: 'good', text: `⭐ ஜென்ம நட்சத்திர நாள் (${nakshatras[natal.nak]}) – கோவில் வழிபாடு` })
    if (dob && d.date.slice(5) === dob.toISOString().slice(5, 10)) ev.push({ kind: 'bday', tone: 'good', text: '🎂 பிறந்தநாள் (ஆங்கிலத் தேதி)' })
    for (const e of events) if (e.date === d.date) ev.push(e)
    const star = nakshatras[d.rise.nakshatra]
    const later = d.later.nakshatra !== d.rise.nakshatra ? nakshatras[d.later.nakshatra] : null
    return { date: d.date, nak: d.rise.nakshatra, weekday: d.weekday, tamilMonth: d.tamilMonth, tamilDay: d.tamilDay, star, later, moonSign: d.rise.moonSign, ...q, events: ev }
  })
  return { natal, days: out, events: out.flatMap((d) => d.events.map((e) => ({ ...e, date: d.date }))) }
}

/** Text for WhatsApp: good days and caution days of the window. */
export function calendarText(name, cal, take = 12) {
  const f = (d) => d.date.split('-').reverse().join('-')
  const good = cal.days.filter((d) => d.tone === 'good').slice(0, take).map(f)
  const bad = cal.days.filter((d) => d.chandrashtamam).map(f)
  const key = cal.events.filter((e) => e.kind === 'dasa' && e.level !== 'antara' || e.kind === 'transit').map((e) => `${e.date.split('-').reverse().join('-')} – ${e.text}`)
  return [
    `${name ? name + ' – ' : ''}அடுத்த ${cal.days.length} நாள் நாள்காட்டி`,
    good.length ? `✅ நல்ல நாட்கள்: ${good.join(', ')}` : '',
    bad.length ? `⚠ சந்திராஷ்டமம்: ${bad.join(', ')}` : '',
    ...key.slice(0, 8),
  ].filter(Boolean).join('\n')
}
