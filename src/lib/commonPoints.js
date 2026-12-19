// பொதுப் புள்ளிகள்: every palan generator of the app is run on the chart, every line it
// produces is collected with the section it came from, then the lines are grouped by life
// topic (திருமணம், தொழில், …). A topic said by many sections is the chart's strong point.
import { JT_SOURCE } from './jothidaTips.js'
import { combinedPalan } from './combinedPalan.js'
import { goldenPoints } from './goldenPoints.js'
import { suyaPalan } from './suyaPalan.js'
import { starPalan } from './suyaStar.js'
import { gocharaReport } from './gochara.js'
import { varudaGochara } from './varudaGochara.js'
import { karakaPalan } from './karakaPalan.js'
import { computeDoshas } from './dosha.js'
import { soonyaBadhaka, soonyaBadhakaSummary } from './tithiRules.js'
import { natalRahuKetu } from './rahuKetuDialogue.js'
import { karmaAnalysis } from './karma.js'
import { seventhLordMarriage } from './relations.js'
import { healthReading } from './health.js'
import { houseSummary } from './kelvi.js'
import { speechStyle } from './speechStyle.js'
import { parikaraGuide } from './parikaraGuide.js'
import { nadiMarriagePoints } from './nadiMarriage.js'

// [section id, Tamil name, function(chart, transit) → anything with Tamil strings]
const SOURCES = [
  ['sec-golden', 'நெத்தியடி பலன்', (c) => goldenPoints(c).filter((p) => p.cat !== 'அந்தரங்கம்' && p.src !== JT_SOURCE)],
  ['sec-golden', 'வருட கிரகம்', (c, t) => (t ? varudaGochara(c, t) : null)],
  ['sec-suya', 'சுய பலன்', (c, t) => suyaPalan(c, t)],
  ['sec-suya', 'நட்சத்திரப் பாதம்', (c) => { const s = starPalan(c); return s && [s.pada_?.slice(0, 2), s.rasi?.slice(0, 2)] }],
  ['sec-suya', 'பேச்சு', (c) => speechStyle(c)],
  ['sec-suya', 'பரிகார வழிகாட்டி', (c) => parikaraGuide(c).map((g) => g.why || g.title)],
  ['sec-combined', 'ஒருங்கிணைந்த பலன்', (c) => combinedPalan(c, null)],
  ['sec-kpalan', 'காரகத்துவ பலன்', (c) => karakaPalan(c, null)],
  ['sec-gochara', 'கோச்சாரம்', (c, t) => (t ? gocharaReport(c, t, {}) : null)],
  ['sec-dosha', 'தோஷம்', (c) => computeDoshas(c)],
  ['sec-tithi', 'திதி சூன்யம் / பாதகம்', (c) => (c.panchang ? soonyaBadhakaSummary(soonyaBadhaka(c)) : null)],
  ['sec-rahu', 'ராகு–கேது', (c) => natalRahuKetu(c)],
  ['sec-karma', 'கர்மா / முடக்கு', (c) => (c.panchang ? karmaAnalysis(c) : null)],
  ['sec-all', 'திருமணம் (7-ம் அதிபதி)', (c) => seventhLordMarriage(c)],
  ['sec-health', 'ஆரோக்கியம்', (c) => { const h = healthReading(c); return h && [h.points, h.planetLines, h.combos, h.spouse] }],
  ['sec-nadimar', 'திருமண நாடி', (c) => nadiMarriagePoints(c).filter((p) => !p.private).map((p) => p.text)],
  ['sec-kelvi', 'பாவ சுருக்கம்', (c) => houseSummary(c)],
]

// Keys whose strings are labels, sources or fixed notes, not palan for this chart.
const SKIP_KEY = /^(src|source|sources|file|page|note|notes|how|id|key|icon|temple|temples|deity|mantra|slokam|path|url|en|english|cat|category|tone|kind|type|ref|tag|tags|why_en|lord|p|planet|sign|house)$/i
const TA = /[\u0B80-\u0BFF]/

