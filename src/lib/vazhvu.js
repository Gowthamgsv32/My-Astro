// வாழ்க்கையில் ஜெயிக்க – 12 பாவ வடிகட்டல், கிரகச் சேர்க்கை & தசாபுத்தி சூட்சுமம், வாழ்வியல் பரிகாரம்
// (பயனர் பகிர்ந்த 2 பக்க உரைக் குறிப்பு; சுருக்கி, மென்மையாக்கி எழுதப்பட்டது).
import { DASA_ORDER, SIGN_LORDS } from './tables.js'
import { NAK_INFO } from './nakshatraWorship.js'
import { nakshatras } from './astro.js'

export const VZ_SOURCE = 'வாழ்க்கையில் ஜெயிக்க – பாவ வடிகட்டல் & வாழ்வியல் பரிகாரக் குறிப்பு'
const mod = (x, m = 12) => ((x % m) + m) % m
export const TA = { Sun: 'சூரியன்', Moon: 'சந்திரன்', Mars: 'செவ்வாய்', Mercury: 'புதன்', Jupiter: 'குரு', Venus: 'சுக்கிரன்', Saturn: 'சனி', Rahu: 'ராகு', Ketu: 'கேது' }
export const SIGNS = ['மேஷம்', 'ரிஷபம்', 'மிதுனம்', 'கடகம்', 'சிம்மம்', 'கன்னி', 'துலாம்', 'விருச்சிகம்', 'தனுசு', 'மகரம்', 'கும்பம்', 'மீனம்']
const ASP = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10] }
const SEVEN = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']
const ALL = [...SEVEN, 'Rahu', 'Ketu']
const NAK = 360 / 27

/** ராசி → நவாம்ச இடம்: [mark ✓/✗/±, tone, label] */
export function d9Mark(n) {
  if ([1, 5, 9].includes(n)) return ['✓', 'g', 'திரிகோணம் – முதல் நிலை']
  if ([4, 7, 10].includes(n)) return ['✓', 'g', 'கேந்திரம் – நல்லது']
  if (n === 11) return ['✓', 'g', 'லாபம் – சாதகம்']
  if (n === 3) return ['±', 'n', 'உழைப்பால் கிடைக்கும்']
  if (n === 2) return ['±', 'n', 'கலப்புப் பலன்']
  if (n === 12) return ['±', 'n', 'வெளிநாடு / மருத்துவம் / சேவை மூலம் சமன்']
  return ['✗', 'b', 'கவனிக்க வேண்டியது']
}

