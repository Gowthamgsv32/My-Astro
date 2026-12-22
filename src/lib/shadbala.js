// ஷட்பலம் – the six strengths of the seven grahas (ராகு, கேது நிழல் கிரகங்கள் என்பதால் இடம் இல்லை).
// Classical Parashara rules; formulas cross-checked with the MIT-licensed open-source
// "jyotishganit" library, written afresh here. Units: ஷஷ்டியாம்சம் (virupa); 60 = 1 ரூபம்.
// Needs the chart plus strengthInputs() from astro.js (declinations and ingress weekdays).
import { vargaSign } from './jathagaGanitham.js'

export const SEVEN = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']
const LORD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter']
const EXALT = { Sun: 10, Moon: 33, Mars: 298, Mercury: 165, Jupiter: 95, Venus: 357, Saturn: 200 }
const OWN = { Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5], Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10] }
// மூலத்திரிகோணம்: ராசி, பாகை வரம்பு (ராசிக் கட்டத்தில் மட்டும் பாகை பார்க்கப்படும்)
const MOOL = { Sun: [4, 0, 20], Moon: [1, 3, 30], Mars: [0, 0, 12], Mercury: [5, 15, 20], Jupiter: [8, 0, 10], Venus: [6, 0, 15], Saturn: [10, 0, 20] }
const FRIEND = { Sun: ['Moon', 'Mars', 'Jupiter'], Moon: ['Sun', 'Mercury'], Mars: ['Sun', 'Moon', 'Jupiter'], Mercury: ['Sun', 'Venus'], Jupiter: ['Sun', 'Moon', 'Mars'], Venus: ['Mercury', 'Saturn'], Saturn: ['Mercury', 'Venus'] }
const ENEMY = { Sun: ['Venus', 'Saturn'], Moon: [], Mars: ['Mercury'], Mercury: ['Moon'], Jupiter: ['Mercury', 'Venus'], Venus: ['Sun', 'Moon'], Saturn: ['Sun', 'Moon', 'Mars'] }
const NAISARGIKA = { Sun: 60, Moon: 51.43, Venus: 42.86, Jupiter: 34.29, Mercury: 25.71, Mars: 17.14, Saturn: 8.57 }
// குறைந்தபட்சம் தேவையான ரூபம் (இதற்கு மேல் இருந்தால் பலம்)
export const REQUIRED = { Sun: 6.5, Moon: 6, Mars: 5, Mercury: 7, Jupiter: 6.5, Venus: 5.5, Saturn: 5 }
const HORA_ORDER = ['Sun', 'Venus', 'Mercury', 'Moon', 'Saturn', 'Jupiter', 'Mars']
const WEEKDAY_LORD = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']
// சூரியனின் / கிரகங்களின் சராசரி சூரியமையத் தீர்க்கம் (J2000 முதல் நூற்றாண்டுகள் T)
const MEAN = {
  Mercury: [252.250906, 149474.0722491], Venus: [181.979801, 58519.2130302], Earth: [100.466457, 36000.7698278],
  Mars: [355.433, 19141.6964471], Jupiter: [34.351519, 3036.3027748], Saturn: [50.077444, 1223.5110686],
}

const mod = (x, m = 360) => ((x % m) + m) % m
const arc = (a, b) => { const d = Math.abs(mod(a) - mod(b)); return d > 180 ? 360 - d : d }
const lonOf = (p) => p?.longitude ?? p?.lon ?? null

/** Compound relation of planet p towards the lord of a sign, with the lord's D1 place. */
function relationScore(p, lord, pSign, lordSign) {
  const nat = FRIEND[p].includes(lord) ? 1 : ENEMY[p].includes(lord) ? -1 : 0
  const tmp = [1, 2, 3, 9, 10, 11].includes(mod(lordSign - pSign, 12)) ? 1 : -1
  const c = nat + tmp // 2 அதிமித்ரன், 1 மித்ரன், 0 சமன், −1 சத்ரு, −2 அதிசத்ரு
  return { 2: 20, 1: 15, 0: 10, '-1': 4, '-2': 2 }[c]
}

