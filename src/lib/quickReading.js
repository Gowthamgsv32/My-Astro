// முதல் பார்வை பலன் – a one-screen consultation summary built from the chart's own results:
//   குணம் (birth star PDF + lagna lord), உறவுகள் (karakathuvam palan), இப்போது (dasa / bhukti + live
//   transit), கடந்த காலம் சரிபார்ப்பு (recent bhuktis, to confirm past events with the customer),
//   அடுத்து வருவது (next bhukti), அதிர்ஷ்டம் and one simple worship.

import { antaraLine } from './antaraPalan.js'
import { BHAVA } from './bhavaLords.js'
import { antarasFrom } from './dasa.js'
import { suitsAge } from './ageFilter.js'
import { BHUKTI_THEME } from './palan.js'
import { NAKSHATRA_PALAN } from './panchangaPalan.js'
import { SIGN_LORDS } from './tables.js'

export const PN = { Sun: 'சூரியன்', Moon: 'சந்திரன்', Mars: 'செவ்வாய்', Mercury: 'புதன்', Jupiter: 'குரு', Venus: 'சுக்கிரன்', Saturn: 'சனி', Rahu: 'ராகு', Ketu: 'கேது' }

// Traditional lucky number / colour / day / gem of a planet (used for the lagna lord).
const LUCK = {
  Sun: [1, 'சிவப்பு, ஆரஞ்சு', 'ஞாயிறு', 'மாணிக்கம்'],
  Moon: [2, 'வெள்ளை', 'திங்கள்', 'முத்து'],
  Mars: [9, 'சிவப்பு', 'செவ்வாய்', 'பவளம்'],
  Mercury: [5, 'பச்சை', 'புதன்', 'மரகதம்'],
  Jupiter: [3, 'மஞ்சள்', 'வியாழன்', 'புஷ்பராகம்'],
  Venus: [6, 'வெள்ளை, இளஞ்சிவப்பு', 'வெள்ளி', 'வைரம்'],
  Saturn: [8, 'நீலம், கருப்பு', 'சனி', 'நீலக்கல்'],
}

// One simple worship for the running dasa lord.
export const WORSHIP = {
  Sun: 'ஞாயிற்றுக்கிழமை சூரிய நமஸ்காரம், சிவன் வழிபாடு; தந்தையிடம் ஆசி பெறுதல்',
  Moon: 'திங்கள்கிழமை அம்பாள் வழிபாடு; தாயிடம் ஆசி பெறுதல்; பௌர்ணமி அன்று விளக்கேற்றுதல்',
  Mars: 'செவ்வாய்க்கிழமை முருகன் வழிபாடு; சகோதரர்களுடன் இணக்கம்',
  Mercury: 'புதன்கிழமை பெருமாள் வழிபாடு; பச்சைப் பயறு தானம்',
  Jupiter: 'வியாழக்கிழமை தட்சிணாமூர்த்தி / குரு வழிபாடு; ஆசிரியர்கள், பெரியோரிடம் ஆசி',
  Venus: 'வெள்ளிக்கிழமை மகாலட்சுமி வழிபாடு; வீட்டில் சுத்தம், நறுமணம்',
  Saturn: 'சனிக்கிழமை சனீஸ்வரர் / ஆஞ்சநேயர் வழிபாடு, எள் தீபம்; உழைப்பாளிகளுக்கு உதவி',
  Rahu: 'ராகு காலத்தில் துர்க்கை வழிபாடு; ஆதரவற்றவர்களுக்கு உதவி',
  Ketu: 'விநாயகர் வழிபாடு; அமைதியான தியானம்',
}

