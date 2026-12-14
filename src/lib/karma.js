// Rules from the PDF "திதி யோகம் கரணம் பூர்வ ஜென்ம கர்மா" (41 pages). `page` refers to that PDF.
//
// 1. முடக்கு (pages 1–9, 31): the star the Sun stands in at birth carries the past-birth karma.
//    It points to a முடக்கு ராசி; its lord is the முடக்கு அதிபதி (நிவர்த்தி நாதன்).
// 2. திதி சூன்யம் (pages 12, 21–32): every birth tithi makes some signs "empty"; their lords
//    and the planets in those lords' stars do not give good results.
// 3. யோகி / அவயோகி / உபயோகி, வைநாசிக நட்சத்திரம் (pages 10–12).
// 4. ஆரோகணம் / அவரோகணம் (page 10).
// 5. Remedy temples (page 22) and the tithi tables (pages 17–20, 33–41).

import { DASA_ORDER, SIGN_LORDS } from './tables.js'
import { NITHYA_DEVIS, deviForTithi } from './nithya.js'

export const KARMA_SOURCE = 'திதி யோகம் கரணம் பூர்வ ஜென்ம கர்மா (பயிற்சிக் குறிப்பு)'

const NAK_SPAN = 360 / 27
const mod = (n, m) => ((n % m) + m) % m
const nakOf = (lon) => Math.floor(lon / NAK_SPAN) % 27
const nakLord = (nak) => DASA_ORDER[nak % 9]
const houseFrom = (from, sign) => mod(sign - from, 12) + 1
const SEVEN = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']
const ALL = [...SEVEN, 'Rahu', 'Ketu']

// ---------------------------------------------------------------- முடக்கு

/**
 * முடக்கு ராசி for each star of the Sun (page 3 table, page 31 chart).
 * Count from the Sun's star to மூலம்; that many stars from பூராடம் is the pointing star (குறிகாட்டும்
 * நட்சத்திரம்), and its sign is the முடக்கு ராசி. Stars that span two signs use the sign the table gives.
 */
const MUDAKKU_SIGN = [4, 4, 3, 3, 2, 2, 1, 1, 0, 0, 0, 11, 11, 10, 10, 9, 9, 8, 8, 8, 7, 7, 6, 6, 5, 5, 4]
export const pointingStar = (sunNak) => mod(37 - sunNak, 27)

/** What the முடக்கு ராசி does, by its house from Lagna (pages 5–8). `cause` is the past-birth reason (page 5). */
export const MUDAKKU_HOUSE = {
  1: { page: 5, text: 'ஜாதகர் தனக்குத்தானே எதிரியாவார்; அடுத்தவர் சொல் கேட்காமல் சண்டை சச்சரவுகளை விலைகொடுத்து வாங்குவார்; தானே தன்னைக் கெடுத்துக் கொள்வார்.',
    cause: 'குலதெய்வ சாபம் – முன்னோர்கள் குலதெய்வ வழிபாட்டைச் சரியாகச் செய்யாததால் வந்த வினை.' },
  2: { page: 6, text: 'திக்கித் திக்கிப் பேசுவார், வாக்கு தவறுவார்; பணத்தை ஊதாரித்தனமாகச் செலவு செய்வார்; சுயநலத்திற்காகக் குடும்பத்தினரை வசப்படுத்தித் தன் காரியத்தைச் செய்துகொள்வார்.' },
  3: { page: 6, text: 'பிறந்தவுடன் வெகு தொலைவில் செல்வார் – பிறக்க ஒரு ஊர், பிழைக்க ஒரு ஊர்; காடு, மலை, மூலிகை, காய் கனிகள் சார்ந்த தொழிலில் ஜீவனம் நடத்துவார்.' },
  4: { page: 6, text: 'வாழ்நாள் முழுவதும் சொந்த இல்லம் அமைவது கடினம்; இருந்தாலும் அனுபவிக்க இயலாது. தாயின் சொத்து இருந்தாலும் அதைக் காக்க முடியாது.' },
  5: { page: 6, text: 'விலங்குகள் மூலம் வரக்கூடிய தொழில்கள் (தோல், இறைச்சி, எலும்பு சார்ந்த தொழில்கள்) அமையும்.',
    cause: 'முன்னோர்கள் அரசு சம்பந்தப்பட்ட சொத்துகளை அபகரித்தது, குரு / அரசு குடும்பத்திற்குச் செய்த துரோகம், முறையற்ற உறவுகள் – இவற்றால் வந்த தோஷம்.' },
  6: { page: 6, text: 'வாழ்க்கை முழுவதும் தொடர் பிரச்சனைகள், தொடர் உடல் உபாதைகள்; அடிக்கடி சிகிச்சை (உள் / வெளி கட்டிகள்) – விபத்துகளில் கவனம் தேவை.' },
  7: { page: 7, text: 'ஏலச்சீட்டு, பண்டு, ஃபைனான்ஸ், போலி ஆவணங்கள் போன்றவற்றில் சிக்கல்; கூட்டுத் தொழிலில் ஏமாற்றம் – இவருடன் பார்ட்னர் தொழில் ஆகாது. திருமண வாழ்க்கை சிறக்காது.' },
  8: { page: 7, text: 'வாழ்க்கையில் தேடல் (பணம், கல்வி, குடும்பம், குழந்தை) முடிவில்லாமல் தொடரும்; விரக்தி மனநிலை ஏற்படலாம் – மன நலனில் கவனமும் குடும்ப ஆதரவும் தேவை. 8ம் இட முடக்கும் 5ம் இட முடக்கும் உள்ளவர்களைத் திருமணத்தில் இணைக்கக் கூடாது.' },
  9: { page: 7, text: 'நல்லவர் போல் நடிப்பார்; தந்தையுடன் பகை; மது, போதைப் பொருள் போன்ற தீய பழக்கங்கள் சார்ந்த தொடர்புகள் வரலாம் – கவனம் தேவை.',
    cause: 'முன்னோர்கள் பிள்ளை இல்லாதவரின் சொத்தை அபகரித்தது.' },
  10: { page: 7, text: 'உறவுமுறை தோஷம் – தொழில் ஸ்தானம் பெரிதும் பாதிப்படையும். பத்தாமிடத்தை நிவர்த்தி செய்துவிட்டால் தொழில் சிறக்கும்.',
    cause: 'முன்னோர்கள் பங்காளிகள் அல்லது தாயாதிகள் சொத்தை அபகரித்தது.' },
  11: { page: 8, text: 'உழைத்துக்கொண்டே இருப்பார், பலன் பிறருக்கு; பத்து இருபது வருடம் ஒரே இடத்தில் வேலை. பிறருக்குப் பணம் வாங்கிக் கொடுத்தால் இவருக்கும் வாங்கியவருக்கும் பாதிப்பு – யாருக்கும் பணம் வாங்கிக் கொடுக்கக் கூடாது.',
    cause: 'நண்பனின் மனைவி, சகோதரனின் மனைவி போன்ற தாய்க்கு நிகரான பெண்களுக்குச் செய்த துரோகம்.' },
  12: { page: 8, text: 'காடு மலைகளில் அலைச்சல், பரதேசி போல் திரிதல்; நோய் நொடிகள், கடன் கேட்கும் நிலை. இவர்களை முன்னிறுத்தி எந்த ஒரு காரியத்தையும் செய்யக்கூடாது.' },
}