/** Sputa drishti (0–60) of a graha on a point dk degrees ahead of it. */
export function drishti(dk, p) {
  dk = mod(dk)
  let v = 0
  if (dk >= 30 && dk < 60) v = (dk - 30) / 2
  else if (dk >= 60 && dk < 90) v = dk - 45
  else if (dk >= 90 && dk < 120) v = 30 + (120 - dk) / 2
  else if (dk >= 120 && dk < 150) v = 150 - dk
  else if (dk >= 150 && dk < 180) v = 2 * (dk - 150)
  else if (dk >= 180 && dk < 300) v = (300 - dk) / 2
  if (p === 'Mars' && ((dk >= 90 && dk < 120) || (dk >= 210 && dk < 240))) v += 15
  if (p === 'Jupiter' && ((dk >= 120 && dk < 150) || (dk >= 240 && dk < 270))) v += 30
  if (p === 'Saturn' && ((dk >= 60 && dk < 90) || (dk >= 270 && dk < 300))) v += 45
  return Math.min(60, v)
}

/**
 * ஷட்பலம் of the seven grahas. Returns { rows: { [planet]: {...parts, total, rupa, need, ratio} }, order, notes }
 * or null when the chart lacks what is needed (manual charts, no birth time).
 */
export function shadbala(chart, inp) {
  const pos = chart?.positions
  const asc = lonOf(chart?.ascDetails) ?? chart?.asc
  const dj = chart?.panchang?.dayJd
  if (!pos || asc == null || !inp || !dj?.rise || !dj?.set || dj.birth == null) return null
  const L = Object.fromEntries(SEVEN.map((p) => [p, lonOf(pos[p])]))
  if (SEVEN.some((p) => L[p] == null)) return null
  const sign = (p) => Math.floor(L[p] / 30)
  const ascSign = Math.floor(asc / 30)
  const house = (p) => mod(sign(p) - ascSign, 12) + 1
  const phase = mod(L.Moon - L.Sun) // 0–180 வளர்பிறை
  const elong = arc(L.Moon, L.Sun)
  const waxing = phase < 180
  const benefic = (p) => ['Jupiter', 'Venus', 'Mercury'].includes(p) || (p === 'Moon' && waxing)
  const R = {}

  for (const p of SEVEN) {
    const r = (R[p] = {})
    // ── 1. ஸ்தான பலம் ──
    r.uchcha = arc(L[p], EXALT[p] + 180) / 3
    let sv = 0
    for (const n of [1, 2, 3, 7, 9, 12, 30]) {
      const vs = vargaSign(L[p], n)
      const [ms, a, b] = MOOL[p], deg = L[p] % 30
      if (vs === ms && (n !== 1 || (deg >= a && deg < b))) sv += 45
      else if (OWN[p].includes(vs)) sv += 30
      else sv += relationScore(p, LORD[vs], sign(p), sign(LORD[vs]))
    }
    r.saptavarga = sv
    const odd = (s) => s % 2 === 0
    const fem = p === 'Moon' || p === 'Venus'
    r.ojayugma = ((odd(sign(p)) !== fem) ? 15 : 0) + ((odd(vargaSign(L[p], 9)) !== fem) ? 15 : 0)
    const h = house(p)
    r.kendra = [1, 4, 7, 10].includes(h) ? 60 : [2, 5, 8, 11].includes(h) ? 30 : 15
    const dec = Math.floor((L[p] % 30) / 10)
    r.drekkana = ((['Sun', 'Mars', 'Jupiter'].includes(p) && dec === 0) || (['Mercury', 'Saturn'].includes(p) && dec === 1) || (fem && dec === 2)) ? 15 : 0
    r.sthana = r.uchcha + r.saptavarga + r.ojayugma + r.kendra + r.drekkana

    // ── 2. திக் பலம்: பலம் தரும் திசை (கேந்திரம்) பாகையிலிருந்து தூரம் ──
    const strongAt = { Jupiter: 0, Mercury: 0, Moon: 90, Venus: 90, Saturn: 180, Sun: 270, Mars: 270 }[p]
    r.dik = (180 - arc(L[p], asc + strongAt)) / 3
  }

  // ── 3. கால பலம் ──
  const noon = (dj.rise + dj.set) / 2
  const fromMidnight = Math.min(Math.abs(dj.birth - (noon - 0.5)), Math.abs(dj.birth - (noon + 0.5))) * 24 // 0–12 மணி
  const dayBirth = dj.birth >= dj.rise && dj.birth < dj.set
  const part = dayBirth ? Math.min(2, Math.floor(((dj.birth - dj.rise) / (dj.set - dj.rise)) * 3))
    : Math.min(2, Math.floor(((dj.birth - dj.set) / ((dj.next ?? dj.rise + 1) - dj.set)) * 3))
  const tribhagaLord = (dayBirth ? ['Mercury', 'Sun', 'Saturn'] : ['Moon', 'Venus', 'Mars'])[Math.max(0, part)]
  const wd = chart.panchang.weekday
  const horaLord = HORA_ORDER[(HORA_ORDER.indexOf(WEEKDAY_LORD[wd]) + Math.floor(Math.max(0, dj.birth - dj.rise) * 24)) % 7]
  const lords = { varsha: WEEKDAY_LORD[inp.varshaWd], maasa: WEEKDAY_LORD[inp.maasaWd], vaara: WEEKDAY_LORD[wd], hora: horaLord }
  for (const p of SEVEN) {
    const r = R[p]
    r.natonnata = p === 'Mercury' ? 60 : ['Sun', 'Jupiter', 'Venus'].includes(p) ? fromMidnight * 5 : 60 - fromMidnight * 5
    r.paksha = benefic(p) ? elong / 3 : (180 - elong) / 3
    if (p === 'Moon') r.paksha = elong / 3 // சந்திரனுக்கு ஒளி அளவே பலம்
    r.tribhaga = p === 'Jupiter' || p === tribhagaLord ? 60 : 0
    r.vmdh = (lords.varsha === p ? 15 : 0) + (lords.maasa === p ? 30 : 0) + (lords.vaara === p ? 45 : 0) + (lords.hora === p ? 60 : 0)
    const d = inp.decl?.[p] ?? 0
    let ay = p === 'Mercury' ? (24 + Math.abs(d)) / 48 * 60 : ['Moon', 'Saturn'].includes(p) ? (24 - d) / 48 * 60 : (24 + d) / 48 * 60
    ay = Math.max(0, Math.min(60, ay))
    r.ayana = p === 'Sun' ? ay * 2 : ay
    r.kaala = r.natonnata + r.paksha + r.tribhaga + r.vmdh + r.ayana
  }

  // ── 4. சேஷ்டா பலம் ──
  const T = inp.T ?? 0, aya = chart.ayanamsa ?? 24
  const mean = (b) => mod(MEAN[b][0] + MEAN[b][1] * T)
  const sunMean = mod(mean('Earth') + 180)
  for (const p of SEVEN) {
    const r = R[p]
    if (p === 'Sun') r.cheshta = R.Sun.ayana / 2
    else if (p === 'Moon') r.cheshta = R.Moon.paksha
    else {
      const own = mean(p)
      const [m, sig] = ['Mercury', 'Venus'].includes(p) ? [sunMean, own] : [own, sunMean]
      const tru = mod(L[p] + aya)
      const avg = m + (mod(tru - m + 180) - 180) / 2
      r.cheshta = arc(sig, avg) / 3
    }
    r.naisargika = NAISARGIKA[p]
  }

  // ── 6. திருக் பலம்: சுபர் பார்வை கூட்டி, பாபர் பார்வை கழித்து, நான்கில் ஒரு பங்கு ──
  for (const p of SEVEN) {
    let s = 0
    for (const q of SEVEN) if (q !== p) s += (benefic(q) ? 1 : -1) * drishti(L[p] - L[q], q)
    R[p].drik = s / 4
  }

  for (const p of SEVEN) {
    const r = R[p]
    r.total = r.sthana + r.dik + r.kaala + r.cheshta + r.naisargika + r.drik
  }
  // ── கிரக யுத்தம்: செவ்வாய் முதல் சனி வரை 1 பாகைக்குள் ──
  const war = []
  const W = ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']
  for (let i = 0; i < W.length; i++) for (let j = i + 1; j < W.length; j++) {
    const a = W[i], b = W[j]
    if (arc(L[a], L[b]) > 1) continue
    const [win, lose] = R[a].total >= R[b].total ? [a, b] : [b, a]
    const diff = R[win].total - R[lose].total
    R[win].yuddha = (R[win].yuddha || 0) + diff
    R[lose].yuddha = (R[lose].yuddha || 0) - diff
    war.push([win, lose])
  }
  for (const p of SEVEN) {
    const r = R[p]
    r.kaala += r.yuddha || 0
    r.total += r.yuddha || 0
    r.rupa = r.total / 60
    r.need = REQUIRED[p]
    r.ratio = r.rupa / r.need
    // இஷ்ட / கஷ்ட பலம் (உச்ச பலம், சேஷ்டா பலம் கொண்டு)
    const u = Math.min(60, r.uchcha), c = Math.min(60, Math.max(0, r.cheshta))
    r.ishta = Math.sqrt(u * c)
    r.kashta = Math.sqrt((60 - u) * (60 - c))
  }
  const order = [...SEVEN].sort((a, b) => R[b].ratio - R[a].ratio)
  return { rows: R, order, war, lords: { ...lords, tribhaga: tribhagaLord }, dayBirth }
}

