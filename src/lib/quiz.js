// 📚 தினம் ஒரு பாடம்: 5 multiple-choice questions a day, built from the app's own tables (star and
// sign lords, exaltation, dasa years and order, star deities and trees, which house a customer
// question is read from). The same 5 for everyone on a date; answers and streak stay on this device.
import { nakshatras, signs } from './astro.js'
import { DASA_ORDER, DASA_YEARS, EXALTATION, SIGN_LORDS } from './tables.js'
import { NAK_INFO } from './nakshatraWorship.js'
import { QB_TOPICS } from './questionBank.js'

export const QUIZ_KEY = 'astro.quiz.v1'
const PN = { Sun: 'சூரியன்', Moon: 'சந்திரன்', Mars: 'செவ்வாய்', Mercury: 'புதன்', Jupiter: 'குரு', Venus: 'சுக்கிரன்', Saturn: 'சனி', Rahu: 'ராகு', Ketu: 'கேது' }
const PL = Object.keys(PN)

// Small seeded random (mulberry32) so a date always gives the same questions.
function rng(seed) {
  let a = seed >>> 0
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
const hash = (s) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261)

/** Four options with the right one among them: → { options, answer }. */
function choices(r, right, pool) {
  const others = [...new Set(pool.filter((x) => x !== right))]
  const pick = []
  while (pick.length < 3 && others.length) pick.push(others.splice(Math.floor(r() * others.length), 1)[0])
  const options = [...pick]
  const answer = Math.floor(r() * (options.length + 1))
  options.splice(answer, 0, right)
  return { options, answer }
}

const MAKERS = [
  (r) => { const i = Math.floor(r() * 27); const L = DASA_ORDER[i % 9]; return { q: `${nakshatras[i]} நட்சத்திரத்தின் அதிபதி (தசா நாதன்) யார்?`, ...choices(r, PN[L], PL.map((p) => PN[p])), why: `நட்சத்திர அதிபதிகள் கேது முதல் புதன் வரை 9-9 ஆக மீண்டும் வரும்; ${nakshatras[i]} → ${PN[L]}.` } },
  (r) => { const i = Math.floor(r() * 12); return { q: `${signs[i]} ராசியின் அதிபதி யார்?`, ...choices(r, PN[SIGN_LORDS[i]], PL.slice(0, 7).map((p) => PN[p])), why: `${signs[i]} – ${PN[SIGN_LORDS[i]]} வீடு.` } },
  (r) => { const p = PL[Math.floor(r() * 7)]; return { q: `${PN[p]} உச்சம் பெறும் ராசி எது?`, ...choices(r, signs[EXALTATION[p]], signs), why: `${PN[p]} ${signs[EXALTATION[p]]}-ல் உச்சம், அதற்கு 7-ம் ராசியான ${signs[(EXALTATION[p] + 6) % 12]}-ல் நீசம்.` } },
  (r) => { const p = PL[Math.floor(r() * 7)]; const d = (EXALTATION[p] + 6) % 12; return { q: `${PN[p]} நீசம் அடையும் ராசி எது?`, ...choices(r, signs[d], signs), why: `உச்ச ராசிக்கு (${signs[EXALTATION[p]]}) 7-ம் ராசி நீசம் → ${signs[d]}.` } },
  (r) => { const p = DASA_ORDER[Math.floor(r() * 9)]; return { q: `${PN[p]} மகா தசை எத்தனை ஆண்டுகள்?`, ...choices(r, `${DASA_YEARS[p]} ஆண்டு`, Object.values(DASA_YEARS).map((y) => `${y} ஆண்டு`)), why: 'விம்சோத்தரி: கேது 7, சுக்கிரன் 20, சூரியன் 6, சந்திரன் 10, செவ்வாய் 7, ராகு 18, குரு 16, சனி 19, புதன் 17 = 120 ஆண்டு.' } },
  (r) => { const k = Math.floor(r() * 9); const p = DASA_ORDER[k]; const n = DASA_ORDER[(k + 1) % 9]; return { q: `${PN[p]} தசைக்கு அடுத்து வரும் தசை எது?`, ...choices(r, PN[n], DASA_ORDER.filter((x) => x !== p).map((x) => PN[x])), why: 'தசை வரிசை: கேது → சுக்கிரன் → சூரியன் → சந்திரன் → செவ்வாய் → ராகு → குரு → சனி → புதன்.' } },
  (r) => { const i = Math.floor(r() * 27); return NAK_INFO[i]?.deity && { q: `${nakshatras[i]} நட்சத்திரத்தின் அதிதேவதை யார்?`, ...choices(r, NAK_INFO[i].deity, NAK_INFO.map((x) => x.deity).filter(Boolean)), why: `${nakshatras[i]} – ${NAK_INFO[i].deity}.` } },
  (r) => { const i = Math.floor(r() * 27); return NAK_INFO[i]?.tree && { q: `${nakshatras[i]} நட்சத்திரத்தின் விருட்சம் (மரம்) எது?`, ...choices(r, NAK_INFO[i].tree, NAK_INFO.map((x) => x.tree).filter(Boolean)), why: `${nakshatras[i]} – ${NAK_INFO[i].tree}. அந்த மரத்தை வளர்ப்பதும் வணங்குவதும் நட்சத்திர பரிகாரம்.` } },
  (r) => {
    const list = QB_TOPICS.filter((t) => !t.hidden)
    const t = list[Math.floor(r() * list.length)]
    const q = t.qs[Math.floor(r() * t.qs.length)]
    return { q: `“${q}” – முதன்மையாக எந்த பாவம் பார்க்க வேண்டும்?`, ...choices(r, `${t.houses[0]}-ம் இடம்`, Array.from({ length: 12 }, (_, h) => `${h + 1}-ம் இடம்`)), why: `பார்க்கும் முறை: ${t.look}` }
  },
]

/** The 5 questions for a date (YYYY-MM-DD). */
export function quizFor(ymd, count = 5) {
  const r = rng(hash(ymd))
  const out = []
  const used = new Set()
  for (let guard = 0; out.length < count && guard < 60; guard++) {
    const m = Math.floor(r() * MAKERS.length)
    if (used.has(m) && used.size < MAKERS.length) continue
    const x = MAKERS[m](r)
    if (!x || out.some((y) => y.q === x.q)) continue
    used.add(m)
    out.push(x)
  }
  return out
}

export const loadQuiz = () => { try { return JSON.parse(localStorage.getItem(QUIZ_KEY)) || {} } catch { return {} } }
export const saveQuiz = (v) => { try { localStorage.setItem(QUIZ_KEY, JSON.stringify(v)) } catch { /* full */ } }
