// பேசும் விதம் – வாக்கு ஸ்தானம் (2-ம் பாவம்), its lord and the planets tied to it hint at how a
// person speaks. Reworded briefly from a short Tamil note on the 2nd house; crude-speech items
// are folded into gentler "care needed" lines, and single-planet items are read as that planet
// sitting in the 2nd house or joining its lord, so they don't fire for everyone.
import { evalRule, makeCtx } from './goldenPoints2.js'

const AB = { Su: 'Sun', Mo: 'Moon', Ma: 'Mars', Me: 'Mercury', Ju: 'Jupiter', Ve: 'Venus', Sa: 'Saturn', Ra: 'Rahu', Ke: 'Ketu' }
/** a and b together, and one of them in the 2nd house or its lord */
const pair = (a, b) => [`${a}@2`, `${b}@2`, `${a}=L2`, `${b}=L2`].map((x) => `${a}+${b}&${x}`).join('|')
const in2 = (c, p) => c.house(AB[p]) === 2
const retroIn2 = (c) => Object.values(AB).some((p) => p !== 'Rahu' && p !== 'Ketu' && c.house(p) === 2 && c.retro(p))
const lordWeak = (c) => { const l = c.lord(2); return c.deb(l) || ([6, 8, 12].includes(c.house(l)) && !c.own(l) && !c.exa(l)) }
const lordGood = (c) => {
  const l = c.lord(2), m = c.mates(l)
  return (c.own(l) || c.exa(l) || m.some((q) => ['Jupiter', 'Venus'].includes(q)) || c.asp('Jupiter', l)) && !m.some((q) => ['Saturn', 'Rahu', 'Ketu', 'Mars'].includes(q))
}

