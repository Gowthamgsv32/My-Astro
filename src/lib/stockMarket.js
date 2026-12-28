import { currentPeriod } from './dasa.js'
import { kpLords } from './kpSub.js'
// பங்குச் சந்தை ஜோதிடம் – user-supplied research PDFs (paraphrased; no names, no case-study birth data).
//  • துறை → காரக கிரகங்கள்; அந்தக் கிரகங்களின் ராசிகள் / நட்சத்திரங்கள் வழியே
//    சந்திரன் (இன்ட்ராடே), சூரியன் (குறுகிய காலம் ~13 நாள்), குரு (நீண்ட காலம் ~3 மாதம்) செல்லும்போது
//    சுபர் தொடர்பு = வாங்கும் போக்கு, பாபர் தொடர்பு = விற்கும் போக்கு.
//  • ஹோரை விதிகள், தொடக்க மணி (9:15 மும்பை) ஜாதகத்தின் 12 பாவ – துறைகள், கட்டைவிரல் விதிகள்,
//    மோசமான வர்த்தக நாட்கள், நஷ்ட ஜாதக அமைப்புகள் (7 விதிகள்).
// Price-level tools in the research (Gann dates, square of nine, MCL levels) need live prices and are left out.

const mod = (x, m = 12) => ((x % m) + m) % m
export const MUMBAI = { lat: 18.9388, lon: 72.8354, timeZone: 'Asia/Kolkata' }
export const OPEN_TIME = '09:15'
export const CLOSE_TIME = '15:30'

const SIGN_LORD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter']
const NAK_LORD = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury']
export const nakLord = (n) => NAK_LORD[n % 9]
// Signs a karaka "owns" for this method (Rahu / Ketu by exaltation, outer planets by modern rulership).
const OWN_SIGNS = { Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5], Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10], Rahu: [1], Ketu: [7], Uranus: [10], Neptune: [11], Pluto: [7] }
export const OUTER_TA = { Uranus: 'யுரேனஸ்', Neptune: 'நெப்டியூன்', Pluto: 'புளூட்டோ' }

export const BENEFIC = ['Jupiter', 'Venus', 'Mercury']
export const MALEFIC = ['Saturn', 'Mars', 'Rahu', 'Ketu', 'Sun']
export const TREND_PLANET = { Rahu: 1, Jupiter: 1, Saturn: -1, Mars: -1 } // others neutral
export const TREND_HOUSE = { 1: 1, 3: 1, 6: 1, 10: 1, 11: 1, 5: -1, 8: -1, 12: -1, 2: 0, 9: 0 } // 2, 9 = பக்கவாட்டு

/** 30 துறைகள் → காரக கிரகங்கள். */
export const SECTORS = [
  ['விவசாயம் & வேளாண் தொழில்', ['Mercury', 'Venus', 'Saturn']],
  ['ஆட்டோமொபைல்', ['Mars', 'Ketu']],
  ['விமானப் போக்குவரத்து', ['Mercury', 'Uranus']],
  ['வங்கி & நிதி', ['Jupiter', 'Mercury', 'Venus']],
  ['மூலதனப் பொருட்கள் (Capital goods)', ['Mars']],
  ['சிமெண்ட்', ['Mars', 'Saturn', 'Rahu']],
  ['கச்சா எண்ணெய் & எரிவாயு', ['Moon', 'Mars', 'Saturn', 'Uranus', 'Neptune']],
  ['உண்ணக்கூடிய எண்ணெய்', ['Jupiter', 'Moon']],
  ['கல்வி', ['Mercury']],
  ['வாசனை எண்ணெய் & திரவியங்கள்', ['Venus']],
  ['ஏற்றுமதி', ['Jupiter', 'Neptune']],
  ['FMCG (நுகர்வோர் பொருட்கள்)', ['Jupiter', 'Mercury', 'Venus']],
  ['ரத்தினங்கள் & நகைகள்', ['Jupiter', 'Venus']],
  ['சுகாதாரப் பராமரிப்பு (Healthcare)', ['Mars', 'Neptune', 'Pluto', 'Ketu']],
  ['விருந்தோம்பல் / ஹோட்டல்', ['Venus']],
  ['உள்கட்டமைப்பு (Infra)', ['Mars', 'Saturn', 'Rahu', 'Ketu']],
  ['தகவல் தொழில்நுட்பம் (IT)', ['Mercury', 'Ketu']],
  ['தோல் & காலணி', ['Saturn', 'Ketu']],
  ['ஊடகம் & பொழுதுபோக்கு', ['Mercury', 'Venus', 'Sun', 'Rahu']],
  ['உலோகம் (Metals)', ['Mars', 'Moon', 'Saturn', 'Rahu', 'Uranus', 'Pluto']],
  ['வண்ணப்பூச்சு (Paints)', ['Venus']],
  ['மருந்து (Pharma)', ['Mars', 'Neptune', 'Pluto', 'Ketu']],
  ['மின்சாரம் (Power)', ['Sun', 'Rahu', 'Ketu', 'Uranus', 'Pluto']],
  ['வெளியீடு / பதிப்பகம்', ['Mercury']],
  ['ரியல் எஸ்டேட்', ['Mars', 'Saturn', 'Rahu', 'Ketu']],
  ['கப்பல் (Shipping)', ['Moon', 'Jupiter', 'Neptune']],
  ['சர்க்கரை', ['Venus']],
  ['தொலைத்தொடர்பு (Telecom)', ['Rahu', 'Mercury', 'Uranus']],
  ['ஜவுளி (Textiles)', ['Jupiter', 'Mercury', 'Venus']],
  ['பயணம் & சுற்றுலா', ['Mercury', 'Venus']],
].map(([name, karakas]) => {
  const signs = [...new Set(karakas.flatMap((k) => OWN_SIGNS[k] || []))].sort((a, b) => a - b)
  const naks = Array.from({ length: 27 }, (_, n) => n).filter((n) => karakas.includes(nakLord(n)))
  return { name, karakas, signs, naks }
})