/** Houses that get the past-birth cause; only with பஞ்ச மகா புருஷ பாதக தோஷம் (page 5). */
export const MUDAKKU_SEVERE = [1, 5, 9, 10, 11]

export const MUDAKKU_TIPS = [
  'அரிசி, உப்பு வெள்ளிக்கிழமைகளில் வாங்கி வைக்கவும்.',
  'சிவப்பு மிளகாய், கடலை / துவரம் / பாசிப் பருப்பு, கொத்தமல்லி விதை, பயறு வகைகளை வெள்ளிக்கிழமைகளில் வறுக்கக் கூடாது.',
  'இரவில் பால், தயிர், உப்பு, கடுகு – இவற்றைக் கடன் கொடுக்கவும் கூடாது, கடன் கேட்கவும் கூடாது.',
]

// ---------------------------------------------------------------- planet relations

// Natural friendships (standard), used for "பகை வீடு".
const ENEMIES = {
  Sun: ['Venus', 'Saturn'], Moon: [], Mars: ['Mercury'], Mercury: ['Moon'],
  Jupiter: ['Mercury', 'Venus'], Venus: ['Sun', 'Moon'], Saturn: ['Sun', 'Moon', 'Mars'],
}
export const isEnemySign = (planet, sign) => (ENEMIES[planet] || []).includes(SIGN_LORDS[sign])

// Special aspects (houses counted from the planet); everyone aspects the 7th.
const ASPECTS = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10], Rahu: [5, 7, 9], Ketu: [5, 7, 9] }
export const aspects = (planet, fromSign, toSign) => (ASPECTS[planet] || [7]).includes(houseFrom(fromSign, toSign))

export const EXALT = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6, Rahu: 1, Ketu: 7 }

// ---------------------------------------------------------------- திதி சூன்யம்

// Tithi number 1..14 (either paksha), 15 = பௌர்ணமி, 30 = அமாவாசை.
export const tithiNumber = (t) => (t === 14 ? 15 : t === 29 ? 30 : (t % 15) + 1)

/**
 * திதி சூன்ய ராசிகள் (page 23 table, checked with pages 27–30; page 22 for பௌர்ணமி / அமாவாசை).
 * Page 23 prints 11, 10 for துவாதசி; the text on page 29 and the table on page 32 give துலாம், மகரம்.
 */
const SOONYA_SIGNS = {
  1: [6, 9], 2: [8, 11], 3: [4, 9], 4: [10, 1], 5: [2, 5], 6: [0, 4], 7: [3, 8], 8: [2, 5], 9: [4, 7],
  10: [4, 7], 11: [8, 11], 12: [6, 9], 13: [1, 4], 14: [2, 5, 8, 11], 15: [4], 30: [3],
}
// The sign that works by paksha (page 32 TSR/TSA table, page 24): வளர்பிறை the first, தேய்பிறை the second.
const SOONYA_SHUKLA = { 1: [6], 2: [8], 3: [4], 4: [1], 5: [2], 6: [0], 7: [3], 8: [2], 9: [4], 10: [4], 11: [8], 12: [6], 13: [1], 14: [2, 5], 15: [4] }
const SOONYA_KRISHNA = { 1: [9], 2: [11], 3: [9], 4: [10], 5: [5], 6: [4], 7: [8], 8: [5], 9: [7], 10: [7], 11: [11], 12: [9], 13: [4], 14: [8, 11], 30: [3] }

/** All 30 tithis: n 1–14 with வளர்பிறை / தேய்பிறை signs, then பௌர்ணமி and அமாவாசை (for the check table). */
export const soonyaTable = () => [
  ...Array.from({ length: 14 }, (_, i) => ({ n: i + 1, shukla: SOONYA_SHUKLA[i + 1], krishna: SOONYA_KRISHNA[i + 1] })),
  { n: 15, shukla: SOONYA_SHUKLA[15], krishna: null },
  { n: 30, shukla: null, krishna: SOONYA_KRISHNA[30] },
]

/** திதி நித்ய தேவி (page 32; names as in the Thithi devathai slides): வளர்பிறை in order, தேய்பிறை in reverse. */
export const nithyaDevi = (t) => NITHYA_DEVIS[deviForTithi(t)].name

