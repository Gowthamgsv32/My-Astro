// முகூர்த்த நாள் தேடல்: classical panchanga-shuddhi checks on each day's sunrise
// panchangam. It narrows the calendar; the final lagna is fixed by the astrologer.
import { taraOf } from './nakshatraWorship.js'
import { horas } from './hora.js'
import { atraOf, vaaraCautions } from './vidhiVilakkam.js'
import { slowDay } from './healthDays.js'

export const EVENTS = {
  marriage: {
    label: 'திருமணம்', icon: '💍',
    stars: [3, 4, 9, 11, 12, 14, 16, 18, 20, 25, 26],
    days: { great: [1, 3, 4, 5], ok: [0] },
    avoidMonths: [3, 5, 8], shuklaOnly: true,
  },
  griha: {
    label: 'கிரகப்பிரவேசம்', icon: '🏠',
    stars: [3, 4, 11, 13, 16, 20, 22, 23, 25, 26],
    days: { great: [1, 3, 4, 5], ok: [6] },
    avoidMonths: [3, 5, 8], shuklaOnly: false,
  },
  business: {
    label: 'வியாபாரம் / கடை திறப்பு', icon: '🏪',
    stars: [0, 3, 7, 11, 12, 13, 16, 20, 21, 25, 26],
    days: { great: [3, 4, 5], ok: [1, 0] },
    avoidMonths: [3], shuklaOnly: false,
  },
  vehicle: {
    label: 'வாகனம் / பொருள் வாங்க', icon: '🚗',
    stars: [0, 3, 4, 6, 7, 12, 13, 14, 21, 22, 23, 26],
    days: { great: [1, 3, 4, 5], ok: [0] },
    avoidMonths: [], shuklaOnly: false,
  },
  general: {
    label: 'பொதுவான சுப காரியம்', icon: '🪔',
    stars: [0, 3, 4, 6, 7, 11, 12, 13, 14, 16, 20, 21, 22, 23, 25, 26],
    days: { great: [1, 3, 4, 5], ok: [0] },
    avoidMonths: [3], shuklaOnly: false,
  },
  treatment: {
    label: 'சிகிச்சை / மருந்து தொடங்க', icon: '💊',
    stars: [0, 1, 2, 3, 4, 8, 9, 14, 17, 18, 21, 23, 24, 26],
    days: { great: [0, 1], ok: [2, 4] },
    avoidMonths: [], shuklaOnly: false,
    // மருத்துவமும் சோதிடமும்: பிரதமை தவிர்த்து 2, 3, 4, 5, 7, 8, 10, 12, 13 & பௌர்ணமி
    tithis: { shukla: [2, 3, 4, 5, 7, 8, 10, 12, 13, 15], krishna: [2, 3, 4, 5, 7, 8, 10, 12, 13] },
  },
  // ── கீழ்க்கண்டவை: பழைய முகூர்த்த நூல் விதிகள் (MIT திறந்த மூல VedAstro தரவுத் தொகுப்பில் உள்ளவை, தமிழில் சுருக்கம்) ──
  travel: {
    label: 'பயணம் / வெளியூர்', icon: '🧳',
    stars: [0, 4, 6, 7, 12, 16, 18, 21, 22, 26],
    days: { great: [1, 3, 4, 5], ok: [0, 2, 6] },
    avoidMonths: [], shuklaOnly: false,
    tithis: { shukla: [2, 3, 5, 7, 10, 11, 13], krishna: [2, 3, 5, 7, 10, 11, 13] },
  },
  building: {
    label: 'வீடு கட்டத் தொடங்க / பூமி பூஜை', icon: '🧱',
    stars: [3, 4, 7, 11, 12, 13, 14, 16, 20, 21, 22, 23, 25, 26],
    days: { great: [1, 3, 4, 5], ok: [] },
    avoidMonths: [2, 5, 8, 11], shuklaOnly: true, // சூரியன் உபய ராசியில் (ஆனி, புரட்டாசி, மார்கழி, பங்குனி) தவிர்
    tithis: { shukla: [2, 3, 5, 6, 7, 10, 11, 13, 15], krishna: [] },
  },
  sowing: {
    label: 'விதைப்பு / நடவு / விவசாயம்', icon: '🌱',
    stars: [0, 3, 7, 9, 11, 12, 13, 14, 16, 18, 20, 25, 26],
    days: { great: [1, 3, 4, 5], ok: [0, 6] },
    avoidMonths: [], shuklaOnly: false,
    tithis: { shukla: [2, 3, 4, 5, 7, 11, 13, 15], krishna: [2, 3, 4, 5, 7, 11, 13] },
  },
  jewel: {
    label: 'நகை / பாத்திரம் வாங்க', icon: '💎',
    stars: [0, 3, 4, 6, 7, 11, 12, 13, 14, 16, 20, 21, 22, 23, 25, 26],
    days: { great: [1, 3, 4, 5], ok: [0] },
    avoidMonths: [], shuklaOnly: false,
  },
  selling: {
    label: 'விற்பனை / சொத்து விற்க', icon: '🤝',
    stars: [0, 3, 4, 6, 7, 11, 12, 13, 14, 16, 20, 21, 22, 23, 25, 26],
    days: { great: [1, 3, 4], ok: [5, 0] },
    avoidMonths: [], shuklaOnly: false,
  },
  haircut: {
    label: 'முடி / நகம் வெட்ட (முதல் மொட்டை அல்ல)', icon: '✂️',
    stars: [0, 4, 6, 7, 12, 13, 14, 17, 21, 22, 23, 26],
    days: { great: [1, 3, 4], ok: [0] },
    avoidMonths: [], shuklaOnly: false,
    tithis: { shukla: [1, 2, 3, 5, 7, 10, 11, 12, 13], krishna: [1, 2, 3, 5, 7, 10, 11, 12, 13] },
  },
}

