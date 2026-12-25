// ஜோதிட சூட்சுமங்கள் – நடைமுறை விதிகள் (பயனர் பகிர்ந்த 2 பக்கக் குறிப்பு; பெயர்கள் நீக்கி, மென்மையாக்கிய சொற்கள்).
// sutchumam(chart, transit) → [{ id, title, text, tone 'g'|'b'|'n', astro? }]
import { EXALTATION, OWN_SIGNS, SIGN_LORDS } from './tables.js'

export const SU_SOURCE = 'ஜோதிட சூட்சுமங்கள் – நடைமுறைக் குறிப்பு'
const mod = (x, m = 12) => ((x % m) + m) % m
const ASP = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10] }
const TA = { Sun: 'சூரியன்', Moon: 'சந்திரன்', Mars: 'செவ்வாய்', Mercury: 'புதன்', Jupiter: 'குரு', Venus: 'சுக்கிரன்', Saturn: 'சனி', Rahu: 'ராகு', Ketu: 'கேது' }
const SIGNS = ['மேஷம்', 'ரிஷபம்', 'மிதுனம்', 'கடகம்', 'சிம்மம்', 'கன்னி', 'துலாம்', 'விருச்சிகம்', 'தனுசு', 'மகரம்', 'கும்பம்', 'மீனம்']
export const HOUSE_TOPIC = [null, 'உடல், சுயமரியாதை', 'பணம், பேச்சு, குடும்பம்', 'தைரியம், உடன்பிறப்பு, முயற்சி', 'வீடு, தாய், மன அமைதி', 'குழந்தை, அறிவு, காதல்', 'கடன், போட்டி, வேலை', 'வாழ்க்கைத் துணை, கூட்டாளி', 'மறைவு விஷயம், அவமானம், திடீர் மாற்றம்', 'தந்தை, அதிர்ஷ்டம், குரு', 'தொழில், பதவி, மதிப்பு', 'லாபம், நண்பர், ஆசை', 'செலவு, தூக்கம், வெளியூர்']