export function vazhvu(chart) {
  const pos = chart.positions, asc = chart.ascSign
  if (!pos?.Sun || !Number.isInteger(asc)) return null
  const sg = (p) => pos[p]?.sign
  const hs = (p) => mod(sg(p) - asc) + 1
  const lordOf = (h) => SIGN_LORDS[mod(asc + h - 1)]
  const starLord = (p) => DASA_ORDER[Math.floor(mod(pos[p].longitude, 360) / NAK) % 9]
  const aspects = (a, toSign) => (ASP[a] || [7]).includes(mod(toSign - sg(a)) + 1)
  const conj = (a, b) => a !== b && sg(a) === sg(b)
  // a "தொடுகிறது" b: சேர்க்கை, a-வின் பார்வை b மேல், அல்லது b, a-வின் நட்சத்திரத்தில்
  const touches = (a, b) => a !== b && (conj(a, b) || aspects(a, sg(b)) || starLord(b) === a)
  const linked = (a, b) => touches(a, b) || touches(b, a)
  const fixedIdx = [1, 4, 7, 10], dual = [2, 5, 8, 11]
  const bH = fixedIdx.includes(asc) ? 9 : dual.includes(asc) ? 7 : 11 // பாதக ஸ்தானம்: சரம் 11, ஸ்திரம் 9, உபயம் 7
  const modality = (s) => (mod(s, 3) === 0 ? 'சரம்' : mod(s, 3) === 1 ? 'ஸ்திரம்' : 'உபயம்')

  // 1. பாதுகாப்பு / தடை கிரகங்கள்
  const deg = SEVEN.map((p) => [p, mod(pos[p].longitude, 30)]).sort((a, b) => b[1] - a[1])[0][0]
  const danger = [[lordOf(bH), 'பாதகாதிபதி'], [lordOf(8), '8-ம் அதிபதி'], [lordOf(6), '6-ம் அதிபதி'], [lordOf(12), 'விரயாதிபதி']]
  const protect = [[lordOf(5), '5-ம் அதிபதி'], [lordOf(9), '9-ம் அதிபதி'], [deg, 'அதிக பாகை']]
  const dSet = [...new Set(danger.map((x) => x[0]))], pSet = [...new Set(protect.map((x) => x[0]))]

  // 2. 12 பாவாதிபதிகள் – ராசி → நவாம்சம் + தொடர்பு எண்ணிக்கை
  const rows = []
  for (let h = 1; h <= 12; h++) {
    const L = lordOf(h)
    const n = mod(pos[L].navamsaSign - sg(L)) + 1
    const [mark, tone, label] = d9Mark(n)
    const plus = pSet.filter((p) => p !== L && linked(p, L)).length
    const minus = dSet.filter((p) => p !== L && linked(p, L)).length
    const sl = starLord(L)
    const star = sl === lordOf(5) || sl === lordOf(9) ? 'g' : sl === lordOf(8) || sl === lordOf(bH) ? 'b' : ''
    const net = (tone === 'g' ? 1 : tone === 'b' ? -1 : 0) + plus - minus + (star === 'g' ? 1 : star === 'b' ? -1 : 0)
    rows.push({ h, L, sign: sg(L), d9: pos[L].navamsaSign, n, mark, tone, label, plus, minus, sl, star, net })
  }

  // 3. சேர்க்கைகள்
  const combos = []
  const ms = touches('Mars', 'Saturn'), sm = touches('Saturn', 'Mars')
  if (ms || sm) combos.push({ tone: 'b', title: 'சனி – செவ்வாய் தொடர்பு', text: `தொழிலில் போராட்டம், பெயர் / அங்கீகாரத்தில் தடை வரலாம். ${ms && sm ? 'இருவரும் ஒருவரையொருவர் தொடுவதால் – சொந்த முடிவுகளும் வெளி எதிர்ப்பும் இரண்டும் காரணம்.' : ms ? 'செவ்வாய் சனியைத் தொடுகிறது – ஜாதகரின் சொந்த அவசர முடிவுகளே சிக்கலுக்குக் காரணம்; நிதானம் தேவை.' : 'சனி செவ்வாயைத் தொடுகிறது – வெளிப்புற எதிர்ப்பு / பிறரால் சிக்கல்; ஆவணங்களில் கவனம்.'}` })
  if (linked('Venus', 'Saturn')) combos.push({ tone: 'n', title: 'சுக்கிரன் – சனி தொடர்பு', text: 'பொருளாதார வாய்ப்புகள் வரும்; ஆனால் உறவு, குடும்பம், சொத்து, வாகனம் விஷயங்களில் கவனக்குறைவு இழப்பைத் தரலாம் – பராமரிப்பு முக்கியம்.' })
  if (linked('Jupiter', 'Mercury')) combos.push({ tone: 'g', title: 'குரு – புதன் தொடர்பு', text: `பிறருக்கு வழிகாட்டும் அறிவு, சமூகப் பயன். ${dual.includes(asc) ? 'உபய லக்னம் என்பதால் சொந்த முடிவுகளில் தடுமாற்றம் வரலாம் – ஒருவரிடம் கலந்து முடிவெடுக்கவும்.' : ''}` })

  // 4. நடப்பு தசை – கூட்டணி / களம் / முரண்
  let dasa = null
  const now = Date.now()
  const cd = chart.dasa?.dasas?.find((d) => Date.parse(d.start) <= now && Date.parse(d.end) > now)
  if (cd) {
    const D = cd.lord
    const cb = cd.bhuktis.find((b) => Date.parse(b.start) <= now && Date.parse(b.end) > now)
    const allies = ALL.filter((p) => p !== D && (conj(p, D) || aspects(p, sg(D))))
    const field = (ASP[D] || [7]).map((n) => mod(sg(D) + n - 1)).map((s) => mod(s - asc) + 1)
    const clash = ALL.filter((p) => p !== D && [6, 8].includes(mod(sg(p) - sg(D)) + 1))
    dasa = { D, B: cb?.lord, allies, field, clash, clashBad: clash.filter((p) => dSet.includes(p)).length, mod: modality(sg(D)) }
  }

  // 5. லக்னாதிபதி இருப்பிடம்
  const L1 = lordOf(1), h1 = hs(L1)
  const l1 = []
  if (h1 === 6) l1.push('லக்னாதிபதி 6-ல் – வெளிக்காட்டாத சேவை மனப்பான்மை (பிறர் அறியாமல் உதவுதல்) நல்லது.')
  if (h1 === 8) l1.push('லக்னாதிபதி 8-ல் – அடையாள மாற்றம் / எளிமையான வாழ்க்கை முறை (ஆடம்பரம் தவிர்த்தல்) நல்லது.')
  if (h1 === 12) l1.push('லக்னாதிபதி 12-ல் – தொடர்ச்சியான சேவை, தானம், ஆன்மீகப் பயணம் நல்லது.')
  const dl = SIGN_LORDS[sg(L1)]
  if (['Jupiter', 'Venus', 'Mercury'].includes(dl)) l1.push(`லக்னாதிபதி ${TA[dl]} வீட்டில் – வீடு / இடம் சுத்தம், பராமரிப்பு அதிர்ஷ்டம் தரும்.`)
  if (dl === 'Saturn') l1.push('லக்னாதிபதி சனி வீட்டில் – இயல்பான எளிமை, பகட்டில்லா வாழ்க்கை நல்லது.')

  // 6. நிவர்த்தி ஸ்தானம் – நடப்பு தசை / புத்தி நாதன் கெட்ட பாவாதிபதி என்றால்
  const bad = { [lordOf(6)]: '6-ம்', [lordOf(8)]: '8-ம்', [lordOf(12)]: '12-ம்', [lordOf(bH)]: 'பாதக' }
  const niv = []
  for (const p of new Set([dasa?.D, dasa?.B].filter(Boolean))) {
    if (!bad[p] || p === L1) continue
    const s7 = mod(sg(p) + 6)
    const opp = Math.floor(mod(pos[p].longitude + 180, 360) / NAK)
    niv.push({ p, role: bad[p], sign: s7, nak: nakshatras[opp], tree: NAK_INFO[opp]?.tree })
  }
  const balance = []
  const soonyaHidden = (p, label) => { if ([6, 8].includes(hs(p))) balance.push(`${label} ${TA[p]} ${hs(p)}-ல் – அதன் தசை / புத்தி முடியும் வரை வாழ்க்கைச் சமநிலை (உணவு, தூக்கம், பணம்) தான் முதல் பரிகாரம்.`) }
  soonyaHidden(lordOf(bH), 'பாதகாதிபதி')

  // 7. ராசி கோச்சாரக் குறிப்பு
  const tr = []
  const moon = sg('Moon')
  if (dasa && moon === 3 && ['Moon', 'Jupiter', 'Saturn', 'Mercury'].includes(dasa.D)) tr.push('கடக ராசி + இந்த தசை: திங்கட்கிழமை மௌன விரதம், அன்னதானம், அபிஷேகம்.')
  if (dasa && moon === 9 && ['Saturn', 'Sun', 'Moon', 'Mars'].includes(dasa.D)) tr.push('மகர ராசி + இந்த தசை: அவசர முடிவுகள் தவிர்த்து, துர்க்கை / காளி வழிபாட்டுடன் நிதானமாகச் செயல்படவும்.')

  return { rows, danger, protect, combos, dasa, l1, niv, balance, tr }
}

/** வாழ்க்கையில் மகிழ்ச்சியாக இருந்த புத்திகளிலிருந்து யோகக் கிரகம் */
export function pastBhuktis(chart) {
  const now = Date.now(), b0 = Date.parse(chart.utc) + 12 * 31557600000
  const out = []
  for (const d of chart.dasa?.dasas || []) for (const b of d.bhuktis) if (Date.parse(b.end) > b0 && Date.parse(b.start) < now) out.push({ key: b.start, dasa: d.lord, bhukti: b.lord, start: b.start.slice(0, 7), end: b.end.slice(0, 7) })
  return out
}
export function yogaPlanet(list, picked) {
  const c = {}
  for (const x of list) if (picked[x.key]) { c[x.bhukti] = (c[x.bhukti] || 0) + 2; c[x.dasa] = (c[x.dasa] || 0) + 1 }
  return Object.entries(c).sort((a, b) => b[1] - a[1])
}
