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