// What the lagna lord's house says about where life revolves.
const LAGNA_LORD_HOUSE = [null,
  'தன் சொந்த முயற்சியால் முன்னேறுபவர்; சுயமரியாதை அதிகம்',
  'பணம், குடும்பம், பேச்சு – இவற்றைச் சுற்றியே வாழ்க்கை; நல்ல பேச்சாளர்',
  'தைரியசாலி, முயற்சி உடையவர்; தகவல் தொடர்பு, பயணங்கள் அதிகம்',
  'வீடு, தாய், சுகம் முக்கியம்; சொத்து சேர்க்கும் யோகம்',
  'புத்திசாலி; குழந்தைகள், பூர்வ புண்ணியம், குலதெய்வ அருள் உண்டு',
  'போராட்ட குணம்; போட்டி, வேலை, சேவையில் வெற்றி – உடல்நலம் கவனம்',
  'வாழ்க்கைத்துணை, கூட்டாளிகள் மூலம் வாழ்க்கை அமையும்; பொதுமக்கள் தொடர்பு',
  'ஆராய்ச்சி மனம், மறைபொருள் அறிவு; திடீர் மாற்றங்களைத் தாங்கும் சக்தி',
  'தர்ம சிந்தனை, பாக்கியசாலி; தந்தை, குரு ஆசி உண்டு',
  'கர்ம வீரர்; தொழில், பதவி, சமூக அந்தஸ்து முக்கியம்',
  'லாப சிந்தனை; நண்பர்கள், மூத்தோர் மூலம் உயர்வு; ஆசைகள் நிறைவேறும்',
  'வெளியூர் / வெளிநாட்டுத் தொடர்பு, ஆன்மீக நாட்டம்; செலவுகளைக் கட்டுப்படுத்த வேண்டும்',
]

const year = (iso) => new Date(iso).getFullYear()
export const ym = (iso) => new Date(iso).toLocaleDateString('ta-IN', { month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })
const HARSH = /பொறாமை|பொய்|தண்டனை|அகங்கார|கலர்|வஞ்சக|திருட|கொடூர|சோம்பே/
const firstSentences = (t, n = 2) => (t.match(/[^.]+\./g) || [t]).slice(0, n).join(' ').trim()
export const ageOf = (chart, at = Date.now()) => (chart.utc ? Math.floor((at - Date.parse(chart.utc)) / 31557600000) : undefined)

/** Theme of a period lord for this chart: its general theme + the house it rules over in the chart. */
function lordTheme(chart, lord) {
  const h = chart.positions?.[lord]?.house
  return `${BHUKTI_THEME[lord][0]}${h ? `; ஜாதகத்தில் ${h}-ம் பாவம் – ${BHAVA[h]}` : ''}`
}

/**
 * The consultation summary. `kp` is karakaPalan(chart, extra); `gochara` is gocharaReport(chart, transit)
 * (either may be null). Returns sections of plain lines.
 */
