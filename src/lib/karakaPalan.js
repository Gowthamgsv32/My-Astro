// காரகத்துவ பலன்: the planet's karakas (கிரக காரகத்துவம்), the karakas of the house it stands in
// (பாவ காரகத்துவம்) and of its star (நட்சத்திர காரகத்துவம்) mingled into plain results, e.g.
//   தாய் கிரகம் சந்திரன் 9-ம் பாவத்தில் (தந்தை) → "தாய் – தந்தை இருவர் மீதும் பாசம் உடையவர்".
//   சூரியன் (மேலதிகாரி) 12-ல் மறைவு → "மேலதிகாரிகளுடன் தூரம் – ஒத்துழைப்பு குறைவு".
// Principles from கிரக_காரகத்துவங்கள்_02.pdf: a planet colours the relation of the house it stands in
// ("சந்திரன் எங்கு உள்ளாரோ அந்த உயிர் காரகத்துவம் அழகாக இருக்கும்"), Ketu separates the relation of its
// house, and so on. The lesson's own position / conjunction / star-lord (சாரம்) lines are matched to
// the chart as they are (LESSON_RULES), softened where needed.

import { nakshatras } from './astro.js'
import { suitsAge } from './ageFilter.js'
import { BHAVA } from './bhavaLords.js'
import { KARAKA_PLANETS, SRC_BHAVA, SRC_LESSON, SRC_PLANET, SRC_STAR, safe, topOf } from './karakathuvam.js'
import { DASA_ORDER, OWN_SIGNS } from './tables.js'

const PN = { Sun: 'சூரியன்', Moon: 'சந்திரன்', Mars: 'செவ்வாய்', Mercury: 'புதன்', Jupiter: 'குரு', Venus: 'சுக்கிரன்', Saturn: 'சனி', Rahu: 'ராகு', Ketu: 'கேது' }
const LESSON_PAGE = { Sun: 8, Moon: 16, Mars: 30, Mercury: 55, Jupiter: 62, Venus: 67, Saturn: 79, Rahu: 90, Ketu: 101 }
const lessonSrc = (p) => `${SRC_LESSON} • ${PN[p]} பாடம் (பக்கம் ${LESSON_PAGE[p]} முதல்)`
const EXALT = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6, Rahu: 1, Ketu: 7 }
const DUSTHANA = [6, 8, 12]

/** Kinds of result, for the filter chips. */
export const KP_KINDS = [
  ['rel', 'உறவு'],
  ['house', 'பாவ உறவின் தன்மை'],
  ['thing', 'தொழில் / பொருள் / உடல்'],
  ['star', 'நட்சத்திரம் / சாரம்'],
  ['join', 'கிரக சேர்க்கை'],
  ['pdf', 'PDF நேரடி விதி'],
]

/** The people each planet stands for (கிரக காரகத்துவம் – உறவு / நபர்கள்). */
function relOf(p, female) {
  return {
    Sun: ['தந்தை', 'மேலதிகாரிகள்'],
    Moon: ['தாய்'],
    Mars: female ? ['கணவர்', 'சகோதரர்கள்'] : ['சகோதரர்கள்'],
    Mercury: ['தாய்மாமன்', 'நண்பர்கள்'],
    Jupiter: ['குழந்தைகள்', 'ஆசிரியர்கள்'],
    Venus: female ? ['அத்தை', 'மகள்'] : ['மனைவி'],
    Saturn: ['மூத்த சகோதரன்', 'வேலையாட்கள்'],
    Rahu: ['தந்தை வழித் தாத்தா பாட்டி', 'வெளியூர் நபர்கள்'],
    Ketu: ['தாய் வழித் தாத்தா பாட்டி', 'ஆன்மீகப் பெரியோர்'],
  }[p]
}

/** The person each house stands for (பாவ காரகத்துவம்); null where the house has none worth naming. */
const HOUSE_REL = [null, 'ஜாதகர்', 'குடும்பத்தினர்', 'இளைய சகோதரம்', 'தாய்', 'குழந்தைகள்', null, 'வாழ்க்கைத்துணை', null, 'தந்தை', 'மேலதிகாரிகள் / தொழில் தொடர்புடையவர்கள்', 'மூத்த சகோதரம், நண்பர்கள்', null]

