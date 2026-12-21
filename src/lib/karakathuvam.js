// கிரக / நட்சத்திர காரகத்துவங்கள் – from the user's PDFs:
//   கிரக_காரகத்துவங்கள்_01.pdf  – each planet's list by kind (relations, people, places, body,
//                                  diseases, food, work, others, names); bundled here.
//   கிரக_காரகத்துவங்கள்_02.pdf  – the longer lesson per planet (with bhava notes).
//   27_நட்சத்திர_காரகத்துவங்கள்.pdf – what each of the 27 stars signifies.
// The last two are loaded on demand from public/karaka_extra.json.
//   பாவ_காரகத்துவங்கள்.pdf – what each of the 12 houses signifies; bundled here.
// Text was read from the PDFs with OCR, so a few words may carry small errors.

import PLANETS from './karakaPlanets.json' with { type: 'json' }
import BHAVAS from './bhavaKaraka.json' with { type: 'json' }

export const KARAKA = PLANETS
export const SRC_BHAVA = 'பாவ_காரகத்துவங்கள்.pdf'
/** BHAVA_KARAKA[h - 1] = { page, items } for houses 1–12. */
export const BHAVA_KARAKA = BHAVAS
export const SRC_PLANET = 'கிரக_காரகத்துவங்கள்_01.pdf'
export const SRC_LESSON = 'கிரக_காரகத்துவங்கள்_02.pdf'
export const SRC_STAR = '27_நட்சத்திர_காரகத்துவங்கள்.pdf'
export const SRC_PK = 'பலிக்கும் பரிகாரங்கள் (காரகப் பட்டியல்)'

export const KARAKA_PLANETS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu']

export const KARAKA_CATS = [
  ['relation', 'உயிர் / உறவு'],
  ['people', 'தகுதி முறை (நபர்கள்)'],
  ['place', 'இடம்'],
  ['body', 'உடல் உறுப்பு'],
  ['disease', 'நோய்'],
  ['food', 'உணவு'],
  ['job', 'தொழில்'],
  ['other', 'மற்றவை'],
  ['names', 'பெயர்கள்'],
]
export const CAT_LABEL = Object.fromEntries(KARAKA_CATS)

// One-line memory for each planet, picked from its PDF list.
export const KARAKA_KEY = {
  Sun: ['தந்தை', 'அரசு', 'அரசு அதிகாரிகள்', 'மேலதிகாரிகள்', 'அரசியல் தலைவர்கள்', 'மூத்த மகன்', 'அரசு உத்தியோகம்', 'வலது கண்', 'இருதயம்'],
  Moon: ['தாய்', 'தாய் வழி உறவுகள்', 'மாமியார்', 'மனம்', 'நீர்நிலைகள்', 'பயணம்', 'இடமாற்றம்', 'ஹோட்டல் / உணவு', 'சுற்றுலா'],
  Mars: ['சகோதரர்', 'கணவன் (பெண் ஜாதகம்)', 'மருமகன்', 'பூமி / வீடு', 'காவல்துறை', 'இயந்திரம்', 'இன்ஜினியரிங்', 'விபத்துகள்', 'அறுவை சிகிச்சை'],
  Mercury: ['தாய்மாமன்', 'நண்பர்கள்', 'கல்வி', 'வியாபாரத் துறை', 'எழுத்து / பேச்சு', 'கம்ப்யூட்டர்', 'தரகு / ஏஜெண்ட்', 'தோல்நோய்கள்'],
  Jupiter: ['புத்திரன் / புத்திரி', 'குரு / ஆசிரியர்', 'வங்கி', 'பணம் / நகை', 'கோவில்', 'நீதிபதி', 'ஆலோசனை', 'கல்லீரல்'],
  Venus: ['மனைவி', 'மகள்', 'மருமகள்', 'வாகனம்', 'நகை / ஆபரணம்', 'கலை / சினிமா', 'அழகு', 'செல்வம்', 'நீரிழிவு'],
  Saturn: ['வேலையாட்கள்', 'தொழிலாளர்கள்', 'அண்ணன் / பெரியப்பா', 'முதியவர்', 'இரும்பு / எண்ணெய்', 'ஆயுள்', 'கடன்கள்', 'கால் மூட்டு'],
  Rahu: ['தந்தை வழி பாட்டன் பாட்டி', 'அன்னியர்கள்', 'வெளிநாட்டுத் தொடர்பு', 'ஏற்றுமதி இறக்குமதி', 'டிராவல்ஸ்', 'எலக்ட்ரானிக்ஸ்', 'மருந்து', 'விஷம்'],
  Ketu: ['தாய்வழிப் பாட்டன் பாட்டி', 'சன்னியாசி / மகான்கள்', 'ஞானம் / மோட்சம்', 'ஜோதிடம்', 'மருத்துவர்', 'அறுவை சிகிச்சை', 'காயங்கள்', 'வெளியூர் வேலை'],
}