/** கிரகம் → துறைகள் (சுருக்கம்). */
export const PLANET_SECTORS = {
  Sun: 'மின்சாரம், ஊடகம், அணுசக்தி, அரசு பொதுத்துறை (PSU); தங்கம், செம்பு, வெண்கலம், கோதுமை',
  Moon: 'பெட்ரோலியம், கப்பல், எண்ணெய் & எரிவாயு; பால், குளிர்பானம், வெள்ளி, அலுமினியம், முத்து, அரிசி',
  Mars: 'சுகாதாரம், மூலதனப் பொருட்கள், வாகனம், மருந்து, சிமெண்ட், உள்கட்டமைப்பு, எஃகு, உலோகம்; செம்பு, மசாலா',
  Mercury: 'தொலைத்தொடர்பு, FMCG, ஜவுளி, IT, கல்வி, வங்கி & நிதி, காப்பீடு, ஏற்றுமதி, விமானம்; பருத்தி, காகிதம்',
  Jupiter: 'வங்கி & நிதி, காப்பீடு, நகைகள், எண்ணெய், FMCG, ஜவுளி, கப்பல், ஏற்றுமதி; தங்கம், உணவு தானியம்',
  Venus: 'வைரம், நகைகள், ஃபேஷன், ஊடகம், ஹோட்டல், சுற்றுலா, FMCG, வங்கி, ஆடைகள், சர்க்கரை, விவசாயம்; வெள்ளி',
  Saturn: 'சிமெண்ட், உள்கட்டமைப்பு, இரும்பு & எஃகு, தோல், கச்சா எண்ணெய், நிலக்கரி, சுரங்கம், உலோகம், ரியல் எஸ்டேட்',
  Rahu: 'ஊடகம், தொலைத்தொடர்பு, மின்சாரம், மின்னணு, ரியல் எஸ்டேட், உள்கட்டமைப்பு, சிமெண்ட், உலோகம்',
  Ketu: 'மின்சாரம், IT, தோல், கச்சா எண்ணெய், எரிவாயு, மருந்து, நிலக்கரி, ரியல் எஸ்டேட், வாகனம்',
}