/** How a planet colours the person of the house it stands in. */
const QUALITY = {
  Sun: 'கௌரவமும் அதிகாரமும் உள்ளவராக, எதையும் முன்னின்று நடத்துபவராக இருப்பார்',
  Moon: 'அழகாக, அன்பாக, பாசமுள்ளவராக இருப்பார்',
  Mars: 'தைரியமும் சுறுசுறுப்பும் உள்ளவராக, சற்று முன்கோபம் உள்ளவராக இருப்பார்',
  Mercury: 'புத்திசாலியாக, பேச்சுத் திறமை உள்ளவராக இருப்பார்',
  Jupiter: 'நல்லொழுக்கமும் தர்ம சிந்தனையும் உள்ளவராக, நல்ல ஆலோசகராக இருப்பார்',
  Venus: 'அழகும் கலை ரசனையும் உள்ளவராக, வசதியானவராக இருப்பார்',
  Saturn: 'உழைப்பாளியாக, பொறுப்புள்ளவராக இருப்பார்; அவர் வழிப் பலன்கள் சற்று தாமதமாக ஆனால் நிலையாக வரும்',
  Rahu: 'பெரிய சிந்தனை உள்ளவராக, வெளியூர் / வெளிநாட்டுத் தொடர்பு உள்ளவராக இருப்பார்',
  Ketu: 'ஆன்மீக நாட்டம் உள்ளவராக இருப்பார்; அவருடன் சிறு இடைவெளி அல்லது பிரிவு வரலாம் (கேது அமர்ந்த பாவ உறவில் பிரிவு)',
}
const SELF_QUALITY = {
  Ketu: 'ஆன்மீக நாட்டம், நுண்ணறிவு உள்ளவர்; ஒரு வீழ்ச்சிக்குப் பின் பெரிய வளர்ச்சி காண்பார்',
  Saturn: 'உழைப்பாளி, பொறுமைசாலி; வாழ்க்கையில் ஏற்ற இறக்கங்களுக்குப் பின் நிலையான உயர்வு',
}

/** A planet's people (R) placed in house h: the house's matters acting on them. */
const REL_IN_HOUSE = {
  1: (R, A) => `${R} மூலம் ஜாதகருக்கு நேரடி ஆதரவு; ${A} சாயல் ஜாதகரின் குணத்தில் தெரியும்`,
  2: (R, A) => `${R} மூலம் தனம், குடும்ப ஆதரவு; குடும்பத்தில் ${A} பேச்சுக்கு மதிப்பு`,
  3: (R, A) => `${R} உடன் அடிக்கடி தொடர்பு, சிறு பயணங்கள்; ஜாதகரின் முயற்சிகளுக்கு ${A} துணை`,
  4: (R, A) => `${R} உடன் மன நெருக்கம்; ${A} மூலம் வீடு, வாகனம், சுகம்`,
  5: (R, A) => `${R} மீது அதிக பாசம்; ${A} மூலம் பூர்வ புண்ணிய / குலதெய்வ அருள்`,
  6: (R, A) => `${R} உடன் கருத்து வேறுபாடு வரலாம்; ${A} வழியில் கடன், உடல்நலம் – கவனம் தேவை`,
  7: (R, A) => `${R} மூலம் கூட்டாளி / வாழ்க்கைத்துணை தொடர்பு; ${A}க்கும் வாழ்க்கைத்துணைக்கும் இணக்கம்`,
  8: (R, A) => `${R} உடன் இடைவெளி அல்லது எதிர்பாராத மாற்றங்கள்; ${A} உடல்நலத்தில் கவனம்`,
  9: (R, A) => `${R} மீதும் தந்தை மீதும் பாசம் உடையவர்; ${A} மூலம் பாக்கியம், தர்ம காரியங்கள்`,
  10: (R, A) => `${R} மூலம் தொழில் / வேலைக்கு ஆதரவு; ${A} வழித் தொழில் தொடர்பு`,
  11: (R, A) => `${R} மூலம் லாபம், உதவி; ஆசைகள் ${A} வழியாக நிறைவேறும்`,
  12: (R, A) => `${R} உடன் தூரம் அல்லது பிரிவு; ${A} வகையில் செலவு; ${A} ஒத்துழைப்பு குறைவு`,
}
const plural = (words) => words.length > 1 || /கள்$|னர்$|பாட்டி$|பெரியோர்$/.test(words[0])
/** Plural form of a QUALITY sentence, for houses whose people are many. */
const pl = (q) => q.replace(/வராக/g, 'வர்களாக').replace(/லியாக/g, 'லிகளாக').replace(/ளியாக/g, 'ளிகளாக').replace(/கராக/g, 'கர்களாக')
  .replace(/இருப்பார்(?!க)/g, 'இருப்பார்கள்').replace(/அவருடன்/g, 'அவர்களுடன்').replace(/அவர் வழி/g, 'அவர்கள் வழி')
