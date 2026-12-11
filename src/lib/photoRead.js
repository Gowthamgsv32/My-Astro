// Reading a horoscope photo: turns OCR output (text and word boxes) into birth
// details (name, gender, date, time, place, lagna, rasi, star) and, for a South
// Indian chart, the sign of each planet. Pure functions; the OCR itself runs in
// the browser (see components/PhotoImport.jsx). Everything found here is only a
// suggestion: the user checks it before it is used.

import { nakshatras, planets } from './astro.js'
import { NAKSHATRA_EN } from './tables.js'

const TAMIL_DIGITS = '௦௧௨௩௪௫௬௭௮௯'
export const toAsciiDigits = (s) => s.replace(/[௦-௯]/g, (c) => String(TAMIL_DIGITS.indexOf(c)))

// South Indian fixed layout (row, col) → sign; null = centre.
export const SOUTH_GRID = [[11, 0, 1, 2], [10, null, null, 3], [9, null, null, 4], [8, 7, 6, 5]]
const CELL_OF_SIGN = {}
SOUTH_GRID.forEach((row, r) => row.forEach((s, c) => { if (s !== null) CELL_OF_SIGN[s] = [r, c] }))

const SIGN_WORDS = [
  ['மேஷம்', 'மேசம்', 'மேடம்', 'aries', 'mesha', 'mesham'],
  ['ரிஷபம்', 'ரிசபம்', 'இடபம்', 'taurus', 'rishabha', 'vrishabha', 'rishabam'],
  ['மிதுனம்', 'gemini', 'mithuna', 'mithunam'],
  ['கடகம்', 'cancer', 'kataka', 'karka', 'kadagam'],
  ['சிம்மம்', 'சிங்கம்', 'leo', 'simha', 'simham'],
  ['கன்னி', 'virgo', 'kanya', 'kanni'],
  ['துலாம்', 'libra', 'thula', 'tula', 'thulam'],
  ['விருச்சிகம்', 'scorpio', 'vrischika', 'vrishchika', 'viruchigam'],
  ['தனுசு', 'sagittarius', 'dhanus', 'dhanu', 'dhanusu'],
  ['மகரம்', 'capricorn', 'makara', 'makaram'],
  ['கும்பம்', 'aquarius', 'kumbha', 'kumbham'],
  ['மீனம்', 'pisces', 'meena', 'meenam'],
]

/** A word → sign index, or -1. Accepts the first 3+ letters of a name. */
export function signFromWord(word) {
  const w = clean(word).toLowerCase()
  if (w.length < 3) return -1
  return SIGN_WORDS.findIndex((names) => names.some((n) => n === w || (w.length >= 4 && n.startsWith(w)) || (n.length >= 4 && w.startsWith(n))))
}

// Planet abbreviations seen on Tamil and English charts. 'Lagna' marks the ascendant.
const PLANET_TOKENS = {
  Sun: ['சூ', 'சூரி', 'சூரியன்', 'su', 'sun', 'sy', 'sur', 'surya'],
  Moon: ['சந்', 'சந்தி', 'சந்திரன்', 'சநதி', 'சந்.', 'mo', 'moo', 'moon', 'cha', 'chan', 'chandra'],
  Mars: ['செ', 'செவ்', 'செவ', 'செவ்வாய்', 'அங்', 'ma', 'mar', 'mars', 'ku', 'kuj', 'kuja', 'chev'],
  Mercury: ['பு', 'புத', 'புதன்', 'me', 'mer', 'merc', 'mercury', 'bu', 'bud', 'budh', 'budha'],
  Jupiter: ['கு', 'குரு', 'வியா', 'ju', 'jup', 'jupiter', 'gu', 'guru'],
  Venus: ['சு', 'சுக்', 'சுக', 'சுக்கிரன்', 've', 'ven', 'venus', 'sk', 'suk', 'sukra', 'shukra'],
  Saturn: ['சனி', 'சனீ', 'மந்', 'sa', 'sat', 'saturn', 'sani', 'shani'],
  Rahu: ['ரா', 'ராகு', 'ra', 'rah', 'rahu'],
  Ketu: ['கே', 'கேது', 'ke', 'ket', 'ketu'],
  Lagna: ['ல', 'லக்', 'லக்ன', 'லக்னம்', 'லக்கினம்', 'லக', 'asc', 'as', 'la', 'lag', 'lg', 'lagna', 'lagnam'],
}
const TOKEN_TO_PLANET = new Map()
Object.entries(PLANET_TOKENS).forEach(([p, ts]) => ts.forEach((t) => TOKEN_TO_PLANET.set(t, p)))

