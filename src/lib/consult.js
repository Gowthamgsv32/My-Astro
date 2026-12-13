// ஆன்லைன் ஆலோசனை (AstroTalk / Astrolocal): read the client's details from a screenshot or pasted
// text, find what the client's question is about, and draft a reply from the app's own rules
// (problemSolver.js). Everything runs on this device: nothing about the client is sent anywhere
// except the place name, for the map search.

import { nakshatras, signs } from './astro.js'
import { parseDetails } from './photoRead.js'
import { NAKSHATRA_EN } from './tables.js'

const MONTHS_EN = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
const LINE_LABEL = (re) => (text) => {
  const m = text.match(new RegExp(`(?:^|\\n)\\s*(?:${re.source})\\s*[:：\\-–=]\\s*([^\\n]+)`, 'i'))
  return m ? m[1].trim() : null
}

/** "15-June-1995", "15 Jun, 1995", "June 15 1995", "1995-06-15" → { y, m, d }. */
export function looseDate(s) {
  if (!s) return null
  let m = s.match(/\b(\d{1,2})(?:st|nd|rd|th)?[\s\-/.,]*([a-z]{3,9})[\s\-/.,]*(\d{4})\b/i)
  if (m && MONTHS_EN.includes(m[2].slice(0, 3).toLowerCase())) return { y: +m[3], m: MONTHS_EN.indexOf(m[2].slice(0, 3).toLowerCase()) + 1, d: +m[1] }
  m = s.match(/\b([a-z]{3,9})[\s\-/.,]*(\d{1,2})(?:st|nd|rd|th)?[\s\-/.,]+(\d{4})\b/i)
  if (m && MONTHS_EN.includes(m[1].slice(0, 3).toLowerCase())) return { y: +m[3], m: MONTHS_EN.indexOf(m[1].slice(0, 3).toLowerCase()) + 1, d: +m[2] }
  return null
}

const okDate = (d) => d && d.y >= 1900 && d.y <= 2100 && d.m >= 1 && d.m <= 12 && d.d >= 1 && d.d <= 31

/**
 * OCR / pasted text of a consultation app's intake → birth details, plus the client's own
 * "concern" / "topic" line and marital status when the app shows them.
 */