// Kala purusha: the body part of each house (for Rahu's mole).
const HOUSE_BODY = [null, 'தலை', 'முகம்', 'கழுத்து / தோள்', 'மார்பு', 'மேல் வயிறு', 'அடிவயிறு / இடுப்பு', 'இடுப்பின் கீழ்ப் பகுதி', 'மறைவுப் பகுதி', 'தொடை', 'முழங்கால்', 'கணுக்கால்', 'பாதம்']
// Star karaka words that read badly out of context.
const STAR_SKIP = /^இது$|கலியுகம்|அசுர|ரெளடி|ரௌடி|இருடர்|சிங்கள|சம்ஹார|வெறி|எமன்|பயம்|^இவன்$/

/** A planet's things (jobs, places, body) in house h. */
function thingLine(p, h) {
  const short = (cat, n) => topOf(p, cat, 14).filter((x) => x.length <= 20).slice(0, n)
  const jobs = short('job', 4)
  const places = short('place', 3)
  const body = short('body', 5).filter((x) => x !== 'ஆத்மா').slice(0, 3)
  if (h === 10 && jobs.length) return `தொழில் யோகம்: ${jobs.join(', ')} போன்ற ${PN[p]} காரகத் துறைகள்`
  if ((h === 2 || h === 11) && jobs.length) return `${jobs.join(', ')} போன்ற ${PN[p]} காரக வழிகளில் ${h === 2 ? 'தன வரவு' : 'லாபம்'}`
  if (h === 4 && places.length) return `வீடு / இடம்: ${places.join(', ')} போன்ற ${PN[p]} காரக அமைப்பு`
  if (h === 7 && jobs.length) return `${jobs.slice(0, 3).join(', ')} துறையில் கூட்டுத் தொழில் / வாடிக்கையாளர் தொடர்பு`
  if (h === 3 && jobs.length) return `${jobs.slice(0, 3).join(', ')} தொடர்பான முயற்சிகள், தகவல் தொடர்பு, சிறு பயணங்கள்`
  if (h === 9 && jobs.length) return `${jobs.slice(0, 3).join(', ')} வழியில் பாக்கியம்; தந்தையின் தொழிலில் ${PN[p]} சாயல்`
  if (DUSTHANA.includes(h) && body.length) return `உடல்நலத்தில் கவனம்: ${body.join(', ')} (${PN[p]} காரக உறுப்புகள்)`
  return null
}

