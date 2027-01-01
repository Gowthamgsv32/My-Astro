// பெயர் நட்சத்திரம்: the first letter of a name → நட்சத்திரம் பாதம் (and ராசி), from the
// "பெயரின் முதல் எழுத்து – நட்சத்திரம் – ராசி" table. Each pada has its own sound; Tamil
// script writes several Sanskrit sounds with one letter, so one letter can point to more than one pada.
export const PADA_LETTERS = [
  ['சு', 'சே', 'சோ', 'ல'], // அசுவினி
  ['லி', 'லு', 'லே', 'லோ'], // பரணி
  ['அ', 'இ', 'உ', 'ஏ'], // கார்த்திகை
  ['ஓ', 'வ', 'வி', 'வு'], // ரோகிணி
  ['வே', 'வோ', 'கா', 'கி'], // மிருகசீரிடம்
  ['கு', 'க', 'ங', 'ச'], // திருவாதிரை
  ['கே', 'கோ', 'ஹ', 'ஹி'], // புனர்பூசம்
  ['ஹு', 'ஹே', 'ஹோ', 'ட'], // பூசம்
  ['டி', 'டு', 'டே', 'டோ'], // ஆயில்யம்
  ['ம', 'மி', 'மு', 'மே'], // மகம்
  ['மோ', 'ட', 'டி', 'டு'], // பூரம்
  ['டே', 'டோ', 'ப', 'பி'], // உத்திரம்
  ['பு', 'ஷ', 'ண', 'ட'], // அஸ்தம்
  ['பே', 'போ', 'ர', 'ரி'], // சித்திரை
  ['ரு', 'ரே', 'ரோ', 'த'], // சுவாதி
  ['தி', 'து', 'தே', 'தோ'], // விசாகம்
  ['ந', 'நி', 'நு', 'நே'], // அனுஷம்
  ['நோ', 'ய', 'யி', 'யு'], // கேட்டை
  ['யே', 'யோ', 'ப', 'பி'], // மூலம்
  ['பு', 'த', 'ப', 'ட'], // பூராடம்
  ['பே', 'போ', 'ஜ', 'ஜி'], // உத்திராடம்
  ['ஜு', 'ஜே', 'ஜோ', 'கா'], // திருவோணம்
  ['க', 'கி', 'கு', 'கே'], // அவிட்டம்
  ['கோ', 'ஸ', 'ஸி', 'ஸு'], // சதயம்
  ['ஸே', 'ஸோ', 'த', 'தி'], // பூரட்டாதி
  ['து', 'த', 'ஞ', 'ந'], // உத்திரட்டாதி
  ['தே', 'தோ', 'ச', 'சி'], // ரேவதி
]

const VIRAMA = '்'
// vowel signs → vowel class
const SIGN_CLASS = { 'ா': 'a', 'ி': 'i', 'ீ': 'i', 'ு': 'u', 'ூ': 'u', 'ெ': 'e', 'ே': 'e', 'ை': 'e', 'ொ': 'o', 'ோ': 'o', 'ௌ': 'o' }
// independent vowels
const VOWEL_CLASS = { 'அ': 'a', 'ஆ': 'a', 'இ': 'i', 'ஈ': 'i', 'உ': 'u', 'ஊ': 'u', 'எ': 'e', 'ஏ': 'e', 'ஐ': 'e', 'ஒ': 'o', 'ஓ': 'o', 'ஔ': 'o' }
const isConsonant = (c) => c >= 'க' && c <= 'ஹ'

/** First syllable of a Tamil word as { c: consonant ('' for a vowel), v: a|i|u|e|o }, or null. */
export function firstSyllable(text) {
  const s = (text || '').normalize('NFC').replace(/^\s*(ஸ்ரீ|ஶ்ரீ)\s+/, '').trim()
  const ch = [...s]
  const c0 = ch[0]
  if (!c0) return null
  if (VOWEL_CLASS[c0]) return { c: '', v: VOWEL_CLASS[c0] }
  if (!isConsonant(c0)) return null
  let i = 1
  // a cluster such as ஸ்ரீ / க்ரு: keep the first consonant, take the vowel of the next letter
  while (ch[i] === VIRAMA && isConsonant(ch[i + 1] || '')) i += 2
  return { c: c0, v: SIGN_CLASS[ch[i]] || 'a' }
}