// ── விம்சோபக பலம் (20 புள்ளி அளவு) ──
export const VIMSHOPAKA = {
  shad: ['ஷட் வர்க்கம்', { 1: 6, 2: 2, 3: 4, 9: 5, 12: 2, 30: 1 }],
  sapta: ['சப்த வர்க்கம்', { 1: 5, 2: 2, 3: 3, 7: 2.5, 9: 4.5, 12: 2, 30: 1 }],
  dasa: ['தச வர்க்கம்', { 1: 3, 2: 1.5, 3: 1.5, 7: 1.5, 9: 1.5, 10: 1.5, 12: 1.5, 16: 1.5, 30: 1.5, 60: 5 }],
  shodasa: ['ஷோடச வர்க்கம்', { 1: 3.5, 2: 1, 3: 1, 4: 0.5, 7: 0.5, 9: 3, 10: 0.5, 12: 0.5, 16: 2, 20: 0.5, 24: 0.5, 27: 0.5, 30: 1, 40: 0.5, 45: 0.5, 60: 4 }],
}
const EX_SIGN = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 }
// தச வர்க்கத்தில் ஆட்சி / உச்சம் / மூலத்திரிகோணம் பெற்ற எண்ணிக்கைக்குப் பெயர்
export const VARGA_RANK = { 2: 'பாரிஜாதாம்சம்', 3: 'உத்தமாம்சம்', 4: 'கோபுராம்சம்', 5: 'சிம்ஹாசனாம்சம்', 6: 'பாராவதாம்சம்', 7: 'தேவலோகாம்சம்', 8: 'பிரம்மலோகாம்சம்', 9: 'ஐராவதாம்சம்', 10: 'ஸ்ரீதாமாம்சம்' }

