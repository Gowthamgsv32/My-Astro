// பிறந்த தேதியைக் கொண்டு நட்சத்திரம், ராசி அறிதல் – the short hand method from the user's PDF
// (தகவல்: GRV): (year mod 19) × 11 + month number + date, mod 30 = திதி; the Sun's star + திதி
// (less 1 for every 10 tithis, since 30 tithis make 27 stars) = the Moon's star.

/** Month numbers of the method, January … December. */
export const MONTH_NO = [0, 1, 0, 1, 2, 3, 4, 5, 7, 7, 9, 9]
export const MONTH_TA = ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்']

/** Steps for a date 'YYYY-MM-DD'; sunNak (0..26) is the Sun's star that day (from the ephemeris). */
export function dobStar(dateStr, sunNak) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const rem = y % 19
  const times = rem * 11
  const mno = MONTH_NO[m - 1]
  const sum = times + mno + d
  const t = sum % 30 || 30 // 1..30; 30 = அமாவாசை
  const skip = Math.floor(t / 10) // 10 → 9, 20 → 18, 29 → 27 (30 → 27)
  const add = t - skip
  const nak = sunNak == null ? null : (sunNak + add) % 27
  return { y, m, d, rem, times, mno, sum, t, skip, add, nak, quotient: Math.floor(sum / 30) }
}

/**
 * திருத்தம்: with the Sun's longitude (degrees) the Moon is about sunLon + (tithi − ½) × 12°,
 * which puts the star right far more often than adding whole stars (checked 1940–2035).
 */
export function refinedStar(sunLon, t) {
  const moon = (((sunLon + (t - 0.5) * 12) % 360) + 360) % 360
  return { moon, nak: Math.floor(moon / (360 / 27)) % 27, sign: Math.floor(moon / 30) }
}

/** Method tithi (1..30) → chart tithi index (0..29). */
export const tithiIndex = (t) => t - 1
