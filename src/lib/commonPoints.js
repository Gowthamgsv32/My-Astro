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
import { panchangaMatches } from './panchangaPalan.js'
import { RASI_NATURE } from './rasiNature.js'
import { starCareer } from './starCareer.js'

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
  ['sec-palan', 'பஞ்சாங்க பலன்', (c) => { const m = panchangaMatches(c); return m && [m.nak.filter((x) => x.cat !== 'remedy' && x.cat !== 'note').map((x) => x.text), m.tithi.birth, m.yoga.text, m.karana.text, m.ruthu?.[1]] }],
  ['sec-palan', 'ராசி / லக்ன குணம்', (c) => [c.ascSign, c.positions?.Moon?.sign].filter(Number.isInteger).map((x) => RASI_NATURE[x] && [RASI_NATURE[x].u, RASI_NATURE[x].n, RASI_NATURE[x].j])],
  ['sec-palan', 'நட்சத்திரத் தொழில்', (c) => { const j = starCareer(c.panchang?.nakshatra)?.jobs; return j && `தொழில் – ${j}` }],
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
  ['character', 'குணம் / சுபாவம்', /குண|சுபாவ|இயல்பு|தன்மை|நேர்மை|பிடிவாத|கோப|இரக்க|அன்பு|பேச்சு|சாமர்த்திய|புத்தி|திறமை|பொறுமை|சுறுசுறுப்|சோம்பல்|கர்வ|தைரிய|அமைதி|ஒழுக்க|கண்டிப்|தாராள|சிக்கன|கஞ்ச/],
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

