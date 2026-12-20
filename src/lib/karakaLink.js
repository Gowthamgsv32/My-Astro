// காரகத்துவ இணைப்பு: one planet's karakas joined with the karakas of the house it stands in, the rasi
// it stands in and the star it stands in (and that star's lord, the சாரநாதன்), read out along several
// lines – relation, work, nature, body, places / things – and the themes that two or more of these
// sources share (like the KP event → houses link, but for karakathuvam).
// Uses the karakathuvam PDFs already in the app (planet, bhava, 27 stars, rasi) and the paraphrased
// 12-rasi nature notes; only short, customer-safe words are picked.

import { nakshatras, signs } from './astro.js'
import { BHAVA } from './bhavaLords.js'
import { KARAKA_PLANETS, SRC_BHAVA, SRC_PLANET, SRC_STAR, bhavaTop, safe, topOf } from './karakathuvam.js'
import { RASI_NATURE, RN_SRC } from './rasiNature.js'
import { EXALTATION, OWN_SIGNS } from './tables.js'

export const KL_SOURCES = [SRC_PLANET, SRC_BHAVA, SRC_STAR, 'ராசி காரகத்துவம்', RN_SRC]
export const PN = { Sun: 'சூரியன்', Moon: 'சந்திரன்', Mars: 'செவ்வாய்', Mercury: 'புதன்', Jupiter: 'குரு', Venus: 'சுக்கிரன்', Saturn: 'சனி', Rahu: 'ராகு', Ketu: 'கேது' }
const STAR_LORD = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury']
export const starLordOf = (star) => STAR_LORD[star % 9]

const TRAIT = {
  Sun: 'தலைமை, கௌரவம், அதிகாரம்', Moon: 'அன்பு, மனம், மாற்றம், மக்கள் தொடர்பு', Mars: 'தைரியம், வேகம், போட்டி, நிலம்',
  Mercury: 'புத்தி, பேச்சு, கணக்கு, வியாபாரம்', Jupiter: 'அறிவு, தர்மம், வழிகாட்டல், பணம்', Venus: 'அழகு, கலை, சுகம், வசதி',
  Saturn: 'உழைப்பு, பொறுமை, ஒழுங்கு, தாமதம்', Rahu: 'பெரிய ஆசை, புதுமை, வெளிநாடு, தொழில்நுட்பம்', Ketu: 'விலகல், ஆன்மீகம், நுண்ணறிவு, ஆராய்ச்சி',
}
/** People each planet stands for at work / in society (picked from the planet PDF's தகுதி முறை list). */
const PEOPLE = {
  Sun: ['மேலதிகாரிகள்', 'அரசு அதிகாரிகள்', 'அரசியல் தலைவர்கள்'], Moon: ['பொதுமக்கள்', 'பெண்கள்', 'பயணிகள்'],
  Mars: ['காவல் / ராணுவத்தினர்', 'பொறியாளர்கள்', 'விளையாட்டு வீரர்கள்'], Mercury: ['நண்பர்கள்', 'வியாபாரிகள்', 'எழுத்தாளர்கள்'],
  Jupiter: ['ஆசிரியர்கள்', 'ஆலோசகர்கள்', 'பெரியோர்'], Venus: ['கலைஞர்கள்', 'பெண்கள்', 'வசதியானவர்கள்'],
  Saturn: ['வேலையாட்கள்', 'தொழிலாளர்கள்', 'முதியவர்கள்'], Rahu: ['அன்னியர்கள்', 'வெளிநாட்டவர்', 'தொழில்நுட்பவாதிகள்'],
  Ketu: ['ஆன்மீகப் பெரியோர்', 'மருத்துவர்கள்', 'ஜோதிடர்கள்'],
}
const ELEMENT = ['நெருப்பு', 'நிலம்', 'காற்று', 'நீர்']
const MODE = ['சர (இயக்கம்)', 'ஸ்திர (நிலைப்பு)', 'உபய (இரட்டை)']
/** கால புருஷ அங்கம் of a sign / house (1 = head … 12 = feet). */
const LIMB = ['தலை', 'முகம், கண், வாய்', 'கழுத்து, தோள், காது', 'மார்பு, நுரையீரல்', 'வயிறு (மேல்), இருதயம்', 'குடல், சீரணம்', 'இடுப்பு, சிறுநீரகம்', 'மறைவு உறுப்புகள், கழிவு', 'தொடை, இடுப்பு எலும்பு', 'முழங்கால், எலும்பு', 'கணுக்கால், ரத்த ஓட்டம்', 'பாதம், தூக்கம்']

