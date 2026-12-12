// Transit-Rahu predictions for the "Rules மூலம் பலன்" preview, built from the
// கோச்சார ராகு PDF knowledge (rahuGochara.js). Every line carries a rule id, a
// category and the PDF file + page it comes from (rahuSources.json, matched once
// against the PDF text).

import { names, signs } from './astro.js'
import {
  HOUSE_EVENTS, LORD_NOTES, PLANET_EVENTS, POSITION_EVENTS, SUCCESS_TEXT, rahuGochara,
} from './rahuGochara.js'
import SOURCES from './rahuSources.json' with { type: 'json' }
import { SIGN_LORDS } from './tables.js'
import { conditionalRules, extraRules } from './rahuExtra.js'
import { suitsAge } from './ageFilter.js'
import { KARAKA_KEY, bhavaSource, bhavaTop, sourceOf as karakaSource, topOf } from './karakathuvam.js'

export const RAHU_CATEGORIES = [
  'திருமணம்', 'தொழில்', 'பணம்', 'வீடு / வாகனம்', 'குடும்பம்', 'ஆரோக்கியம்', 'கல்வி', 'பயணம்',
  'ஆன்மீகம்', 'வழக்கு / கவனம்', 'பரிகாரம்', 'பொதுப்பலன்',
]

// First match wins, so the more specific topics come first.
const CATEGORY_RULES = [
  ['திருமணம்', /திருமண|மனைவி|கணவன்|தம்பதி|காதல்|சுபகாரிய|சுப காரிய|மண்டப|மருமக/],
  ['ஆரோக்கியம்', /உடல்நல|ஆரோக்கிய|தொந்தரவு|வலி|scan|x-ray|மருத்துவ|இருதய|இதய|சளி|ஜலதோஷ|காய|அரிப்பு|surgery|check|நோய்|பல் |பற்கள்|கண்|ent|வயிறு|சர்க்கரை|தூக்க|மறதி|அழுத்த|விஷ|கிட்னி|சிறுநீர|மூலம்,|மலச்சிக்கல்|வாய்வு|செரிமான|முடி உதிர|பித்த/i],
  ['தொழில்', /தொழில்|வேலை|பதவி|இன்டர்வியூ|interview|மேலதிகாரி|நிர்வாக|பணி|office|contract|கூட்டாளி/i],
  ['கல்வி', /படிப்ப|படிக்க|கல்வி|course|புத்தக|தேர்வு|கல்லூரி|phd|ஆசிரிய|பாடத்/i],
  ['பணம்', /பணம்|வருமான|கடன்|லாப|வட்டி|சீட்டு|ஊதிய|கமிஷன்|deposit|lic|insurance|லோன்|ஆபரண|நகை|share|வங்கி|bank|செலவு|முதலீடு|சேமி|gratuity|அதிர்ஷ்ட|பொருளாதார|விரய/i],
  ['வீடு / வாகனம்', /வீடு|வீட்ட|வீட்டு|இடம் |இட |வாகன|சொத்து|பத்திர|மனை|apartment|வண்டி|போர் |கட்டுவ|மாடி|பூர்வீக|கூரை/i],
  ['பயணம்', /பயண|வெளிநாடு|வெளிநாட்ட|வெளிமாநில|இடமாற்ற|இடம் மாற|யாத்திரை|வெளியூர்|விமான|ஊர் மாற|குடியுரிமை/],
  ['வழக்கு / கவனம்', /வழக்கு|சட்ட|விபத்து|திருட்டு|கவனம்|பயம்|அவச்சொல்|பழி|ஏமாற்ற|எதிரி|petition|ஜாமீன்|தவிர்க்க/i],
  ['குடும்பம்', /தந்தை|தாயார்|தாய்|சகோதர|குழந்தை|தாத்தா|சித்தி|சித்தப்பா|மாமி|மாமன்|உறவ|குடும்ப|பேரன்|பெரியம்மா|நண்ப/],
  ['ஆன்மீகம்', /கோவில்|வழிபாடு|ஆன்மீக|குலதெய்வ|ஹோம|பூஜை|ஜப|தான|மந்திர|சாது|குருமார்|அன்னதான|திவச|நீராட|ஜோதிட|உபாசனை|தியான/],
]

export function categoryOf(text) {
  for (const [cat, re] of CATEGORY_RULES) if (re.test(text)) return cat
  return 'பொதுப்பலன்'
}

/** PDF file and page for a line of a section, e.g. sourceOf('H10', '…'). */
export function sourceOf(ctx, text) {
  const v = SOURCES.map[ctx + '|' + text]
  if (v == null) return 'கோச்சார ராகு.pdf'
  return `${SOURCES.files[Math.floor(v / 100)]} • பக்கம் ${v % 100}`
}