/** NIFTY 50 (ஆய்வு காலப் பட்டியல் – இப்போதைய பட்டியல் வேறுபடலாம்): [நிறுவனம், துறை, கிரகங்கள்]. */
export const NIFTY50 = [
  ['ADANIPORTS', 'துறைமுகம்', 'Saturn Mercury'], ['ASIANPAINT', 'கெமிக்கல்', 'Mars Neptune'], ['AXISBANK', 'தனியார் வங்கி', 'Jupiter Mercury'],
  ['BAJAJ-AUTO', 'ஆட்டோமொபைல்', 'Mars Venus'], ['BAJAJFINSV', 'நிதி', 'Jupiter Mercury Saturn'], ['BAJFINANCE', 'நிதி', 'Jupiter Mercury'],
  ['BHARTIARTL', 'தொலைத்தொடர்பு', 'Mercury Moon'], ['BPCL', 'எண்ணெய்', 'Saturn Moon'], ['CIPLA', 'மருந்து', 'Rahu Sun'],
  ['COALINDIA', 'சுரங்கம்', 'Saturn'], ['DRREDDY', 'மருந்து', 'Rahu Sun'], ['EICHERMOT', 'ஆட்டோமொபைல்', 'Mars Venus'],
  ['GAIL', 'எரிவாயு', 'Ketu'], ['GRASIM', 'ஆடை / ஆபரணம்', 'Venus Moon'], ['HCLTECH', 'IT', 'Mercury Venus'],
  ['HDFC', 'கட்டுமானம் / வீட்டுக்கடன்', 'Mars Saturn'], ['HDFCBANK', 'தனியார் வங்கி', 'Jupiter Mercury'], ['HEROMOTOCO', 'ஆட்டோமொபைல்', 'Mars Venus'],
  ['HINDALCO', 'உலோகம்', 'Moon'], ['HINDPETRO', 'எண்ணெய்', 'Saturn Moon'], ['HINDUNILVR', 'FMCG', 'Venus Moon'],
  ['IBULHSGFIN', 'நிதி', 'Jupiter Mercury Saturn'], ['ICICIBANK', 'தனியார் வங்கி', 'Jupiter Mercury'], ['INDUSINDBK', 'தனியார் வங்கி', 'Jupiter Mercury'],
  ['INFRATEL', 'தொலைத்தொடர்பு', 'Mercury Moon'], ['INFY', 'IT', 'Mercury Venus'], ['IOC', 'எண்ணெய்', 'Saturn Moon'],
  ['ITC', 'FMCG', 'Venus Moon'], ['KOTAKBANK', 'தனியார் வங்கி', 'Jupiter Mercury'], ['LT', 'கட்டுமானம்', 'Mars Saturn'],
  ['LUPIN', 'மருந்து', 'Rahu Sun'], ['M&M', 'ஆட்டோமொபைல்', 'Mars Venus'], ['MARUTI', 'ஆட்டோமொபைல்', 'Mars Venus'],
  ['NTPC', 'மின்சாரம் / எரிபொருள்', 'Saturn Moon'], ['ONGC', 'எண்ணெய் & எரிவாயு', 'Ketu'], ['POWERGRID', 'மின்சாரம்', 'Mars Mercury'],
  ['RELIANCE', 'பல்துறை', 'Sun'], ['SBIN', 'அரசு வங்கி', 'Jupiter Sun'], ['SUNPHARMA', 'மருந்து', 'Rahu Sun'],
  ['TATAMOTORS', 'ஆட்டோமொபைல்', 'Mars Venus'], ['TATASTEEL', 'உலோகம்', 'Saturn Uranus'], ['TCS', 'IT', 'Mercury Venus'],
  ['TECHM', 'IT', 'Mercury Venus'], ['TITAN', 'நகை / ஆபரணம்', 'Venus Moon'], ['ULTRACEMCO', 'சிமெண்ட்', 'Moon'],
  ['UPL', 'கெமிக்கல்', 'Mars Neptune'], ['VEDL', 'சுரங்கம்', 'Saturn'], ['WIPRO', 'IT', 'Mercury Venus'],
  ['YESBANK', 'தனியார் வங்கி', 'Jupiter Mercury'], ['ZEEL', 'ஊடகம்', 'Mercury Moon'],
].map(([co, sector, pl]) => ({ co, sector, planets: pl.split(' ') }))

export const MARKET_PLANETS = [
  ['பங்குச் சந்தை (Stocks)', 'புதன் + குரு'], ['கமாடிட்டி', 'புதன் + சந்திரன்'], ['அந்நியச் செலாவணி (Forex)', 'புதன் + சுக்கிரன்'],
]
export const COMMODITY = [
  ['தங்கம்', 'குரு'], ['வெள்ளி', 'சுக்கிரன்'], ['செம்பு', 'சூரியன்'], ['அலுமினியம்', 'சந்திரன்'], ['கலப்பு உலோகம் (Alloy)', 'செவ்வாய்'],
  ['மெர்குரி உலோகம்', 'புதன்'], ['இரும்பு & எஃகு', 'சனி'], ['துத்தநாகம் / நிக்கல்', 'ராகு'], ['ஈயம் (Lead)', 'கேது'],
  ['பருத்தி, அரிசி', 'சந்திரன்'], ['கோதுமை', 'சூரியன்'], ['சோளம், மஞ்சள்', 'செவ்வாய்'], ['தானியங்கள், பருப்பு', 'புதன்'],
  ['பழங்கள், பழச்சாறு', 'குரு'], ['மசாலா, சர்க்கரை', 'சுக்கிரன் (+ சந்திரன்)'], ['எண்ணெய் வித்துகள்', 'சனி'], ['வெங்காயம்', 'ராகு'], ['பூண்டு', 'கேது'],
  ['பெட்ரோலியம்', 'சனி'], ['கச்சா எண்ணெய்', 'ராகு'], ['இயற்கை எரிவாயு', 'கேது'], ['விவசாயப் பொருட்கள்', 'சனி + செவ்வாய்'], ['எரிசக்தி', 'செவ்வாய் + சூரியன்'],
]