/** விம்சோபக பலம் of the seven grahas in the four schemes, plus the தச வர்க்க dignity count. */
export function vimshopaka(chart) {
  const pos = chart?.positions
  if (!pos || SEVEN.some((p) => lonOf(pos[p]) == null)) return null
  const L = Object.fromEntries(SEVEN.map((p) => [p, lonOf(pos[p])]))
  const out = {}
  for (const p of SEVEN) {
    const sc = {}, good = new Set()
    const score = (n) => {
      if (sc[n] != null) return sc[n]
      const vs = vargaSign(L[p], n)
      const [ms] = MOOL[p]
      let v
      if (vs === ms || OWN[p].includes(vs) || vs === EX_SIGN[p]) { v = 20; good.add(n) } else {
        const lord = LORD[vs]
        const nat = FRIEND[p].includes(lord) ? 1 : ENEMY[p].includes(lord) ? -1 : 0
        const tmp = [1, 2, 3, 9, 10, 11].includes(mod(Math.floor(L[lord] / 30) - Math.floor(L[p] / 30), 12)) ? 1 : -1
        v = { 2: 18, 1: 15, 0: 10, '-1': 7, '-2': 5 }[nat + tmp]
      }
      return (sc[n] = v)
    }
    const r = {}
    for (const [k, [, w]] of Object.entries(VIMSHOPAKA)) r[k] = Object.entries(w).reduce((a, [n, wt]) => a + (score(+n) / 20) * wt, 0)
    const dasaGood = Object.keys(VIMSHOPAKA.dasa[1]).filter((n) => good.has(+n)).length
    out[p] = { ...r, dasaGood, rank: VARGA_RANK[Math.min(10, dasaGood)] || null }
  }
  return out
}