/** [tone g|b|m, trait, rule] — tone g = strength, b = needs care, m = neutral trait */
export const SPEECH_RULES = [
  ['g', 'அடக்கமாக, ஆதரவாகப் பேசுவார்', 'Ju+L2&!Ju=L2|Ju>h2&!Ju@2&!Ju=L2'],
  ['g', 'பிறருக்கு அறிவுரை / வழிகாட்டும் பேச்சு', 'Ju@2'],
  ['b', 'பேச்சில் ஆணவத் தொனி வரலாம்', 'Ma+L2&!Ma=L2'],
  ['b', 'உணர்ச்சி வேகத்துடன் (ஆவேசமாக) பேசுவார்', 'Ma@2'],
  ['m', 'ஆளுமையுடன், அதிகாரத் தொனியில் பேசுவார்', 'Su@2|Su+L2&!Su=L2'],
  ['b', 'பேச்சில் அகங்காரம் தெரியலாம்', (c) => ['Su', 'Ma', 'Ra'].filter((p) => in2(c, p) || c.conj(AB[p], c.lord(2))).length >= 2],
  ['g', 'அன்பாகப் பேசுவார் (குறிப்பாக நெருக்கமானவர்களிடம்)', 'Ve@2|Ve+L2&!Ve=L2'],
  ['g', 'ஆன்மிக உணர்வோடு பேசுவார்', 'Ju+Ke'],
  ['m', 'அடித்துப் பேசும் உறுதி', 'L2+L3+Ma&!L2=L3|Su@2&Ma@2'],
  ['g', 'நிதானமாக, அமைதியாகப் பேசுவார்', 'Sa@2&!Sa+mal|Sa>h2&!Sa@2&!Ma@2'],
  ['b', 'பேச்சில் எல்லை மீறல் – கவனம்', 'Ra+L2&!Ra@2|Ra@2&Ma@2'],
  ['b', 'பேச்சில் கடுமை / நாகரிகக் குறைவு – கவனம்', (c) => {
    const me = c.pos.Mercury?.longitude, sa = c.pos.Saturn?.longitude
    const close = me != null && sa != null && Math.min(Math.abs(me - sa), 360 - Math.abs(me - sa)) <= 5
    return close || evalRule(c, 'Sa+L2&!Sa=L2&Sa+mal|Ve+Sa&Ve:deb|Ve+Sa&Ve+Ra|Sa+Ra+Ve')
  }],
  ['b', 'தேவைக்கு அதிகமாகப் பேசும் போக்கு', 'Me+Ra&Me@2|Me+Ra&Me=L2'],
  ['m', 'ஊகித்து / அனுமானித்துப் பேசுவார்', 'Me+Ke|Me@1,5,9&Me=L2'],
  ['g', 'கேட்பவர் வியக்கும்படி பேசுவார்', 'L2+L9&!L2=L9|L2@9'],
  ['b', 'பேசும்போது உணர்ச்சி வசப்பட்டு கலங்குவார்', 'L2+Sa+Mo|Sa@2&Mo@2'],
  ['m', 'பல மொழிச் சொற்கள் கலந்து பேசுவார்', 'L2+Ra|Me@2&Ra@2'],
  ['b', 'உண்மையை மறைத்துப் பேசும் சூழல் – நேர்மை கவனம்', 'L2+Sa+Ra|Sa@2&Sa:deb'],
  ['b', 'பிறர் குறையைச் சொல்லும் போக்கு', 'L2:R&L2@6,8,12'],
  ['b', 'புறம் பேசும் போக்கு – தவிர்க்கவும்', (c) => (c.house('Mercury') === 2 || c.lord(2) === 'Mercury') && evalRule(c, 'Me+mal&!Me+ben&!Me:str')],
  ['m', 'அதிகம் பேசுவார், மிகைப்படுத்திச் சொல்வார்', 'Ra@2|Ra+L2'],
  ['b', 'பிறருக்குப் புரியாமல் பேசும் வாய்ப்பு', 'Ju:deb|Ju@6,8,12&!Ju:str&!Ju+ben'],
  ['b', 'சொல் பிறர் மனதைப் புண்படுத்தலாம் – கவனம்', (c) => evalRule(c, pair('Ma', 'Sa')) || retroIn2(c)],
  ['m', 'உரத்த குரலில் பேசுவார்', pair('Ma', 'Su')],
  ['m', 'ஆசை / ஆர்வம் தூண்டும் பேச்சு (சந்தைப்படுத்தல், விற்பனைக்கு உதவும்)', pair('Ve', 'Ra')],
  ['b', 'அச்சுறுத்தும் தொனி வரலாம்', 'Ma+L6&!Ma=L6'],
  ['m', 'ஆளுக்கேற்றபடி பேசுவார்; பிறர் உணர்வைப் புரிந்து பேசுவார்', (c) => evalRule(c, 'L2:R') || retroIn2(c)],
  ['b', 'பணிந்து / தயங்கிப் பேசும் போக்கு', (c) => (evalRule(c, 'Sa>h2|Sa~L2')) && lordWeak(c)],
  ['g', 'கேட்பவரை அதிசயிக்க வைக்கும் பேச்சு', 'Ra@2&Me@2&!Su@2'],
  ['m', 'ஆரவாரமான பேச்சு', 'Me@2&Ra@2&Su@2'],
  ['b', 'பேச்சில் தடுமாற்றம் வரலாம் (பயிற்சியால் சரியாகும்)', 'Sa@2&Ke@2'],
  ['b', 'பிறரைப் பற்றியே அதிகம் பேசும் போக்கு', lordWeak],
  ['g', 'இயல்பான, இனிய பேச்சு', lordGood],
  ['b', 'கேலி / இகழ்ச்சித் தொனி – கவனம்', 'Sa@2&Sa+mal'],
  ['b', 'இறுமாப்புத் தொனி', pair('Me', 'Ma')],
  ['b', 'அக்கறையின்றிப் பேசும் தோற்றம்', 'Ke@2&!Ju>h2&!Ke+ben'],
  ['g', 'உண்மை பேசுபவர்', 'L1@2|L5@2|L9@2'],
  ['g', 'ஊக்கம் தரும் பேச்சு', pair('Ju', 'Ve')],
  ['m', 'எடக்கு மடக்காகப் பேசுவார்', pair('Ra', 'Ma')],
  ['b', 'ஏளனத் தொனி – கவனம்', pair('Sa', 'Ra')],
  ['b', 'ஒருபக்கமாகப் பேசும் போக்கு', pair('Su', 'Me')],
  ['m', 'ஒப்பிட்டுப் பேசுவார்', 'L2+L6&Ju@2'],
  ['m', 'இரட்டை அர்த்தத்துடன் / நகைச்சுவையாகப் பேசுவார்', (c) => (c.house('Mercury') === 2 || c.lord(2) === 'Mercury') && c.mates('Mercury').length === 0 && evalRule(c, 'Me:str|Ju>Me')],
  ['g', 'மேடைப் பேச்சாளர் திறன்', 'Sa@2&Sa:str|Sa@2&Ju>Sa|Sa@2&Sa+Ju'],
  ['b', 'தன் விருப்பப்படி முடிவு செய்து பேசும் போக்கு', 'Su@2&Su$Su'],
  ['g', 'இனிமையாகப் பேசுவார்', pair('Mo', 'Ve')],
]

export const SPEECH_SOURCE = 'வாக்கு ஸ்தானம் – பேசும் விதங்கள் (ஜோதிடக் குறிப்பு)'
export const SPEECH_NOTE = 'இவை போக்குகள் மட்டுமே; பழக்கத்தால் பேச்சை மாற்றிக்கொள்ளலாம். 2-ம் பாவம், அதன் அதிபதி, அங்கு தொடர்புடைய கிரகங்களை வைத்துக் கணிக்கப்பட்டவை.'

/** Speech traits that apply to this chart: [{tone, text}] */
export function speechStyle(chart) {
  if (!Number.isInteger(chart?.ascSign) || !chart.positions) return []
  const c = makeCtx(chart)
  const out = []
  for (const [tone, text, rule] of SPEECH_RULES) {
    let ok = false
    try { ok = typeof rule === 'function' ? !!rule(c) : evalRule(c, rule) } catch (e) { if (import.meta.env?.DEV) console.warn(text, e.message) }
    if (ok) out.push({ tone, text })
  }
  return out
}