/** தொடக்க மணி (9:15) ஜாதகத்தின் பாவம் → துறைகள். */
export const HOUSE_SECTORS = [
  'பொதுத்துறை நிறுவனங்கள் (PSU), மின்சாரம்',
  'FMCG, வங்கி, நிதி, காப்பீடு, நகைகள், தங்கம், உண்ணும் எண்ணெய், உணவு தானியம், குளிர்பானம்',
  'இணையம், தொலைத்தொடர்பு, மொபைல், ஊடகம், பதிப்பகம், செய்தித்தாள், IT, ஆட்டோமொபைல்',
  'விவசாயம், கச்சா எண்ணெய் & எரிவாயு, சிமெண்ட், உலோகம், இரும்பு & எஃகு, ரியல் எஸ்டேட், சுரங்கம், உள்கட்டமைப்பு',
  'பொழுதுபோக்கு, பொம்மைகள், கைவினை, கல்வி, காப்பீடு, நிதி, வங்கி, முதலீடு',
  'சுகாதாரம், மருத்துவமனை, மருந்துகள், பரிசோதனை மையங்கள், மூலதனப் பொருட்கள்',
  'வெளிநாட்டு வர்த்தகம், ஏற்றுமதி',
  'சுகாதாரம், நோயறிதல் மையங்கள், மருத்துவமனை, மருந்து',
  'வெளிநாட்டு வர்த்தகம், ஏற்றுமதி, விமானம், கப்பல், சுற்றுலா',
  'மின்சாரம், அணுசக்தி, மூலதனப் பொருட்கள்',
  'முதலீடு, வங்கி, நிதி, காப்பீடு',
  'விருந்தோம்பல், ஹோட்டல், சுகாதாரப் பாதுகாப்பு, மருத்துவமனை, காலணி',
]

/** ஹோரை விதிகள்: ஹோரை நாதன் சுபர் / நண்பரால் பார்க்கப்பட்டால் தொடக்கத்தில் வாங்குதல், பகைவரால் என்றால் விற்பனை. */
export const HORA_RULES = {
  Sun: { buy: ['Moon', 'Mars', 'Jupiter'], sell: ['Venus', 'Rahu', 'Saturn'], sectors: 'தங்கம், செம்பு, வெண்கலம், மின்சாரம் / சக்தி, ஊடகம்' },
  Moon: { buy: ['Sun', 'Jupiter'], sell: ['Rahu', 'Saturn'], sectors: 'கச்சா எண்ணெய், வெள்ளி, அலுமினியம், மிளகு, உண்ணும் எண்ணெய், எண்ணெய் & எரிவாயு, பெட்ரோலியம், கப்பல்' },
  Mars: { buy: ['Sun', 'Moon', 'Jupiter'], sell: ['Mercury', 'Rahu', 'Saturn'], sectors: 'செம்பு, எஃகு, உலோகம், மசாலா, மருந்து, சுகாதாரம், ஆட்டோமொபைல், கச்சா எண்ணெய், மூலதனப் பொருட்கள், சிமெண்ட், உள்கட்டமைப்பு' },
  Mercury: { buy: ['Sun', 'Venus'], sell: ['Moon', 'Mars'], sectors: 'தொலைத்தொடர்பு, FMCG, உணவு தானியம், பருத்தி, காகிதம், செய்தித்தாள், விவசாயப் பொருட்கள், காபி, ஜவுளி, ஏற்றுமதி, விமானம், IT, வங்கி & நிதி, ஊடகம், விளம்பரம், கல்வி, பதிப்பகம்' },
  Jupiter: { buy: ['Sun', 'Moon', 'Mars'], sell: ['Mercury', 'Venus', 'Rahu'], sectors: 'தங்கம், வெண்கலம், உணவு தானியம், கடுகு, FMCG, வங்கி & நிதி, காப்பீடு, உண்ணும் எண்ணெய், ஜவுளி, கப்பல், ஏற்றுமதி, ரத்தினம் & நகைகள்' },
  Venus: { buy: ['Mercury', 'Saturn'], sell: ['Sun', 'Moon', 'Mars'], sectors: 'வெள்ளி, செம்பு, வைரம், எண்ணெய், வாசனைத் திரவியம், நகைகள், ஹோட்டல், சுற்றுலா, ஊடகம் & பொழுதுபோக்கு, FMCG, நிதி, வங்கி, ஆடைகள், சர்க்கரை, விவசாயம்' },
  Saturn: { buy: ['Mercury', 'Venus', 'Rahu'], sell: ['Sun', 'Moon', 'Mars'], sectors: 'எண்ணெய் & எரிவாயு, சிமெண்ட், ரியல் எஸ்டேட், உள்கட்டமைப்பு, இரும்பு & எஃகு, உலோகம், சுரங்கம், நிலக்கரி, விவசாயப் பொருட்கள், தோல் & காலணி' },
}