export function quickReading(chart, { kp, gochara, now = new Date() } = {}) {
  if (!chart?.positions) return null
  const age = ageOf(chart, +now)
  const keep = (t) => suitsAge(t, age)
  const out = { age, nature: [], family: [], now: [], past: [], next: [], soon: [], luck: null, worship: null }

  // குணம்
  const P = chart.panchang
  if (P && NAKSHATRA_PALAN[P.nakshatra]) {
    const pada = P.pada + 1
    const lines = NAKSHATRA_PALAN[P.nakshatra].filter((x) => x.cat === 'nature' && (!x.pada || x.pada === pada))
    // First impression: keep the good qualities; harsh words and colour notes stay in the full palan below.
    const nice = (t) => (t.match(/[^.]+\./g) || [t]).map((x) => x.trim()).filter((x) => !HARSH.test(x) && x.length > 12)
    const picked = lines.flatMap((x) => nice(x.text)).slice(0, 2)
    ;(picked.length ? picked : lines.slice(0, 1).map((x) => firstSentences(x.text))).forEach((t) => out.nature.push(t))
  }
  if (Number.isInteger(chart.ascSign)) {
    const ll = SIGN_LORDS[chart.ascSign]
    const h = chart.positions[ll]?.house
    if (h) out.nature.unshift(`லக்னாதிபதி ${PN[ll]} ${h}-ம் பாவத்தில் – ${LAGNA_LORD_HOUSE[h]}.`)
    const [num, colour, day, gem] = LUCK[ll]
    out.luck = { lord: ll, num, colour, day, gem }
  }

  // உறவுகள்: the strongest relation lines (mother, father, spouse, children first)
  if (kp) {
    const order = ['Moon', 'Sun', chart.gender === 'female' ? 'Mars' : 'Venus', 'Jupiter', 'Mercury', 'Saturn']
    for (const p of order) {
      const x = kp.planets.find((y) => y.planet === p)
      const r = x?.items.find((i) => i.kind === 'rel' && i.short)
      if (r && keep(r.short)) out.family.push({ planet: p, house: x.house, text: r.short })
    }
    out.family = out.family.slice(0, 4)
  }

  // இப்போது
  const dasas = chart.dasa?.dasas || []
  const t = +now
  const d = dasas.find((x) => Date.parse(x.start) <= t && t < Date.parse(x.end))
  const b = d?.bhuktis.find((x) => Date.parse(x.start) <= t && t < Date.parse(x.end))
  if (d && b) {
    out.now.push({ tone: 'mid', text: `${PN[d.lord]} தசை (${year(d.start)}–${year(d.end)}) / ${PN[b.lord]} புத்தி (${ym(b.end)} வரை): ${lordTheme(chart, b.lord)}.` })
    const rel = kp?.planets.find((y) => y.planet === b.lord)?.items.find((i) => i.kind === 'rel' && i.short)
    if (rel && keep(rel.short)) out.now.push({ tone: 'mid', text: `புத்தி நாதன் ${PN[b.lord]} – ${rel.short}` })
    // அந்தரம்: the running one now, and the next few months ahead
    const [curA, ...nextA] = antarasFrom(chart.dasa, now, 4)
    if (curA) {
      const l = antaraLine(chart, curA)
      out.now.push({ tone: l.tone, text: `இப்போது ${l.text.replace(/\.$/, '')} (${ym(curA.end)} வரை).` })
    }
    out.soon = nextA.map((x) => ({ ...antaraLine(chart, x), from: x.start, to: x.end, lord: x.lord, bhukti: x.bhukti }))
    out.worship = { lord: d.lord, text: WORSHIP[d.lord] }
  }
  if (gochara) gochara.alerts.forEach((a) => { if (keep(a.text)) out.now.push({ tone: a.tone, text: a.text }) })

  // கடந்த காலம் சரிபார்ப்பு: last bhuktis that ended (only from age 12 on)
  const all = dasas.flatMap((x) => x.bhuktis.map((y) => ({ ...y, dasa: x.lord })))
  const born = chart.utc ? Date.parse(chart.utc) : 0
  const past = all.filter((x) => Date.parse(x.end) <= t && Date.parse(x.start) - born >= 12 * 31557600000).slice(-4).reverse()
  out.past = past.map((x) => ({
    from: year(x.start), to: year(x.end), dasa: x.dasa, lord: x.lord,
    text: `${PN[x.dasa]} தசை – ${PN[x.lord]} புத்தி: ${lordTheme(chart, x.lord)} – தொடர்பான முக்கிய நிகழ்வு நடந்ததா?`,
  }))

  // அடுத்து வருவது: the next two bhuktis
  const i = all.findIndex((x) => Date.parse(x.start) <= t && t < Date.parse(x.end))
  if (i >= 0) {
    all.slice(i + 1, i + 3).forEach((x) => out.next.push({
      when: ym(x.start), lord: x.lord, dasa: x.dasa,
      text: `${ym(x.start)} முதல் ${PN[x.dasa]} தசை – ${PN[x.lord]} புத்தி: ${lordTheme(chart, x.lord)}.`,
    }))
  }
  return out
}

/** Plain text of the summary, for copying or WhatsApp. */
export function quickReadingText(q, { name, star, rasi, lagna } = {}) {
  if (!q) return ''
  const L = []
  L.push(`🔱 ${name || 'ஜாதகம்'} – ஜாதக சுருக்கம்`)
  L.push([lagna && `லக்னம்: ${lagna}`, rasi && `ராசி: ${rasi}`, star && `நட்சத்திரம்: ${star}`].filter(Boolean).join(' | '))
  if (q.nature.length) L.push('', '👤 குணம்', ...q.nature.map((x) => `• ${x}`))
  if (q.family.length) L.push('', '👨‍👩‍👧 உறவுகள்', ...q.family.map((x) => `• ${PN[x.planet]}: ${x.text}`))
  if (q.now.length) L.push('', '⏳ இப்போது', ...q.now.map((x) => `• ${x.text}`))
  if (q.soon?.length) L.push('', '🗓 அடுத்த மாதங்கள் (அந்தரம்)', ...q.soon.map((x) => `• ${ym(x.from)} – ${ym(x.to)}: ${x.text}`))
  if (q.next.length) L.push('', '🔮 அடுத்து', ...q.next.map((x) => `• ${x.text}`))
  if (q.worship) L.push('', '🙏 வழிபாடு', `• ${q.worship.text}`)
  if (q.luck) L.push('', `🍀 அதிர்ஷ்ட எண் ${q.luck.num} · நிறம் ${q.luck.colour} · கிழமை ${q.luck.day}`)
  return L.join('\n')
}
