// Extra transit-Rahu rules taken line by line from the five கோச்சார ராகு PDFs
// (OCR, cleaned and de-duplicated against the curated lists in rahuGochara.js).
// rahuRules.json: { files, rules: { ctx: [[fileIdx, page, text, flag?]] } }
//   ctx  'Sun'…'Ketu' – natal planet with transit Rahu over it
//        'H1'…'H12'   – Rahu in that house, or over that house's lord
//   flag 'F' – only for a female chart, 'C' – only for a child
// Statements that need a chart condition are coded below (conditionalRules).

import DATA from './rahuRules.json' with { type: 'json' }
import { names } from './astro.js'
import { SIGN_LORDS } from './tables.js'

export const EXTRA_FILES = DATA.files
const src = (f, p) => `${DATA.files[f]} • பக்கம் ${p}`

/** PDF lines for a context, filtered for the chart: [{ text, source }]. */
export function extraRules(ctx, chart, { age } = {}) {
  const female = chart?.gender === 'female'
  return (DATA.rules[ctx] || [])
    .filter(([, , , flag]) => !flag || (flag === 'F' ? female : age != null && age < 13))
    .map(([f, p, text]) => ({ text, source: src(f, p) }))
}

/** Number of PDF lines stored for a context (before chart filters). */
export const extraCount = (ctx) => (DATA.rules[ctx] || []).length

const signOf = (chart, p) => chart.positions?.[p]?.sign
const PLANETS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu']

/**
 * Rules from the PDFs that only apply when the natal chart meets a condition,
 * for natal `planet` with transit Rahu over it. Returns [{ text, why, source }].
 */
export function conditionalRules(chart, planet) {
  const s = signOf(chart, planet)
  if (!Number.isInteger(s)) return []
  const at = (n) => (s + n - 1) % 12 // sign n-th from the planet
  const inSign = (sign) => PLANETS.filter((q) => q !== planet && signOf(chart, q) === sign)
  const trine = [...inSign(at(5)), ...inSign(at(9))]
  const lordOf = (h) => SIGN_LORDS[(chart.ascSign + h - 1) % 12]
  const P = names[planet]
  const out = []
  const add = (ok, text, why, source) => { if (ok) out.push({ text, why, source }) }
  const list = (ps) => ps.map((q) => names[q]).join(', ')

  if (planet === 'Mars') {
    add(trine.includes('Saturn') || trine.includes('Ketu') || !trine.length, 'திருமணத் தடை / தாமதம் பற்றிய கேள்வி இருக்கும்.',
      trine.length ? `செவ்வாய்க்கு திரிகோணத்தில் தடை கிரகம் (${list(trine)})` : 'செவ்வாய்க்கு திரிகோணத்தில் கிரகம் இல்லை', src(0, 18))
    add(trine.includes('Saturn'), 'சொத்தைப் பல் / பல் தொந்தரவு இருக்கும்.', 'செவ்வாய்க்கு திரிகோணத்தில் சனி', src(0, 20))
    add(trine.includes('Mercury'), 'இரண்டு பற்கள் தொந்தரவு செய்யும்.', 'செவ்வாய்க்கு திரிகோணத்தில் புதன்', src(0, 20))
  }
  if (planet === 'Mercury') {
    const c = inSign(s).filter((q) => q === 'Sun' || q === 'Saturn')
    add(c.length, 'செல்போன் / டிஸ்ப்ளே மாற்றுவார்கள்.', `புதனுடன் ${list(c)} சம்பந்தம்`, src(0, 33))
  }
  if (planet === 'Venus') {
    const t = trine.filter((q) => q === 'Saturn' || q === 'Ketu')
    add(t.length, 'திருமண முயற்சியில் தடை / தாமதம் இருக்கும்.', `சுக்கிரனுக்கு திரிகோணத்தில் ${list(t)}`, src(0, 52))
  }
  if (planet === 'Saturn') {
    const e = inSign(at(11))
    add(e.length, `சனிக்கு 11-ல் உள்ள ${list(e)} – அந்த கிரக காரகத்துவமான தொழில் வரும், லாபம் வரும்.`, `ஜனன சனிக்கு 11-ம் இடத்தில் ${list(e)}`, src(0, 60))
  }
  if (planet === 'Jupiter') {
    const e = inSign(at(2))
    add(e.length, 'வருமானம் தடை இல்லாமல் இருக்கும்.', `குருவுக்கு 2-ல் ${list(e)}`, src(0, 41))
  }
  if (planet === 'Moon') {
    const c = inSign(s).filter((q) => q === 'Mars' || q === lordOf(4))
    add(c.length, 'வாகனம் / இடம் விற்பது நடக்கும்.', `சந்திரனுடன் ${list(c)} (4-ம் அதிபதி / செவ்வாய்) தொடர்பு`, src(2, 2))
  }
  if (planet === 'Sun') {
    add(signOf(chart, 'Rahu') === s, 'ஜனன ஜாதகத்தில் சூரியனுடன் ராகு இணைந்திருப்பதால் பலன் இரட்டிப்பாக, உடனே நடக்கும்.', 'ஜனன சூரியனுடன் ராகு', src(3, 3))
    const m = (signOf(chart, 'Mars') - s + 12) % 12 + 1
    add([6, 8, 12].includes(m), 'விருப்ப ஓய்வு (VRS) எண்ணம் வரும்; மாடியில் கூரை போடுவது அல்லது சுத்தம் செய்வது நடக்கும்.', `சூரியனுக்கு ${m}-ல் செவ்வாய்`, src(3, 3))
    const l8 = lordOf(8)
    add(l8 === 'Sun' || signOf(chart, l8) === s, 'அரசுக்கு அபராதத் தொகை செலுத்துவது / வழக்கு – கவனம் தேவை.', l8 === 'Sun' ? 'சூரியன் 8-ம் அதிபதி' : `8-ம் அதிபதி ${names[l8]} சூரியனுடன்`, src(3, 3))
  }
  return out.map((x) => ({ ...x, why: `${x.why} – ${P} மேல் கோச்சார ராகு` }))
}