/** Strips punctuation, brackets (e.g. "(வ)" for retrograde), degrees and digits. */
function clean(word) {
  return toAsciiDigits(String(word))
    .replace(/[\u200b-\u200d\ufeff]/g, '')
    .replace(/\([^)]*\)?/g, '')
    .replace(/[0-9°'"`.,:;|/\\\-_~*!?[\]{}()<>=+]+/g, '')
    .trim()
}

/** A word on a chart → planet name (or 'Lagna'), or null. */
export function planetFromWord(word) {
  const w = clean(word).toLowerCase()
  if (!w) return null
  return TOKEN_TO_PLANET.get(w) || null
}

const TOKENS_BY_LENGTH = [...TOKEN_TO_PLANET.keys()].sort((a, b) => b.length - a.length)

/**
 * A word → all planets in it. OCR often joins neighbours ("சந்ரா" = சந் + ரா,
 * "சூபு" = சூ + பு); split it into known abbreviations when that covers the
 * whole word.
 */
export function planetsInWord(word) {
  const w = clean(word).toLowerCase()
  if (!w) return []
  const one = TOKEN_TO_PLANET.get(w)
  if (one) return [one]
  const split = (rest) => {
    if (!rest) return []
    for (const t of TOKENS_BY_LENGTH) {
      if (!rest.startsWith(t)) continue
      const tail = split(rest.slice(t.length))
      if (tail) return [TOKEN_TO_PLANET.get(t), ...tail]
    }
    return null
  }
  return split(w) || []
}

/** Text read from one chart cell → the planets in it (ignores the sign name). */
export function planetsInText(text) {
  return toAsciiDigits(text || '').split(/\s+/).flatMap((w) => (signFromWord(w) >= 0 ? [] : planetsInWord(w)))
}

/** {sign: text read from that cell} → chart signs, as chartFromWords returns. */
export function chartFromCellTexts(cells, from = 'selection') {
  const found = {}
  const conflicts = new Set()
  for (const [sign, text] of Object.entries(cells)) {
    for (const p of planetsInText(text)) {
      if (p in found && found[p] !== +sign) conflicts.add(p)
      else found[p] = +sign
    }
  }
  return finish(found, conflicts, from)
}

function finish(found, conflicts, from) {
  const out = { grid: from, lagna: found.Lagna ?? null, signs: {}, missing: [], conflicts: [...conflicts] }
  for (const p of planets) if (p in found) out.signs[p] = found[p]
  // Rahu and Ketu are always opposite: fill one from the other.
  if (out.signs.Rahu == null && out.signs.Ketu != null) out.signs.Rahu = (out.signs.Ketu + 6) % 12
  if (out.signs.Ketu == null && out.signs.Rahu != null) out.signs.Ketu = (out.signs.Rahu + 6) % 12
  out.missing = planets.filter((p) => out.signs[p] == null)
  return out
}

/** The 12 outer cells of a grid box → [{sign, left, top, width, height}], slightly inset. */
export function cellRects(g, inset = 0.04) {
  const cells = []
  SOUTH_GRID.forEach((row, r) => row.forEach((sign, c) => {
    if (sign === null) return
    cells.push({
      sign,
      left: Math.round(g.x + (c + inset) * g.w), top: Math.round(g.y + (r + inset) * g.h),
      width: Math.round(g.w * (1 - 2 * inset)), height: Math.round(g.h * (1 - 2 * inset)),
    })
  }))
  return cells
}

/**
 * Word boxes (from OCR, {text, bbox:{x0,y0,x1,y1}}) → planet signs on a South
 * Indian chart. `rect` is the chart's box ({left, top, width, height}); without
 * it the grid is fitted from sign names printed in the cells, or the whole image.
 */
export function chartFromWords(words, { rect, imageWidth, imageHeight } = {}) {
  const centre = (b) => [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2]
  const grid = rect
    ? { x: rect.left, y: rect.top, w: rect.width / 4, h: rect.height / 4, from: 'selection' }
    : fitGrid(words) || (imageWidth ? { x: 0, y: 0, w: imageWidth / 4, h: imageHeight / 4, from: 'image' } : null)
  if (!grid) return null
  const found = {}
  const conflicts = new Set()
  for (const word of words) {
    const ps = planetsInWord(word.text)
    if (!ps.length) continue
    const [cx, cy] = centre(word.bbox)
    const col = Math.floor((cx - grid.x) / grid.w)
    const row = Math.floor((cy - grid.y) / grid.h)
    const sign = SOUTH_GRID[row]?.[col]
    if (sign == null) continue
    for (const p of ps) {
      if (p in found && found[p] !== sign) conflicts.add(p)
      else found[p] = sign
    }
  }
  return finish(found, conflicts, grid.from)
}

/** Grid box from sign names printed in the cells (exported for per-cell reading). */
export const gridFromWords = (words) => fitGrid(words)

/**
 * Fits the 4×4 grid from sign names printed in the outer cells (needs 3+ of them,
 * in at least two rows and two columns). Cell size comes from the spacing of the
 * labels; the origin from their top-left corners, which sit just inside a cell.
 */
function fitGrid(words) {
  const pts = []
  for (const w of words) {
    const s = signFromWord(w.text)
    if (s < 0) continue
    const [r, c] = CELL_OF_SIGN[s]
    pts.push({ r, c, x: (w.bbox.x0 + w.bbox.x1) / 2, y: (w.bbox.y0 + w.bbox.y1) / 2, x0: w.bbox.x0, y0: w.bbox.y0 })
  }
  if (pts.length < 3) return null
  const slope = (key, idx) => {
    const n = pts.length
    const mi = pts.reduce((a, p) => a + p[idx], 0) / n
    const mk = pts.reduce((a, p) => a + p[key], 0) / n
    const sii = pts.reduce((a, p) => a + (p[idx] - mi) ** 2, 0)
    return sii ? pts.reduce((a, p) => a + (p[idx] - mi) * (p[key] - mk), 0) / sii : 0
  }
  const w = slope('x', 'c'), h = slope('y', 'r')
  if (!(w > 0) || !(h > 0)) return null
  const median = (a) => a.sort((p, q) => p - q)[Math.floor(a.length / 2)]
  const x = median(pts.map((p) => p.x0 - p.c * w)) - 0.05 * w
  const y = median(pts.map((p) => p.y0 - p.r * h)) - 0.05 * h
  return { x, y, w, h, from: 'signs' }
}

const MONTHS_EN = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
const MONTHS_TA = ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்']
const fullYear = (y) => (y < 100 ? (y > 30 ? 1900 + y : 2000 + y) : y)

const LABELS = {
  name: /(ஜாதகர்\s*பெயர்|குழந்தை\s*பெயர்|பெயர்|ஜாதகர்|name)/i,
  date: /(பிறந்த\s*தேதி|ஜனன\s*தேதி|பிறந்த\s*நாள்|தேதி|date\s*of\s*birth|birth\s*date|d\.?\s*o\.?\s*b|date)/i,
  time: /(பிறந்த\s*நேரம்|ஜனன\s*நேரம்|நேரம்|time\s*of\s*birth|birth\s*time|t\.?\s*o\.?\s*b|time)/i,
  place: /(பிறந்த\s*இடம்|பிறந்த\s*ஊர்|ஜனன\s*ஸ்தலம்|இடம்|ஊர்|place\s*of\s*birth|birth\s*place|p\.?\s*o\.?\s*b|place)/i,
  lagna: /(லக்னம்|லக்கினம்|லக்ன|lagna|lagnam|ascendant)/i,
  rasi: /(ராசி|இராசி|rasi|raasi|rashi|moon\s*sign)/i,
  star: /(நட்சத்திரம்|நட்சத்திரம்|நக்ஷத்திரம்|நட்சத்திர|star|nakshatra|nakshathra|natchathiram)/i,
}

const afterLabel = (line, re) => {
  const m = line.match(re)
  return m ? line.slice(m.index + m[0].length).replace(/^[\s:：\-–=.]+/, '').trim() : null
}

function findDate(s) {
  let m = s.match(/\b(\d{4})\s*[./-]\s*(\d{1,2})\s*[./-]\s*(\d{1,2})\b/)
  if (m) return { y: +m[1], m: +m[2], d: +m[3] }
  m = s.match(/\b(\d{1,2})\s*[./-]\s*(\d{1,2})\s*[./-]\s*(\d{2,4})\b/)
  if (m) return { y: fullYear(+m[3]), m: +m[2], d: +m[1] }
  m = s.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s*([a-z]{3})[a-z]*\.?,?\s*(\d{4})/i)
  if (m && MONTHS_EN.includes(m[2].toLowerCase())) return { y: +m[3], m: MONTHS_EN.indexOf(m[2].toLowerCase()) + 1, d: +m[1] }
  m = s.match(/\b([a-z]{3})[a-z]*\.?\s*(\d{1,2})(?:st|nd|rd|th)?,?\s*(\d{4})/i)
  if (m && MONTHS_EN.includes(m[1].toLowerCase())) return { y: +m[3], m: MONTHS_EN.indexOf(m[1].toLowerCase()) + 1, d: +m[2] }
  for (let i = MONTHS_TA.length - 1; i >= 0; i--) {
    m = s.match(new RegExp(`(\\d{1,2})\\s*${MONTHS_TA[i]}\\s*,?\\s*(\\d{4})`))
    if (m) return { y: +m[2], m: i + 1, d: +m[1] }
  }
  return null
}

