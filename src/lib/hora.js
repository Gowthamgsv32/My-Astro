// ஓரை (planetary hours): the first hora after sunrise belongs to the weekday lord,
// then the Chaldean order Sun → Venus → Mercury → Moon → Saturn → Jupiter → Mars.
export const HORA_ORDER = ['Sun', 'Venus', 'Mercury', 'Moon', 'Saturn', 'Jupiter', 'Mars']
export const WEEKDAY_LORD = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']
export const SUBHA_HORA = ['Jupiter', 'Venus', 'Mercury', 'Moon']

/**
 * The ஓரை அட்டவணை classification, per weekday (0 = Sunday):
 *   adhi  – அதிகார ஓரை (the weekday lord's own hora)
 *   subha – சுப ஓரை
 *   dbad  – அன்று ஆகாத ஓரை (not good on that weekday)
 *   bad   – ஆகாத ஓரை
 */
const K = (sun, moon, mars, mercury, jupiter, venus, saturn) => ({ Sun: sun, Moon: moon, Mars: mars, Mercury: mercury, Jupiter: jupiter, Venus: venus, Saturn: saturn })
export const HORA_KIND = [
  K('adhi', 'subha', 'dbad', 'subha', 'subha', 'bad', 'bad'), // ஞாயிறு
  K('subha', 'adhi', 'dbad', 'bad', 'subha', 'bad', 'bad'), // திங்கள்
  K('subha', 'subha', 'adhi', 'bad', 'subha', 'subha', 'bad'), // செவ்வாய்
  K('subha', 'bad', 'bad', 'adhi', 'bad', 'subha', 'dbad'), // புதன்
  K('dbad', 'subha', 'subha', 'bad', 'adhi', 'bad', 'subha'), // வியாழன்
  K('bad', 'bad', 'subha', 'subha', 'dbad', 'adhi', 'dbad'), // வெள்ளி
  K('bad', 'bad', 'bad', 'subha', 'subha', 'subha', 'adhi'), // சனி
]
export const KIND_LABEL = { adhi: 'அதிகார ஓரை', subha: 'சுப ஓரை', dbad: 'அன்று ஆகாத ஓரை', bad: 'ஆகாத ஓரை' }
export const KIND_SHORT = { adhi: 'அதிகாரம்', subha: 'சுபம்', dbad: 'அன்று ஆகாது', bad: 'ஆகாது' }
export const isGoodKind = (k) => k === 'adhi' || k === 'subha'

// what each hora suits (general Tamil panchangam guidance)
export const HORA_USE = {
  Sun: 'அரசு / அதிகாரி சந்திப்பு, பதவி தொடர்பான காரியம்',
  Moon: 'பயணம், புதிய முயற்சி, பெண்கள் தொடர்பான காரியம்',
  Mars: 'நிலம், வழக்கு, தைரியமான செயல் – சுப காரியம் தவிர்க்கவும்',
  Mercury: 'கல்வி, எழுத்து, வியாபாரம், ஒப்பந்தம்',
  Jupiter: 'சுப காரியம், திருமணப் பேச்சு, பணம், ஆன்மீகம்',
  Venus: 'திருமணம், வாகனம், ஆடை ஆபரணம், கலை',
  Saturn: 'பழைய வேலை, இரும்பு / எண்ணெய் – சுப காரியம் தவிர்க்கவும்',
}

// அந்தரம்: each hora splits into 5 equal parts, starting with the hora lord and following
// the weekday order; the marked ones are to be avoided inside that hora.
const WEEK_ORDER = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']
export const ANTARA_BAD = {
  Sun: [],
  Moon: ['Mercury', 'Venus'],
  Mars: ['Mercury', 'Saturn'],
  Mercury: ['Jupiter'],
  Jupiter: ['Venus'],
  Venus: ['Sun', 'Moon'],
  Saturn: ['Sun', 'Moon', 'Mars'],
}
export function antaras(h, now = Date.now()) {
  const a = Date.parse(h.start), b = Date.parse(h.end), step = (b - a) / 5
  const k = WEEK_ORDER.indexOf(h.lord)
  return Array.from({ length: 5 }, (_, i) => {
    const lord = WEEK_ORDER[(k + i) % 7], s = a + i * step, e = s + step
    return { i, lord, start: new Date(s).toISOString(), end: new Date(e).toISOString(), good: !ANTARA_BAD[h.lord].includes(lord), now: now >= s && now < e }
  })
}

/**
 * 24 horas from sunrise. mode 'equal' (default, as in the ஓரை அட்டவணை and Tamil calendars)
 * = 60-minute horas counted from the actual sunrise; 'prop' = day and night each split into 12.
 */