/** All Tamil strings inside a value, skipping label-like keys. */
function strings(v, out, depth = 0) {
  if (v == null || depth > 8) return out
  if (typeof v === 'string') { const s = v.trim(); if (s.length >= 14 && TA.test(s)) out.push(s); return out }
  if (Array.isArray(v)) { v.forEach((x) => strings(x, out, depth + 1)); return out }
  if (typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!SKIP_KEY.test(k)) strings(x, out, depth + 1)
  return out
}

// Life topics; a line may count for more than one.
export const TOPICS = [
  ['marriage', 'திருமணம் / தாம்பத்யம்', /திருமண|கல்யாண|களத்திர|மனைவி|கணவ|தாம்பத்ய|தம்பதி|வாழ்க்கைத் துணை|துணைவ|மண வாழ்|மணவாழ்|இல்லற|காதல்|7-ம் (வீடு|இட|பாவ|அதிபதி)|ஏழாம்|சுபகாரிய|மாங்கல்ய|விவாக|பிரிவு|விவாகரத்து/],
  ['children', 'குழந்தை / புத்திரம்', /குழந்தை|புத்திர|சந்தான|வாரிசு|பிள்ளை|கர்ப்ப|கருச்சிதைவு|மகன்|மகள்|5-ம் (வீடு|இட|பாவ|அதிபதி)/],
  ['career', 'தொழில் / வேலை', /தொழில்|வேலை|உத்தியோக|பதவி|வியாபார|ஜீவன|பணியிட|மேலதிகாரி|அரசு வேலை|10-ம் (வீடு|இட|பாவ|அதிபதி)|வணிக|கூட்டுத் தொழில்|சுயதொழில்/],
  ['money', 'பணம் / கடன்', /பணம்|பொருள்|தனம்|செல்வ|வருமான|வருவாய்|கடன்|சேமிப்பு|லாபம்|நஷ்ட|விரய|செலவு|பொருளாதார|ஐஸ்வர்ய|தன யோக|லட்சுமி/],
  ['health', 'உடல் நலம்', /உடல் ?நல|ஆரோக்கிய|நோய்|வியாதி|மருத்துவ|அறுவை|ரத்த|சர்க்கரை|இதய|நரம்பு|வயிற்|காய்ச்சல்|வலி|கண் பார்வை|ஆயுள்|விபத்து|காயம்|உபாதை|சோர்வு/],
  ['mind', 'மனம் / நிம்மதி', /மனக்|மனக் |மன அமைதி|மன நிம்மதி|நிம்மதி|கவலை|குழப்ப|பதற்ற|பயம்|மன உளைச்சல்|மனச் சோர்வு|கோபம்|பிடிவாத|தூக்க/],
  ['education', 'கல்வி / அறிவு', /கல்வி|படிப்பு|படிக்க|தேர்வு|பட்டம்|அறிவு|ஞானம்|புத்திசாலி|வித்தை|4-ம் (வீடு|இட|பாவ|அதிபதி)/],
  ['property', 'வீடு / சொத்து / வாகனம்', /வீடு|வீட்டு|மனை|நிலம்|சொத்து|வாகன|பூர்வீக|கட்டிட/],
  ['parents', 'தாய் / தந்தை', /தந்தை|அப்பா|பிதா|பித்ரு|தாய்|அம்மா|மாதா|பெற்றோர்/],
  ['siblings', 'உடன்பிறப்பு / உறவு', /சகோதர|உடன்பிறப்|உடன் பிறந்த|தம்பி|அண்ணன்|தங்கை|அக்கா|உறவினர்|மாமன்|மைத்துன/],
  ['abroad', 'வெளிநாடு / பயணம்', /வெளிநாடு|வெளியூர்|அயல்நாடு|பயண|இடமாற்ற|யாத்திரை|தூர தேச/],
  ['enemy', 'எதிரி / வழக்கு', /எதிரி|பகை|வழக்கு|கோர்ட்|சட்ட|போட்டியாளர்|ஏமாற்ற|துரோக|அவமான|பழி|சத்ரு/],
  ['spiritual', 'ஆன்மீகம் / கர்மா', /ஆன்மீக|தெய்வ|கோவில்|வழிபாடு|பக்தி|தியான|குலதெய்வ|புண்ணிய|கர்ம|சாபம்|தோஷ/],
]