/** What each birth tithi's சூன்யம் spoils (pages 27–30, 22, 24). `houses` are Kala Purusha houses. */
export const TITHI_SOONYA_TEXT = {
  1: { page: '27–28', text: 'குடும்பத்தின் மூலம் தொழில் பாதிக்கும்: நல்ல தொழில் செய்துகொண்டிருப்பார்; திருமணமான பிறகு தொழிலில் பாதிப்பு ஏற்பட்டுத் தொழில் செய்ய இயலாத நிலை வரலாம்.' },
  2: { page: '28', text: 'குரு பாதிப்படைவார்; தந்தையின் அயன சயன சுகம் பாதிக்கும்; தந்தை – மகன் இடையே நம்பிக்கைக் குறைவு.' },
  3: { page: '28', text: 'சூரியனும் சனியும் பாதிப்படைவார்கள்; பூர்வீகத்தை நம்பித் தொழிலை விட்டுவிடுவார்கள்.' },
  4: { page: '28', text: 'சுக்கிரனும் சனியும் பாதிப்படைவார்கள்; குடும்பத்திற்காக நல்லது செய்வார்கள், குடும்பத்திற்காகவே உழைப்பார்கள் – ஆனால் பலன் இருக்காது.' },
  5: { page: '28', text: 'புதன் பாதிப்படைவார்; சகோதரர்கள், கம்யூனிகேஷன், வெளித் தொடர்புகள், வீரியம் – இவை பாதிப்படையும்.' },
  6: { page: '28', text: 'செவ்வாய், சூரியன் பாதிப்படைவார்கள்; புத்திர பாக்கியத்தில் தடை. ஆண், பெண் இருவரும் சஷ்டியில் பிறந்தவர்களானால் திருமணத்தில் குழந்தை பாக்கியம் குறையும்.' },
  7: { page: '28', text: 'சந்திரனும் குருவும் பாதிப்படைவார்கள்; தாய் தந்தையைப் பிரிந்து இருக்கும் சூழல் ஏற்படலாம்.' },
  8: { page: '28–29', text: 'புதன் பாதிப்படைவார்; எதிர்ப்புகளை எதிர்கொண்டு வெற்றி அடைவார். தேய்பிறை அஷ்டமி பூர்வ ஜென்ம பாவத்தைப் போக்கும்; வளர்பிறை அஷ்டமி நியாயமான வேண்டுதலை நடத்திக் கொடுக்கும்.' },
  9: { page: '29', text: 'சூரியன், செவ்வாய் பாதிப்படைவார்கள்; தந்தைக்கு இறுதிக் கடன் செய்ய இயலாத சூழல்; தாத்தா பாட்டன் சொத்துகளை அனுபவிக்க முடியாது; பூர்வீகத்தில் இருக்க மாட்டார்கள்.' },
  10: { page: '29', text: 'சூரியன், செவ்வாய் பாதிப்படைவார்கள்; தந்தைக்கு இறுதிக் கடன் செய்ய இயலாத சூழல்; தாத்தா பாட்டன் சொத்துகளை அனுபவிக்க முடியாது; பூர்வீகத்தில் இருக்க மாட்டார்கள்.' },
  11: { page: '29', text: 'குரு பாதிப்படைவார்; தந்தையால் ஏமாற்றம் வரலாம்; குரு ஸ்தானத்தில் இருக்கும் ஒருவர் இவரை வழி நடத்துவார்.' },
  12: { page: '29', text: 'சுக்கிரனும் சனியும் பாதிப்படைவார்கள்; தொழில் மூலம் குடும்பம் பாதிக்கும், கணவன் மனைவி ஒற்றுமை குறையும்; மனைவியைத் தொழிலில் பார்ட்னராக இணைக்கக் கூடாது.' },
  13: { page: '29', text: 'சுக்கிரனும் சூரியனும் பாதிப்படைவார்கள்; தந்தை சொத்து ஜாதகருக்கு வராது; உடல் நலத்தில் கவனம் தேவை; குடும்ப உறுப்பினர்கள், பிள்ளைகளால் மனவருத்தம்; தாய் தந்தையாலும் பயன் குறைவு.' },
  14: { page: '24, 29–30', text: 'புதனும் குருவும் பாதிப்படைவார்கள்; நான்கு உபய ராசிகளும் பாதிக்கும். மிகக் கடுமையான திதி – இத்திதியில் சுப காரியம் எதுவும் செய்யக்கூடாது. உறவினர்கள் செய்யும் தவறுக்காக இவர்கள் மாட்டிக்கொள்வார்கள்; பிள்ளைகள் நலனில் கூடுதல் கவனமும் பரிகாரமும் தேவை.' },
  15: { page: '22', text: 'பௌர்ணமிக்குத் திதி சூன்யம் சிம்மம் (சூரியன்).' },
  30: { page: '21–22', text: 'அமாவாசைக்குத் திதி சூன்யம் கடகம் (சந்திரன்). அமாவாசை அன்று முன்னோர்களுக்குத் தர்ப்பணம் கொடுப்பது முக்கியம்.' },
}

// ---------------------------------------------------------------- remedies (page 22)