export function horas({ sunrise, sunset, nextSunrise, weekday }, mode = 'equal', now = Date.now()) {
  const r = Date.parse(sunrise), s = Date.parse(sunset), n = Date.parse(nextSunrise)
  const start = HORA_ORDER.indexOf(WEEKDAY_LORD[weekday])
  return Array.from({ length: 24 }, (_, i) => {
    let a, b
    if (mode === 'equal') { a = r + i * 3600000; b = a + 3600000 } else if (i < 12) { a = r + (i * (s - r)) / 12; b = r + ((i + 1) * (s - r)) / 12 } else { a = s + ((i - 12) * (n - s)) / 12; b = s + ((i - 11) * (n - s)) / 12 }
    const lord = HORA_ORDER[(start + i) % 7]
    const kind = HORA_KIND[weekday][lord]
    return { i, lord, kind, start: new Date(a).toISOString(), end: new Date(b).toISOString(), day: i < 12, subha: isGoodKind(kind), now: now >= a && now < b }
  })
}

// கௌரி பஞ்சாங்கம் (கௌரி நல்ல நேரம்): day and night each in 8 parts.
export const GOWRI = {
  udhyogam: { name: 'உத்தியோகம்', lord: 'Sun', good: true, use: 'தொழில், வேலை, வியாபாரம், வாகனம் வாங்க, வேலைக்கு விண்ணப்பிக்க, வேலையில் சேர' },
  amirtham: { name: 'அமிர்தம்', lord: 'Moon', good: true, use: 'மருந்து உண்ண, தவம், தியானம், சுப காரியங்கள்' },
  rogam: { name: 'ரோகம்', lord: 'Mars', good: false, use: 'எது செய்தாலும் சரியாக அமையாது – தவிர்க்கவும்' },
  laabam: { name: 'லாபம்', lord: 'Mercury', good: true, use: 'தொழில், வியாபாரம், டெண்டர், வங்கி / முதலீடு, சுப காரியங்கள்' },
  dhanam: { name: 'தனம்', lord: 'Jupiter', good: true, use: 'பணம் சம்பந்தப்பட்ட எந்த வேலையும் – வெற்றி' },
  sugam: { name: 'சுகம்', lord: 'Venus', good: true, use: 'உல்லாசப் பயணம், சுப காரியங்கள், பிரச்சனைகளுக்குத் தீர்வு' },
  soram: { name: 'சோரம்', lord: 'Saturn', good: false, use: 'திருமணம் போன்ற எந்த சுப காரியத்துக்கும் ஆகாது' },
  visham: { name: 'விஷம்', lord: 'Rahu', good: false, use: 'எது செய்தாலும் விஷமாகும் – தவிர்க்கவும்' },
}
const g = (s) => s.split(' ').map((c) => ({ u: 'udhyogam', a: 'amirtham', r: 'rogam', l: 'laabam', d: 'dhanam', s: 'sugam', c: 'soram', v: 'visham' })[c])
const GOWRI_DAY = [g('u a r l d s c v'), g('a v r l d s c u'), g('r l d s c u v a'), g('l d s c v u a r'), g('d s c u a v r l'), g('s c u v a r l d'), g('c u v a r l d s')]
const GOWRI_NIGHT = [g('d s c v u a r l'), g('s c u a v r l d'), g('c u v a r l d s'), g('u a r l d s c v'), g('a v r l d s c u'), g('r l d s c u v a'), g('l d s c u v a r')]

/** 16 கௌரி slots from sunrise; 'equal' (default) = 90 minutes each, 'prop' = day / night split in 8. */
export function gowri({ sunrise, sunset, nextSunrise, weekday }, mode = 'equal', now = Date.now()) {
  const r = Date.parse(sunrise), s = Date.parse(sunset), n = Date.parse(nextSunrise)
  return Array.from({ length: 16 }, (_, i) => {
    let a, b
    if (mode === 'equal') { a = r + i * 5400000; b = a + 5400000 } else if (i < 8) { a = r + (i * (s - r)) / 8; b = r + ((i + 1) * (s - r)) / 8 } else { a = s + ((i - 8) * (n - s)) / 8; b = s + ((i - 7) * (n - s)) / 8 }
    const key = (i < 8 ? GOWRI_DAY : GOWRI_NIGHT)[weekday][i % 8]
    return { i, key, ...GOWRI[key], start: new Date(a).toISOString(), end: new Date(b).toISOString(), day: i < 8, now: now >= a && now < b }
  })
}
