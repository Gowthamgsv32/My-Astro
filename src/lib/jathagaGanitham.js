// ஜாதகக் கணிதம் – the tables a printed Tamil jathagam carries beyond the rasi / navamsa charts:
// varga (divisional) charts, ashtakavarga (பின்னம் + திருத்தியது), classical yogas, and the
// நாழிகை figures of the birth panchang. Standard Parashara rules; checked against a printed
// sample horoscope (Cancer lagna, 1913) for the varga signs and the ashtakavarga totals.
import { planets } from './astro.js'

const SEVEN = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']
const odd = (s) => s % 2 === 0 // மேஷம் (0) is an odd sign

/** Sign of a sidereal longitude in the D-n chart (n = 2, 3, 7, 9, 10, 12, 30). */
export function vargaSign(lon, n) {
  const s = Math.floor(lon / 30) % 12, d = lon - Math.floor(lon / 30) * 30
  switch (n) {
    case 1: return s
    case 2: return (d < 15) === odd(s) ? 4 : 3 // ஹோரை: ஒற்றை ராசி முதல் பாதி சிம்மம்
    case 3: return (s + 4 * Math.floor(d / 10)) % 12
    case 7: return (s + (odd(s) ? 0 : 6) + Math.floor(d / (30 / 7))) % 12
    case 9: return (Math.floor(lon / (10 / 3))) % 12
    case 10: return (s + (odd(s) ? 0 : 8) + Math.floor(d / 3)) % 12
    case 12: return (s + Math.floor(d / 2.5)) % 12
    case 30:
      // தமிழ் ஜாதகக் கணினி முறை (மாதிரி ஜாதகத்துடன் சரிபார்த்தது): ஒற்றை ராசியில் செவ்வாய் பாகம் விருச்சிகம்,
      // புதன் பாகம் கன்னி; இரட்டை ராசியில் செவ்வாய் மேஷம், புதன் மிதுனம் (பராசர அட்டவணையில் இவை மாறி வரும்)
      if (odd(s)) return d < 5 ? 7 : d < 10 ? 10 : d < 18 ? 8 : d < 25 ? 5 : 6
      return d < 5 ? 1 : d < 12 ? 2 : d < 20 ? 11 : d < 25 ? 9 : 0
    default: return null
  }
}

export const VARGAS = [
  [2, 'ஹோரை', 'D2', 'செல்வம், சொத்து'],
  [3, 'திரேக்காணம்', 'D3', 'உடன்பிறப்பு, தைரியம்'],
  [7, 'சப்தாம்சம்', 'D7', 'புத்திர பாக்கியம்'],
  [10, 'தசாம்சம்', 'D10', 'தொழில், பதவி'],
  [12, 'துவாதசாம்சம்', 'D12', 'பெற்றோர்'],
  [30, 'திரிம்சாம்சம்', 'D30', 'துன்பம், நோய், குணக் குறை'],
]

/** A chart-shaped object for one varga, so SouthIndianChart can draw it. */
export function vargaChart(chart, n) {
  const lonOf = (x) => (x?.lon ?? x?.longitude ?? (Number.isInteger(x?.sign) && x?.degree != null ? x.sign * 30 + x.degree : null))
  const asc = lonOf(chart.ascDetails)
  if (asc == null || planets.some((p) => lonOf(chart.positions[p]) == null)) return null
  const positions = Object.fromEntries(planets.map((p) => [p, { ...chart.positions[p], sign: vargaSign(lonOf(chart.positions[p]), n) }]))
  return { ascSign: vargaSign(asc, n), positions }
}