/** திதி தோஷ நிவர்த்தி ஸ்தலம்: [அதிதேவதை, ஸ்தலம்] by tithi number; 15 = பௌர்ணமி / அமாவாசை. */
export const TEMPLE_SHUKLA = [null,
  ['துர்க்கை', 'பட்டீஸ்வரம் துர்க்கை'], ['விஸ்வதேவன்', 'திருவைகாவூர் சிவன்'], ['சந்திரன்', 'திங்களூர்'],
  ['விக்னேஷ்வரர்', 'பிள்ளையார்பட்டி'], ['தேவேந்திரன்', 'பெண்ணாடம், விருத்தாச்சலம்'], ['முருகன்', 'திருச்செந்தூர்'],
  ['சூரியன்', 'சூரியனார்கோவில்'], ['லட்சுமி', 'தேவூர் மகாலட்சுமி'], ['சரஸ்வதி', 'கூத்தனூர்'],
  ['வீரபத்திரன்', 'மகாமகம் வீரபத்திரர், கும்பகோணம்'], ['பார்வதி', 'மதுரை மீனாட்சி'], ['விஷ்ணு', 'சாரங்கபாணி, கும்பகோணம்'],
  ['பிரம்மா', 'திருக்கண்டியூர்'], ['ருத்ரன்', 'திருப்புவனம் சரபேஸ்வரர்'], ['வருணன்', 'மகேந்திரபள்ளி சிவன், சீர்காழி'],
]
export const TEMPLE_KRISHNA = [null,
  ['குபேரன்', 'திருக்காட்டுப்பள்ளி அக்னீஸ்வரர்'], ['வாயு', 'காளஹஸ்தி'], ['அக்னி', 'திருவண்ணாமலை'],
  ['சுக்கிரன்', 'கஞ்சனூர்'], ['குரு', 'ஆலங்குடி தெட்சணாமூர்த்தி'], ['செவ்வாய்', 'வைத்தீஸ்வரன்கோவில் அங்காரகன்'],
  ['முனிவர்', 'திருக்கானூர் கரும்பீஸ்வரர்'], ['ஆதிசேஷன்', 'ஸ்ரீரங்கம் ரங்கநாதர்'], ['எமன்', 'ஸ்ரீவாஞ்சியம் எமன்'],
  ['குரு', 'திட்டை ராஜகுரு'], ['சனி', 'திருநள்ளாறு சனிபகவான்'], ['சுக்கிரன்', 'திருவெள்ளியங்குடி வல்வில்ராமர்'],
  ['நந்தி', 'திருமழபாடி நந்தீஸ்வரர்'], ['மகேஸ்வரன்', 'கங்கைகொண்ட சோழபுரம்'], ['சதாசிவன்', 'இராமேஸ்வரம்'],
]
/** Temple for the star in which the திதி சூன்யாதிபதி stands (page 22). */
export const STAR_TEMPLE = [
  'நெஞ்சமாகூடல் சிவன் விகர்த்தநாதர் (கரூர் அருகில்)', 'உறையூர் சிவன் (திருச்சி)', 'எட்டுக்குடி முருகன்', 'திருப்பதி வெங்கடாசலபதி',
  'திருக்கோகர்ணம் சிவன் (புதுக்கோட்டை)', 'ஆவுடையார்கோவில் சிவன்', 'நாச்சியார்கோவில் பெருமாள் (கும்பகோணம்)',
  'திருநெல்வேலி – தூத்துக்குடி வழி பெருமாள் கோவில்', 'பேரையூர் சிவன் (புதுக்கோட்டை, பொன்னமராவதி)', 'வேலூர் (திருப்பத்தூர்) சிவன்',
  'ஸ்ரீவில்லிபுத்தூர் ஆண்டாள்', 'மூலனூர் சிவன் (தாராபுரம் அருகில்)', 'உத்தமர்கோவில் (திருச்சி)', 'சிங்கக்குடி / கண்ணமங்கலம் (வேலூர் அருகில்)',
  'திருக்கோஷ்டியூர் பெருமாள்', 'திருச்செந்தூர்', 'சூரக்குடி (காரைக்குடி அருகில்)', 'திருமயம் பெருமாள்', 'மதுரை முக்குறுணி விநாயகர்',
  'இடையாட்டு மங்கலம் (நாகூர் அருகில்)', 'சாரங்கபாணி பெருமாள் (கும்பகோணம்)', 'நாதன்கோவில் (பட்டீஸ்வரம்)', 'திருமோகூர் (108 திவ்ய தேசம்)',
  'காரியப்பட்டி வைத்தியநாதசுவாமி (அருப்புக்கோட்டை – மதுரை)', 'திருப்புனவாசல் சிவன் (சித்தன்னவாசல், புதுக்கோட்டை)',
  'ஊத்துமலை முருகன் (சேலம்)', 'திருக்காட்டுப்பள்ளி அக்னீஸ்வரர் (தஞ்சாவூர்)',
]

// ---------------------------------------------------------------- birth tithi / weekday (pages 33, 37)

/** Tithis a person should avoid, by birth tithi number (page 33). 15 = பௌர்ணமி / அமாவாசை. */
export const AVOID_TITHIS = {
  1: [4, 8, 14], 2: [5, 9, 1], 3: [6, 10, 2], 4: [7, 11, 3], 5: [8, 12, 4], 6: [9, 13, 5], 7: [10, 14, 6],
  8: [11, 1, 7], 9: [12, 2, 8], 10: [13, 3, 9], 11: [14, 4, 10], 12: [1, 5, 11], 13: [2, 6, 12], 14: [3, 7, 13], 15: [3, 7, 13],
}

/** பிறந்த திதி பலன் (page 37), by tithi number; 15 பௌர்ணமி, 30 அமாவாசை. */
export const TITHI_NATURE = {
  1: 'செல்வம் படைத்தவர், அறிவாளி.', 2: 'நேர்மையாளர், மற்றவர்களால் பாராட்டப்படுபவர்.', 3: 'தானங்கள் செய்பவர், அழகானவர், பணம் சேர்ப்பவர்.',
  4: 'பணத்தில் நாட்டம் உள்ளவர், அலைந்து பொருள் சேர்ப்பவர்.', 5: 'நியாயமானவர், தெய்வ நம்பிக்கை உள்ளவர்.', 6: 'உணர்ச்சி வசப்படுபவர், ஆசைப்படுபவர், உடல் நலத்தில் கவனம் தேவை.',
  7: 'நேர்மையாளர், பரோபகாரி.', 8: 'செல்வாக்கு, வசீகரம் உடையவர்; உடல் நலத்தில் கவனம் தேவை.', 9: 'தனிமையில் இனிமை காண்பவர், மரியாதைக்குரியவர்.',
  10: 'நியாயமானவர், யாருக்கும் கட்டுப்படாதவர்.', 11: 'செல்வ வளம், அழகான தோற்றம், நல்ல எண்ணம்.', 12: 'கம்பீரமானவர், தெளிவான எண்ணம் உடையவர்.',
  13: 'வசதி இருந்தாலும் மற்றவர்களை அனுசரித்துப் போகாதவர்.', 14: 'எதிர்மறை சிந்தனைகளைக் கட்டுப்படுத்த வேண்டியவர்.',
  15: 'நல்ல சிந்தனை, மற்றவர்க்கு அறிவுரை வழங்குபவர்.', 30: 'ரகசியம் காப்பவர், செய்யும் தொழிலில் நுட்பம் இருக்கும்.',
}
/** பிறந்த கிழமை பலன் (page 37), Sunday first. */
export const WEEKDAY_NATURE = [
  'வசதி படைத்தவர், அழகான தோற்றம் உடையவர், அடுத்தவர் சொல்லுக்குக் கவலைப்படாதவர்.',
  'கொடை மனப்பான்மையும் தீர்க்கமான சிந்தனையும் உள்ளவர், நடுத்தரமானவர்; ஆரோக்கியத்தில் கவனம் தேவை.',
  'கோபம், வேகம் அதிகம் உள்ளவர்; வாக்குவாதங்களைத் தவிர்க்க வேண்டும்; சிவந்த நிறம்.',
  'புத்திசாலி, படித்தவர், இளமையான தோற்றம் உள்ளவர், கடவுள் நம்பிக்கை உள்ளவர்.',
  'சாந்த குணம் உள்ளவர், பண்பாளர், வித்தைகள் கற்பவர், பெரியவர்களை மதிப்பவர்.',
  'அழகான தோற்றம், பணம் படைத்தவர், எப்போதும் சந்தோஷமாக இருக்க நினைப்பவர்.',
  'நிதானப் போக்கு உடையவர், நியாயமான முறையில் நடக்க முயற்சிப்பவர்.',
]