export function parseConsult(raw) {
  const text = String(raw || '').replace(/\r/g, '')
  const out = parseDetails(text)
  const dobLine = LINE_LABEL(/date\s*of\s*birth|birth\s*date|d\.?\s*o\.?\s*b\.?|dob|பிறந்த\s*தேதி/)(text)
  const d = looseDate(dobLine) || (!out.date ? looseDate(text) : null)
  if (okDate(d) && (!out.date || dobLine)) out.date = d
  const nameLine = LINE_LABEL(/full\s*name|name|பெயர்/)(text)
  if (nameLine) out.name = nameLine.replace(/[^\p{L}\p{M}\s.]/gu, '').trim().slice(0, 60) || out.name
  const pob = LINE_LABEL(/place\s*of\s*birth|birth\s*place|p\.?\s*o\.?\s*b\.?|pob|city|பிறந்த\s*இடம்|பிறந்த\s*ஊர்/)(text)
  if (pob) out.place = pob.replace(/[^\p{L}\p{M}\s,.-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 80)
  const g = LINE_LABEL(/gender|sex|பாலினம்/)(text)
  if (g) out.gender = /^\s*(f|female|woman|பெண்)/i.test(g) ? 'female' : /^\s*(m|male|man|ஆண்)/i.test(g) ? 'male' : out.gender
  const concern = LINE_LABEL(/topic\s*of\s*concern|concern|problem\s*area|problem|topic|question|query|reason|கேள்வி|பிரச்சனை/)(text)
  if (concern) out.concern = concern.slice(0, 300)
  const ms = LINE_LABEL(/marital\s*status|marital/)(text)
  if (ms) out.marital = /un\s*married|single|not\s*married/i.test(ms) ? 'single' : /married/i.test(ms) ? 'married' : /divorc|separat/i.test(ms) ? 'separated' : /widow/i.test(ms) ? 'widowed' : null
  Object.keys(out).forEach((k) => (out[k] == null || out[k] === '') && delete out[k])
  return out
}

// What a question is about. Words in English, Hindi/Tamil written in English letters, and Tamil.
const TOPIC_WORDS = {
  marriage: ['marriage', 'married', 'marry', 'wedding', 'shaadi', 'shadi', 'vivah', 'vivaah', 'rishta', 'kalyanam', 'kalyaanam', 'thirumanam', 'life partner', 'soulmate', 'future spouse', 'love marriage', 'arranged', 'proposal', 'alliance', 'திருமண', 'கல்யாண', 'வரன்', 'மாப்பிள்ளை', 'பெண் பார்', 'love', 'lover', 'boyfriend', 'girlfriend', 'crush', ' ex ', 'breakup', 'break up', 'காதல்'],
  couple: ['husband', 'wife', 'divorce', 'separation', 'separated', 'in-laws', 'in laws', 'married life', 'pati', 'patni', 'sasural', 'கணவன்', 'கணவர்', 'மனைவி', 'விவாகரத்து', 'மாமியார்'],
  job: ['job', 'career', 'naukri', 'naukari', 'promotion', 'salary', 'hike', 'appraisal', 'office', 'boss', 'government job', 'govt job', 'sarkari', 'employment', 'unemploy', 'interview', 'transfer', 'resign', 'work', 'velai', 'vela', 'வேலை', 'உத்தியோக', 'பதவி', 'சம்பள', 'அரசு வேலை'],
  business: ['business', 'vyapar', 'vyapaar', 'shop', 'startup', 'start up', 'partnership', 'partner in', 'trade', 'trading', 'stock', 'share market', 'company', 'factory', 'thozhil', 'தொழில்', 'வியாபார', 'கடை'],
  debt: ['debt', 'loan', ' emi', 'karz', 'karza', 'money', 'finance', 'financial', 'paisa', 'paise', 'income', 'wealth', 'rich', 'savings', 'lottery', 'kadan', 'panam', 'கடன்', 'பணம்', 'வருமான', 'செல்வ'],
  child: ['child', 'children', 'baby', 'babies', ' kids', 'pregnan', 'conceive', 'conception', 'santan', 'santaan', 'ivf', 'miscarriage', ' son ', 'daughter', 'kuzhandhai', 'kulandhai', 'குழந்தை', 'கர்ப்ப', 'வாரிசு'],
  study: ['study', 'studies', 'exam', 'education', 'college', 'degree', 'school', 'neet', ' jee ', 'upsc', 'tnpsc', 'ssc', 'bank exam', 'admission', 'padhai', 'padai', 'marks', 'படிப்பு', 'கல்வி', 'தேர்வு', 'பரீட்சை'],
  health: ['health', 'disease', 'illness', ' ill ', 'sick', 'surgery', 'operation', 'hospital', 'pain', 'cancer', 'sugar', 'diabetes', ' bp ', 'bimari', 'beemari', 'treatment', 'udal', 'உடல்நல', 'உடம்பு', 'நோய்', 'ஆரோக்கிய', 'வியாதி', 'ஆபரேஷன்'],
  property: ['house', 'home', ' land', 'property', 'flat', 'plot', 'apartment', 'vehicle', ' car ', ' cars ', 'bike', 'ghar', 'makan', 'zameen', 'veedu', 'வீடு', 'நிலம்', 'மனை', 'சொத்து', 'வாகன'],
  enemy: ['court', 'court case', 'police case', 'legal case', 'case against', 'legal', 'lawsuit', 'enemy', 'enemies', 'dispute', 'police', 'litigation', 'black magic', 'jealous', 'conspiracy', 'கோர்ட்', 'வழக்கு', 'எதிரி', 'பகை'],
  abroad: ['abroad', 'foreign', 'visa', 'overseas', 'settle', ' usa', 'america', 'u.s', ' uk ', 'london', 'canada', 'australia', 'dubai', 'gulf', 'singapore', 'germany', 'europe', 'videsh', ' pr ', 'green card', 'வெளிநாடு', 'வெளியூர்'],
  peace: ['stress', 'depress', 'anxiety', 'peace', 'tension', 'confus', 'mental', 'worry', 'worried', ' sad', 'lonely', 'fear', 'sleep', 'shanti', 'நிம்மதி', 'மன அமைதி', 'குழப்ப', 'கவலை', 'பயம்'],
}

/** The problem ids (see problemSolver.js) a question is about, best match first. */
export function detectTopics(question, { marital } = {}) {
  const q = ` ${String(question || '').toLowerCase().replace(/\s+/g, ' ')} `
  // Order by where the topic first appears in the question (the client's own order).
  const hits = Object.entries(TOPIC_WORDS)
    .map(([id, ws]) => {
      const found = ws.filter((w) => q.includes(w))
      return { id, found, at: found.length ? Math.min(...found.map((w) => q.indexOf(w))) : Infinity }
    })
    .filter((x) => x.found.length)
    .sort((a, b) => a.at - b.at)
  let ids = hits.map((x) => x.id)
  // "worried about my job" is about the job: mild worry words alone do not make a peace-of-mind question.
  const peace = hits.find((x) => x.id === 'peace')
  if (peace && ids.length > 1 && peace.found.every((w) => WEAK_PEACE.includes(w))) ids = ids.filter((x) => x !== 'peace')
  // A married client asking about "my husband / wife" means couple, not a new marriage.
  if (ids.includes('marriage') && ids.includes('couple')) ids = ids.filter((x) => x !== 'marriage')
  if (marital === 'married' && ids[0] === 'marriage' && !/\b(second|2nd|re-?marr)/.test(q)) ids[0] = 'couple'
  return [...new Set(ids)].slice(0, 3)
}
const WEAK_PEACE = ['worry', 'worried', ' sad', 'fear', 'sleep', 'கவலை', 'பயம்', 'confus']

/** Does the question ask "when"? (Then the timing part goes first in the reply.) */
export const asksWhen = (q) => /\b(when|kab|eppo|eppothu|eppadi|how long|which year|which month|this year|next year|time)\b|எப்போ|எப்பொழுது|எந்த வருட|எந்த மாத/i.test(String(q || ''))

/* ───────────── English draft reply ───────────── */

export const PLANET_EN = { Sun: 'Sun', Moon: 'Moon', Mars: 'Mars', Mercury: 'Mercury', Jupiter: 'Jupiter', Venus: 'Venus', Saturn: 'Saturn', Rahu: 'Rahu', Ketu: 'Ketu', Bhairava: 'Bhairava' }
const TOPIC_EN = {
  marriage: 'marriage', couple: 'married life', job: 'career / job', business: 'business', debt: 'finances / debts', child: 'children',
  study: 'education', health: 'health', property: 'house / property', enemy: 'legal matters / opponents', abroad: 'foreign travel / settlement', peace: 'peace of mind',
}
const REMEDY_EN = {
  Sun: 'Offer water to the rising Sun on Sundays and pray to Lord Shiva; seek your father\'s blessings.',
  Moon: 'Worship the Goddess (Ambal) on Mondays and light a lamp on full-moon days; seek your mother\'s blessings.',
  Mars: 'Worship Lord Murugan (Kartikeya) on Tuesdays; keep peace with siblings.',
  Mercury: 'Worship Lord Vishnu (Perumal) on Wednesdays; donate green gram.',
  Jupiter: 'Worship Dakshinamurthy / Guru on Thursdays; take blessings from teachers and elders.',
  Venus: 'Worship Goddess Mahalakshmi on Fridays; keep the home clean and fragrant.',
  Saturn: 'On Saturdays light a sesame-oil lamp for Lord Shani / Hanuman and help hard-working or needy people.',
  Rahu: 'Worship Goddess Durga during Rahu Kalam; help people without support.',
  Ketu: 'Worship Lord Ganesha and spend a few minutes in quiet meditation daily.',
}
const VERDICT_EN = {
  good: 'Your chart gives good support for this – it will surely happen at the right time.',
  mixed: 'Your chart shows a mixed picture – with effort and simple remedies the results will be good.',
  hard: 'Your chart shows some delay here, but delay is not denial – with patience and steady remedies, change will come in the period given below.',
}
const NOW_EN = {
  good: 'this is a favourable time for it, so put in your best effort now.',
  mixed: 'it gives moderate support; effort will bring results.',
  hard: 'it does not directly support this matter, which is why things are slow. This is the time, not your fault.',
}
const monthYear = (iso) => new Date(iso).toLocaleDateString('en-IN', { month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })
const ord = (n) => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`

/** A short English reply for the chat, from a solveProblem() result. */
export function solveEnglish(s, chart, { name } = {}) {
  if (!s) return ''
  const L = []
  L.push(`${name ? `Dear ${name.split(' ')[0]}, ` : ''}about your ${TOPIC_EN[s.id] || s.id}:`)
  L.push(VERDICT_EN[s.verdict.tone] || '')
  const pos = chart.positions[s.lord]
  L.push(`• Your ${ord(s.house)} house (${TOPIC_EN[s.id]}) is ruled by ${PLANET_EN[s.lord]}, placed in your ${ord(pos?.house)} house.`)
  if (s.now?.dasa) L.push(`• You are now running ${PLANET_EN[s.now.dasa]} Mahadasha – ${PLANET_EN[s.now.bhukti]} Antardasha (till ${monthYear(s.now.end)}): ${NOW_EN[s.now.tone]}`)
  if (s.windows.length) {
    L.push('• Favourable periods:')
    s.windows.forEach((w) => L.push(`   – ${monthYear(w.from)} to ${monthYear(w.end)} (${PLANET_EN[w.dasa]}–${PLANET_EN[w.bhukti]})${w.best ? ' ⭐ best time' : ''}${w.current ? ' – running now' : ''}`))
  }
  const ws = s.worship.filter((w) => REMEDY_EN[w.planet]).slice(0, 2)
  if (ws.length) {
    L.push('• Simple remedy:')
    ws.forEach((w) => L.push(`   – ${REMEDY_EN[w.planet]}`))
  }
  if (s.id === 'health') L.push('• Please continue proper medical treatment; astrology only supports it.')
  if (s.id === 'peace') L.push('• If the worry continues for long, talking to a counsellor or doctor is a sign of strength.')
  return L.filter(Boolean).join('\n')
}

/** One-line chart identity for the top of a reply, in English and Tamil. */
export function chartLine(chart, lang = 'ta') {
  const star = chart.panchang?.nakshatra
  const rasi = chart.positions?.Moon?.sign
  if (lang === 'en') return [Number.isInteger(chart.ascSign) && `Lagna: ${['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'][chart.ascSign]}`, Number.isInteger(rasi) && `Rasi: ${['Mesha', 'Rishabha', 'Mithuna', 'Kataka', 'Simha', 'Kanya', 'Tula', 'Vrischika', 'Dhanus', 'Makara', 'Kumbha', 'Meena'][rasi]}`, Number.isInteger(star) && `Star: ${NAKSHATRA_EN[star]}`].filter(Boolean).join(' | ')
  return [Number.isInteger(chart.ascSign) && `லக்னம்: ${signs[chart.ascSign]}`, Number.isInteger(rasi) && `ராசி: ${signs[rasi]}`, Number.isInteger(star) && `நட்சத்திரம்: ${nakshatras[star]}`].filter(Boolean).join(' | ')
}