// அமிர்த சித்த யோகம்: ஞாயிறு முதல் சனி வரை முறையே அஸ்தம், திருவோணம், அசுவினி, அனுஷம், பூசம், ரேவதி, ரோகிணி
const AMRITA_SIDDHA = [12, 21, 0, 16, 7, 26, 3]
// சூலம்: அந்தக் கிழமை அந்தத் திசைப் பயணம் தவிர்
const SOOLAM = ['மேற்கு', 'கிழக்கு', 'வடக்கு', 'வடக்கு', 'தெற்கு', 'மேற்கு', 'கிழக்கு']

// paksha day number 1..15; rikta (4, 9, 14), ashtami (8) and amavasya are avoided
const GOOD_SHUKLA = [2, 3, 5, 7, 10, 11, 13, 15]
const GOOD_KRISHNA = [2, 3, 5]
const BAD_YOGA = [0, 5, 8, 9, 12, 14, 16, 18, 26]

/** Score one day for an event; returns null when a hard rule fails. */
export function judgeDay(day, eventKey, person) {
  const ev = EVENTS[eventKey]
  if (ev.avoidMonths.includes(day.tamilMonth)) return null
  if (!ev.days.great.includes(day.weekday) && !ev.days.ok.includes(day.weekday)) return null
  // the star / tithi prevailing at sunrise, or the one that follows within six hours
  const pickStar = [day.rise.nakshatra, day.later.nakshatra].find((n) => ev.stars.includes(n))
  if (pickStar == null) return null
  const t = day.rise.tithi
  const shukla = t < 15, n = (t % 15) + 1
  const tithiOk = ev.tithis ? (shukla ? ev.tithis.shukla : ev.tithis.krishna).includes(n) : shukla ? GOOD_SHUKLA.includes(n) : GOOD_KRISHNA.includes(n)
  if (!tithiOk || (ev.shuklaOnly && !shukla)) return null
  const why = []
  let score = 3 + (shukla ? 3 : 1) + (ev.days.great.includes(day.weekday) ? 2 : 1)
  if (BAD_YOGA.includes(day.rise.yoga)) { score -= 2; why.push('யோகம் சாதகமில்லை') } else score += 1
  // விதி விளக்கம் (1934): வார சூன்யம், கிழமைக்கு ஆகாத நட்சத்திரம், காலற்ற / உடலற்ற / தலையற்ற நட்சத்திரம்
  for (const w of vaaraCautions(day.weekday, pickStar)) { score -= 1; why.push(w) }
  const atra = atraOf(pickStar)
  if (atra && ['griha', 'general'].includes(eventKey)) { score -= 1; why.push(`${atra} நட்சத்திரம் (விதி விளக்கம்)`) }
  if (eventKey === 'treatment' && slowDay(day.weekday, pickStar, t)) { score -= 1; why.push('மருத்துவ நூல்: இக்கிழமை + நட்சத்திரம் / திதியில் நோய் நீடிக்கும்') }
  if (eventKey === 'marriage') {
    // பஞ்ச அம்ச நாடி திருமண நாள் விதிகள்: kept as cautions, not hard rejects
    if (day.weekday === 0) { score -= 1; why.push('நாடி நூல்: ஞாயிறு ஆகாது') }
    if (shukla && n === 15) { score -= 1; why.push('நாடி நூல்: பௌர்ணமி ஆகாது') }
  }
  if (AMRITA_SIDDHA[day.weekday] === pickStar) { score += 2; why.unshift('அமிர்த சித்த யோகம் (கிழமை + நட்சத்திரம்) – மிகச் சிறப்பு') }
  if (eventKey === 'travel') why.push(`இன்று ${SOOLAM[day.weekday]} திசை சூலம் – அந்தத் திசைப் பயணம் தவிர்க்கவும்`)
  if (eventKey === 'selling' && [1, 3, 11].includes(day.rise.moonSign)) { score += 1; why.push('சந்திரன் ரிஷபம் / கடகம் / மீனத்தில் – விற்பவருக்குச் சாதகம்') }
  if (eventKey === 'sowing') why.push('லக்னம்: கிழமை அதிபதியின் ராசி நல்லது; மிதுனம், சிம்மம் தவிர்; 8-ம் இடம் காலியாக இருக்கட்டும்')
  if (eventKey === 'building') why.push('வளர்பிறை மட்டும்; சனி, ஞாயிறு தவிர்')
  let tara = null
  if (person) {
    if (day.rise.moonSign === (person.moonSign + 7) % 12) return null // சந்திராஷ்டமம்
    tara = taraOf(person.nakshatra, pickStar)
    if ([3, 5, 7].includes(tara)) return null
    if ([2, 4, 6, 8, 9].includes(tara)) { score += 2; why.push('தாரா பலம் உண்டு') }
    if (eventKey === 'marriage' && tara === 1) { score -= 1; why.push('ஜென்ம / அனு / திரி ஜென்ம நட்சத்திர நாள் – திருமணம் வேண்டாம்') }
  }
  // first auspicious hora in the morning that is clear of ராகு காலம் / எமகண்டம்
  const night = new Date(Date.parse(day.sunset) + 12 * 3600000).toISOString()
  const clash = (h) => [day.rahu, day.yama].some(([a, b]) => Date.parse(h.start) < Date.parse(b) && Date.parse(h.end) > Date.parse(a))
  const hora = horas({ ...day, nextSunrise: night }, 'equal', 0).slice(0, 6).find((h) => h.subha && !clash(h)) || null
  return { ...day, star: pickStar, shukla, tithiNo: n, score, stars5: Math.max(1, Math.min(5, Math.round((score - 3) / 1.6))), tara, hora, why }
}

export function findMuhurtham(days, eventKey, person) {
  return days.map((d) => judgeDay(d, eventKey, person)).filter(Boolean)
}