// Ashtakavarga: benefic places counted from each contributor (7 planets + lagna), per planet.
const AV = {
  Sun: { Sun: [1, 2, 4, 7, 8, 9, 10, 11], Moon: [3, 6, 10, 11], Mars: [1, 2, 4, 7, 8, 9, 10, 11], Mercury: [3, 5, 6, 9, 10, 11, 12], Jupiter: [5, 6, 9, 11], Venus: [6, 7, 12], Saturn: [1, 2, 4, 7, 8, 9, 10, 11], Asc: [3, 4, 6, 10, 11, 12] },
  Moon: { Sun: [3, 6, 7, 8, 10, 11], Moon: [1, 3, 6, 7, 10, 11], Mars: [2, 3, 5, 6, 9, 10, 11], Mercury: [1, 3, 4, 5, 7, 8, 10, 11], Jupiter: [1, 4, 7, 8, 10, 11, 12], Venus: [3, 4, 5, 7, 9, 10, 11], Saturn: [3, 5, 6, 11], Asc: [3, 6, 10, 11] },
  Mars: { Sun: [3, 5, 6, 10, 11], Moon: [3, 6, 11], Mars: [1, 2, 4, 7, 8, 10, 11], Mercury: [3, 5, 6, 11], Jupiter: [6, 10, 11, 12], Venus: [6, 8, 11, 12], Saturn: [1, 4, 7, 8, 9, 10, 11], Asc: [1, 3, 6, 10, 11] },
  Mercury: { Sun: [5, 6, 9, 11, 12], Moon: [2, 4, 6, 8, 10, 11], Mars: [1, 2, 4, 7, 8, 9, 10, 11], Mercury: [1, 3, 5, 6, 9, 10, 11, 12], Jupiter: [6, 8, 11, 12], Venus: [1, 2, 3, 4, 5, 8, 9, 11], Saturn: [1, 2, 4, 7, 8, 9, 10, 11], Asc: [1, 2, 4, 6, 8, 10, 11] },
  Jupiter: { Sun: [1, 2, 3, 4, 7, 8, 9, 10, 11], Moon: [2, 5, 7, 9, 11], Mars: [1, 2, 4, 7, 8, 10, 11], Mercury: [1, 2, 4, 5, 6, 9, 10, 11], Jupiter: [1, 2, 3, 4, 7, 8, 10, 11], Venus: [2, 5, 6, 9, 10, 11], Saturn: [3, 5, 6, 12], Asc: [1, 2, 4, 5, 6, 7, 9, 10, 11] },
  Venus: { Sun: [8, 11, 12], Moon: [1, 2, 3, 4, 5, 8, 9, 11, 12], Mars: [3, 5, 6, 9, 11, 12], Mercury: [3, 5, 6, 9, 11], Jupiter: [5, 8, 9, 10, 11], Venus: [1, 2, 3, 4, 5, 8, 9, 10, 11], Saturn: [3, 4, 5, 8, 9, 10, 11], Asc: [1, 2, 3, 4, 5, 8, 9, 11] },
  Saturn: { Sun: [1, 2, 4, 7, 8, 10, 11], Moon: [3, 6, 11], Mars: [3, 5, 6, 10, 11, 12], Mercury: [6, 8, 9, 10, 11, 12], Jupiter: [5, 6, 11, 12], Venus: [6, 11, 12], Saturn: [3, 5, 6, 11], Asc: [1, 3, 4, 6, 10, 11] },
}

/** Binna ashtakavarga: { Sun: [12 counts by sign], …, sarva: [12] }. */
export function ashtakavarga(chart) {
  const from = { Asc: chart.ascSign }
  for (const p of SEVEN) from[p] = chart.positions[p]?.sign
  if (Object.values(from).some((s) => !Number.isInteger(s))) return null
  const out = {}
  for (const p of SEVEN) {
    const g = Array(12).fill(0)
    for (const [c, places] of Object.entries(AV[p])) for (const h of places) g[(from[c] + h - 1) % 12]++
    out[p] = g
  }
  out.sarva = Array.from({ length: 12 }, (_, s) => SEVEN.reduce((a, p) => a + out[p][s], 0))
  return out
}

/** Trikona + ekadhipatya shodhana (திருத்தியது) of one binna ashtakavarga. */
export function shodhana(bav, chart) {
  const g = [...bav]
  for (let s = 0; s < 4; s++) {
    const t = [s, s + 4, s + 8], v = t.map((i) => g[i])
    if (v.includes(0)) continue
    const m = Math.min(...v)
    if (v.every((x) => x === v[0])) t.forEach((i) => { g[i] = 0 })
    else t.forEach((i) => { g[i] -= m })
  }
  const occ = (s) => SEVEN.some((p) => chart.positions[p]?.sign === s)
  for (const [a, b] of [[0, 7], [1, 6], [2, 5], [8, 11], [9, 10]]) {
    if (!g[a] || !g[b]) continue
    const oa = occ(a), ob = occ(b)
    if (oa && ob) continue
    if (!oa && !ob) {
      if (g[a] === g[b]) { g[a] = 0; g[b] = 0 } else { const m = Math.min(g[a], g[b]); g[a] = m; g[b] = m }
      continue
    }
    const [o, u] = oa ? [a, b] : [b, a]
    if (g[o] < g[u]) g[u] -= g[o]
    else g[u] = 0
  }
  return g
}