const valid = (d) => d && d.y >= 1900 && d.y <= 2100 && d.m >= 1 && d.m <= 12 && d.d >= 1 && d.d <= 31 ? d : null

const DATE_RE = /\b\d{1,4}\s*[./-]\s*\d{1,2}\s*[./-]\s*\d{1,4}\b/g

function findTime(text) {
  const s = text.replace(DATE_RE, ' ')
  let m = s.match(/(\d{1,2})\s*மணி\s*(?:(\d{1,2})\s*நிமி\S*)?/)
  let h, min
  if (m) { h = +m[1]; min = +(m[2] || 0) } else {
    m = s.match(/\b(\d{1,2})\s*[:.]\s*(\d{2})(?:\s*[:.]\s*\d{2})?\s*(a\.?\s*m\.?|p\.?\s*m\.?|hrs?)?/i)
    if (!m) return null
    h = +m[1]; min = +m[2]
  }
  if (h > 23 || min > 59) return null
  const lower = s.toLowerCase()
  let ampm = null
  if (/\bp\.?\s*m\b/.test(lower) || /மாலை/.test(s)) ampm = 'PM'
  else if (/\ba\.?\s*m\b/.test(lower) || /காலை|அதிகாலை|விடியற்காலை|கால(?=[\s\d]|$)/.test(s)) ampm = 'AM'
  else if (/மதியம்|பகல்/.test(s)) ampm = h === 11 ? 'AM' : 'PM'
  else if (/இரவு/.test(s)) ampm = h >= 5 && h <= 11 ? 'PM' : 'AM'
  if (h > 12) return { h: h - 12, m: min, ampm: 'PM', guessed: false }
  if (h === 0) return { h: 12, m: min, ampm: 'AM', guessed: false }
  return { h, m: min, ampm: ampm || 'AM', guessed: !ampm && !/hrs?/i.test(m[3] || '') }
}