const key = (syl) => (syl ? `${syl.c}|${syl.v}` : '')
const PADAS = PADA_LETTERS.flatMap((ls, nak) => ls.map((l, pada) => ({ nak, pada, letter: l, k: key(firstSyllable(l)) })))

/**
 * Padas whose sound matches the first letter of `name`.
 * exact = same consonant and vowel; otherwise the same consonant with any vowel (approximate).
 */
export function starsForName(name) {
  const syl = firstSyllable(name)
  if (!syl) return { syl: null, exact: [], near: [] }
  const exact = PADAS.filter((p) => p.k === key(syl))
  const near = exact.length ? [] : PADAS.filter((p) => p.k.split('|')[0] === syl.c)
  return { syl, exact, near }
}

/** Letters to start a name with, for a நட்சத்திரம் / பாதம் (0-based). */
export const lettersFor = (nak, pada) => ({ pada: PADA_LETTERS[nak]?.[pada], star: PADA_LETTERS[nak] || [] })

// every written form of a sound class: a vowel letter, or a consonant with its vowel signs
const VOWEL_FORMS = { a: ['அ', 'ஆ'], i: ['இ', 'ஈ'], u: ['உ', 'ஊ'], e: ['எ', 'ஏ', 'ஐ'], o: ['ஒ', 'ஓ', 'ஔ'] }
const SIGN_FORMS = { a: ['', 'ா'], i: ['ி', 'ீ'], u: ['ு', 'ூ'], e: ['ெ', 'ே', 'ை'], o: ['ொ', 'ோ', 'ௌ'] }

/** All letters a name may start with for one table letter: 'சு' → ['சு', 'சூ'], 'சே' → ['செ', 'சே', 'சை']. */
export function letterForms(letter) {
  const s = firstSyllable(letter)
  if (!s) return []
  return s.c ? SIGN_FORMS[s.v].map((m) => s.c + m) : VOWEL_FORMS[s.v]
}

/**
 * Does `name` start with a letter of this நட்சத்திரம் / பாதம்?
 * 'pada' = the பாத எழுத்து; 'star' = a letter of another பாதம் of the same star; 'none'; null when unreadable.
 */
export function nameFits(name, nak, pada) {
  const syl = firstSyllable(name)
  if (!syl) return null
  const k = key(syl)
  if (key(firstSyllable(PADA_LETTERS[nak][pada])) === k) return 'pada'
  return PADA_LETTERS[nak].some((l) => key(firstSyllable(l)) === k) ? 'star' : 'none'
}

// English spelling → Tamil first letter(s). English letters hide Tamil distinctions (S = ஸ or ச,
// T = ட or த, N = ந or ண), so a name may give two or three candidate letters.
const EN_CONS = [
  ['chh', ['ச']], ['ch', ['ச']], ['sh', ['ஷ', 'ச']], ['kh', ['க']], ['gh', ['க']], ['th', ['த']], ['dh', ['த']],
  ['ph', ['ப']], ['bh', ['ப']], ['jh', ['ஜ']], ['gn', ['ஞ']], ['ny', ['ஞ']],
  ['k', ['க']], ['q', ['க']], ['g', ['க']], ['c', ['க']], ['j', ['ஜ']], ['z', ['ஜ']], ['s', ['ஸ', 'ச']], ['t', ['ட', 'த']], ['d', ['ட', 'த']],
  ['n', ['ந', 'ண']], ['p', ['ப']], ['f', ['ப']], ['b', ['ப']], ['m', ['ம']], ['y', ['ய']], ['r', ['ர']], ['l', ['ல']], ['v', ['வ']], ['w', ['வ']], ['h', ['ஹ']],
]
const EN_VOW = [['aa', 'a'], ['ai', 'e'], ['ay', 'e'], ['au', 'o'], ['ow', 'o'], ['ee', 'i'], ['ea', 'i'], ['oo', 'u'], ['ou', 'u'], ['a', 'a'], ['i', 'i'], ['y', 'i'], ['u', 'u'], ['e', 'e'], ['o', 'o']]
const V_LETTER = { a: 'அ', i: 'இ', u: 'உ', e: 'ஏ', o: 'ஓ' }
const V_SIGN = { a: '', i: 'ி', u: 'ு', e: 'ே', o: 'ோ' }