const BAD = /பாதிப்பு|பாதிக்க|தாமத|தடை|தடங்கல்|கவனம்|பிரச்சனை|பிரச்சினை|சிக்கல்|இழப்பு|நஷ்ட|கெடு|கஷ்ட|துன்ப|பிரிவு|சண்டை|தொல்லை|நோய்|குறைவு|குறையும்|பலவீன|தோஷ|விரய|கடன்|வழக்கு|அவமான|போராட்ட|சோதனை|இல்லை|வேண்டாம்|எச்சரிக்கை|கண்டம்/
const GOOD = /யோக|நன்மை|நன்று|நல்ல|சிறப்பு|வெற்றி|உயர்வு|லாபம்|செல்வம்|மகிழ்ச்சி|அதிர்ஷ்ட|முன்னேற்ற|பலம்|சாதக|உண்டாகும்|கிடைக்கும்|நிறைவு|புகழ்|நடக்கும்|கூடும்|அமையும்/
export const toneOf = (s) => { const b = BAD.test(s), g = GOOD.test(s); return b && !g ? 'bad' : g && !b ? 'good' : b && g ? 'mid' : 'mid' }

/**
 * Common points: for each topic, the sections that speak of it with how many lines,
 * total count, bad / good split and the lines themselves. Sorted by total, highest first.
 */
export function commonPoints(chart, transit = null) {
  if (!Number.isInteger(chart?.ascSign)) return null
  const lines = []
  const seen = new Set()
  const failed = []
  for (const [sec, name, fn] of SOURCES) {
    let v
    try { v = fn(chart, transit) } catch { failed.push(name); continue }
    for (const s of strings(v, [])) {
      const key = name + '|' + s
      if (seen.has(key)) continue
      seen.add(key)
      lines.push({ sec, name, text: s, tone: toneOf(s) })
    }
  }
  // Match on the palan itself: drop bracketed house meanings and "… சார்ந்த வழியில்" tails.
  for (const l of lines) l.core = l.text.replace(/\([^)]*\)/g, ' ').replace(/–[^–.]*சார்ந்த வழியில்/g, ' ')
  const topics = TOPICS.map(([id, label, re]) => {
    const hits = lines.filter((l) => re.test(l.core))
    const bySec = new Map()
    for (const h of hits) {
      const x = bySec.get(h.name) || { name: h.name, sec: h.sec, n: 0, bad: 0, good: 0 }
      x.n++; if (h.tone === 'bad') x.bad++; if (h.tone === 'good') x.good++
      bySec.set(h.name, x)
    }
    const bad = hits.filter((h) => h.tone === 'bad').length
    const good = hits.filter((h) => h.tone === 'good').length
    return { id, label, total: hits.length, bad, good, sections: [...bySec.values()].sort((a, b) => b.n - a.n), lines: hits }
  }).filter((t) => t.total > 0).sort((a, b) => b.total - a.total)
  return { topics, lineCount: lines.length, sourceCount: new Set(lines.map((l) => l.name)).size, failed }
}

/** Verdict word for a topic from its bad / good split. */
export const verdict = (t) => (t.bad >= t.good * 1.5 && t.bad >= 2 ? ['bad', 'பாதிப்பு அதிகம்'] : t.good >= t.bad * 1.5 && t.good >= 2 ? ['good', 'சாதகம் அதிகம்'] : ['mid', 'கலப்பு'])