// ---- Merging similar lines: lines of one topic that say the same thing are grouped. ----
const STOP = new Set(['இருக்கும்', 'இருப்பார்', 'இருப்பார்கள்', 'உண்டு', 'உண்டாகும்', 'ஏற்படும்', 'ஆகும்', 'வாய்ப்பு', 'கிடைக்கும்', 'மிகவும்', 'அதிக', 'அதிகம்', 'இந்த', 'அந்த', 'ஜாதகர்', 'ஜாதகருக்கு', 'ஜாதகம்', 'ஜாதகத்தில்', 'என்று', 'மற்றும்', 'அல்லது', 'போன்ற', 'வரும்', 'தரும்', 'செய்யும்', 'பெறுவார்', 'நல்ல', 'நன்மை', 'பலன்', 'இடம்', 'வீடு', 'பாவம்', 'அதிபதி', 'கிரகம்', 'சூரியன்', 'சந்திரன்', 'செவ்வாய்', 'புதன்', 'குரு', 'சுக்கிரன்', 'சனி', 'ராகு', 'கேது', 'லக்னம்', 'லக்னத்திற்கு', 'ராசி', 'ராசிக்கு', 'உச்சம்', 'நீசம்', 'ஆட்சி', 'சேர்க்கை', 'பார்வை', 'கவனம்', 'தேவை'])
const UNIT = /[\u0B85-\u0BB9][\u0BBE-\u0BCD\u0BD7]*/g
/** Meaning words of a line: the part after "–" when there is one, each word cut to its first two letters. */
function tokens(text) {
  const i = text.indexOf(' – ')
  const tail = i >= 0 && text.length - i > 14 ? text.slice(i + 3) : text
  const out = new Set()
  for (const w of tail.replace(/\([^)]*\)/g, ' ').split(/[\s,.;:!?/()"'“”‘’–-]+/)) {
    if (w.length < 3 || STOP.has(w)) continue
    const u = w.match(UNIT)
    if (!u || u.length < 2) continue
    out.add(u.slice(0, 2).join(''))
  }
  return out
}
const jaccard = (a, b) => { let n = 0; for (const x of a) if (b.has(x)) n++; return { n, j: n / (a.size + b.size - n || 1) } }

/** Groups a topic's lines into clusters of similar meaning: [{ text, lines, sources, tone }]. */
export function mergeLines(lines) {
  const clusters = []
  for (const l of lines) {
    const t = tokens(l.text)
    let best = null, bestJ = 0
    for (const c of clusters) {
      const { n, j } = jaccard(t, c.tok)
      if (n >= 2 && j >= 0.34 && j > bestJ) { best = c; bestJ = j }
    }
    if (best) best.lines.push(l)
    else clusters.push({ tok: t, lines: [l] })
  }
  return clusters.map((c) => {
    const sources = [...new Map(c.lines.map((l) => [l.name, { name: l.name, sec: l.sec }])).values()]
    const count = { good: 0, bad: 0, mid: 0 }
    c.lines.forEach((l) => count[l.tone]++)
    const tone = count.bad > count.good ? 'bad' : count.good > count.bad ? 'good' : 'mid'
    const rep = [...c.lines].filter((l) => l.text.length >= 20).sort((a, b) => a.text.length - b.text.length)[0] || c.lines[0]
    return { text: rep.text, lines: c.lines, sources, tone }
  }).sort((a, b) => b.sources.length - a.sources.length || b.lines.length - a.lines.length)
}


// ---- Meaning themes: lines of a topic that say the same thing land under one headline. ----
const G = (re) => (core, tone) => re.test(core) && tone === 'good'
const B = (re) => (core, tone) => re.test(core) && tone === 'bad'
export const THEMES = {
  character: [
    ['கோபம் / முன்கோபம்', /கோப|சினம்|ஆத்திர/], ['பிடிவாதம் / கர்வம்', /பிடிவாத|அகங்கார|கர்வ|தற்பெருமை/],
    ['இரக்கம் / அன்பு / உதவும் குணம்', /இரக்க|கருணை|உதவு|அன்பு|பாசம்/], ['நேர்மை / ஒழுக்கம் / நியாயம்', /நேர்மை|ஒழுக்க|உண்மை|நியாய/],
    ['புத்திசாலித்தனம் / திறமை', /புத்திசாலி|அறிவாளி|சாமர்த்திய|திறமை|கூர்மை|அறிவுத் திறன்/], ['பேச்சுத் திறன் / பேச்சின் தன்மை', /பேச்சு|பேசு|வாக்கு/],
    ['தைரியம் / துணிச்சல்', /தைரிய|துணிச்சல்|வீர|அஞ்சா/], ['பயம் / கவலை / தயக்கம்', /பயம|பயந்|கவலை|பதற்ற|தயக்க/],
    ['பொறுமை / அமைதி / நிதானம்', /பொறுமை|அமைதி|நிதான/], ['சுறுசுறுப்பு / உழைப்பு', /சுறுசுறுப்|உழைப்/], ['சோம்பல்', /சோம்பல்/],
    ['சிக்கனம் / கணக்கு', /சிக்கன|கஞ்ச|கணக்குப் பார்/], ['செலவாளி / ஆடம்பரம்', /செலவாளி|ஆடம்பர|ஊதாரி/], ['சந்தேக குணம்', /சந்தேக/],
    ['பக்தி / ஆன்மீக நாட்டம்', /பக்தி|ஆன்மீக|தெய்வ நம்பிக்கை/], ['கலை / ரசனை', /கலை|இசை|ரசனை|ரசிக/], ['தலைமை / அதிகாரத் தோரணை', /தலைமை|தலைவர்|அதிகார/],
  ],
  marriage: [
    ['திருமணம் தாமதம் / தடை', /தாமத|தடை|தள்ளி/], ['பிரிவு / கருத்து வேறுபாடு', /பிரிவு|பிரிந்து|விவாகரத்து|கருத்து வேறுபா|சண்டை|ஒற்றுமை குறை|நிம்மதி குறை/],
    ['இரண்டாம் திருமணம் வாய்ப்பு', /இரண்டாம் திருமண|இரு தார|மறுமண|இரண்டு (மனைவி|திருமண|துணை)/], ['காதல் திருமணம்', /காதல்/],
    ['விரைவில் / இளம் வயதில் திருமணம்', /(இளம் வயதில்|சீக்கிரம்|விரைவில்|முன்னதாக|சிறு வயதில்) ?திருமண/],
    ['வசதியான / செல்வமுள்ள துணை', /(வசதி|செல்வ|பணக்கார|சொத்து).{0,20}(மனைவி|கணவ|துணை)|(மனைவி|கணவ|துணை).{0,20}(வசதி|செல்வ|பணக்கார|சொத்து)/],
    ['துணையின் உடல்நலம் கவனம்', /(மனைவி|கணவ|துணை).{0,25}(உடல்|நோய்|ஆரோக்கிய)/], ['தோஷம் (செவ்வாய் / ராகு–கேது)', /தோஷ/],
    ['நல்ல / அன்பான வாழ்க்கைத் துணை', G(/மனைவி|கணவ|துணை|இல்லற|திருமண/)], ['திருமண வாழ்வில் சிரமம்', B(/மனைவி|கணவ|துணை|இல்லற|திருமண|தாம்பத்ய/)],
  ],
  health: [
    ['கண் / பார்வை', /கண் |கண்ணில்|கண்கள்|பார்வைக் குறை|கண் பார்வை/], ['வயிறு / செரிமானம்', /வயிற்|ஜீரண|செரிமான|குடல்|அல்சர்/],
    ['இதயம் / ரத்த அழுத்தம்', /இதய|இருதய|ரத்த அழுத்த|ரத்தக் கொதிப்/], ['சர்க்கரை நோய்', /சர்க்கரை|நீரிழிவு/],
    ['நரம்பு / மன அழுத்தம் / தூக்கம்', /நரம்பு|மன அழுத்த|தூக்கம/], ['எலும்பு / மூட்டு / முதுகு / பல்', /எலும்பு|மூட்டு|முதுகு|பல் |பற்கள்/],
    ['தோல் / அலர்ஜி', /தோல்|சரும|அலர்ஜி|ஒவ்வாமை/], ['விபத்து / காயம் / அறுவை', /விபத்து|காயம்|அறுவை|ஆபரேஷன்/],
    ['சளி / சுவாசம் / நுரையீரல்', /சளி|இருமல்|நுரையீரல்|ஆஸ்துமா|சுவாச/], ['சிறுநீரகம் / கர்ப்பப்பை / இனப்பெருக்கம்', /சிறுநீர|கிட்னி|கர்ப்பப்பை|இனப்பெருக்க/],
    ['தலைவலி / தலை', /தலைவலி|தலைச்சுற்ற|ஒற்றைத் தலை/], ['காய்ச்சல் / உஷ்ணம்', /காய்ச்சல்|உஷ்ண|சூடு/],
    ['நல்ல ஆரோக்கியம் / நோய் எதிர்ப்பு', /நல்ல ஆரோக்கிய|நோய் எதிர்ப்பு|உடல் வலிமை|உறுதியான உடல்|நீண்ட ஆயுள்|திடகாத்திர/],
  ],
  career: [
    ['அரசு வேலை / அரசு தொடர்பு', /அரசு|அரசாங்க/], ['சுயதொழில் / வியாபாரம்', /சுயதொழில்|சொந்தத் தொழில்|சொந்த தொழில்|வியாபார|வணிக|தொழில் அதிபர்/],
    ['கூட்டுத் தொழில்', /கூட்டுத் ?தொழில்|பங்குதார/], ['ஆசிரியர் / கல்வி / போதனை', /ஆசிரிய|பேராசிரிய|போதக|போதனை|கல்வித் துறை/],
    ['மருத்துவத் துறை', /மருத்துவ|டாக்டர்|மருந்து/], ['சட்டம் / நீதித் துறை', /வழக்கறிஞ|வக்கீல்|நீதி|சட்டத் துறை/], ['ராணுவம் / காவல் / சீருடை', /ராணுவ|காவல்|போலீஸ்|சீருடை/],
    ['பொறியியல் / இயந்திரம் / தொழில்நுட்பம்', /பொறியிய|என்ஜினிய|இயந்திர|மின்|தொழில்நுட்ப|கணினி|கணிப்பொறி/], ['கணக்கு / வங்கி / நிதி', /கணக்|வங்கி|நிதி|தணிக்கை/],
    ['கலை / ஊடகம் / எழுத்து', /கலை|இசை|நடிப்பு|சினிமா|திரை|ஊடக|பத்திரிகை|எழுத்தாள/], ['நிலம் / கட்டிடம் / ரியல் எஸ்டேட்', /நிலம்|கட்டிட|ரியல் எஸ்டேட்|கட்டுமான/],
    ['வெளிநாட்டு வேலை', /வெளிநாட்டு|வெளிநாட்டில்/], ['பதவி உயர்வு / புகழ் / அந்தஸ்து', /பதவி உயர்வு|உயர்ந்த பதவி|உயர் பதவி|புகழ்|அந்தஸ்து|கௌரவ/],
    ['வேலை மாற்றம் / நிலையின்மை', /அடிக்கடி மாற|நிலையில்லா|நிலையற்ற|வேலை மாற்ற|இடமாற்ற/], ['தொழிலில் தடை / சிரமம்', B(/தொழில்|வேலை|உத்தியோக|வியாபார/)],
  ],
  money: [
    ['தன யோகம் / செல்வம்', /தன யோக|செல்வ|ஐஸ்வர்ய|பணக்கார|லட்சுமி/], ['கடன்', /கடன்/], ['செலவு / விரயம்', /செலவு|விரய/],
    ['திடீர் / எதிர்பாராத பணம்', /திடீர்|எதிர்பாராத|புதையல்|லாட்டரி/], ['சேமிப்பு / சிக்கனம்', /சேமிப்பு|சிக்கன/], ['நஷ்டம் / இழப்பு / ஏமாற்றம்', /நஷ்ட|இழப்பு|ஏமாற/],
    ['பூர்வீக / பரம்பரைச் சொத்து', /பூர்வீக|பரம்பரை|தந்தை வழி/], ['லாபம் / வருமான உயர்வு', /லாபம்|வருமான|வருவாய்/],
  ],
  children: [
    ['குழந்தை பாக்கியம் தாமதம்', /தாமத|தடை|குறைவு|இல்லை|அரிது/], ['கர்ப்பம் / கருச்சிதைவு கவனம்', /கர்ப்ப|கருச்சிதைவு|கரு /], ['ஆண் குழந்தை', /ஆண் (குழந்தை|வாரிசு)|மகன்/],
    ['பெண் குழந்தை', /பெண் குழந்தை|மகள்/], ['குழந்தைகளால் பெருமை / நன்மை', G(/குழந்தை|புத்திர|பிள்ளை|சந்தான|மகன்|மகள்/)], ['குழந்தைகள் விஷயத்தில் கவனம்', B(/குழந்தை|புத்திர|பிள்ளை|சந்தான|மகன்|மகள்/)],
  ],
  parents: [
    ['தந்தைக்கு நன்மை / தந்தையால் உயர்வு', G(/தந்தை|பிதா|அப்பா|பித்ரு/)], ['தந்தை விஷயத்தில் கவனம்', B(/தந்தை|பிதா|அப்பா|பித்ரு/)],
    ['தாய்க்கு நன்மை / தாயால் உயர்வு', G(/தாய்|அம்மா|மாதா/)], ['தாய் விஷயத்தில் கவனம்', B(/தாய்|அம்மா|மாதா/)],
  ],
  property: [
    ['சொந்த வீடு / நில யோகம்', G(/வீடு|மனை|நிலம்|கட்டிட/)], ['வாகனம்', /வாகன/], ['பூர்வீகச் சொத்து', /பூர்வீக|பரம்பரை/], ['சொத்தில் சிக்கல் / வழக்கு', B(/வீடு|மனை|நிலம்|சொத்து/)],
  ],
  education: [
    ['நல்ல படிப்பு / உயர்கல்வி', G(/கல்வி|படிப்பு|படிக்க|பட்டம்|உயர்கல்வி/)], ['படிப்பில் தடை / கவனம்', B(/கல்வி|படிப்பு|படிக்க|தேர்வு/)], ['அறிவு / ஞானம்', /அறிவு|ஞானம்|புத்திசாலி/],
  ],
  abroad: [['வெளிநாட்டு யோகம்', /வெளிநாடு|அயல்நாடு|தூர தேச/], ['பயணங்கள் / இடமாற்றம்', /பயண|இடமாற்ற|வெளியூர்|யாத்திரை/]],
  enemy: [['வழக்கு / சட்ட விவகாரம்', /வழக்கு|கோர்ட்|சட்ட/], ['எதிரிகளை வெல்லுதல்', G(/எதிரி|பகை|சத்ரு|போட்டி/)], ['எதிரி / பகை தொல்லை', /எதிரி|பகை|சத்ரு/], ['ஏமாற்றம் / துரோகம் / அவமானம்', /ஏமாற்ற|துரோக|அவமான|பழி/]],
  mind: [['கவலை / மன அழுத்தம்', /கவலை|மன அழுத்த|மன உளைச்சல்|மனச் சோர்வு|பதற்ற|குழப்ப/], ['கோபம்', /கோப/], ['தூக்கம்', /தூக்க/], ['மன அமைதி / நிம்மதி', G(/அமைதி|நிம்மதி/)]],
  spiritual: [['குலதெய்வ வழிபாடு', /குலதெய்வ/], ['கர்மா / பூர்வ ஜென்மம்', /கர்ம|பூர்வ ஜென்ம|முன்ஜென்ம|சாபம்/], ['தோஷம்', /தோஷ/], ['ஆன்மீக நாட்டம் / பக்தி', /ஆன்மீக|பக்தி|தியான/], ['கோவில் / வழிபாடு / பரிகாரம்', /கோவில்|வழிபாடு|பரிகார/]],
  siblings: [['உடன்பிறப்புகளால் நன்மை', G(/சகோதர|உடன்பிறப்|உடன் பிறந்த|தம்பி|அண்ணன்|தங்கை|அக்கா/)], ['உடன்பிறப்பு விஷயத்தில் கவனம்', B(/சகோதர|உடன்பிறப்|உடன் பிறந்த|தம்பி|அண்ணன்|தங்கை|அக்கா/)], ['உறவினர்கள்', /உறவினர்|மாமன்|மைத்துன/]],
}
// House-lord flow lines ("… விஷயங்கள் 2-ம் பாவம் வழியாக நடக்கும்") describe the chart's wiring, not a result.
const STRUCTURAL = /பாவம் வழியாக நடக்கும்|சார்ந்த வழியில்/

/**
 * A topic's lines under meaning headlines: [{ label, lines, sources, tone }], strongest (most sections) first,
 * plus the lines no headline took, merged by wording.
 */
export function themedLines(topicId, lines) {
  const themes = (THEMES[topicId] || []).map(([label, test]) => ({ label, test, lines: [] }))
  const rest = []
  for (const l of lines) {
    const core = l.core || l.text
    const t = STRUCTURAL.test(l.text) ? null : themes.find((x) => (typeof x.test === 'function' ? x.test(core, l.tone) : x.test.test(core)))
    if (t) t.lines.push(l)
    else rest.push(l)
  }
  const out = themes.filter((t) => t.lines.length).map((t) => {
    const sources = [...new Map(t.lines.map((l) => [l.name, { name: l.name, sec: l.sec }])).values()]
    const count = { good: 0, bad: 0, mid: 0 }
    t.lines.forEach((l) => count[l.tone]++)
    const tone = count.bad > count.good ? 'bad' : count.good > count.bad ? 'good' : 'mid'
    return { label: t.label, lines: t.lines, sources, tone, count }
  }).sort((a, b) => b.sources.length - a.sources.length || b.lines.length - a.lines.length)
  return { themes: out, rest: mergeLines(rest) }
}