export function sutchumam(chart, transit) {
  const pos = chart.positions, asc = chart.ascSign
  if (!pos || !Number.isInteger(asc)) return []
  const sg = (p) => pos[p]?.sign
  const hs = (p) => mod(sg(p) - asc) + 1
  const lordOf = (h) => SIGN_LORDS[mod(asc + h - 1)]
  const own = (p) => OWN_SIGNS[p]?.includes(sg(p))
  const exalt = (p) => EXALTATION[p] === sg(p)
  const debil = (p) => EXALTATION[p] != null && mod(EXALTATION[p] + 6) === sg(p)
  const strong = (p) => own(p) || exalt(p)
  const hidden = (p) => [6, 8, 12].includes(hs(p))
  const conj = (a, b) => a !== b && sg(a) === sg(b)
  const aspects = (a, toSign) => (ASP[a] || [7]).includes(mod(toSign - sg(a)) + 1)
  const linked = (a, b) => conj(a, b) || aspects(a, sg(b)) || aspects(b, sg(a))
  const retro = (p) => pos[p]?.speed < 0
  const out = []
  const add = (id, title, text, tone = 'n', astro = false) => out.push({ id, title, text, tone, astro })

  // 1. செவ்வாயின் 8-ம் பார்வை – பலவீனப் புள்ளி
  const m8 = mod(sg('Mars') + 7)
  const m8h = mod(m8 - asc) + 1
  add('mars8', 'செவ்வாயின் 8-ம் பார்வை – உணர்ச்சிவசப்படும் இடம்',
    `செவ்வாய் 8-ம் பார்வையாக ${SIGNS[m8]} ராசியைப் பார்க்கிறது – காலபுருஷனுக்கு ${m8 + 1}-ம் இடம் (${HOUSE_TOPIC[m8 + 1]}), லக்னத்துக்கு ${m8h}-ம் இடம் (${HOUSE_TOPIC[m8h]}). இந்த விஷயங்களில் ஜாதகர் எளிதில் உணர்ச்சிவசப்படுவார் / பலவீனமாவார் – பேசும்போது இதை மனதில் வையுங்கள்.`, 'n', true)

  // 2–3, 6. 4-ம் அதிபதி
  const l4 = lordOf(4)
  if (l4 !== 'Venus' && l4 !== 'Moon' && (conj(l4, 'Venus') || conj(l4, 'Moon')) || retro(l4))
    add('home-move', 'அடிக்கடி வீடு மாற்றம்', `4-ம் அதிபதி ${TA[l4]} ${retro(l4) ? 'வக்ரம்' : `${conj(l4, 'Venus') ? 'சுக்கிரன்' : 'சந்திரன்'} உடன் சேர்க்கை`} – வீடு அடிக்கடி மாறும் அமைப்பு.`)
  if (strong(l4)) add('home-away', 'சொந்த வீடு இருந்தும் வேறு ஊரில்', `4-ம் அதிபதி ${TA[l4]} ${exalt(l4) ? 'உச்சம்' : 'ஆட்சி'} – சொந்த வீடு அமையும்; ஆனால் பணி நிமித்தம் வேறு ஊரில் வாடகை வீட்டில் வசிக்கும் நிலையும் வரலாம்.`, 'g')
  if (conj(l4, 'Ketu')) add('home-ketu', '4-ம் அதிபதி – கேது சேர்க்கை', 'வீட்டில் குரோட்டன்ஸ் / செடிகள் வளர்ப்பார்; அக்கம் பக்கத்தை விட உயரமான அல்லது வசதியான வீட்டில் வசிக்கும் அமைப்பு.')

  // 4. கோச்சார செவ்வாய் – இடமாற்றம்
  const tm = transit?.positions?.Mars?.sign
  if (Number.isInteger(tm)) {
    const d = mod(tm - sg('Mars')) + 1
    if ([6, 8, 12].includes(d)) add('mars-move', 'இப்போது இடமாற்ற வாய்ப்பு', `கோச்சார செவ்வாய் ஜனன செவ்வாய்க்கு ${d}-ம் இடத்தில் (${SIGNS[tm]}) – இருக்கும் இடத்தை / ஊரை விட்டு மாறும் சூழல் உருவாகலாம்.`, 'b')
  }

  // 5. கேது – சூரியன் / லக்னாதிபதி
  const l1 = lordOf(1)
  const ketuWith = ['Sun', l1].filter((p, i, a) => a.indexOf(p) === i && p !== 'Ketu' && conj('Ketu', p))
  if (ketuWith.length) add('ketu-head', 'கேது சேர்க்கை – மன அழுத்தம் கவனம்', `கேது ${ketuWith.map((p) => p === l1 ? `லக்னாதிபதி ${TA[p]}` : TA[p]).join(', ')} உடன் – கேது / ${TA[ketuWith[0]]} தசா-புத்தியில் மன அழுத்தம், தலைவலி, ரத்த அழுத்தம் போன்றவற்றில் கவனம்; ஓய்வு, தியானம் நல்லது (மருத்துவ ஆலோசனை தனி).`, 'b', true)

  // 7. லக்ன செவ்வாய் – அமைதியான கோபம்
  if (hs('Mars') === 1) {
    const disp = SIGN_LORDS[sg('Mars')]
    const weak = disp !== 'Mars' && (debil(disp) || hidden(disp) || conj(disp, 'Rahu') || conj(disp, 'Ketu'))
    add('lagna-mars', 'லக்னத்தில் செவ்வாய்', weak
      ? `வீடு கொடுத்த ${TA[disp]} வலுவிழந்துள்ளார் – வெளிப்படையான கோபத்தை விட அமைதியான, இறுக்கமான, உள்ளே அடக்கும் தன்மை.`
      : 'வெளிப்படையான வேகம், கோபம், துணிச்சல் – பேச்சில் நிதானம் தேவை.')
  }

  // 8. மகரம் – சனி / செவ்வாய்
  if ((sg('Mars') === 9 || sg('Saturn') === 9) && linked('Mars', 'Saturn'))
    add('home-office', 'சொந்த இடத்தில் தொழில்', 'மகரத்தில் செவ்வாய் – சனி தொடர்பு: சொந்த இடத்தில் நிறுவனம் / வீட்டிலேயே அலுவலகம் அமையும் சூழல்.', 'g')

  // 9. நம்பிக்கையான பணியாளர்கள்
  const l3 = lordOf(3)
  if (!hidden(l3) && !hidden('Saturn') && !debil(l3) && !debil('Saturn') && (linked('Jupiter', l3) || linked('Jupiter', 'Saturn') || aspects('Jupiter', mod(asc + 2)) || sg('Jupiter') === mod(asc + 2)))
    add('staff', 'நம்பிக்கையான பணியாளர்கள்', `3-ம் அதிபதி ${TA[l3]}, சனி மறையாமல் குரு தொடர்பு பெறுகின்றனர் – விசுவாசமான பணியாளர்கள் / உதவியாளர்கள் அமைவார்கள்.`, 'g')

  // 10. 6-ம் அதிபதி ஆட்சி / உச்சம் – அவர் தசை தொடக்கம்
  const l6 = lordOf(6)
  if (strong(l6)) {
    const d = chart.dasa?.dasas?.find((x) => x.lord === l6 && Date.parse(x.end) > Date.now())
    add('l6', '6-ம் அதிபதி பலம் – தசை தொடக்கத்தில் கவனம்', `6-ம் அதிபதி ${TA[l6]} ${exalt(l6) ? 'உச்சம்' : 'ஆட்சி'} – அவர் தசை தொடங்கும் காலத்தில் பணி மாற்றம் / திடீர் தொழில் சிக்கல் வரலாம்${d ? ` (${TA[l6]} தசை: ${d.start.slice(0, 4)} – ${d.end.slice(0, 4)})` : ''}.`, 'b')
  }

  // 11. 10-ல் குரு
  if (hs('Jupiter') === 10) {
    const disp = SIGN_LORDS[sg('Jupiter')]
    if (retro('Jupiter') || debil('Jupiter') || (disp !== 'Jupiter' && (debil(disp) || hidden(disp))))
      add('jup10', '10-ல் குரு', 'குரு வக்ரம் / நீசம் அல்லது வீடு கொடுத்தவர் வலுவிழப்பு – இந்த அமைப்பில் தொழிலில் முன்னேற்றம் காண்பது அனுபவம்.', 'g')
    else if (disp !== 'Jupiter' && strong(disp))
      add('jup10', '10-ல் குரு', `வீடு கொடுத்த ${TA[disp]} ஆட்சி / உச்சம் – தொழிலில் உயர கடுமையான உழைப்பு தேவை.`)
  }

  // 12. 5 / 9-ம் அதிபதி + ஆட்சி / உச்ச கிரகம்
  for (const h of [5, 9]) {
    const L = lordOf(h)
    const w = Object.keys(TA).filter((p) => p !== L && p !== 'Rahu' && p !== 'Ketu' && conj(L, p) && strong(p))
    if (w.length) add(`l${h}-inv`, `${h}-ம் அதிபதி தசையில் முதலீட்டுக் கவனம்`, `${h}-ம் அதிபதி ${TA[L]}, ${w.map((p) => TA[p]).join(', ')} (ஆட்சி / உச்சம்) உடன் – ${TA[L]} தசையில் கடன், தவறான முதலீடுகளில் மிகுந்த கவனம்.`, 'b')
  }

  // 13. சனி பார்வை – உழைப்பு, பொறுப்பு, கவலை
  const sat = ASP.Saturn.map((a) => mod(hs('Saturn') + a - 1 - 1) + 1)
  add('sat-asp', 'சனி பார்வை – உழைப்பும் கவலையும் இங்கே', `சனி ${hs('Saturn')}-ம் இடத்திலிருந்து ${sat.join(', ')}-ம் பாவங்களைப் பார்க்கிறார்: ${sat.map((h) => HOUSE_TOPIC[h]).join('; ')} – இவற்றுக்காகவே உழைப்பு, பொறுப்பு, சேவை, கவலை அமையும்.`)

  // 14. ராகு vs கேது
  add('rk', 'ராகு – தானாக வரும்; கேது – அனுபவிப்பதில் தடை', `ராகு ${hs('Rahu')}-ம் இடம் (${HOUSE_TOPIC[hs('Rahu')]}): பெரிய முயற்சியின்றி தானாக வந்து சேரும். கேது ${hs('Ketu')}-ம் இடம் (${HOUSE_TOPIC[hs('Ketu')]}): கிடைத்தும் அனுபவிப்பதில் தடை, ஏமாற்றம், உணர்வுச் சிக்கல்.`)
  return out
}

/** கடிகார முள் ஆருடம்: சிறிய முள் ராசியிலிருந்து பெரிய முள் ராசி எத்தனையாவது. */
export function clockPrasna(d = new Date()) {
  const h = d.getHours() % 12, m = d.getMinutes()
  const hs = Math.floor((h * 30 + m * 0.5) / 30), ms = Math.floor((m * 6) / 30)
  const n = mod(ms - hs) + 1
  return { hs, ms, n, verdict: [1, 5, 9].includes(n) ? 'g' : [6, 8, 12].includes(n) ? 'b' : 'n' }
}