/** The person of each house, and how a planet's people act there ({R} = the planet's people). */
const HOUSE_PERSON = [null, 'ஜாதகர்', 'குடும்பம்', 'இளைய சகோதரம், அண்டை வீட்டார்', 'தாய்', 'குழந்தைகள்', 'தாய்மாமன், போட்டியாளர், வேலையாட்கள்', 'வாழ்க்கைத்துணை, கூட்டாளி', 'வாழ்க்கைத்துணை குடும்பம்', 'தந்தை, குரு', 'மேலதிகாரி, தொழில் வட்டம்', 'மூத்த சகோதரம், நண்பர்கள்', 'தூரத்து உறவு, வெளியூர் நபர்கள்']
const IN_HOUSE = [null,
  (R) => `${R} சாயல் ஜாதகரின் குணம், தோற்றத்தில் தெரியும்; ${R} ஆதரவு நேரடியாகக் கிடைக்கும்`,
  (R) => `${R} மூலம் குடும்ப / பண ஆதரவு; குடும்பத்தில் ${R} பேச்சுக்கு மதிப்பு`,
  (R) => `${R} உடன் அடிக்கடி தொடர்பு, சிறு பயணம்; ஜாதகரின் முயற்சிக்கு ${R} துணை`,
  (R) => `${R} உடன் மன நெருக்கம்; வீடு, வாகனம், சுகத்தோடு ${R} தொடர்பு`,
  (R) => `${R} மீது பாசம்; குழந்தைகள், பூர்வ புண்ணியம், குலதெய்வ விஷயங்களில் ${R} பங்கு`,
  (R) => `${R} உடன் கருத்து வேறுபாடு / போட்டி வரலாம்; அல்லது ${R} வேலை, சேவை, மருத்துவத் துறையோடு தொடர்பு`,
  (R) => `${R} மூலம் திருமணம் / கூட்டுத் தொழில் தொடர்பு; வாழ்க்கைத்துணையிடம் ${R} சாயல்`,
  (R) => `${R} உடன் இடைவெளி அல்லது திடீர் மாற்றம்; ${R} வழி மறைமுக சொத்து / பரம்பரை விஷயம்`,
  (R) => `${R} மூலம் பாக்கியம், தர்ம காரியம்; ${R} தந்தை / குரு போல மதிக்கப்படுவார்`,
  (R) => `${R} தொழிலோடு தொடர்பு; ${R} மூலம் அந்தஸ்து, வேலை வாய்ப்பு`,
  (R) => `${R} மூலம் லாபம், உதவி; ${R} வழியாக ஆசைகள் நிறைவேறும்`,
  (R) => `${R} உடன் தூரம் (வெளியூர் / வெளிநாடு); ${R} வகையில் செலவு அல்லது ஆன்மீகத் தொடர்பு`,
]
const HOUSE_HOW = [null, 'தன் சொந்த முயற்சி, தோற்றம்', 'குடும்பம், பணம், பேச்சு', 'முயற்சி, தொடர்பு, சிறு பயணம்', 'வீடு, வாகனம், கல்வி', 'புத்தி, குழந்தை, பூர்வ புண்ணியம்', 'போட்டி, சேவை, கடன் / நோய் தீர்த்தல்', 'கூட்டாளி, திருமணம், பொதுமக்கள்', 'மறைமுக, ஆராய்ச்சி, திடீர் மாற்றம்', 'தந்தை, குரு, தர்மம், தூரப் பயணம்', 'தொழில், பதவி, அந்தஸ்து', 'லாபம், நண்பர்கள், மூத்தோர்', 'வெளியூர் / வெளிநாடு, செலவு, ஆன்மீகம்']