function findSign(s) {
  for (const w of s.split(/\s+/)) {
    const i = signFromWord(w)
    if (i >= 0) return i
  }
  return null
}

// Common Tamil-English spellings of the 27 stars.
const STAR_ALIASES = ['aswini/asvini', 'bharani/barani', 'karthigai/kiruthigai', 'rohini', 'mirugaseeridam/mrigasira', 'thiruvathirai/arudra', 'punarpoosam', 'poosam/pusam', 'ayilyam/aayilyam', 'magam/makam', 'pooram/puram', 'uthiram/utharam', 'hastham/astham', 'chithirai/chitirai', 'swathi/suvathi', 'visakam/visagam', 'anusham/anuradha', 'kettai/jyeshta', 'moolam/mula', 'pooradam/puradam', 'uthiradam/utharadam', 'thiruvonam/sravanam', 'avittam/dhanishta', 'sathayam/sadayam', 'poorattathi/purattathi', 'uthirattathi/utharattathi', 'revathi/revati']

function findStar(s) {
  const words = s.split(/\s+/).map(clean).filter(Boolean)
  for (const w of words) {
    if (w.length < 3) continue
    const i = nakshatras.findIndex((n) => n === w || n.startsWith(w) || w.startsWith(n.slice(0, Math.max(3, n.length - 2))))
    if (i >= 0) return i
    const lw = w.toLowerCase()
    const j = [NAKSHATRA_EN, STAR_ALIASES].map((list) => list.findIndex((n) => n && n.toLowerCase().split(/[ /]/).some((x) => x.length >= 4 && (lw.startsWith(x.slice(0, 5)) || x.startsWith(lw))))).find((k) => k >= 0)
    if (j != null) return j
  }
  return null
}