// ---------------------------------------------------------------- tithi guide for a day (pages 17–20, 30, 33–41)

/** [அதிதேவதை, ஏற்ற காரியங்கள்] by tithi number (pages 18–20, 33–35). */
export const TITHI_DAY = {
  1: ['அக்னி', 'வாஸ்து காரியங்கள், திருமணம், அக்னி சம்பந்தமான காரியங்கள், மதச் சடங்குகள்.'],
  2: ['பிரம்மன்', 'அரசு காரியங்கள் ஆரம்பிக்கலாம்; திருமணம், ஆடை அணிமணிகள் அணிதல், விரதம், தேவதை பிரதிஷ்டை, கட்டட அடிக்கல் நாட்டுதல், ஸ்திரமான காரியங்கள்.'],
  3: ['கௌரி (பராசக்தி)', 'குழந்தைக்கு முதல் அன்னம், சங்கீதம் கற்கத் தொடங்குதல், சீமந்தம், சிற்ப காரியங்கள், அழகுக் கலை – சகல சுப காரியங்களுக்கும் உகந்தது.'],
  4: ['எமதருமன், விநாயகர்', 'எதிரிகளை வெல்ல, நெருப்பு சம்பந்தமான காரியங்கள். சங்கடஹர சதுர்த்தியில் விநாயகர் வழிபாடு கேது தோஷம் நீக்கும்.'],
  5: ['நாக தேவதைகள்', 'எல்லா சுப காரியங்களும், சீமந்தம், மருந்து உட்கொள்ளல், ஆபரேஷன். நாக பிரதிஷ்டை செய்து வழிபட நாக தோஷம் விலகும்.'],
  6: ['கார்த்திகேயன் (முருகன்)', 'சிற்ப, வாஸ்து காரியங்கள், ஆபரணம் தயாரித்தல், வாகனம் வாங்குதல், புதிய நண்பர்கள், புதிய பதவி ஏற்றல். சஷ்டி விரதம் சத்புத்திர பாக்கியம் தரும்.'],
  7: ['சூரியன்', 'பயணம், வாகனம் வாங்குதல், வீடு / தொழில் இடமாற்றம், திருமணம், சங்கீத வாத்தியங்கள், ஆடை அணிமணிகள்.'],
  8: ['சிவன் (ருத்ரன்)', 'பாதுகாப்பு நடவடிக்கைகள், தளவாடம் வாங்குதல், நடனம் பயிலுதல்.'],
  9: ['அம்பிகை', 'சத்ரு பயம் நீக்கும் திதி; கெட்ட விஷயங்களை அழிப்பதற்கான செயல்களைத் துவக்கலாம்.'],
  10: ['எமதருமன்', 'எல்லா சுப காரியங்கள், மதச் சடங்குகள், ஆன்மிகப் பணிகள், பயணம், கிரகப்பிரவேசம், வாகனம் பழகுதல், அரசு காரியங்கள்.'],
  11: ['ருத்ரன்', 'விரதம், திருமணம், புண்ணுக்குச் சிகிச்சை, சிற்ப காரியம், தெய்வ காரியங்கள்.'],
  12: ['விஷ்ணு', 'மதச் சடங்குகள்.'],
  13: ['சிவன்', 'சிவ வழிபாடு விசேஷம்; பயணம், புத்தாடை, தெய்வ காரியங்கள், புதிய நண்பர்கள் – எதிர்ப்புகள் விலகும்.'],
  14: ['காளி', 'ஆயுதங்கள் உருவாக்குதல், மந்திரம் பயிலுதல்.'],
  15: ['பராசக்தி', 'ஹோமம், சிற்ப, மங்கல காரியங்கள், விரதம்.'],
  30: ['சிவன், சக்தி', 'பித்ருக்களுக்குத் தர்ப்பணம், வழிபாடு, தான – தர்ம காரியங்கள், இயந்திரப் பணிகள்.'],
}
/** [கடவுள், செய்யக் கூடியவை, கூடாதவை] by paksha (pages 38–39). */
export const PAKSHA_DO = {
  shukla: {
    1: ['குபேரன் / பிரம்மா', 'தொழிலைப் பெருக்க', 'அனைத்து சுப காரியங்கள்'], 2: ['விஸ்வதேவன்', 'மங்கலப் பொருட்கள் வாங்க', 'வம்பு, வழக்குகள்'],
    3: ['சிவன் / பார்வதி', 'மனைகள் தொடங்க', 'வழக்குகள்'], 4: ['விநாயகர்', 'எதிர் தரப்பினை வெல்ல', 'அனைத்து சுப காரியங்கள்'],
    5: ['திரிபுர சுந்தரி', 'அனைத்து சுப காரியங்கள்', ''], 6: ['முருகன்', 'நிலம், நகை வாங்க', ''], 7: ['சூரியன்', 'திருமணம் (சுபம்)', ''],
    8: ['துர்கை', 'பித்ருக்களை வணங்க', 'அனைத்து சுப காரியங்கள்'], 9: ['சரஸ்வதி', 'எதிரிகளை வெல்ல', 'விழாக்கள், பயணம்'],
    10: ['வீரபத்திரன்', 'அனைத்து சுப காரியங்கள்', ''], 11: ['விஷ்ணு', 'திருமணம் / விரதம்', ''], 12: ['விஷ்ணு', 'தொழில் வளம், தானம்', ''],
    13: ['சிவன் / காமதேவன்', 'கலைகள் ஆரம்பிக்க', ''], 14: ['ருத்ரன்', 'கடவுளைத் தொழ', 'அனைத்து சுப காரியங்கள்'],
    15: ['மூன்று தேவிகள்', 'மூன்று தேவிகளைத் தொழ, தியானம்', ''],
  },
  krishna: {
    1: ['துர்கை', 'மருத்துவம், வளர்ச்சிப் பணி', 'அனைத்து சுப காரியங்கள்'], 2: ['வாயு', 'வீடு கட்ட, யாத்திரை செல்ல', ''],
    3: ['அக்னி', 'வீடு கட்ட, கலைகள் சம்பந்தப் பணி', ''], 4: ['விநாயகர்', 'தடைகள் நீங்க', 'அனைத்து சுப காரியங்கள்'],
    5: ['நாக தேவர்', 'புனித யாத்திரை செல்ல', ''], 6: ['செவ்வாய்', 'நிலப் பிரச்சனை தீர்க்க, மருந்து கொள்ள', ''],
    7: ['இந்திரன்', 'தடைகள் விலக', 'ஆண்டு விழாக்கள்'], 8: ['கால பைரவர்', '', 'அனைத்து சுப காரியங்கள்'],
    9: ['துர்கை, யமன்', 'எதிர்காலத் திட்டம் வகுக்க', ''], 10: ['குரு பகவான்', 'சுப காரியங்கள், பெரியவர்கள் தரிசனம்', ''],
    11: ['விஷ்ணு', 'தங்க நகைகள் வாங்க', ''], 12: ['சுக்கிரன்', 'பொருள், உணவு தானம் செய்ய', ''], 13: ['நந்தி தேவன்', 'யோகா, ஜபம் செய்ய', ''],
    14: ['ருத்ரன்', 'எதிர்காலத் திட்டம் வகுக்க', 'அனைத்து சுப காரியங்கள்'], 30: ['காளி', 'தவம் செய்ய, உணவு அளிக்க', 'திருமணம், புதியன தொடங்குதல்'],
  },
}
/** Farming work by tithi (page 36): [வளர்பிறை, தேய்பிறை]; 15 for both பௌர்ணமி and அமாவாசை. */
export const FARMING = {
  1: ['நீர்விடுதல், களையெடுத்தல்', 'உரமிடுதல், உழுதல்'], 2: ['விதை ஊறவைத்தல், மண் வளப்படுத்துதல்', 'தோட்டம் சீர்செய்தல், கிழங்கு பயிரிடல்'],
  3: ['பூக்கள், பழவகைகள் பயிரிடல்', 'அறுவடை, நடவு மாற்றுதல்'], 4: ['பாசனங்கள், கால்வாய் சீரமைத்தல்', 'மக்கும் உரம் தயாரித்தல், மருந்து தெளித்தல்'],
  5: ['பஞ்சகவ்வியம் தயாரித்தல், உரமிடுதல்', 'மண் வளப்படுத்துதல், ரசாயன மண்ணை இயற்கை மண்ணாக்குதல்'], 6: ['விதை விதைத்தல், பஞ்சகவ்வியம் இடுதல்', 'அறுவடை, மண் வளப்படுத்துதல்'],
  7: ['தானியம் பயிரிடுதல், பூக்கள் / கிழங்குகளுக்கு உரமிடுதல்', 'களை எடுத்தல், தானியப் பயிர்களுக்கு உரமிடுதல், உழுதல்'], 8: ['கடலை, பருப்பு வகைகள் பயிரிடுதல்', 'செடிகளைச் சீராக்குதல்'],
  9: ['சாம்பல், எரு போன்ற உரங்கள் இடுதல்', 'பூக்கள், பழவகைகள் பயிரிடல்'], 10: ['தசகவ்வியம் தயாரித்தல், பதியம் போடுதல், தானியம்', 'பயிரிடுதல், பூக்கள் / கிழங்குகளுக்கு உரமிடுதல்'],
  11: ['கிழங்கு வகை பயிரிடுதல், உழுதல்', 'விதை விதைத்தல், பஞ்சகவ்வியம் இடுதல்'], 12: ['மக்கும் உரம் தயாரித்தல்', 'மருந்து தெளித்தல், தோட்டப் பயிர்களுக்கு உரமிடுதல்'],
  13: ['அறுவடை, நடவு மாற்றுதல்', 'வேளாண் கருவிகள் சீரமைத்தல்'], 14: ['அறுவடை', 'தானியங்கள் பயிரிடல்'], 15: ['விவசாயப் பணிகளைத் தவிர்க்கவும்', 'விவசாயப் பணிகளைத் தவிர்க்கவும்'],
}
/** வைத்தியம் செய்ய (page 41): u = உத்தமம், m = மத்திமம், a = அதமம். 15 பௌர்ணமி, 30 அமாவாசை. */
export const MEDICAL = { 1: 'a', 2: 'u', 3: 'm', 4: 'u', 5: 'u', 6: 'a', 7: 'u', 8: 'u', 9: 'a', 10: 'u', 11: 'a', 12: 'm', 13: 'm', 14: 'a', 15: 'm', 30: 'a' }
export const MEDICAL_TEXT = { u: 'உத்தமம்', m: 'மத்திமம்', a: 'அதமம்' }
/** நந்தா, பத்ரா, ஜெயா, ரிக்தா, பூர்ணா and the weekday that suits each (page 40). */
const TITHI_GROUPS = [['நந்தா', 5], ['பத்ரா', 3], ['ஜெயா', 4], ['ரிக்தா', 6], ['பூர்ணா', 4]]
/** Tithis with no auspicious work (page 30): 4, 8, 9, 14, பௌர்ணமி, அமாவாசை. */
const NO_SUBHA = [4, 8, 9, 14, 15, 30]
/** Specially good tithis (page 20). */
const SPECIAL_SHUKLA = [2, 3, 5, 7, 10, 11, 12, 13]
const SPECIAL_KRISHNA = [2, 3, 5]

