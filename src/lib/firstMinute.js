// ⚡ முதல் நிமிடக் குறிப்பு: five short lines to say in the first minute of an online consultation,
// so the client feels understood at once – nature (star + pada), what is on their mind now (the
// running dasa / bhukti's affected houses, nadi method), what changed in the last 2–3 years (bhukti
// start + Saturn from the Moon), the present pressure, and the next helpful window (Jupiter / next
// strong bhukti). Each line is worded as an observation the client can confirm.
import { currentPeriod } from './dasa.js'
import { GOOD_HOUSES, saniPhase } from './gochara.js'
import { HOUSE_HEADLINE, ageNote, customerQuestion } from './kelvi.js'
import { strength } from './myLife.js'
import { BHUKTI_THEME } from './palan.js'
import { PN, ageOf, ym } from './quickReading.js'
import { STAR_CHARACTER } from './starCharacter.js'

const house = (base, sign) => ((sign - base + 12) % 12) + 1
const yr = (iso) => new Date(iso).getFullYear()

/**
 * chart, transit = transitAt(now) ({positions}), jup = [{t, sign}] month list (optional).
 * → { lines: [{icon, head, text, ask}], opening } | null
 */
export function firstMinute(chart, { transit, jup, now = new Date() } = {}) {
  if (!chart?.positions) return null
  const age = ageOf(chart, +now)
  const lines = []
  const moon = chart.positions.Moon?.sign
  // 1 · nature
  const nak = chart.panchang?.nakshatra, pada = chart.panchang?.pada
  const sc = Number.isInteger(nak) ? STAR_CHARACTER[nak] : null
  if (sc) {
    const bits = [sc.core?.[0], sc.padas?.[pada]?.[0]].filter(Boolean)
    if (bits.length) lines.push({ icon: '👤', head: 'குணம்', text: bits.join('; ') + '.', ask: 'இது உங்களுக்குப் பொருந்துகிறதா?' })
  }
  // 2 · what is on the mind (nadi: dasa / bhukti affected houses)
  const cp = chart.dasa ? currentPeriod(chart.dasa, now) : null
  const dasa = cp && chart.dasa.dasas.find((d) => d.lord === cp.dasa && Date.parse(d.start) <= +now && +now < Date.parse(d.end))
  const bh = dasa?.bhuktis.find((b) => Date.parse(b.start) <= +now && +now < Date.parse(b.end))
  if (cp) {
    const q = customerQuestion(chart, { dasaLord: cp.dasa, bhuktiLord: cp.bhukti, dasa })
    const okFor = (h) => h && !(age != null && age < 18 && [5, 7, 12].includes(h)) && !(age != null && age < 21 && h === 5)
    const hs = [q?.main?.house, q?.sub?.house].filter(okFor).filter((h, i, a) => a.indexOf(h) === i)
    if (hs.length) {
      const note = [4, 5, 7, 10, 12].includes(hs[0]) ? ageNote(hs[0], age) : null
      lines.push({ icon: '🎯', head: 'மனதில் ஓடுவது', text: `இப்போது அதிகம் யோசிப்பது: ${HOUSE_HEADLINE[hs[0] - 1][0]}${hs[1] ? `; கூடவே ${HOUSE_HEADLINE[hs[1] - 1][0]}` : ''}.`, ask: 'இதைப் பற்றித்தானே கேட்க வந்தீர்கள்?', note })
    }
  }
  // 3 · last 2–3 years
  const sat = transit?.positions?.Saturn?.sign
  const satH = Number.isInteger(moon) && Number.isInteger(sat) ? house(moon, sat) : null
  const past = []
  const Y = 365.25 * 864e5
  const prevB = dasa?.bhuktis.filter((b) => Date.parse(b.end) <= +now).pop()
  if (bh && +now - Date.parse(bh.start) < Y && prevB) past.push(`${yr(prevB.start)}–${yr(prevB.end)}-இல் (${PN[prevB.lord]} புத்தி) ${BHUKTI_THEME[prevB.lord]?.[0] || ''} தொடர்பான நிகழ்வுகள்; ${yr(bh.start)}-இலிருந்து ${BHUKTI_THEME[cp.bhukti]?.[0] || ''} பக்கம் கவனம் திரும்பியது`)
  else if (bh && +now - Date.parse(bh.start) < 3 * Y) past.push(`${yr(bh.start)}-இலிருந்து (${PN[cp.bhukti]} புத்தி) ${BHUKTI_THEME[cp.bhukti]?.[0] || ''} தொடர்பான மாற்றங்கள்`)
  else if (dasa) {
    const prev = dasa.bhuktis.filter((b) => Date.parse(b.end) <= +now).pop()
    if (prev && +now - Date.parse(prev.start) < 4 * 365.25 * 864e5) past.push(`${yr(prev.start)}–${yr(prev.end)}-இல் (${PN[prev.lord]} புத்தி) ${BHUKTI_THEME[prev.lord]?.[0] || ''} தொடர்பான நிகழ்வு`)
  }
  if (satH && [12, 1, 2, 8, 4, 7].includes(satH)) past.push(`${saniPhase(satH)[0].split(' – ')[0]} காரணமாக உழைப்புக்கு ஏற்ற பலன் தாமதம், மன அழுத்தம்`)
  if (past.length) lines.push({ icon: '⏪', head: 'கடந்த 2–3 வருடம்', text: past.join('; ') + '.', ask: 'சரியா?' })
  // 4 · now
  if (cp && bh) {
    const [tone] = strength(chart, cp.bhukti)
    lines.push({ icon: '⏳', head: 'இப்போது', text: `${PN[cp.dasa]} தசை – ${PN[cp.bhukti]} புத்தி ${ym(bh.end)} வரை: ${tone === 'good' ? 'வாய்ப்புகள் வரும் காலம்; சரியாகப் பயன்படுத்த வேண்டும்' : tone === 'weak' ? 'பொறுமையும் பரிகாரமும் தேவைப்படும் காலம்' : 'நிலையாக நகரும் காலம்; அவசர முடிவு வேண்டாம்'}.` })
  }
  // 5 · next helpful window
  const jupNow = transit?.positions?.Jupiter?.sign
  let next = null
  if (Number.isInteger(moon) && jup?.length) {
    const good = (s) => GOOD_HOUSES.Jupiter.includes(house(moon, s))
    if (Number.isInteger(jupNow) && good(jupNow)) {
      const endM = jup.find((m) => m.t > +now && !good(m.sign))
      next = `குரு இப்போதே சாதகமாக உள்ளார்${endM ? ` (${ym(endM.t)} வரை)` : ''} – இந்தக் காலத்தை நழுவ விடக்கூடாது`
    } else {
      const m = jup.find((x) => x.t > +now && good(x.sign))
      if (m) next = `${ym(m.t)} முதல் குரு சாதகமாக மாறுகிறார் – நல்ல மாற்றம் தொடங்கும்`
    }
  }
  if (!next && dasa) {
    const nb = chart.dasa.dasas.flatMap((d) => d.bhuktis.map((b) => ({ ...b, dasa: d.lord }))).find((b) => Date.parse(b.start) > +now && strength(chart, b.lord)[0] === 'good')
    if (nb) next = `${ym(nb.start)} முதல் ${PN[nb.lord]} புத்தி – வலுவான காலம்`
  }
  if (next) lines.push({ icon: '🌟', head: 'அடுத்த நல்ல காலம்', text: `${next}.` })
  const opening = lines.map((l) => `${l.icon} ${l.text}${l.ask ? ` ${l.ask}` : ''}`).join('\n')
  return { lines, opening, satH }
}