/** Meaning themes counted across the sources (planet, house, rasi, star, star lord). */
const THEMES = [
  ['அரசு / நிர்வாகம்', /அரசு|அரசாங்க|அரச |நிர்வாக|அதிகாரி|கலெக்டர்|அமைச்சர்|மந்திரி|முதலமைச்சர்|பிரதம|ஜனாதிபதி|தலைவர்|பதவி|கவர்னர்/],
  ['காவல் / ராணுவம் / பாதுகாப்பு', /காவல்|போலீஸ்|ராணுவ|பாதுகா|சீருடை|தீயணைப்பு|ஆயுத/],
  ['மருத்துவம் / மருந்து', /மருத்துவ|மருந்து|டாக்டர்|வைத்திய|சிகிச்சை|மூலிகை|நர்ஸ்/],
  ['பொறியியல் / இயந்திரம்', /பொறியியல்|இன்ஜினிய|இயந்திர|எந்திர|மெஷின்|தொழிற்சாலை|மெக்கானிக்/],
  ['இரும்பு / உலோகம்', /இரும்பு|உலோக|பித்தளை|செம்பு|எஃகு|ஸ்டீல்/],
  ['நெருப்பு / மின்சாரம் / எரிபொருள்', /நெருப்பு|மின்சார|மின் |எலக்ட்ரி|உலை|எரிபொருள்|பெட்ரோல்|கேஸ்/],
  ['நிலம் / கட்டிடம் / ரியல் எஸ்டேட்', /பூமி|நிலம்|மனை|கட்டிட|கட்டட|ரியல்|கான்ட்ராக்ட|காண்ட்ராக்ட|எஸ்டேட்|செங்கல்|சிமெண்ட்|வீடு கட்ட/],
  ['விவசாயம் / பண்ணை', /விவசாய|பண்ணை|பயிர்|தானிய|தோட்ட|கால்நடை/],
  ['நீர் / திரவம் / எண்ணெய்', /நீர்|கடல்|ஆறு|குளம்|கிணறு|எண்ணெய்|பால்|பானம்|திரவ|ஜூஸ்/],
  ['வங்கி / நிதி / கணக்கு', /வங்கி|நிதி|பணம்|ஆடிட்|கணக்|பங்கு|ஷேர்|கமிஷன்|வட்டி|ஃபைனான்ஸ்|இன்சூரன்ஸ்|காப்பீடு/],
  ['கல்வி / ஆசிரியர் / ஆராய்ச்சி', /கல்வி|ஆசிரிய|பேராசிரிய|பள்ளி|கல்லூரி|புத்தக|ஆராய்ச்சி|பயிற்சி/],
  ['எழுத்து / பேச்சு / ஊடகம்', /எழுத்|பேச்சு|மேடை|பத்திரிகை|ஊடக|கவிதை|ஜெராக்ஸ்|அச்சு|தபால்|பதிப்ப|மீடியா|தொலைக்காட்சி/],
  ['வியாபாரம் / தரகு / விற்பனை', /வியாபார|வணிக|கடை|தரகு|ஏஜெண்ட்|ஏஜென்ட்|விற்பனை|மார்க்கெட்|புரோக்கர்/],
  ['கலை / அழகு / நகை / ஆடை', /கலை|சினிமா|இசை|நடன|அழகு|ஆபரண|நகை|தங்க|வைர|ஓவிய|ஃபேஷன்|ஆடை|துணி(?!வு)|நெசவு|வாசனை/],
  ['வாகனம் / பயணம் / போக்குவரத்து', /வாகன|பயண|டிராவல்|போக்குவரத்து|யாத்திரை|சுற்றுலா|ஓட்டுந|டிரைவர்|லாரி|பஸ்/],
  ['வெளிநாடு / அன்னியர்', /வெளிநாட்|அன்னிய|ஏற்றுமதி|இறக்குமதி|வெளியூர்|லண்டன்|பிரிட்டன்/],
  ['ஆன்மீகம் / கோவில் / ஜோதிடம்', /கோவில்|கோயில்|ஆன்மீக|தர்ம|பக்தி|ஜோதிட|மடம்|சன்னியாசி|விபூதி|கற்பூர|பூஜை|ஞான/],
  ['நீதி / சட்டம்', /நீதி|சட்ட|வக்கீல்|வழக்கறி|கோர்ட்|நீதிமன்ற/],
  ['உணவு / ஹோட்டல் / சமையல்', /உணவு|ஹோட்டல்|சமையல்|கேட்டரிங்|இனிப்பு|பேக்கரி|மளிகை/],
  ['கணினி / எலக்ட்ரானிக்ஸ்', /கணினி|கம்ப்யூட்டர்|மென்பொருள்|சாஃப்ட்|டெக்|எலக்ட்ரானிக்|செல்போன்|மொபைல்/],
  ['விளையாட்டு / உடல் வலிமை', /விளையாட்டு|உடற்பயிற்சி|ஜிம்|தடகள|பந்தய|வீரர்/],
  ['சேவை / சமூகம் / சங்கம்', /சேவை|சமூக|டிரஸ்ட்|சங்க|தொண்டு/],
]
const SRC_NAME = { planet: 'கிரகம்', house: 'பாவம்', rasi: 'ராசி', star: 'நட்சத்திரம்', lord: 'சாரநாதன்' }