/** Tamil letters an English-spelt name may start with: 'Suresh' → ['ஸு', 'சு']. */
export function englishStarts(name) {
  let s = (name || '').toLowerCase().replace(/^\s*(sri|shri|shree|sree)\s+/, '').replace(/[^a-z]/g, '')
  if (!s) return []
  // a 'c' before e / i sounds like s / ch
  let cons = null
  for (const [k, v] of EN_CONS) if (s.startsWith(k)) { cons = k === 'c' && /^c[eiy]/.test(s) ? ['ச', 'ஸ'] : v; s = s.slice(k.length); break }
  // a second consonant (Krishna, Pradeep, Shreya): the vowel after the cluster
  if (cons) s = s.replace(/^[rlyvw](?=[aeiouy])/, '')
  let vow = 'a'
  for (const [k, v] of EN_VOW) if (s.startsWith(k)) { vow = v; break }
  return cons ? cons.map((c) => c + V_SIGN[vow]) : [V_LETTER[vow]]
}

const STAR_LORD = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury']
const SIGN_LORD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter']
export const padaRasi = (nak, pada) => Math.floor((nak * 4 + pada) / 9)

/**
 * பெயர் நட்சத்திரம் for a name in Tamil or English:
 * { english, letters (Tamil first letters tried), exact, padas: [{ nak, pada, letter, rasi, starLord, rasiLord }] }.
 */
export function nameReading(name) {
  const text = (name || '').trim()
  const english = /^[\sA-Za-z.'-]+$/.test(text) && /[A-Za-z]/.test(text)
  const letters = english ? englishStarts(text) : (firstSyllable(text) ? [text] : [])
  const seen = new Set(), padas = []
  let exact = false
  for (const l of letters) {
    const r = starsForName(l)
    if (r.exact.length) exact = true
    for (const p of r.exact.length ? r.exact : r.near) {
      const k = p.nak * 4 + p.pada
      if (seen.has(k)) continue
      seen.add(k)
      const rasi = padaRasi(p.nak, p.pada)
      padas.push({ nak: p.nak, pada: p.pada, letter: p.letter, rasi, starLord: STAR_LORD[p.nak % 9], rasiLord: SIGN_LORD[rasi], exact: r.exact.length > 0 })
    }
  }
  if (exact) for (let i = padas.length - 1; i >= 0; i--) if (!padas[i].exact) padas.splice(i, 1)
  padas.sort((a, b) => a.nak * 4 + a.pada - (b.nak * 4 + b.pada))
  const syl = !english && firstSyllable(text)
  return { english, letters: english ? letters : syl ? [syl.c ? syl.c + V_SIGN[syl.v] : V_LETTER[syl.v]] : [], exact, padas }
}

export const TARA_FULL = ['ஜன்ம தாரை', 'சம்பத்து தாரை', 'விபத்து தாரை', 'க்ஷேம தாரை', 'பிரத்யக் தாரை', 'சாதக தாரை', 'வதை தாரை', 'மைத்ர தாரை', 'பரம மைத்ர தாரை']
/** Tara from the birth star to the name star: { n 1–9, name, tone }. */
export function nameTara(birthNak, nameNak) {
  const n = (((nameNak - birthNak + 27) % 27) % 9) + 1
  return { n, name: TARA_FULL[n - 1], tone: [2, 4, 6, 8, 9].includes(n) ? 'good' : n === 1 ? 'mid' : 'warn' }
}