/**
 * Tithi guide for a day: `day` is { tithi 0..29, weekday 0..6, yoga 0..26, monthStart } from panchangOnDate.
 * `birthTithi` (0..29) marks the tithis the native should avoid (page 33).
 */
export function tithiGuide(day, birthTithi) {
  const n = tithiNumber(day.tithi)
  const shukla = day.tithi < 15
  const key = n === 30 ? 30 : n
  const [groupName, groupDay] = TITHI_GROUPS[((n === 30 ? 15 : n) - 1) % 5]
  const birthN = birthTithi == null ? null : tithiNumber(birthTithi)
  const avoid = birthN == null ? [] : AVOID_TITHIS[birthN === 30 ? 15 : birthN]
  const tharpanam = []
  if (n === 30) tharpanam.push('அமாவாசை')
  if (day.monthStart) tharpanam.push('தமிழ் மாதப் பிறப்பு')
  if (day.yoga === 16) tharpanam.push('வியதீபாத யோகம்')
  if (day.yoga === 26) tharpanam.push('வைதிருதி யோகம்')
  return {
    n, shukla,
    day: TITHI_DAY[key],
    paksha: (shukla ? PAKSHA_DO.shukla : PAKSHA_DO.krishna)[key] || (shukla ? PAKSHA_DO.shukla[15] : PAKSHA_DO.krishna[30]),
    farming: FARMING[n > 14 ? 15 : n][shukla ? 0 : 1],
    medical: MEDICAL[key],
    group: groupName, groupDay, groupDayMatch: day.weekday === groupDay,
    noSubha: NO_SUBHA.includes(key),
    special: (shukla ? SPECIAL_SHUKLA : SPECIAL_KRISHNA).includes(n),
    likeShukla: !shukla && n <= 5, // தேய்பிறை பஞ்சமி வரை வளர்பிறை போல் பலன் (page 18)
    avoidForNative: n <= 14 && avoid.includes(n),
    tharpanam,
  }
}

