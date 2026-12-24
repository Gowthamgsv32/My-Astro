import { SIGN_LORDS } from './tables.js'

// Thirumana porutham as used in Tamil Nadu, following the "ஒரு நொடியில் திருமணப் பொருத்தம்"
// star-to-star tables: same star fails தினம்; ராசி is good when the groom's rasi is the same or
// 7th–12th from the bride's; ராசி அதிபதி fails only when the bride's lord treats the groom's lord
// as an enemy; வசியம் is read from the bride's rasi; நாடி added (11 poruthams).
// Counting is from the bride's (girl's) nakshatra / rasi to the groom's. Every result carries its reason.

export const GOOD = 'uttamam'
export const AVERAGE = 'madhyamam'
export const BAD = 'none'

// Yoni animal per nakshatra (species key), and enemy pairs.
const YONI = ['horse', 'elephant', 'goat', 'serpent', 'serpent', 'dog', 'cat', 'goat', 'cat', 'rat', 'rat', 'cow', 'buffalo', 'tiger', 'buffalo', 'tiger', 'deer', 'deer', 'dog', 'monkey', 'mongoose', 'monkey', 'lion', 'horse', 'lion', 'cow', 'elephant']
const YONI_ENEMY = [['horse', 'buffalo'], ['elephant', 'lion'], ['goat', 'monkey'], ['serpent', 'mongoose'], ['dog', 'deer'], ['cat', 'rat'], ['cow', 'tiger']]

// Gana per nakshatra: d = deva, m = manushya, r = rakshasa.
export const GANA = 'dmrmdmddrrmmdrdrdrrmmdrrmmd'.split('')

// Rajju per nakshatra: pada, kati (ooru), nabhi (udara), kantha, siro.
const RAJJU_ORDER = ['pada', 'kati', 'nabhi', 'kantha', 'siro', 'kantha', 'nabhi', 'kati', 'pada']
export const RAJJU = Array.from({ length: 27 }, (_, i) => RAJJU_ORDER[i % 9])

// Vedhai pairs (0-based nakshatra indices); Mrigashira, Chitra, Dhanishta afflict each other.
export const VEDHA = [[0, 17], [1, 16], [2, 15], [3, 14], [5, 21], [6, 20], [7, 19], [8, 18], [9, 26], [10, 25], [11, 24], [12, 23], [4, 13], [4, 22], [13, 22]]

// Nadi per nakshatra: a = ஆதி, m = மத்திய, n = அந்திய (same nadi fails).
export const NADI = 'amnnmaamnnmaamnnmaamnnmaamn'.split('')

// Vasya rasis: for each rasi, the rasis that are "vasya" to it.
const VASYA = [[4, 7], [3, 6], [5], [7, 8], [6], [1, 11], [9, 5], [3, 5], [11], [0, 10], [0], [9]]

// Natural planetary relationships (friends / enemies; others neutral).
const FRIENDS = { Sun: ['Moon', 'Mars', 'Jupiter'], Moon: ['Sun', 'Mercury'], Mars: ['Sun', 'Moon', 'Jupiter'], Mercury: ['Sun', 'Venus'], Jupiter: ['Sun', 'Moon', 'Mars'], Venus: ['Mercury', 'Saturn'], Saturn: ['Mercury', 'Venus'] }
const ENEMIES = { Sun: ['Venus', 'Saturn'], Moon: [], Mars: ['Mercury'], Mercury: ['Moon'], Jupiter: ['Mercury', 'Venus'], Venus: ['Sun', 'Moon'], Saturn: ['Sun', 'Moon', 'Mars'] }
const relation = (a, b) => (FRIENDS[a].includes(b) ? 'friend' : ENEMIES[a].includes(b) ? 'enemy' : 'neutral')

/** Rasi (0..11) of a nakshatra (0..26) and pada (0..3). */
export const rasiOf = (nak, pada) => Math.floor((nak * 4 + pada) / 9)

/**
 * girl, boy: { nakshatra: 0..26, rasi: 0..11 }
 * Returns 11 results: { id, status, info } (info holds values for the explanation).
 */
export function computePorutham(girl, boy) {
  const n = ((boy.nakshatra - girl.nakshatra + 27) % 27) + 1 // girl's star counted as 1
  const r = ((boy.rasi - girl.rasi + 12) % 12) + 1
  const sameStar = girl.nakshatra === boy.nakshatra
  const res = []

  // 1. Dinam
  const rem = n % 9
  res.push({ id: 'dinam', status: !sameStar && [0, 2, 4, 6, 8].includes(rem) ? GOOD : BAD, info: { n, sameStar } })

  // 2. Ganam
  const g = GANA[girl.nakshatra], b = GANA[boy.nakshatra]
  const gana = g === b ? GOOD : g !== 'r' && b !== 'r' ? AVERAGE : BAD
  res.push({ id: 'ganam', status: gana, info: { girl: g, boy: b } })

  // 3. Mahendram
  res.push({ id: 'mahendram', status: [4, 7, 10, 13, 16, 19, 22, 25].includes(n) ? GOOD : BAD, info: { n } })

  // 4. Stree Deergham
  res.push({ id: 'streeDeergham', status: n > 13 ? GOOD : n > 7 ? AVERAGE : BAD, info: { n } })

  // 5. Yoni
  const yg = YONI[girl.nakshatra], yb = YONI[boy.nakshatra]
  const enemy = YONI_ENEMY.some(([x, y]) => (x === yg && y === yb) || (x === yb && y === yg))
  res.push({ id: 'yoni', status: yg === yb ? GOOD : enemy ? BAD : AVERAGE, info: { girl: yg, boy: yb } })

  // 6. Rasi
  const rasi = r === 1 || r >= 7 ? GOOD : BAD
  res.push({ id: 'rasi', status: rasi, info: { r } })

  // 7. Rasi Adhipathi
  const lg = SIGN_LORDS[girl.rasi], lb = SIGN_LORDS[boy.rasi]
  let adhi
  if (lg === lb) adhi = GOOD
  else {
    const rel = [relation(lg, lb), relation(lb, lg)]
    adhi = rel[0] === 'enemy' ? BAD : rel.every((x) => x === 'friend') ? GOOD : AVERAGE
  }
  res.push({ id: 'rasiAdhipathi', status: adhi, info: { girl: lg, boy: lb, enemy: lg !== lb && relation(lg, lb) === 'enemy' } })

  // 8. Vasyam
  const vasya = VASYA[girl.rasi].includes(boy.rasi)
  res.push({ id: 'vasyam', status: vasya ? GOOD : BAD, info: { list: VASYA[girl.rasi] } })

  // 9. Rajju (essential)
  res.push({ id: 'rajju', status: RAJJU[girl.nakshatra] === RAJJU[boy.nakshatra] ? BAD : GOOD, essential: true, info: { girl: RAJJU[girl.nakshatra], boy: RAJJU[boy.nakshatra] } })

  // 10. Vedhai (essential)
  const vedha = VEDHA.some(([x, y]) => (x === girl.nakshatra && y === boy.nakshatra) || (y === girl.nakshatra && x === boy.nakshatra))
  res.push({ id: 'vedhai', status: vedha ? BAD : GOOD, essential: true, info: {} })

  // 11. Nadi
  const ng = NADI[girl.nakshatra], nb = NADI[boy.nakshatra]
  res.push({ id: 'nadi', status: ng === nb ? BAD : GOOD, info: { girl: ng, boy: nb } })

  const matched = res.filter((x) => x.status !== BAD).length
  const essentialOk = res.filter((x) => x.essential).every((x) => x.status !== BAD)
  return { results: res, matched, essentialOk, n, r }
}