const ASPECTS = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10], Rahu: [5, 7, 9], Ketu: [5, 7, 9] }
const PLANETS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu']

/** Planets joining (same sign) or aspecting (graha drishti) the sign of `target`. [{ planet, how }] */
export function influences(pos, target) {
  const ts = pos[target]?.sign
  if (!Number.isInteger(ts)) return []
  const out = []
  for (const p of PLANETS) {
    if (p === target || !pos[p]) continue
    const s = pos[p].sign
    if (s === ts) { out.push({ planet: p, how: 'சேர்க்கை' }); continue }
    const nth = mod(ts - s) + 1
    if ((ASPECTS[p] || [7]).includes(nth)) out.push({ planet: p, how: `${nth}-ம் பார்வை` })
  }
  return out
}

const BODY_LABEL = { Moon: 'இன்ட்ராடே (சந்திரன்)', Sun: 'குறுகிய காலம் ~13 நாள் (சூரியன்)', Jupiter: 'நீண்ட காலம் ~3 மாதம் (குரு)' }
export { BODY_LABEL }

/** For one timing body: which sectors it activates now and with what tone. */
export function sectorSignals(pos, body) {
  const b = pos[body]
  if (!b) return []
  const nak = Math.floor(b.longitude / (360 / 27)) % 27
  const inf = influences(pos, body)
  const ben = inf.filter((x) => BENEFIC.includes(x.planet))
  const mal = inf.filter((x) => MALEFIC.includes(x.planet))
  return SECTORS.map((s) => {
    const bySign = s.signs.includes(b.sign), byNak = s.naks.includes(nak)
    if (!bySign && !byNak) return null
    const tone = ben.length && !mal.length ? 'buy' : mal.length && !ben.length ? 'sell' : ben.length && mal.length ? 'mixed' : 'neutral'
    const karakaTouch = inf.filter((x) => s.karakas.includes(x.planet)).map((x) => x.planet)
    return { sector: s.name, karakas: s.karakas, bySign, byNak, tone, ben, mal, karakaTouch, strong: bySign && byNak }
  }).filter(Boolean)
    .sort((a, b) => (b.strong - a.strong) || (b.karakaTouch.length - a.karakaTouch.length))
}

/** தொடக்க மணி ஜாதகம்: பாவ வாரியாக கிரகங்கள், துறைகள், போக்கு. */
export function openingBell(chart) {
  const rows = HOUSE_SECTORS.map((sectors, i) => ({ house: i + 1, sectors, planets: [], houseTrend: TREND_HOUSE[i + 1] ?? null }))
  for (const p of PLANETS) {
    const h = chart.positions[p]?.house
    if (h) rows[h - 1].planets.push(p)
  }
  let up = 0, down = 0
  for (const r of rows) {
    for (const p of r.planets) {
      const t = (TREND_PLANET[p] || 0) + (r.houseTrend || 0)
      if (t > 0) up++
      else if (t < 0) down++
    }
  }
  const asc = chart.ascSign
  const badhakaHouse = asc % 3 === 0 ? 11 : asc % 3 === 1 ? 9 : 7
  const badhakaLord = SIGN_LORD[mod(asc + badhakaHouse - 1)]
  return { rows, up, down, badhakaHouse, badhakaLord }
}

/** கட்டைவிரல் விதிகள் (அன்றைய சந்தை மனநிலை). */
export function thumbRules(pos, weekday) {
  const WD = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']
  const nakOf = (p) => Math.floor(pos[p].longitude / (360 / 27)) % 27
  const mn = nakOf('Moon')
  const out = []
  const dayLord = WD[weekday], starLord = nakLord(mn)
  if (dayLord === starLord) out.push({ tone: 'buy', text: 'கிழமை அதிபதியும் சந்திரன் நின்ற நட்சத்திர அதிபதியும் ஒன்றே – சந்தை ஏற்றம் (பொதுவாக) காட்டும் நாள்.' })
  if ([3, 12, 21].includes(mn)) out.push({ tone: 'buy', text: 'சந்திரன் ரோகிணி / அஸ்தம் / திருவோணத்தில் (சந்திரனின் நட்சத்திரம்) – புல்லிஷ் நாள்.' })
  // நட்சத்திர பரிவர்த்தனை: சந்திர நட்சத்திர அதிபதி A, A நின்ற நட்சத்திர அதிபதி B; B-யும் A-வின் நட்சத்திரத்தில் இருந்தால்.
  const A = starLord
  if (pos[A] && A !== 'Moon') {
    const B = nakLord(nakOf(A))
    if (B !== A && pos[B] && nakLord(nakOf(B)) === A) out.push({ tone: 'neutral', text: `நட்சத்திர பரிவர்த்தனை (${A} ↔ ${B}) – அன்று சந்தையில் பெரிய தாக்கம் இல்லாத நடுநிலை நாள்.` })
  }
  return { dayLord, starLord, moonNak: mn, rules: out }
}