// The lesson's own lines, matched to the chart. h: house of p; with: same sign as p; star: p in that planet's star.
// Lines about death, crime or the like are left out; a few are softened.
const LESSON_RULES = [
  { p: 'Sun', h: 4, t: 'வீட்டில் ஒளிரக்கூடிய பொருள் (பெரிய விளக்கு / அலங்கார விளக்கு) ஒன்று இருக்கும்' },
  { p: 'Sun', h: 5, t: 'குலதெய்வக் கோவிலில் பழமையான மரம் இருக்கும்' },
  { p: 'Sun', h: 'any', t: (h) => `${h}-ம் பாவம் (${BHAVA[h]}) தொடர்பான இடத்துக்கு அருகில் கோவில் இருக்கும்` },
  { p: 'Sun', star: ['Jupiter', 'Venus'], t: 'அரசாங்கப் பணம் அல்லது வெளிநாட்டுப் பணம் வாழ்க்கையில் வந்து செல்லும்' },
  { p: 'Sun', star: ['Ketu'], t: 'குலத்தொழில் / பரம்பரைத் தொழில் தொடர்பு உண்டாகும்' },
  { p: 'Moon', h: 1, t: 'ஜாதகர் அழகாக இருப்பார்' },
  { p: 'Moon', h: 4, t: 'தாயார் அழகாக இருப்பார்; வீட்டில் நிறைய சுவாமி படங்கள் இருக்கும்; வீடு, வாகன வேலைகளை பௌர்ணமி அல்லது சந்திரன் நட்சத்திர நாளில் செய்வது நலம்' },
  { p: 'Moon', h: 7, t: 'வாழ்க்கைத்துணை அழகாக இருப்பார்; திருமணத்தில் கூட்டம் அதிகம்; வியாபாரத்தில் வாடிக்கையாளர் கூட்டம் சேரும்; திருமணத்தை பௌர்ணமி அல்லது சந்திரன் நட்சத்திர நாளில் நடத்துவது சிறப்பு' },
  { p: 'Moon', h: 9, t: 'தந்தை அழகாக இருப்பார்; தந்தை வழி உறவில் ஒரு தேய்மானம்; கால் முட்டி தேய்மானத்தில் கவனம்; உயர்கல்வியில் வெற்றி' },
  { p: 'Moon', h: 11, t: 'உயர்கல்வியில் வெற்றி' },
  { p: 'Moon', h: 10, t: 'வேலை செய்யும் இடத்தில் சுவாமி படங்கள் இருக்கும்' },
  { p: 'Moon', h: 6, t: 'கடன், நோய் சார்ந்த விஷயங்களை மாலை / இரவு நேரங்களில் பேச வேண்டாம் – முடிவு சாதகமாக இருக்காது' },
  { p: 'Moon', h: 8, t: 'நீண்ட தூர இரவுப் பயணங்களைத் தவிர்ப்பது நல்லது' },
  { p: 'Moon', with: 'Sun', t: 'தந்தை உணர்ச்சிவசப்படுபவர்; விலை உயர்ந்த துணிமணிகள் யோகம்' },
  { p: 'Moon', with: 'Jupiter', t: 'உணர்ச்சிவசப்பட்டுப் பேசிவிட்டுப் பின்பு வருந்தும் குணம் – பேசும் முன் யோசிக்கவும்; படுக்கையில் மெத்தை சுகம்' },
  { p: 'Moon', with: 'Saturn', t: 'தரையில் படுத்து உறங்கும் பழக்கம்' },
  { p: 'Moon', with: 'Venus', t: 'படுக்கையறை அலங்காரமாக இருக்கும்; பட்டுத்துணி யோகம்' },
  { p: 'Moon', with: 'Ketu', t: 'விவசாயத்தில் சொட்டுநீர் பாசனம் போன்ற நுட்பமான முறைகளில் ஈடுபாடு' },
  { p: 'Moon', star: ['Moon'], t: 'தாயாருக்கு நீர்நிலைகளில் கவனம் தேவை' },
  { p: 'Mars', h: 1, t: 'கூர்மையான எண்ணம் கொண்டவர், நேரம் தவறாதவர்' },
  { p: 'Mars', h: 2, t: 'கூர்மையான பார்வை, பேச்சில் கூர்மை; ஆசிரியராகும் யோகம்' },
  { p: 'Mars', h: 4, t: 'வீட்டுக்குச் செல்லும் பாதை கரடுமுரடாக இருக்கும்; நிலம் / காலிமனையில் வேலி முள் வளரும்; வீட்டருகே சண்டைக்காரர்கள் இருக்கலாம் – விலகி இருக்கவும்' },
  { p: 'Mars', h: 5, t: 'புத்திக்கூர்மை உடையவர்' },
  { p: 'Mars', h: 10, t: 'தொழில் செய்யும் இடம் கரடுமுரடான பாதையில் இருக்கும்' },
  { p: 'Mars', h: 12, t: 'கரடுமுரடான பாதைகளிலும் எளிதாக நடந்து செல்வார்' },
  { p: 'Mars', with: 'Saturn', t: 'சொத்து அமைய தாமதம்; வேலையில் பதவி உயர்வுக்குத் தடை வரலாம்; இயந்திரங்களை அதிக தொகை கொடுத்து வாங்க வேண்டாம்; ரத்தப் பரிசோதனை அவ்வப்போது செய்து கொள்ளவும்' },
  { p: 'Mars', with: 'Jupiter', t: 'ரத்த தானம் செய்யும் குணம்; வாக்குவாதத்தில் விட்டுக்கொடுப்பவர்; விலை உயர்ந்த இயந்திரங்கள் பயன் தரும்' },
  { p: 'Mars', with: 'Moon', t: 'சண்டை வாய் அளவில் மட்டும்; இயந்திரங்களை அதிக தொகை கொடுத்து வாங்க வேண்டாம்' },
  { p: 'Mars', with: 'Mercury', t: 'வீட்டில் வளர்ப்பு நாய்கள் இருக்கும்; சாம்பார் விரும்பி' },
  { p: 'Mars', with: 'Venus', t: 'சுப நிகழ்ச்சிகள் நன்றாக நடக்கும்; அனுமதி பெற்ற முறையான பொருட்கள் / ஆவணங்கள்' },
  { p: 'Mars', with: 'Ketu', t: 'சொத்து வகையில் பண முடக்கம் – ஆவணங்களைச் சரிபார்த்து வாங்கவும்; வீட்டில் பொம்மைகள் / கொலு' },
  { p: 'Mars', with: 'Rahu', t: 'சுய முயற்சியால் முன்னேறுபவர்; வீடு / இடம் அகலம் குறைவு, நீளம் அதிகம்' },
  { p: 'Mars', star: ['Ketu', 'Moon', 'Saturn'], t: 'செவ்வாயின் தைரியம், சொத்துப் பலன்கள் சற்று குறைவாகவே கிடைக்கும் – முயற்சியைக் கைவிட வேண்டாம்' },
  { p: 'Mercury', star: ['Sun'], t: 'தந்தையைப் போல் பேசுவார்; அரசு / பொது விஷயங்களில் ஈடுபாட்டுடன் பேச்சு; அரசு வங்கியில் கணக்கு' },
  { p: 'Mercury', star: ['Jupiter'], t: 'ஆன்மீகப் பேச்சு, சொற்பொழிவுத் திறமை' },
  { p: 'Mercury', star: ['Venus'], t: 'பொழுதுபோக்கு, நகைச்சுவை, கவிதை கலந்த பேச்சு' },
  { p: 'Mercury', star: ['Ketu'], t: 'பல வங்கிக் கணக்குகள் இருக்கும் – பயன்படாதவற்றை மூடிவிடவும்; பங்குச் சந்தையில் வளர்ச்சி' },
  { p: 'Mercury', with: 'Ketu', t: 'நண்பர்களுக்காக ஏங்கும் குணம்; கணக்கு வழக்குகளைக் கவனமாகப் பராமரிக்கவும்' },
  { p: 'Mercury', with: 'Sun', t: 'ஈர்ப்பு சக்தி அதிகம்; ஆரூடம் / கணிப்பில் திறமை; அரசு வங்கியில் கணக்கு' },
  { p: 'Mercury', with: 'Moon', t: 'ஆரூடம் / கணிப்பில் திறமை; வெளியூர் / வெளிநாட்டு வங்கிக் கணக்கு' },
  { p: 'Mercury', with: 'Rahu', t: 'வேற்று மொழி கற்பார்; வெளியூர் / வெளிநாட்டு வங்கிக் கணக்கு' },
  { p: 'Venus', h: [1, 5, 7, 9], t: 'ஜாதகர் கவர்ச்சியானவர்' },
  { p: 'Venus', h: 2, t: 'கவர்ச்சியான பேச்சு, அழகான பற்கள்' },
  { p: 'Venus', h: 4, t: 'இளநீர், தென்னை, தென்னந்தோப்பு சுகம்; நல்ல ஆடைகள், வீட்டில் அழகுப் பொருட்கள்; நல்ல குடிநீர் வசதி' },
  { p: 'Venus', h: 5, t: 'காதல், கவிதை, கலைத்துறையில் அதிக ஆர்வம்' },
  { p: 'Venus', h: [7, 11], t: 'பரிசுப் பொருட்கள் நிச்சயம் கிடைக்கும்' },
  { p: 'Venus', with: 'Jupiter', t: 'தேநீர் பிரியர்; மகிழ்ச்சியான குடும்ப சூழல்' },
  { p: 'Venus', with: 'Saturn', t: 'வாழ்க்கைத்துணையின் உடல்நலத்தில் கவனம்; பார்வை சார்ந்த பரிசோதனை அவ்வப்போது' },
  { p: 'Venus', with: 'Ketu', t: 'வாழ்க்கைத்துணையின் உடல்நலத்தில் கவனம்; பார்வை சார்ந்த பரிசோதனை அவ்வப்போது' },
  { p: 'Venus', with: 'Rahu', t: 'வளர்ப்புப் பிராணிகளைக் கவனமாகப் பாதுகாக்கவும்; தீய பழக்கங்களிலிருந்து விலகி இருக்கவும்' },
  { p: 'Venus', with: 'Moon', t: 'தீய பழக்கங்களிலிருந்து விலகி இருக்கவும்; மனைவி வாகனம் ஓட்டும் திறமை உடையவர்' },
  { p: 'Venus', with: 'Mercury', t: 'வாழ்க்கைத்துணை வாகனம் ஓட்டும் திறமை உடையவர்' },
  { p: 'Jupiter', star: ['Moon'], t: 'மாலை / இரவு நேரங்களில் வருமானம் வரும்' },
  { p: 'Venus', star: ['Moon'], t: 'மாலை / இரவு நேரங்களில் வருமானம் வரும்' },
  { p: 'Saturn', h: 1, t: 'ஒரு ஏற்றம், ஒரு இறக்கம், மீண்டும் ஏற்றம் – கடைசியில் ஏற்றம் நிச்சயம்; தேவையில்லாத வீண் பழிகளில் கவனம்; இரவு நேரப் பணி அமையலாம்' },
  { p: 'Saturn', h: 4, t: 'வீடு அமைய / கட்டி முடிக்க தாமதம் – கவலை வேண்டாம், தாமதமாக கட்டுவதே நல்லது; காலனி / குடியிருப்புப் பகுதி அருகில் வீடு' },
  { p: 'Saturn', h: 5, t: 'நுங்கு, பதநீர், கருப்பட்டி போன்ற பனை உணவுகள் குழந்தை பாக்கியத்துக்கு நல்லது; நேர்மையான குணம்' },
  { p: 'Saturn', h: 9, t: 'நேர்மையான குணம், நீதிமான்' },
  { p: 'Saturn', h: 'any', t: (h) => `சனி அமர்ந்த ${h}-ம் பாவ (${BHAVA[h]}) விஷயத்தில் வெளியே சொல்லாத ஒரு ரகசியம் இருக்கும்` },
  { p: 'Saturn', with: 'Ketu', t: 'ஆன்மீக நாட்டம்; ருத்ராட்சம் தேடி வந்து சேரும்' },
  { p: 'Saturn', with: 'Mercury', t: 'வீட்டில் இரண்டு கழிவறைகள் இருக்கும்' },
  { p: 'Rahu', h: 1, t: 'ஒன்றுக்கு மேற்பட்ட மொழிகள் பேசுவார்; ராகு தசா / புத்தியில் சுவாசம் சார்ந்த கவனம் தேவை' },
  { p: 'Rahu', h: 2, t: 'நாக்கில் மச்சம் இருக்கலாம்; வேற்று மொழி அறிவு' },
  { p: 'Rahu', h: 4, t: 'வீடு / இடம் அகலம் குறைவு, நீளம் அதிகமாக இருக்கும்' },
  { p: 'Rahu', h: 8, t: 'தேவையில்லாத பயங்கள் வரலாம் – மனதை உறுதியாக வைக்கவும், இறை வழிபாடு உதவும்' },
  { p: 'Rahu', h: 'any', t: (h) => `${h}-ம் பாவத்துக்குரிய உடல் பகுதியில் (${HOUSE_BODY[h]}) மச்சம் இருக்கும்` },
  { p: 'Rahu', with: 'Jupiter', t: 'திடீர் யோகம் உண்டு; பயணம் செய்து செய்யும் வேலை – வெளியூர், வெளிநாடு, அன்னிய மொழித் தொடர்பு' },
  { p: 'Rahu', with: 'Sun', t: 'திடீர் யோகம் உண்டு' },
  { p: 'Ketu', h: 1, t: 'ஒரு வீழ்ச்சிக்குப் பின் பெரும் வெற்றி; குடும்பத்தில் ஆசிரியர் / ஜோதிடர் பரம்பரை இருக்கும்; வீட்டருகே மின்கம்பம் இருக்கும்' },
  { p: 'Ketu', h: 4, t: 'சொத்து வகையில் பண முடக்கம் – ஆவணங்களை நன்கு சரிபார்க்கவும்; வீட்டில் பழைய கோப்புகள் நிறைய இருக்கும்' },
  { p: 'Ketu', h: [5, 9], t: 'குடும்பத்தில் உடல் உறுப்பு தானம் செய்தவர்கள் இருப்பார்கள்; நீண்ட கால படிப்பு (ஜோதிடம் போன்றவை) யோகம்' },
  { p: 'Ketu', h: [2, 10], t: 'சாஃப்ட்வேர் / கணினித் தொழில் மூலம் வருமானம்' },
  { p: 'Ketu', h: 10, t: 'ஆன்மீகப் பொருட்கள் / நாட்டு மருந்து விற்பனைத் தொடர்பு' },
  { p: 'Ketu', h: 12, t: 'தூக்கக் குறைவு வரலாம் – இரவில் நன்கு ஓய்வெடுக்கவும்' },
  { p: 'Ketu', star: ['Ketu'], t: 'சுயசாரம் – வாழ்வில் மிக உயர்ந்த நிலையை அடைவார்' },
]