/** OCR text → birth details found in it (each field may be missing). */
export function parseDetails(text) {
  const t = toAsciiDigits(text || '')
  const lines = t.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  const byLabel = (key) => {
    for (const [i, l] of lines.entries()) {
      const v = afterLabel(l, LABELS[key])
      if (v != null) return v || lines[i + 1] || ''
    }
    return null
  }
  const out = {}

  const name = byLabel('name')
  if (name) out.name = name.replace(/[^\p{L}\p{M}\s.]/gu, '').trim().slice(0, 60) || undefined

  if (/பெண்|female|\bgirl\b/i.test(t)) out.gender = 'female'
  else if (/ஆண்|\bmale\b|\bboy\b/i.test(t)) out.gender = 'male'

  const dateLine = byLabel('date')
  out.date = valid(dateLine && findDate(dateLine)) || valid(findDate(t.replace(/\b\d{1,2}\s*:\s*\d{2}\b/g, ' '))) || undefined

  const timeLine = byLabel('time')
  out.time = (timeLine && findTime(timeLine)) || lines.map((l) => (/(a\.?\s*m|p\.?\s*m|hrs|மணி|கால|மாலை|இரவு|மதியம்|பகல்)/i.test(l) ? findTime(l) : null)).find(Boolean) || undefined

  const place = byLabel('place')
  if (place) out.place = place.replace(/[^\p{L}\p{M}\s,.-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 80) || undefined

  for (const key of ['lagna', 'rasi']) {
    const v = byLabel(key)
    const s = v != null ? findSign(v) : null
    if (s != null) out[key] = s
  }
  const star = byLabel('star')
  if (star != null) {
    const i = findStar(star)
    if (i != null) out.star = i
  }
  Object.keys(out).forEach((k) => out[k] === undefined && delete out[k])
  return out
}
