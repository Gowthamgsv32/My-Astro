// பஞ்சபட்சி calculations from the book's rules (see data.js). Times are ISO strings.
import {
  ACT_RANK, BIRD_POWER, DUR, FRIENDS, GRADES, GROUP, PADU, RULER, SEQ, STAR_GROUP_BIRD, STEP, VOWEL_BIRD, starGroup,
} from './data.js'

const m5 = (n) => ((n % 5) + 5) % 5
const INV = { 1: 1, '-1': -1, '-2': 2 } // inverse of the bird step mod 5

/** வளர்பிறை (P) for tithi 0–14, தேய்பிறை (A) for 15–29. */
export const pakshaOf = (tithi) => (tithi < 15 ? 'P' : 'A')

/** நட்சத்திரப் பட்சி: the birth star with the birth paksha (பக். 43–44, 130–131). */
export const starBird = (nakshatra, paksha) => STAR_GROUP_BIRD[paksha][starGroup(nakshatra)]

/** Vowel group 0–4 (அ, இ, உ, எ, ஒ) of the first letter of a Tamil name, or null. */
export function vowelGroup(name) {
  const s = String(name || '').trim()
  if (!s) return null
  const c = s[0], n = s[1] || ''
  const ind = { 'அ': 0, 'ஆ': 0, 'ஐ': 0, 'ஔ': 0, 'இ': 1, 'ஈ': 1, 'உ': 2, 'ஊ': 2, 'எ': 3, 'ஏ': 3, 'ஒ': 4, 'ஓ': 4 }
  if (c in ind) return ind[c]
  if (c < 'க' || c > 'ஹ') return null
  const sign = { 'ா': 0, 'ை': 0, 'ௌ': 0, 'ி': 1, 'ீ': 1, 'ு': 2, 'ூ': 2, 'ெ': 3, 'ே': 3, 'ொ': 4, 'ோ': 4 }
  if (n === '்') { // a dead consonant first: use the next letter's vowel
    const r = vowelGroup(s.slice(2))
    return r == null ? 0 : r
  }
  return n in sign ? sign[n] : 0
}

/** அட்சரப் பட்சி from the name's first letter (பக். 9–10, 69). */
export const nameBird = (name, paksha) => {
  const v = vowelGroup(name)
  return v == null ? null : VOWEL_BIRD[paksha][v]
}

/** Main activity of bird `b` in jaamam j (1–5) – the general rule, checked against every table in the book. */
export function mainAct(mode, weekday, j, b) {
  const S = RULER[mode][weekday]
  const k = m5((b - S) * INV[STEP[mode]] + (j - 1))
  return SEQ[mode][k]
}

export const isFriend = (paksha, a, b) => FRIENDS[paksha][a].includes(b)
export const relation = (paksha, a, b) => (a === b ? 'self' : isFriend(paksha, a, b) ? 'friend' : 'enemy')

/** நிகர வலு: bird's strength in its main activity × the sub-period ratio (பக். 66–67, 133–134, 141–142). */
export function netStrength(paksha, b, main, sub) {
  const bird = BIRD_POWER[paksha][b] - 0.1 * (4 - ACT_RANK[main])
  return bird * ((ACT_RANK[main] + 1) / 5) * ((ACT_RANK[sub] + 1) / 5)
}

/**
 * One half of a Hindu day for bird `b`: 5 jaamams, each with its 5 sub-periods
 * ({ bird, act, start, end, grade, rel }). `start` / `end` are Date-able; the book's
 * 2 h 24 min jaamam is scaled to the real sunrise–sunset (or sunset–sunrise) length.
 */
export function halfFor(mode, weekday, b, start, end) {
  const t0 = new Date(start).getTime(), t1 = new Date(end).getTime()
  const jl = (t1 - t0) / 5
  const paksha = mode[0]
  const seq = SEQ[mode], st = STEP[mode]
  const rows = GRADES[mode][b][GROUP[paksha][weekday]].split(' ')
  const out = []
  for (let j = 1; j <= 5; j++) {
    const js = t0 + (j - 1) * jl
    const main = mainAct(mode, weekday, j, b)
    const k0 = seq.indexOf(main)
    let t = js
    const subs = []
    for (let i = 0; i < 5; i++) {
      const act = seq[(k0 + i) % 5]
      const bird = m5(b + st * i)
      const len = (DUR[mode][act] / 144) * jl
      subs.push({
        i, bird, act, start: new Date(t).toISOString(), end: new Date(t + len).toISOString(),
        grade: rows[j - 1][i], rel: relation(paksha, b, bird), power: netStrength(paksha, b, main, act),
      })
      t += len
    }
    out.push({ j, main, start: new Date(js).toISOString(), end: new Date(js + jl).toISOString(), subs })
  }
  return out
}

/**
 * The whole Hindu day for bird `b` from a pakshiDay() result: the day half uses the paksha at sunrise,
 * the night half the paksha at sunset (the weekday stays that of the sunrise).
 */
export function dayPlan(day, b) {
  const wd = day.weekday
  const dm = pakshaOf(day.tithiRise) + 'D'
  const nm = pakshaOf(day.tithiSet) + 'N'
  return [
    { half: 'day', mode: dm, start: day.sunrise, end: day.sunset, ruler: RULER[dm][wd], padu: PADU[dm[0]][wd], jaamams: halfFor(dm, wd, b, day.sunrise, day.sunset) },
    { half: 'night', mode: nm, start: day.sunset, end: day.nextSunrise, ruler: RULER[nm][wd], padu: PADU[nm[0]][wd], jaamams: halfFor(nm, wd, b, day.sunset, day.nextSunrise) },
  ]
}

/** The activity of every bird in every jaamam of a half (the book's பஞ்சபட்சிக் கண்ணாடி). */
export function grid(mode, weekday) {
  return [0, 1, 2, 3, 4].map((b) => [1, 2, 3, 4, 5].map((j) => mainAct(mode, weekday, j, b)))
}

/** Where `when` falls in a plan: { half, jaamam, sub } or null. */
export function locate(plan, when = new Date()) {
  const t = new Date(when).getTime()
  for (const h of plan) {
    for (const jm of h.jaamams) {
      if (t < Date.parse(jm.start) || t >= Date.parse(jm.end)) continue
      const sub = jm.subs.find((s) => t >= Date.parse(s.start) && t < Date.parse(s.end)) || jm.subs[4]
      return { half: h, jaamam: jm, sub }
    }
  }
  return null
}

/** Tier of an உத்தமம் sub-period (பக். 71–72): அரசில் அரசு best, then ஊணில் அரசு, அரசில் ஊண், ஊணில் ஊண், then others. */
export function tier(main, sub) {
  const key = main + sub
  const order = ['AA', 'UA', 'AU', 'UU']
  const i = order.indexOf(key)
  if (i >= 0) return i
  return main === 'A' || main === 'U' ? 4 : 5
}

/** All உத்தமம் sub-periods of a plan from `from` on, best first within time order. */
export function goodTimes(plan, from = null) {
  const t = from ? new Date(from).getTime() : -Infinity
  const out = []
  for (const h of plan) for (const jm of h.jaamams) for (const s of jm.subs) {
    if (s.grade !== 'U' || Date.parse(s.end) <= t) continue
    out.push({ ...s, half: h.half, j: jm.j, main: jm.main, tier: tier(jm.main, s.act) })
  }
  return out
}