/** Classical yogas present in the chart: [{ name, why, good }]. */
export function classicYogas(chart) {
  const sg = (p) => chart.positions[p]?.sign, asc = chart.ascSign, moon = sg('Moon')
  if (!Number.isInteger(asc) || !Number.isInteger(moon)) return []
  const h = (p, from = asc) => ((sg(p) - from + 12) % 12) + 1
  const R = []
  const add = (name, why, good = true) => R.push({ name, why, good })
  const five = ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']
  const fromMoon = (n) => five.filter((p) => h(p, moon) === n)
  const s2 = fromMoon(2), s12 = fromMoon(12)
  if (s2.length && s12.length) add('துருதுரா யோகம்', 'சந்திரனுக்கு 2, 12 இரண்டிலும் கிரகம் – செல்வம், வாகனம், புகழ், தான குணம்')
  else if (s2.length) add('சுனபா யோகம்', 'சந்திரனுக்கு 2-ல் கிரகம் (சூரியன், ராகு-கேது தவிர) – சுய சம்பாத்தியம், புத்திசாலித்தனம், புகழ்')
  else if (s12.length) add('அனபா யோகம்', 'சந்திரனுக்கு 12-ல் கிரகம் – நல்ல உடல், குணம், சுகபோகம்')
  const kendraFromMoon = planets.filter((p) => p !== 'Moon' && [1, 4, 7, 10].includes(h(p, moon)))
  if (!s2.length && !s12.length && !kendraFromMoon.length && !planets.some((p) => p !== 'Moon' && sg(p) === moon))
    add('கேமத்ரும யோகம்', 'சந்திரனுக்கு 2, 12, கேந்திரம் எங்கும் கிரகம் இல்லை – போராட்ட வாழ்க்கை (பங்கம் இருந்தால் குறையும்)', false)
  const adhi = ['Mercury', 'Jupiter', 'Venus'].filter((p) => [6, 7, 8].includes(h(p, moon)))
  if (adhi.length) add(adhi.length === 3 ? 'சந்திர அதி யோகம் (முழு)' : 'சந்திர அதி யோகம்', `சந்திரனுக்கு 6, 7, 8-ல் சுபர் (${adhi.length}) – தலைமை, செல்வாக்கு, நீண்ட ஆயுள்`)
  const ladhi = ['Mercury', 'Jupiter', 'Venus'].filter((p) => [6, 7, 8].includes(h(p)))
  if (ladhi.length >= 2) add('லக்ன அதி யோகம்', 'லக்னத்துக்கு 6, 7, 8-ல் சுபர்கள் – பதவி, மதிப்பு')
  const sun = sg('Sun')
  const v2 = five.filter((p) => h(p, sun) === 2), v12 = five.filter((p) => h(p, sun) === 12)
  if (v2.length && v12.length) add('உபயசரி யோகம்', 'சூரியனுக்கு 2, 12 இரண்டிலும் கிரகம் – பேச்சுத் திறன், செல்வம்')
  else if (v2.length) add('வேசி யோகம்', 'சூரியனுக்கு 2-ல் கிரகம் – உண்மை பேசுபவர், உழைப்பால் உயர்வு')
  else if (v12.length) add('வாசி யோகம்', 'சூரியனுக்கு 12-ல் கிரகம் – தான குணம், புகழ், வாழ்க்கைத் தரம் உயர்வு')
  if ([1, 4, 7, 10].includes(h('Jupiter', moon))) add('கஜகேசரி யோகம்', 'சந்திரனுக்குக் கேந்திரத்தில் குரு – புகழ், அறிவு, செல்வாக்கு')
  if (sg('Sun') === sg('Mercury')) add('புதாதித்ய யோகம்', 'சூரியன் + புதன் சேர்க்கை – கல்வி, கூர்மையான அறிவு')
  if (sg('Moon') === sg('Mars')) add('சந்திர மங்கள யோகம்', 'சந்திரன் + செவ்வாய் – பணம் ஈட்டும் திறன், சுறுசுறுப்பு')
  const own = { Mars: [0, 7], Mercury: [2, 5], Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10] }
  const exa = { Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 }
  const PM = { Mars: 'ருசக', Mercury: 'பத்ர', Jupiter: 'ஹம்ஸ', Venus: 'மாளவ்ய', Saturn: 'சச' }
  const PMW = { Mars: 'தைரியம், அதிகாரம், நிலம்', Mercury: 'அறிவு, பேச்சு, வியாபாரம்', Jupiter: 'ஞானம், மதிப்பு, தர்மம்', Venus: 'கலை, சுகம், வாகனம்', Saturn: 'உழைப்பு, தலைமை, மக்கள் ஆதரவு' }
  for (const p of five) if ([1, 4, 7, 10].includes(h(p)) && (own[p].includes(sg(p)) || exa[p] === sg(p))) add(`${PM[p]} யோகம் (பஞ்ச மகா புருஷ)`, `${p === 'Saturn' ? 'சனி' : p === 'Mars' ? 'செவ்வாய்' : p === 'Mercury' ? 'புதன்' : p === 'Jupiter' ? 'குரு' : 'சுக்கிரன்'} கேந்திரத்தில் ஆட்சி / உச்சம் – ${PMW[p]}`)
  const L = (n) => ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'][(asc + n - 1) % 12]
  const L9 = L(9), L1 = L(1)
  if (sg('Venus') != null && ([1, 4, 7, 10].includes(h(L9)) || [5, 9].includes(h(L9))) && (own[L9]?.includes(sg(L9)) || exa[L9] === sg(L9)) && [1, 4, 7, 10, 5, 9].includes(h(L1)))
    add('லட்சுமி யோகம்', '9-ம் அதிபதி கேந்திர / திரிகோணத்தில் ஆட்சி / உச்சம், லக்னாதிபதி பலம் – செல்வம், உயர் பதவி')
  const kendraBen = ['Mercury', 'Jupiter', 'Venus'].filter((p) => [1, 4, 7, 10].includes(h(p))).length
  const kendraMal = ['Sun', 'Mars', 'Saturn'].filter((p) => [1, 4, 7, 10].includes(h(p))).length
  if (kendraBen && !kendraMal) add('அமல / சுப கேந்திர அமைப்பு', 'கேந்திரங்களில் சுபர் மட்டும் – நற்பெயர், நல்ல வாழ்க்கை')
  const jm = ((moon - sg('Jupiter') + 12) % 12) + 1
  if ([6, 8, 12].includes(jm)) add('சகட யோகம்', `குருவுக்கு ${jm}-ல் சந்திரன் – சக்கரம் போல ஏற்ற இறக்கமான வாழ்க்கை, போராடியே வெற்றி (லக்னத்துக்குக் கேந்திரத்தில் குரு இருந்தால் பங்கம்)`, false)
  // பாவாதிபதி பலம் பெற்று (ஆட்சி / உச்சம்) அந்த பாவத்தைச் சுபர் பார்த்தல்
  const ASP = { Jupiter: [5, 7, 9], Venus: [7], Mercury: [7] }
  const benAsp = (house) => Object.entries(ASP).some(([p, a]) => a.includes(((asc + house - 1 - sg(p) + 24) % 12) + 1))
  const strong = (p) => p !== 'Sun' && p !== 'Moon' ? own[p]?.includes(sg(p)) || exa[p] === sg(p) : (p === 'Sun' ? [4, 0] : [3, 1]).includes(sg(p))
  if (strong(L(3)) && benAsp(3)) add('சௌரிய யோகம்', '3-ம் அதிபதி பலம் பெற்று 3-ம் இடத்தைச் சுபர் பார்க்கிறார் – தைரியம், எடுத்த காரியம் முடிக்கும் வல்லமை, சகோதரர்களுக்கு முன்மாதிரி')
  if (strong(L(6)) && benAsp(6)) add('அத்திர யோகம்', '6-ம் அதிபதி பலம் பெற்று 6-ம் இடத்தைச் சுபர் பார்க்கிறார் – எதிரியை வெல்லும் திறன், சாகசம், உறுதியான உடல் (வாக்குவாதக் குணம் கவனம்)')
  if (strong(L(10)) && benAsp(10)) add('கியாதி யோகம்', '10-ம் அதிபதி பலம் பெற்று 10-ம் இடத்தைச் சுபர் பார்க்கிறார் – பதவி, மக்கள் சேவை, தர்ம குணம், சுகபோக வாழ்க்கை')
  const disp = L(((sg(L1) - asc + 12) % 12) + 1), disp2 = L(((sg(disp) - asc + 12) % 12) + 1)
  if ([1, 4, 7, 10].includes(h(disp2)) && strong(disp2)) add('காஹள யோகம்', 'லக்னாதிபதி நின்ற ராசி அதிபதி இருக்கும் ராசியின் அதிபதி கேந்திரத்தில் ஆட்சி / உச்சம் – நிலபுலம், மதிப்பு, அரசு கௌரவம்')
  if (strong(L(4))) add('ராசி யோகம் (4-ம் அதிபதி பலம்)', `4-ம் அதிபதி ${NAME[L(4)]} ஆட்சி / உச்சம் – வீடு, வாகனம், சுகம், பணவசதி`)
  if (planets.some((p) => !['Rahu', 'Ketu'].includes(p) && h(p) === 11)) add('லாப ஸ்தான யோகம்', '11-ல் கிரகம் – எளிய தொழிலிலும் பெரும் லாபம், சுகமான வாழ்க்கை')
  if ((strong(L1) && strong(L9)) || strong(L(6))) add('காகள யோகம்', 'லக்னாதிபதியும் 9-ம் அதிபதியும் (அல்லது 6-ம் அதிபதி) ஆட்சி / உச்சம் – செல்வம், சாது குணம், அறிவுக் கூர்மை, அரசுப் பணி அமைப்பு')
  if (sg(L(4)) === sg(L(5)) && L(4) !== L(5)) add('லட்சுமி யோகம் (4, 5 அதிபதி சேர்க்கை)', '4-ம் அதிபதியும் 5-ம் அதிபதியும் சேர்க்கை – எல்லா நலன்களும், சுகபோகம், உயர் பதவி அமைப்பு')
  const L2 = L(2), L12 = L(12)
  if (h(L2) === 12 || (h(L2) === 12 && h(L12) === 2) || (sg(L2) === ((asc + 11) % 12) && sg(L12) === ((asc + 1) % 12))) add('தரித்திர யோகம்', '2-ம் அதிபதி 12-ல் / 2, 12 அதிபதி பரிவர்த்தனை – பணம் தங்காது, செலவு கட்டுப்பாடு, சேமிப்பு, வழிபாடு அவசியம்', false)
  if (h(L(12)) && strong(L(12)) && benAsp(12)) add('விரய யோகம் (12-ம் அதிபதி பலம்)', '12-ம் அதிபதி பலம் பெற்று 12-ஐ சுபர் பார்க்கிறார் – பணம் வருவதும் போவதுமாக; வீண் செலவு கவனம்', false)
  if (['Mercury', 'Jupiter', 'Venus'].some((p) => h(p) === 6) || (h('Mercury') && [5, 6, 7].includes(h(L1)) && strong(L1))) add('கூர்ம யோகம்', 'லக்னத்துக்கு 6-ல் சுபர் / லக்னாதிபதி பலம் – அரச போக வாழ்க்கை, தைரியம், தத்துவ சிந்தனை')
  const upa = planets.filter((p) => !['Rahu', 'Ketu'].includes(p) && [3, 6, 10, 11].includes(h(p, moon))).filter((p) => ['Mercury', 'Jupiter', 'Venus'].includes(p))
  if (upa.length >= 2) add('வசுமதி யோகம்', 'சந்திரனுக்கு உபசய ஸ்தானங்களில் (3, 6, 10, 11) சுபர்கள் – நிலையான செல்வம்')
  const deb = { Sun: 6, Moon: 7, Mars: 3, Mercury: 11, Jupiter: 9, Venus: 5, Saturn: 0 }
  for (const p of SEVEN) {
    if (sg(p) !== deb[p]) continue
    const lordOfSign = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'][deb[p]]
    if ([1, 4, 7, 10].includes(h(lordOfSign)) || [1, 4, 7, 10].includes(h(lordOfSign, moon))) add('நீசபங்க ராஜ யோகம்', `நீச ${NAME[p]} – அந்த ராசி அதிபதி ${NAME[lordOfSign]} லக்னம் / சந்திரனுக்குக் கேந்திரத்தில் – நீசம் பங்கமாகி உயர்வு`)
  }
  return R
}
const NAME = { Sun: 'சூரியன்', Moon: 'சந்திரன்', Mars: 'செவ்வாய்', Mercury: 'புதன்', Jupiter: 'குரு', Venus: 'சுக்கிரன்', Saturn: 'சனி' }

/** Birth-time நாழிகை figures: sunrise-to-birth, day length (அகசு), and the star's span. */
export function nazhigai(chart) {
  const d = chart.panchang?.dayJd, out = {}
  const r2 = (x) => Math.round(x * 100) / 100
  if (d?.rise != null && d?.birth != null) out.udayadi = r2((d.birth - d.rise) * 60) // 1 நாள் = 60 நாழிகை
  if (d?.rise != null && d?.set != null) out.agasu = r2((d.set - d.rise) * 60)
  if (d?.set != null && d?.next != null) out.night = r2((d.next - d.set) * 60)
  const mo = chart.positions?.Moon
  const lon = mo?.longitude ?? mo?.lon ?? null
  if (lon != null) {
    const span = 360 / 27, into = lon % span
    out.starDone = Math.round((into / span) * 1000) / 10 // % of the star gone at birth
    out.pada = Math.floor(into / (span / 4)) + 1
    out.padaLeft = Math.round(((span / 4 - (into % (span / 4))) / (span / 4)) * 1000) / 10
  }
  return out
}