const short = (list, n, max = 26) => safe(list).filter((x) => x.length <= max).slice(0, n)
const RASI_SKIP = /இருக்கும்|வார்$|வார்கள்|உண்டு|கண்டம்|விபத்து|நோய்|பெயர்|தொல்லை|பிரச்சனை|கலகம்|தாம்பத்|காதல்|மாந்திரீக|சூதாட்ட|கள்ளர்|கள்ளு|மது|சூதா|ஆணவம்|கொடுமை|மாமிசம்/
const RASI_JOB = /தொழில்|துறை|உத்தியோக|மருத்துவம்|ஆசிரிய|ஜோதிடர்|ஆடிட்டர்|வியாபார|விவசாய|அமைச்சர்|அதிகாரி|பதவி|நிர்வாக|அரசியல்|காவல்|ராணுவ|பொறியியல்|சேவை|கலை$|செய்தல்|உரிமையாளர்|கான்ட்ராக்டர்|காண்ட்ராக்டர்/
const RASI_PLACE = /இடம்|இடங்கள்|பகுதி|நிலம்|மலை|காடு|கோட்டை|அரண்மனை|கிராம|சுரங்க|வீடுகள்|அலுவலக|மண்டபம்|கோயில்|கோவில்|பாலைவன|குகை|தேக்க|களம்/

/** Customer-safe job / place words of a rasi from the karaka PDF (karaka_extra.json → rasi). */
function rasiLists(extra, s) {
  const all = (extra?.rasi?.[s] || []).map((x) => x.trim()).filter((x) => x && !RASI_SKIP.test(x))
  const ok = safe(all)
  return {
    job: ok.filter((x) => x.length <= 40 && RASI_JOB.test(x)),
    place: ok.filter((x) => x.length <= 30 && RASI_PLACE.test(x) && !RASI_JOB.test(x)),
  }
}

const dignity = (p, s) => (EXALTATION[p] === s ? 'உச்சம்' : EXALTATION[p] != null && (EXALTATION[p] + 6) % 12 === s ? 'நீச்சம்' : OWN_SIGNS[p]?.includes(s) ? 'ஆட்சி' : '')

/**
 * Link one combination: { planet, house (1–12), sign (0–11), star (0–26), lordHouse? , female? }.
 * Returns { head, boxes, summary, dims: [{ id, icon, title, lines }], themes, sources }.
 */