const COMBUST_ORB = { Mercury: 14, Jupiter: 11, Venus: 10, Mars: 17, Saturn: 15 }
/** முக்கிய கோசார நிகழ்வுகள் (வக்கிரம், அஸ்தங்கம்). */
export function keyTransits(pos) {
  const out = []
  for (const p of ['Jupiter', 'Mercury']) {
    if (pos[p]?.retro || pos[p]?.speed < 0) out.push({ p, text: 'வக்கிரம் – சந்தையில் திடீர் வீழ்ச்சி / குழப்பம் வர வாய்ப்பு; புதிய பெரிய முதலீட்டைத் தள்ளிப்போடலாம்.' })
    const d = Math.abs(mod(pos[p].longitude - pos.Sun.longitude, 360))
    if (Math.min(d, 360 - d) < COMBUST_ORB[p]) out.push({ p, text: 'அஸ்தங்கம் (சூரியனுக்கு அருகில்) – பலவீனம்; அது குறிக்கும் துறைகளில் கவனம்.' })
  }
  return out
}

/** ஜாதகருக்கு: நஷ்ட அமைப்புகள் (7 விதிகள்) + கூடுதல் அறிகுறிகள். */
export function lossRules(chart, cp) {
  const pos = chart.positions
  const asc = chart.ascSign
  const lordOf = (h) => SIGN_LORD[mod(asc + h - 1)]
  const dusthanaLords = [...new Set([6, 8, 12].map(lordOf))]
  const owns = (p, hs) => hs.some((h) => lordOf(h) === p)
  const nakOf = (p) => Math.floor(pos[p].longitude / (360 / 27)) % 27
  const disp = (p) => SIGN_LORD[pos[p].sign]
  const nl = (p) => nakLord(nakOf(p))
  const relates = (a, b) => influences(pos, a).some((x) => x.planet === b) || influences(pos, b).some((x) => x.planet === a)
  const NAT_MAL = ['Sun', 'Mars', 'Saturn', 'Rahu', 'Ketu']
  const viaLords = (p) => [...new Set([nl(p), disp(p)])]
  const P = (p) => ({ Venus: 'சுக்கிரன்', Jupiter: 'குரு', Moon: 'சந்திரன்' })[p]
  const rules = [
    { n: 1, text: 'சுக்கிரன் 6 / 8 / 12-ம் அதிபதியுடன் சேர்க்கை அல்லது பார்வைத் தொடர்பு', hit: dusthanaLords.some((l) => l !== 'Venus' && relates('Venus', l)) },
    ...['Venus', 'Jupiter', 'Moon'].map((p, i) => ({ n: 2 + i, text: `${P(p)} நின்ற நட்சத்திர அதிபதி அல்லது ராசி அதிபதி 6 / 8 / 12-க்கு அதிபதி`, hit: viaLords(p).some((l) => owns(l, [6, 8, 12])) })),
    ...['Venus', 'Jupiter', 'Moon'].map((p, i) => ({ n: 5 + i, text: `${P(p)} நின்ற நட்சத்திர அதிபதி அல்லது ராசி அதிபதி இயற்கைப் பாபர்`, hit: viaLords(p).some((l) => NAT_MAL.includes(l)) })),
  ]
  const extra = []
  for (const p of ['Jupiter', 'Mercury']) {
    if (pos[p]?.speed < 0) extra.push(`${p === 'Jupiter' ? 'குரு' : 'புதன்'} ஜனனத்தில் வக்கிரம்`)
    if (owns(p, [5, 8, 12])) extra.push(`${p === 'Jupiter' ? 'குரு' : 'புதன்'} 5 / 8 / 12-க்கு அதிபதி`)
  }
  const ll = lordOf(1)
  if ([5, 8, 12].includes(pos[ll]?.house)) extra.push('லக்னாதிபதி 5 / 8 / 12-ல்')
  if (cp?.dasa && owns(cp.dasa, [5, 8, 12])) extra.push('நடப்பு தசா நாதன் 5 / 8 / 12-க்கு அதிபதி')
  if (cp?.bhukti && owns(cp.bhukti, [5, 8, 12])) extra.push('நடப்பு புக்தி நாதன் 5 / 8 / 12-க்கு அதிபதி')
  if (chart.mandhi && chart.mandhi.sign === pos.Moon.sign) extra.push('சந்திரனுடன் மாந்தி')
  if (chart.mandhi && disp('Moon') === SIGN_LORD[chart.mandhi.sign]) extra.push('சந்திரனின் ராசி அதிபதியே மாந்தியின் ராசி அதிபதி')
  const count = rules.filter((r) => r.hit).length
  return { rules, count, extra }
}