const starLordOf = (pos) => {
  const i = pos ? nakshatras.indexOf(pos.nakshatra) : -1
  return i >= 0 ? DASA_ORDER[i % 9] : null
}

function dignity(p, sign) {
  if (EXALT[p] === sign) return 'உச்சம்'
  if ((EXALT[p] + 6) % 12 === sign) return 'நீச்சம்'
  if (OWN_SIGNS[p]?.includes(sign)) return 'ஆட்சி'
  return null
}

const sameRel = (r, hr) => hr.includes(r) || (r.startsWith('மூத்த சகோதர') && hr.includes('மூத்த சகோதர'))
  || (['மனைவி', 'கணவர்'].includes(r) && hr === 'வாழ்க்கைத்துணை')

const ageOf = (chart) => (chart.utc ? Math.floor((Date.now() - Date.parse(chart.utc)) / 31557600000) : undefined)

/**
 * Karakathuvam palan for a chart: { planets: [{ planet, house, sign, nakshatra, starLord, dignity, items }], total, joins }.
 * Each item is { kind, text, source }. `extra` (karaka_extra.json) adds the star-karaka lines.
 */
export function karakaPalan(chart, extra, { age = ageOf(chart) } = {}) {
  const pos = chart?.positions
  if (!pos || !Number.isInteger(chart.ascSign)) return null
  const female = chart.gender === 'female'
  const keep = (t) => suitsAge(t, age)

  const planets = KARAKA_PLANETS.filter((p) => Number.isInteger(pos[p]?.house)).map((p) => {
    const at = pos[p]
    const h = at.house
    const R = relOf(p, female)
    const Rs = R.join(' / ')
    const A = plural(R) ? 'அவர்கள்' : 'அவர்'
    const dig = dignity(p, at.sign)
    const items = []
    const add = (kind, text, source, more) => { if (text && keep(text)) items.push({ kind, text, source, ...more }) }
    const strength = dig === 'உச்சம்' || dig === 'ஆட்சி' ? ` (${PN[p]} ${dig} – இந்தப் பலன் வலுவாகக் கிடைக்கும்)` : dig === 'நீச்சம்' ? ` (${PN[p]} நீச்சம் – பலன் குறைவாக அல்லது தாமதமாக)` : ''

    // 1. the planet's people in this house
    const hr = HOUSE_REL[h]
    const same = hr && R.some((r) => sameRel(r, hr))
    if (same) add('rel', `${PN[p]} – ${R[0]} காரகன் – தன் காரக பாவமான ${h}-ம் பாவத்திலேயே: ${R[0]} விஷயம் வாழ்க்கையில் முக்கிய இடம் பெறும்${strength}.`, `${SRC_PLANET} + ${SRC_BHAVA}`)
    else add('rel', `${PN[p]} (${Rs}) ${h}-ம் பாவத்தில் (${BHAVA[h]}): ${REL_IN_HOUSE[h](Rs, A)}${strength}.`, `${SRC_PLANET} + ${SRC_BHAVA}`, { short: `${REL_IN_HOUSE[h](Rs, A)}.` })
    if (h === 12 || h === 8 || h === 6) add('rel', `${PN[p]} மறைவு ஸ்தானத்தில் (${h}) – ${R[0]} வழி ஆதரவு தேவையான நேரத்தில் கிடைப்பது சற்று கடினம்; நேரடியாக அணுகி உறவைப் பேணவும்.`, 'பொது விதி (6 / 8 / 12 மறைவு)')

    // 2. the house's person coloured by the planet
    if (hr && !same) {
      const q = h === 1 ? (SELF_QUALITY[p] ? `ஜாதகர் ${SELF_QUALITY[p]}` : `ஜாதகர் ${QUALITY[p]}`) : `${hr} ${[2, 5, 10, 11].includes(h) ? pl(QUALITY[p]) : QUALITY[p]}`
      add('house', `${h}-ம் பாவம் = ${hr}. அங்கு ${PN[p]} – ${q}.`, `${lessonSrc(p)} (கிரகம் நின்ற பாவ உறவின் தன்மை)`)
    }

    // 3. things / work / body
    add('thing', thingLine(p, h) && `${thingLine(p, h)}.`, `${SRC_PLANET} + ${SRC_BHAVA}`)

    // 4. star and its lord
    const sl = starLordOf(at)
    if (sl) {
      const slh = pos[sl]?.house
      const text = sl === p
        ? `${at.nakshatra} – ${PN[p]} சுயசாரம்: ${R[0]} வகைப் பலன்களை ${PN[p]} தானே முழுமையாகத் தருவார்.`
        : `${at.nakshatra} நட்சத்திரம் – சாரநாதன் ${PN[sl]}${slh ? ` (${slh}-ம் பாவம்)` : ''}: ${PN[p]} தரும் ${R[0]} வகைப் பலன்கள் ${PN[sl]} காரகமான ${relOf(sl, female)[0]} மூலமாகவும்${slh ? `, ${BHAVA[slh]} வழியாகவும்` : ''} நடக்கும்.`
      add('star', text, 'நட்சத்திர சாரம் (பொது விதி)')
    }
    const si = nakshatras.indexOf(at.nakshatra)
    if (si >= 0 && extra?.stars?.[si]) {
      const st = safe(extra.stars[si].items).filter((x) => x.length <= 22 && !STAR_SKIP.test(x)).slice(0, 6)
      if (st.length) add('star', `${at.nakshatra} நட்சத்திர காரகம் – ${PN[p]} பலனோடு தொடர்புடைய பொருள் / இடம்: ${st.join(', ')}.`, `${SRC_STAR} • பக்கம் ${extra.stars[si].page}`)
    }

    // 5. the lesson's own lines
    for (const r of LESSON_RULES) {
      if (r.p !== p) continue
      const hit = r.h != null ? (r.h === 'any' || r.h === h || (Array.isArray(r.h) && r.h.includes(h)))
        : r.with ? pos[r.with]?.sign === at.sign
          : r.star ? r.star.includes(sl) : false
      if (!hit) continue
      const t = typeof r.t === 'function' ? r.t(h) : r.t
      const lead = r.with ? `${PN[p]} + ${PN[r.with]} சேர்க்கை: ` : r.star ? `${PN[p]} ${PN[sl]} சாரத்தில்: ` : `${h}-ல் ${PN[p]}: `
      add('pdf', `${lead}${t}.`, lessonSrc(p))
    }
    return { planet: p, house: h, sign: at.sign, nakshatra: at.nakshatra, starLord: sl, dignity: dig, items }
  })

  // Planets together in one sign: their people meet in that house.
  const joins = []
  for (let i = 0; i < planets.length; i++) {
    for (let j = i + 1; j < planets.length; j++) {
      const a = planets[i]
      const b = planets[j]
      if (a.sign !== b.sign) continue
      const ra = relOf(a.planet, female)[0]
      const rb = relOf(b.planet, female)[0]
      const text = `${PN[a.planet]} (${ra}) + ${PN[b.planet]} (${rb}) ${a.house}-ம் பாவத்தில் சேர்க்கை: ${ra} – ${rb} இடையே நெருக்கமான தொடர்பு; ${BHAVA[a.house]} விஷயங்களில் இருவரும் சேர்ந்து பங்கு வகிப்பார்கள்.`
      if (keep(text)) joins.push({ kind: 'join', text, source: 'பொது விதி (கிரக சேர்க்கை)', planets: [a.planet, b.planet] })
    }
  }
  for (const j of joins) planets.find((x) => x.planet === j.planets[0])?.items.push(j)

  // Many planets in their own star: growth (lesson, Saturn chapter).
  const own = planets.filter((x) => x.starLord === x.planet).length
  const notes = []
  if (own >= 3) notes.push({ kind: 'pdf', text: `${own} கிரகங்கள் சுயசாரத்தில் – எந்த நிலையிலிருந்தும் ஜாதகர் நிச்சயம் வளர்ச்சி காண்பார்.`, source: lessonSrc('Saturn') })
  if (planets.some((x) => x.starLord === 'Mars' && x.planet !== 'Mars')) notes.push({ kind: 'pdf', text: 'செவ்வாய் நட்சத்திரத்தில் கிரகம் உள்ளது – சுப காரியங்கள் நிச்சயம் நடக்கும்.', source: lessonSrc('Mars') })
  if (planets.some((x) => x.starLord === 'Rahu' && x.planet !== 'Rahu')) notes.push({ kind: 'pdf', text: 'ராகு நட்சத்திரத்தில் கிரகம் உள்ளது – ஜாதகருக்கு வளர்ச்சி தரும் அமைப்பு.', source: lessonSrc('Rahu') })

  const total = planets.reduce((n, x) => n + x.items.length, 0) + notes.length
  return { planets, notes, total, sources: [SRC_PLANET, SRC_LESSON, SRC_BHAVA, SRC_STAR] }
}