// ── பாவ பலம் = பாவாதிபதி ஷட்பலம் + பாவ திக் பலம் + பாவ திருக் பலம் ──
const NATURE = ['c', 'c', 'n', 'j', 'c', 'n', 'n', 'k', 'n|c', 'c|j', 'n', 'j'] // c நாற்கால், n மனித, j நீர், k கீட
const DIG = {
  n: [60, 50, 40, 30, 20, 10, 0, 10, 20, 30, 40, 50], j: [30, 40, 50, 60, 50, 40, 30, 20, 10, 0, 10, 20],
  c: [30, 20, 10, 0, 10, 20, 30, 40, 50, 60, 50, 40], k: [0, 10, 20, 30, 40, 50, 60, 50, 40, 30, 20, 10],
}
export const NATURE_TA = { n: 'மனித ராசி', j: 'நீர் ராசி', c: 'நாற்கால் ராசி', k: 'கீட ராசி' }

/** பாவ பலம் of the 12 bhavas, given the shadbala() result. Bhava madhya = lagna degree + 30° × (n − 1). */
export function bhavaBala(chart, sb) {
  const pos = chart?.positions
  const asc = lonOf(chart?.ascDetails) ?? chart?.asc
  if (!sb || asc == null) return null
  const ascSign = Math.floor(asc / 30), half = (asc % 30) < 15 ? 0 : 1
  const waxing = mod(lonOf(pos.Moon) - lonOf(pos.Sun)) < 180
  const benefic = (p) => ['Jupiter', 'Venus', 'Mercury'].includes(p) || (p === 'Moon' && waxing)
  const rows = []
  for (let h = 1; h <= 12; h++) {
    const s = mod(ascSign + h - 1, 12)
    const nat = NATURE[s].split('|')[NATURE[s].includes('|') ? half : 0]
    const lord = LORD[s]
    const madhya = mod(asc + 30 * (h - 1))
    let drik = 0
    for (const q of SEVEN) drik += (benefic(q) ? 1 : -1) * drishti(madhya - lonOf(pos[q]), q)
    const r = { house: h, sign: s, lord, nature: nat, adhipati: sb.rows[lord].total, dig: DIG[nat][h - 1], drik: drik / 4 }
    r.total = r.adhipati + r.dig + r.drik
    r.rupa = r.total / 60
    rows.push(r)
  }
  const order = [...rows].sort((a, b) => b.total - a.total).map((r) => r.house)
  return { rows, order }
}