/* ---------- V2.35: GitHub திட்டங்களிலிருந்து யோசனைகள் ---------- */

const KP_GOOD = [2, 6, 10, 11]
const KP_BAD = [5, 8, 9, 12]
const houseOfLon = (cusps, l) => {
  for (let i = 0; i < 12; i++) {
    const a = cusps[i], b = cusps[(i + 1) % 12]
    const span = mod(b - a, 360), off = mod(l - a, 360)
    if (off < span) return i + 1
  }
  return 1
}
const mod360 = (x) => ((x % 360) + 360) % 360

/**
 * KP காரகத்துவம் (சந்தை நேர நுட்பம்): ஒரு கிரகம் குறிக்கும் பாவங்கள் = அதன் நட்சத்திர அதிபதி நின்ற / ஆளும் பாவங்கள்
 * + தான் நின்ற / ஆளும் பாவங்கள் (ராகு / கேது: ராசி அதிபதியின் பாவங்களும்). Placidus முனைகள்.
 */
export function kpSignifies(planet, m) {
  const occ = (p) => houseOfLon(m.cusps, m.lons[p])
  const owns = (p) => m.cusps.map((c, i) => (SIGN_LORD[Math.floor(mod360(c) / 30)] === p ? i + 1 : 0)).filter(Boolean)
  const star = kpLords(m.lons[planet]).star
  const set = new Set([occ(star), ...owns(star), occ(planet), ...owns(planet)])
  if (planet === 'Rahu' || planet === 'Ketu') { const d = SIGN_LORD[Math.floor(m.lons[planet] / 30)]; set.add(occ(d)); owns(d).forEach((h) => set.add(h)) }
  return [...set].sort((a, b) => a - b)
}

/** லக்ன உப அதிபதி (100%), நட்சத்திர அதிபதி (60%), ராசி அதிபதி (30%) – 2, 6, 10, 11 நல்லது; 5, 8, 9, 12 தடை. */
export function kpMoment(m) {
  const L = kpLords(m.asc)
  const signLord = SIGN_LORD[Math.floor(m.asc / 30)]
  const part = (p, w) => {
    const h = kpSignifies(p, m)
    const good = h.filter((x) => KP_GOOD.includes(x)), bad = h.filter((x) => KP_BAD.includes(x))
    return { p, h, good, bad, score: w * (good.length - bad.length) }
  }
  const sub = part(L.sub, 1), star = part(L.star, 0.6), sign = part(signLord, 0.3)
  const score = sub.score + star.score + sign.score
  const reject = sub.bad.length > 0 && sub.good.length === 0
  const tone = reject || score < 0 ? 'sell' : score >= 1.5 ? 'buy' : 'neutral'
  return { sub, star, sign, score, reject, tone }
}

/** Moments → தொடர் பகுதிகள் (லக்ன உப அதிபதி மாறும் இடத்தில் பிரிவு). */
export function kpSegments(series) {
  const out = []
  for (const m of series) {
    const L = kpLords(m.asc)
    const key = L.star + L.sub + Math.floor(m.asc / 30)
    const last = out[out.length - 1]
    if (last && last.key === key) { last.end = m.t; continue }
    if (last) last.end = m.t
    out.push({ key, start: m.t, end: m.t, ascSign: Math.floor(m.asc / 30), ...kpMoment(m) })
  }
  return out
}

const BAD_YOGA = [0, 5, 8, 9, 12, 14, 16, 18, 26]
/** நாள் வடிகட்டி: விஷ்டி (பத்திரை) கரணம், தீய நித்திய யோகங்கள் → புதிய வர்த்தகம் தவிர்க்க. */
export function dayFilter(pn) {
  const out = []
  const k = pn.karana
  if (k > 0 && k < 57 && (k - 1) % 7 === 6) out.push('பத்திரை (விஷ்டி) கரணம் – புதிய வர்த்தகம் / பெரிய நுழைவு தவிர்க்க.')
  if (BAD_YOGA.includes(pn.yoga)) out.push('தீய நித்திய யோகம் – இழப்பு / தடை வாய்ப்பு; சிறிய அளவில் மட்டும்.')
  return out
}

const TARA = ['ஜன்ம', 'சம்பத்து', 'விபத்து', 'க்ஷேமம்', 'பிரத்யக்', 'சாதகம்', 'வதம் (நைதனம்)', 'மித்ரம்', 'பரம மித்ரம்']
/**
 * "இன்று வர்த்தகம் செய்யலாமா?" – ஜன்ம சந்திரனிலிருந்து கோசார சந்திரன் இருக்கும் இடம் (5 / 8 / 12 = வேண்டாம்;
 * 3, 6, 10, 11 = சாதகம்) + தாரா பலம் (விபத்து, பிரத்யக், வதம் = வேண்டாம்).
 */