const MAIN = 'கோச்சார ராகு.pdf'
const SUCCESS_SOURCE = `${MAIN} • பக்கம் 40`
const PLANET_CODE = { Sun: 'SU', Moon: 'MO', Mars: 'MA', Mercury: 'ME', Jupiter: 'JU', Venus: 'VE', Saturn: 'SA', Rahu: 'RA', Ketu: 'KE' }
const ageOf = (chart) => (chart.utc ? Math.floor((Date.now() - Date.parse(chart.utc)) / 31557600000) : undefined)

/**
 * All transit-Rahu predictions for a chart with Rahu in `transitSign` (0–11).
 * Returns { house, items } where each item is
 * { id, title, text, category, source, why }.
 */
export function rahuPredictions(chart, transitSign) {
  const sign = Number(transitSign)
  if (transitSign === '' || !Number.isInteger(sign) || !Number.isInteger(chart?.ascSign)) return { house: null, items: [] }
  const g = rahuGochara(chart, { sign, degree: 15 }, { age: ageOf(chart) })
  if (!g) return { house: null, items: [] }

  const items = []
  const seen = new Set()
  const push = (it) => {
    const key = it.category + '|' + it.text
    if (seen.has(key)) return
    seen.add(key)
    items.push(it)
  }
  const list = (ctx, lines, idBase, title, why, category) => lines.forEach((text, i) => push({
    id: `${idBase}-${i + 1}`, title, text, why, category: category || categoryOf(text), source: sourceOf(ctx, text),
  }))

  // 1. The house Rahu transits (from Lagna).
  list('H' + g.house, HOUSE_EVENTS[g.house], `KR-H${g.house}`,
    `கோச்சார ராகு – ${g.house}-ம் இடம் (${signs[sign]})`, `லக்னத்திலிருந்து ${g.house}-ம் இடத்தில் ராகு`)

  // 1b. Bhava karakathuvam of the houses Rahu and Ketu transit (பாவ காரகத்துவங்கள் PDF).
  const ketuHouse = ((g.house + 5) % 12) + 1
  for (const [h, who, tail] of [[g.house, 'ராகு', 'இந்த விஷயங்களில் திடீர் மாற்றம், ஆசை, புதிய தொடர்பு'], [ketuHouse, 'கேது', 'இந்த விஷயங்களில் விலகல், தடை, மன நிறைவின்மை – பொறுமை தேவை']]) {
    const top = bhavaTop(h, 10)
    if (top.length) push({
      id: `KB-${who === 'ராகு' ? 'R' : 'K'}${h}`, title: `பாவ காரகத்துவம் – கோச்சார ${who} ${h}-ம் பாவத்தில்`,
      text: `${top.join(', ')} – ${tail}`, why: `லக்னத்திலிருந்து ${h}-ம் பாவம் கோச்சார ${who}வால் தூண்டப்படுகிறது`, category: 'பொதுப்பலன்', source: bhavaSource(h),
    })
  }

  // 2. Natal planets in Rahu's sign: full result, remedies, and the success test.
  for (const x of g.planets.filter((p) => p.offset === 0)) {
    const P = names[x.planet], code = PLANET_CODE[x.planet]
    const title = `கோச்சார ராகு – ${P} மேல்`
    const why = `ஜனன ${P} ${signs[sign]} ராசியில்; கோச்சார ராகு அதே ராசியில்`
    const ev = PLANET_EVENTS[x.planet]
    list('P' + x.planet, ev.items, `KR-${code}`, title, why)
    list(x.planet + '0', POSITION_EVENTS[x.planet]?.[0] || [], `KR-${code}0`, title, why)
    if (ev.note) list('P' + x.planet, [ev.note], `KR-${code}-N`, title, why, 'வழக்கு / கவனம்')
    list('P' + x.planet, ev.remedy, `KR-${code}-P`, `பரிகாரம் – ${P} மேல் ராகு`, why, 'பரிகாரம்')
    const s = x.success
    push({
      id: `KR-${code}-W`, title: `மாற்றம் வெற்றி பெறுமா? – ${P}`, category: 'பொதுப்பலன்', source: SUCCESS_SOURCE,
      text: SUCCESS_TEXT[s.kind][0] + (s.planets.length ? ` (திரிகோணத்தில்: ${s.planets.map((q) => names[q]).join(', ')})` : ' (திரிகோணத்தில் கிரகம் இல்லை)'),
      why: `${P}க்கு 5, 9-ம் இடங்களில் உள்ள கிரகங்களை வைத்து`,
    })
  }

  // 2b. Karakathuvam of every planet Rahu works on (கிரக காரகத்துவங்கள் PDF).
  for (const x of g.planets) {
    const P = names[x.planet], code = PLANET_CODE[x.planet]
    const where = x.offset === 0 ? 'ராகு மேல்' : `ராகுவுக்கு ${x.offset + 1}-ம் இடம்`
    const title = `காரகத்துவம் – ${P} (${where})`
    const why = `${P} காரகம்: ${KARAKA_KEY[x.planet].slice(0, 5).join(', ')}`
    const add = (cat, n, tail, category, tag) => {
      const list = topOf(x.planet, cat, n)
      if (list.length) push({ id: `KK-${code}${x.offset + 1}-${tag}`, title, text: `${list.join(', ')} – ${tail}`, why, category, source: karakaSource(x.planet, cat) })
    }
    add('relation', 6, 'இவர்கள் பற்றிய கேள்வி / மாற்றம் / நிகழ்வு', 'குடும்பம்', 'R')
    add('job', 6, 'இவை சம்பந்தமான தொழில் / வேலை விஷயம்', 'தொழில்', 'J')
    if (x.offset === 0) add('disease', 4, 'உடல்நலத்தில் கவனம்', 'ஆரோக்கியம்', 'D')
    if (x.offset === 0) add('place', 5, 'இந்த இடங்கள் சம்பந்தமான மாற்றம் / பயணம்', 'வீடு / வாகனம்', 'P')
  }

  // 3. House lords sitting in Rahu's sign.
  for (const h of g.lordHouses) {
    const lord = names[SIGN_LORDS[(chart.ascSign + h - 1) % 12]]
    const title = `கோச்சார ராகு – ${h}-ம் அதிபதி (${lord}) மேல்`
    const why = `${h}-ம் அதிபதி ராகு நிற்கும் ராசியில்`
    list('H' + h, HOUSE_EVENTS[h], `KR-L${h}`, title, why)
    if (LORD_NOTES[h]) list('lord', [LORD_NOTES[h]], `KR-L${h}-N`, title, why)
  }

  // 4. Natal planets at 5th, 7th, 9th from Rahu.
  for (const x of g.planets.filter((p) => p.offset !== 0)) {
    const P = names[x.planet]
    list(x.planet + x.offset, POSITION_EVENTS[x.planet]?.[x.offset] || [], `KR-${PLANET_CODE[x.planet]}${x.offset + 1}`,
      `கோச்சார ராகு – ${P} (ராகுவுக்கு ${x.offset + 1}-ம் இடம்${x.offset === 6 ? ', கேதுவுடன்' : ''})`, `ஜனன ${P} ராகுவுக்கு ${x.offset + 1}-ம் இடத்தில்`)
  }

  // 4b. Further PDF lines (rahuRules.json), grouped by topic so each topic is one card.
  const age = ageOf(chart)
  const more = (ctx, code, title, why) => {
    const groups = {}
    for (const l of extraRules(ctx, chart, { age })) {
      if (seen.has('X|' + l.text)) continue
      seen.add('X|' + l.text)
      const cat = l.text.startsWith('பரிகாரம்') ? 'பரிகாரம்' : categoryOf(l.text)
      ;(groups[cat] ??= []).push(l)
    }
    Object.entries(groups).forEach(([category, lines], i) => {
      const pages = [...new Set(lines.map((l) => l.source))]
      push({ id: `KX-${code}-${i + 1}`, title, category, why, lines, text: lines.map((l) => l.text).join(' '), source: pages.length > 3 ? `${pages.slice(0, 3).join(', ')} …` : pages.join(', ') })
    })
  }
  for (const x of g.planets.filter((p) => p.offset === 0)) {
    const P = names[x.planet], code = PLANET_CODE[x.planet]
    const why = `ஜனன ${P} ${signs[sign]} ராசியில்; கோச்சார ராகு அதே ராசியில்`
    conditionalRules(chart, x.planet).forEach((c, i) => push({
      id: `KC-${code}-${i + 1}`, title: `நிபந்தனை விதி – ${P} மேல் ராகு`, text: c.text, why: c.why, category: categoryOf(c.text), source: c.source,
    }))
    more(x.planet, code, `PDF விரிவான பலன் – ${P} மேல் ராகு`, why)
  }
  more('H' + g.house, 'H' + g.house, `PDF விரிவான பலன் – ராகு ${g.house}-ம் இடத்தில்`, `லக்னத்திலிருந்து ${g.house}-ம் இடத்தில் ராகு`)
  for (const h of g.lordHouses) more('H' + h, 'L' + h, `PDF விரிவான பலன் – ${h}-ம் அதிபதி மேல் ராகு`, `${h}-ம் அதிபதி ராகு நிற்கும் ராசியில்`)

  // 5. Special notes from the lesson.
  g.notes.forEach((text, i) => push({ id: `KR-X${i + 1}`, title: 'கோச்சார ராகு – சிறப்புக் குறிப்பு', text, category: categoryOf(text), source: MAIN, why: '' }))

  const order = (c) => { const i = RAHU_CATEGORIES.indexOf(c); return i < 0 ? 99 : i }
  items.sort((a, b) => order(a.category) - order(b.category))
  // Only the results that suit the person's age (no marriage / job lines for a child).
  const age2 = ageOf(chart)
  return { house: g.house, items: items.filter((it) => suitsAge(it.text, age2)) }
}