export function karakaLink({ planet: p, house: h, sign: s, star: n, lordHouse, female }, extra) {
  const sl = starLordOf(n)
  const dig = dignity(p, s)
  const rn = RASI_NATURE[s]
  const rl = rasiLists(extra, s)
  const starItems = short(extra?.stars?.[n]?.items || [], 10, 22)
  const rel = short(topOf(p, 'relation', 8), 4).filter((x) => female || !/கணவ/.test(x))
  const people = PEOPLE[p]
  const pJob = short(topOf(p, 'job', 20), 6, 30)
  const pPlace = short(topOf(p, 'place', 12), 4)
  const pBody = short(topOf(p, 'body', 10), 5).filter((x) => !/ஆத்மா|உயிர்/.test(x)).slice(0, 4)
  const lRel = short(topOf(sl, 'relation', 6), 2)
  const lJob = short(topOf(sl, 'job', 12), 4, 30)
  const hItems = bhavaTop(h, 30).filter((x) => !/ஸ்தானம்|காரக|வலுத்தால்/.test(x)).slice(0, 8)
  const rJobs = (rn?.j || '').split(/,\s*/).filter(Boolean)
  const strength = dig === 'உச்சம்' || dig === 'ஆட்சி' ? `${PN[p]} ${dig} – பலன் வலுவாக` : dig === 'நீச்சம்' ? `${PN[p]} நீச்சம் – பலன் குறைவாக / தாமதமாக` : ''
  const nature1 = (rn?.n || '').split(/[.;]/)[0].trim()
  const lordAt = lordHouse ? `, ${lordHouse}-ம் பாவத்தில் (${BHAVA[lordHouse]})` : ''

  const boxes = [
    { k: 'planet', title: `கிரகம் – ${PN[p]}${dig ? ` (${dig})` : ''}`, items: [TRAIT[p], ...rel.slice(0, 2), ...pJob.slice(0, 2)] },
    { k: 'house', title: `பாவம் – ${h}`, items: [BHAVA[h], ...hItems.slice(0, 3)] },
    { k: 'rasi', title: `ராசி – ${signs[s]}`, items: [`${ELEMENT[s % 4]} தத்துவம், ${MODE[s % 3]}`, `அங்கம்: ${LIMB[s]}`, ...rJobs.slice(0, 2)] },
    { k: 'star', title: `நட்சத்திரம் – ${nakshatras[n]}`, items: [`சாரநாதன் ${PN[sl]}${lordAt}`, ...starItems.slice(0, 3)] },
  ]

  const summary = `${PN[p]} (${TRAIT[p]}) ${h}-ம் பாவத்தில் (${BHAVA[h]}), ${signs[s]} ராசியில் (${ELEMENT[s % 4]}), ${nakshatras[n]} நட்சத்திரத்தில் (${PN[sl]} சாரம்) → ${PN[p]} காரக விஷயங்கள் ${HOUSE_HOW[h]} வழியாக வெளிப்படும்; ${signs[s]} இயல்பு${nature1 ? ` (${nature1})` : ''} அவற்றுக்கு நிறம் தரும்; பலன் ${PN[sl]} காரகமான ${lRel[0] || TRAIT[sl]} வழியாகவும்${lordAt ? ` ${PN[sl]} நிற்கும் ${lordHouse}-ம் பாவ விஷயங்கள் மூலமும்` : ''} நடக்கும்${strength ? ` (${strength})` : ''}.`

  const dims = []
  const relLines = []
  if (rel.length) relLines.push(`உறவு: ${rel.join(', ')} ↔ ${h}-ம் பாவம் (${HOUSE_PERSON[h]}) – ${IN_HOUSE[h](rel[0])}.`)
  relLines.push(`நபர்கள்: ${people.join(', ')} – ${IN_HOUSE[h]('இவர்கள்')}.`)
  if (rn?.n) relLines.push(`${signs[s]} ராசியில் நிற்பதால் அந்த ${rel[0] || 'உறவினர்'}: ${nature1}.`)
  if (lRel.length && sl !== p) relLines.push(`${nakshatras[n]} – ${PN[sl]} சாரம்: ${rel[0] || PN[p]} தொடர்பான பலன் ${lRel.join(' / ')} மூலமாகவும் நடக்கும்${lordAt}.`)
  if (sl === p) relLines.push(`${nakshatras[n]} – ${PN[p]} சுயசாரம்: ${rel[0] || PN[p]} வழிப் பலனை ${PN[p]} தானே முழுமையாகத் தருவார்.`)
  dims.push({ id: 'rel', icon: '👪', title: 'உறவு முறையாக', lines: relLines })

  const jobLines = []
  if (pJob.length) jobLines.push(`${PN[p]} தொழில் காரகம்: ${pJob.slice(0, 5).join(', ')} – ${HOUSE_HOW[h]} வழியாக.`)
  if (rJobs.length) jobLines.push(`${signs[s]} ராசி தொழில்: ${rJobs.slice(0, 5).join(', ')}.`)
  if (rl.job.length) jobLines.push(`ராசி காரகத்துவம் (தொழில்): ${rl.job.slice(0, 5).join(', ')}.`)
  if (starItems.length) jobLines.push(`${nakshatras[n]} நட்சத்திரப் பொருள்கள்: ${starItems.slice(0, 6).join(', ')} – இவை தொடர்பான தொழில் / பொருள் ஆதாயம்.`)
  if (lJob.length && sl !== p) jobLines.push(`சாரநாதன் ${PN[sl]} தொழில்: ${lJob.join(', ')}.`)
  if (h === 10 || h === 6 || h === 2 || h === 11) jobLines.unshift(`${h}-ம் பாவம் தொழில் / வருமான பாவம் – ${PN[p]} காரகம் நேரடியாகத் தொழிலில் வெளிப்படும்.`)
  dims.push({ id: 'job', icon: '💼', title: 'வேலை / தொழில் முறையாக', lines: jobLines })

  const natLines = [`${PN[p]} – ${TRAIT[p]}; இந்தக் குணம் ${BHAVA[h]} விஷயங்களில் அதிகம் தெரியும்.`]
  if (rn?.n) natLines.push(`${signs[s]} ராசி இயல்பு: ${rn.n}`)
  if (sl !== p) natLines.push(`${PN[sl]} சாரம் – ${TRAIT[sl]} கலந்து வெளிப்படும்.`)
  dims.push({ id: 'nat', icon: '🧠', title: 'குணம் / செயல்பாடு', lines: natLines })

  const bodyLines = [`கவனிக்க வேண்டிய உடல் பகுதி: ${[...new Set([...pBody, LIMB[s], LIMB[h - 1]])].join(', ')} (${PN[p]} காரகம் + ${signs[s]} அங்கம் + ${h}-ம் பாவ அங்கம்).`]
  if (dig === 'நீச்சம்' || [6, 8, 12].includes(h)) bodyLines.push(`${PN[p]} ${dig === 'நீச்சம்' ? 'நீச்சம்' : `${h}-ல் மறைவு`} – இந்தப் பகுதிகளில் முன்னெச்சரிக்கை, வழக்கமான பரிசோதனை நல்லது.`)
  bodyLines.push('இது ஜோதிடக் குறிப்பு மட்டும்; உடல்நலத்துக்கு மருத்துவர் ஆலோசனை அவசியம்.')
  dims.push({ id: 'body', icon: '🩺', title: 'உடல் (கவனம்)', lines: bodyLines })

  const placeLines = []
  if (pPlace.length) placeLines.push(`${PN[p]} இடங்கள்: ${pPlace.join(', ')}.`)
  if (rl.place.length) placeLines.push(`${signs[s]} ராசி இடங்கள்: ${rl.place.slice(0, 5).join(', ')}.`)
  if (hItems.length) placeLines.push(`${h}-ம் பாவ விஷயங்கள்: ${hItems.slice(0, 6).join(', ')}.`)
  if (starItems.length) placeLines.push(`${nakshatras[n]} பொருள் / இடம்: ${starItems.join(', ')}.`)
  dims.push({ id: 'place', icon: '📍', title: 'இடம் / பொருள்', lines: placeLines })

  // Themes said by two or more sources.
  const pool = {
    planet: [...pJob, ...people, ...pPlace, ...short(topOf(p, 'other', 40), 20, 30)],
    house: bhavaTop(h, 40),
    rasi: [...rJobs, ...rl.job, ...rl.place],
    star: starItems,
    lord: sl !== p ? [...lJob, ...PEOPLE[sl]] : [],
  }
  const themes = THEMES.map(([label, re]) => {
    const hits = Object.entries(pool).map(([k, list]) => [k, list.filter((x) => re.test(x))]).filter(([, l]) => l.length)
    return { label, sources: hits.map(([k]) => SRC_NAME[k]), words: [...new Set(hits.flatMap(([, l]) => l))].slice(0, 6) }
  }).filter((t) => t.sources.length >= 2).sort((a, b) => b.sources.length - a.sources.length)

  return {
    head: `${PN[p]} + ${h}-ம் பாவம் + ${signs[s]} + ${nakshatras[n]} (${PN[sl]} சாரம்)`,
    starLord: sl, dignity: dig, boxes, summary, dims, themes,
  }
}

/** Every planet of a chart as a combination for karakaLink. */
export function chartCombos(chart) {
  const pos = chart?.positions
  if (!pos || !Number.isInteger(chart.ascSign)) return []
  const houseOf = (sign) => ((sign - chart.ascSign + 12) % 12) + 1
  return KARAKA_PLANETS.filter((p) => pos[p]).map((p) => {
    const star = Math.floor(pos[p].longitude / (360 / 27)) % 27
    const sl = starLordOf(star)
    return { planet: p, house: houseOf(pos[p].sign), sign: pos[p].sign, star, lordHouse: pos[sl] ? houseOf(pos[sl].sign) : undefined, female: chart.gender === 'female' }
  })
}

/** Themes repeated across the chart's planets: [{ label, planets }]. */
export function chartThemes(links) {
  const m = new Map()
  for (const [p, l] of links) for (const t of l.themes.filter((x) => x.sources.length >= 3)) (m.get(t.label) || m.set(t.label, []).get(t.label)).push(p)
  return [...m.entries()].map(([label, planets]) => ({ label, planets })).sort((a, b) => b.planets.length - a.planets.length)
}