export function tradeToday(chart, moonLon) {
  const natal = chart.positions.Moon
  const fromMoon = mod(Math.floor(moonLon / 30) - natal.sign) + 1
  const nakNow = Math.floor(moonLon / (360 / 27)) % 27
  const natalNak = Math.floor(natal.longitude / (360 / 27)) % 27
  const t = mod(nakNow - natalNak, 27) % 9
  const badH = [5, 8, 12].includes(fromMoon), goodH = [3, 6, 10, 11].includes(fromMoon)
  const badT = [2, 4, 6].includes(t), goodT = [1, 3, 5, 7, 8].includes(t)
  const tone = badH || badT ? (badH && badT ? 'sell' : 'mixed') : goodH && goodT ? 'buy' : 'neutral'
  return { fromMoon, t, tara: TARA[t], taraBad: badT, houseBad: badH, tone }
}

/* ---------- V2.36: நிறுவன ஜாதகம் (பட்டியலிட்ட / தொடங்கிய தேதி) ---------- */
const GROWTH = ['Jupiter', 'Venus', 'Mercury', 'Moon']
const STRAIN = ['Saturn', 'Rahu', 'Ketu', 'Mars']
const JUP_GOOD = [2, 5, 7, 9, 11], SAT_GOOD = [3, 6, 11], RAHU_GOOD = [3, 6, 10, 11]

/** தசா நாதன் ஜன்ம சந்திரனுக்கு (நேரம் தெரிந்தால் லக்னத்துக்கும்) எந்த இடம், இயல்பு → வளர்ச்சி / கவனம். */
export function lordTone(chart, p, timeKnown) {
  const fromMoon = mod(chart.positions[p].sign - chart.positions.Moon.sign) + 1
  const fromLagna = timeKnown ? chart.positions[p].house : null
  const dusthana = [6, 8, 12].includes(fromMoon) || (fromLagna && [6, 8, 12].includes(fromLagna))
  const wealth = [2, 10, 11].includes(fromMoon) || (fromLagna && [2, 10, 11].includes(fromLagna))
  let score = GROWTH.includes(p) ? 1 : STRAIN.includes(p) ? -1 : 0
  if (wealth) score += 1
  if (dusthana) score -= 1
  return { fromMoon, fromLagna, score, tone: score >= 1 ? 'buy' : score <= -1 ? 'sell' : 'neutral' }
}

/**
 * நிறுவன ஜாதக வாசிப்பு: நடப்பு தசா / புக்தி / அந்தரம் போக்கு, அடுத்த புக்திகள், இன்றைய குரு / சனி / ராகு கோசாரம்
 * (ஜன்ம சந்திரனிலிருந்து), துறைக் காரகர் தசா நாதனுடன் பொருந்துகிறதா.
 */
export function companyReading(chart, transit, { timeKnown = false, karakas = [], at = new Date() } = {}) {
  const t = +at
  const cp = currentPeriod(chart.dasa, at)
  const upcoming = []
  for (const d of chart.dasa.dasas) for (const b of d.bhuktis) {
    if (Date.parse(b.end) <= t || upcoming.length >= 8) continue
    const a = lordTone(chart, d.lord, timeKnown), c = lordTone(chart, b.lord, timeKnown)
    const s = a.score + c.score
    upcoming.push({ dasa: d.lord, bhukti: b.lord, start: b.start, end: b.end, tone: s >= 1 ? 'buy' : s <= -1 ? 'sell' : 'neutral' })
  }
  const moonSign = chart.positions.Moon.sign
  const from = (p) => mod(transit[p].sign - moonSign) + 1
  const gochara = [
    { p: 'Jupiter', h: from('Jupiter'), good: JUP_GOOD.includes(from('Jupiter')) },
    { p: 'Saturn', h: from('Saturn'), good: SAT_GOOD.includes(from('Saturn')), sade: [12, 1, 2].includes(from('Saturn')), ashtama: from('Saturn') === 8 },
    { p: 'Rahu', h: from('Rahu'), good: RAHU_GOOD.includes(from('Rahu')) },
  ]
  const lords = cp ? [cp.dasa, cp.bhukti, cp.antara].filter(Boolean) : []
  const karakaMatch = karakas.filter((k) => lords.includes(k))
  return {
    cp, upcoming, gochara, karakaMatch,
    tones: cp ? { dasa: lordTone(chart, cp.dasa, timeKnown), bhukti: lordTone(chart, cp.bhukti, timeKnown), antara: cp.antara ? lordTone(chart, cp.antara, timeKnown) : null } : null,
    today: tradeToday(chart, transit.Moon.longitude),
  }
}