// Lines left out of customer-facing palan (kept in the reference lists).
const SENSITIVE = /தற்கொலை|கொலை|மரண|எய்ட்ஸ்|ஓரினச்|பாலியல்|புற்றுநோய்|மலட்டு|பைத்திய|குலம்|கீழ்மக்கள்|முஸ்லிம்|கிறிஸ்தவ|பிராமண|இழிதொழில்|நீச|அடிமை|பிணம்|சிறை|திருடர்|கெட்டவர்|தீயவர்|விதவை|ஊனம்|ஊனமுற்ற|தீவிபத்து|தீக்காயம்|கசாப்பு|விபத்து|இறுதிக்|காணாமல்|திருட|கற்பு|போகஸ்தானம்|பள்ளியறை|இன்பம்|ஆபரேஷன்/
export const safe = (items) => items.filter((x) => !SENSITIVE.test(x))

/** Items of one kind for a planet (empty list when the PDF has none). */
export const itemsOf = (planet, cat) => KARAKA[planet]?.[cat]?.items || []

/** "கிரக_காரகத்துவங்கள்_01.pdf • பக்கம் N" for a planet's list. */
export const sourceOf = (planet, cat) => {
  const pg = KARAKA[planet]?.[cat]?.page
  return pg ? `${SRC_PLANET} • பக்கம் ${pg}` : SRC_PLANET
}

/** First n items of a kind, safe for palan text. */
export const topOf = (planet, cat, n = 6) => safe(itemsOf(planet, cat)).slice(0, n)

let extraPromise = null
/** Star list (27) and the per-planet lesson, loaded once from public/karaka_extra.json. */
/** Short, customer-safe karakas of house h (1–12). */
export const bhavaTop = (h, n = 10) => safe(BHAVAS[h - 1]?.items || []).filter((x) => x.length <= 30).slice(0, n)
export const bhavaSource = (h) => `${SRC_BHAVA} • பக்கம் ${BHAVAS[h - 1]?.page}`

export function loadKarakaExtra() {
  extraPromise ??= fetch(`${import.meta.env.BASE_URL}karaka_extra.json`).then((r) => {
    if (!r.ok) throw new Error('karaka_extra.json ' + r.status)
    return r.json()
  }).catch((e) => { extraPromise = null; throw e })
  return extraPromise
}

/**
 * Search the karakathuvam memory for a word. Returns
 * { planets: [{planet, cat, item}], bhavas: [{house, item, page}], stars: [{star, item}], lesson: [{planet, item}] }.
 */
export function searchKaraka(query, extra) {
  const q = query.trim().toLocaleLowerCase()
  const res = { planets: [], bhavas: [], stars: [], lesson: [], pk: [] }
  if (!q) return res
  for (const p of KARAKA_PLANETS) for (const [cat] of KARAKA_CATS) for (const item of itemsOf(p, cat)) if (item.toLocaleLowerCase().includes(q)) res.planets.push({ planet: p, cat, item })
  BHAVAS.forEach((b, i) => b.items.forEach((item) => { if (item.toLocaleLowerCase().includes(q)) res.bhavas.push({ house: i + 1, item, page: b.page }) }))
  if (extra) {
    extra.stars.forEach((s, i) => s.items.forEach((item) => { if (item.toLocaleLowerCase().includes(q)) res.stars.push({ star: i, item, page: s.page }) }))
    for (const p of KARAKA_PLANETS) for (const item of extra.lesson[p]?.items || []) if (item.toLocaleLowerCase().includes(q)) res.lesson.push({ planet: p, item, page: extra.lesson[p].page })
    const pk = extra.pk
    if (pk) {
      for (const p of KARAKA_PLANETS) for (const item of pk.planets[p] || []) if (item.toLocaleLowerCase().includes(q)) res.pk.push({ kind: 'planet', key: p, item })
      pk.stars.forEach((s, i) => s.forEach((item) => { if (item.toLocaleLowerCase().includes(q)) res.pk.push({ kind: 'star', key: i, item }) }))
      pk.rasi.forEach((s, i) => s.forEach((item) => { if (item.toLocaleLowerCase().includes(q)) res.pk.push({ kind: 'rasi', key: i, item }) }))
    }
  }
  return res
}