// ---------------------------------------------------------------- main analysis

const PAGE = { mudakku: '2–9, 31', soonya: '12, 22–32', yogi: '10–12', aroha: '10', remedy: '22' }
export { PAGE as KARMA_PAGES }

/** Everything this PDF says about a chart. Needs Sun and Moon longitudes, so automatic charts only. */
export function karmaAnalysis(chart) {
  const pos = chart.positions
  const P = chart.panchang
  if (!P || !pos?.Sun?.longitude) return null
  const asc = chart.ascSign
  const signOf = (p) => pos[p].sign
  const nakOfP = (p) => nakOf(pos[p].longitude)
  const lordOfHouse = (h) => SIGN_LORDS[mod(asc + h - 1, 12)]

  // --- முடக்கு
  const sunNak = nakOfP('Sun')
  const mSign = MUDAKKU_SIGN[sunNak]
  const mLord = SIGN_LORDS[mSign]
  const mHouse = houseFrom(asc, mSign)
  const fromSun = houseFrom(signOf('Sun'), signOf(mLord))
  const strength = fromSun === 2 ? { pct: 100, note: 'சூரியனுக்கு 2ம் இடத்தில் முடக்கு அதிபதி – முடக்கு முழுமையாக (100%) வேலை செய்யும்.' }
    : [3, 6, 8, 12].includes(fromSun) ? { pct: 50, note: `சூரியனுக்கு ${fromSun}ம் இடத்தில் முடக்கு அதிபதி – தீர்க்கமான ஆயுள் உண்டு; முடக்கு 50% மட்டுமே வேலை செய்யும்.` }
      : [1, 4, 5, 7, 9, 10].includes(fromSun) ? { pct: 75, note: `சூரியனுக்கு ${fromSun === 1 ? 'உடன் (1ம் இடம்)' : fromSun + 'ம் இடம்'} – கேந்திர / திரிகோணத்தில் முடக்கு அதிபதி; முதன்மையாக 75% வேலை செய்யும்.` }
        : { pct: null, note: `சூரியனுக்கு ${fromSun}ம் இடத்தில் முடக்கு அதிபதி – நூலில் தனி அளவு குறிப்பிடப்படவில்லை.` }

  // Planets in the stars of the முடக்கு அதிபதி: lords of 1, 5, 9 there = 1st-grade harm; 1, 4, 7, 10 = 2nd grade (page 9).
  const inLordStars = ALL.filter((p) => p !== mLord && nakLord(nakOfP(p)) === mLord)
  const lords159 = [1, 5, 9].map(lordOfHouse)
  const lordsKendra = [1, 4, 7, 10].map(lordOfHouse)
  const grade1 = inLordStars.filter((p) => lords159.includes(p))
  const grade2 = inLordStars.filter((p) => !grade1.includes(p) && lordsKendra.includes(p))
  const conjunct = ALL.filter((p) => p !== mLord && signOf(p) === signOf(mLord))
  const inMudakku = ALL.filter((p) => signOf(p) === mSign)
  const aspects8 = aspects(mLord, signOf(mLord), mod(asc + 7, 12))
  const navExalted = pos[mLord].navamsaSign === EXALT[mLord]
  const kumbhaGood = ['Rahu', 'Ketu', 'Sun', 'Mars', 'Saturn'].filter((p) => signOf(p) === 10)

  // --- யோகி / அவயோகி
  const yogiPoint = mod(pos.Sun.longitude + pos.Moon.longitude + 93 + 1 / 3, 360)
  const yogiNak = nakOf(yogiPoint)
  const yogi = nakLord(yogiNak)
  const sahayogi = SIGN_LORDS[Math.floor(yogiPoint / 30)]
  // அவயோகி புள்ளி = யோகி புள்ளி + 186°40' (= சூரியன் + சந்திரன் + 280°): யோகி நட்சத்திரத்துக்கு நேர் எதிர் (15வது) நட்சத்திரம்.
  const avayogiPoint = mod(yogiPoint + 186 + 2 / 3, 360)
  const avayogiNak = nakOf(avayogiPoint)
  const avayogi = nakLord(avayogiNak)
  const upayogi = DASA_ORDER[mod(DASA_ORDER.indexOf(yogi) + 3, 9)]
  const inYogiStars = ALL.filter((p) => nakLord(nakOfP(p)) === yogi)
  const inUpayogiStars = ALL.filter((p) => nakLord(nakOfP(p)) === upayogi)
  const avayogiOwnStar = nakLord(nakOfP(avayogi)) === avayogi
  // A planet in the yogi's stars that joins or aspects the முடக்கு அதிபதி removes the முடக்கு (page 12).
  const nivarthi = inYogiStars.filter((p) => p !== mLord && (signOf(p) === signOf(mLord) || aspects(p, signOf(p), signOf(mLord))))

  // --- திதி சூன்யம்
  const tn = tithiNumber(P.tithi)
  const shukla = P.tithi < 15
  // ஈசன் மைய PDF: each paksha tithi has its own soonya sign(s); the generic pair is kept as allSigns.
  const allSigns = SOONYA_SIGNS[tn]
  const primary = (shukla ? SOONYA_SHUKLA : SOONYA_KRISHNA)[tn] || allSigns
  const sSigns = primary
  const sLords = [...new Set(sSigns.map((s) => SIGN_LORDS[s]))]
  const primaryLord = SIGN_LORDS[primary[0]]
  const inSoonyaStars = ALL.filter((p) => sLords.includes(nakLord(nakOfP(p))))
  const lordPlaces = sLords.map((l) => {
    const h = houseFrom(asc, signOf(l))
    const dusthana = [3, 6, 8, 12].includes(h)
    return { lord: l, house: h, sign: signOf(l), dusthana, rajaYoga: dusthana && isEnemySign(l, signOf(l)) }
  })

  // --- ஆரோகணம் / அவரோகணம் (page 10)
  // ஆரோகணம்: moving from the நீச்ச sign towards the உச்ச sign; அவரோகணம்: the other half.
  const direction = (p, sign) => {
    const fromEx = houseFrom(EXALT[p], sign)
    return fromEx === 1 ? 'exalt' : fromEx === 7 ? 'debil' : fromEx > 7 ? 'up' : 'down'
  }
  const aroha = SEVEN.map((p) => {
    const fromDeb = houseFrom(mod(EXALT[p] + 6, 12), signOf(p))
    const fromEx = houseFrom(EXALT[p], signOf(p))
    return {
      planet: p, rasi: direction(p, signOf(p)), navamsa: direction(p, pos[p].navamsaSign), fromDeb, fromEx,
      good: [4, 5, 7].includes(fromDeb) || [3, 6, 8].includes(fromEx),
    }
  })

  // --- dates
  const birth = chart.utc ? new Date(chart.utc) : null
  const female = chart.gender === 'female'
  const conception = birth ? new Date(+birth - (female ? 253 : 242) * 86400000) : null

  return {
    mudakku: {
      sunNak, pointing: pointingStar(sunNak), sign: mSign, lord: mLord, house: mHouse,
      houseInfo: MUDAKKU_HOUSE[mHouse], severe: MUDAKKU_SEVERE.includes(mHouse),
      lordHouse: houseFrom(asc, signOf(mLord)), fromSun, strength,
      inLordStars, grade1, grade2, conjunct, inMudakku, aspects8, navExalted, kumbhaGood,
      goodTransit: [mod(mSign + 4, 12), mod(mSign + 8, 12)], // Tamil month index = Sun's sign
      dasaLords: [mLord, ...inMudakku.filter((p) => p !== mLord)],
      nivarthi,
    },
    soonya: {
      tithi: P.tithi, n: tn, shukla, signs: sSigns, allSigns, primary, lords: sLords, primaryLord,
      houses: sSigns.map((s) => ({ sign: s, kp: s + 1, house: houseFrom(asc, s) })),
      text: TITHI_SOONYA_TEXT[tn], inSoonyaStars, lordPlaces, nithya: nithyaDevi(P.tithi),
      lordStar: nakOfP(primaryLord),
    },
    yogi: {
      point: yogiPoint, nak: yogiNak, yogi, sahayogi, avayogiPoint, avayogiNak, avayogi, upayogi,
      inYogiStars, inUpayogiStars, avayogiOwnStar,
      vainasika: mod(P.nakshatra + 21, 27), pada88: mod(P.nakshatra * 4 + P.pada + 87, 108),
    },
    aroha,
    remedy: {
      temple: shukla ? TEMPLE_SHUKLA[tn === 15 ? 15 : tn] : TEMPLE_KRISHNA[tn === 30 ? 15 : tn],
      starTemple: STAR_TEMPLE[nakOfP(primaryLord)],
      when: shukla ? 'தேய்பிறை' : 'வளர்பிறை',
    },
    birth: {
      weekday: P.weekday, weekdayNature: WEEKDAY_NATURE[P.weekday], tithiNature: TITHI_NATURE[tn],
      avoid: AVOID_TITHIS[tn === 30 ? 15 : tn], conception, female,
    },
  }
}
