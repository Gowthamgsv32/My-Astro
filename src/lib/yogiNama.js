// யோகி – அவயோகி: நாமயோக அட்டவணை + பயிற்சி நூல் விதிகள் (reworded). The yogi / avayogi themselves come
// from karmaAnalysis (Sun + Moon + 93°20′). This adds the paksha-wise உப யோகி / உப அவயோகி, the "group"
// planets, and the checks the notes give for when the yogi works fully and when the avayogi really harms.
import { DASA_ORDER, EXALTATION, OWN_SIGNS, SIGN_LORDS } from './tables.js'
import { nakshatras } from './astro.js'
import { badhakaHouse } from './tithiRules.js'

export const YN_SOURCE = 'யோகி – அவயோகி / நாமயோக அட்டவணை (பயிற்சிக் குறிப்புகள்)'
const PL = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu']
const BEN = ['Jupiter', 'Venus', 'Mercury', 'Moon']
const EXA = { ...EXALTATION, Rahu: 1, Ketu: 7 }
const ASPECT = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10] }
const COMBUST = { Moon: 12, Mars: 17, Mercury: 14, Jupiter: 11, Venus: 10, Saturn: 15 }
const NAK_LORD = (n) => DASA_ORDER[((n % 9) + 9) % 9]
const step = (p, k) => DASA_ORDER[(DASA_ORDER.indexOf(p) + k) % 9]

/** One of these three is yogi → the other two also help (நூல்). */
export const YOGI_GROUPS = [['Saturn', 'Venus', 'Mars'], ['Moon', 'Jupiter', 'Ketu'], ['Sun', 'Mercury', 'Rahu']]

/** What the person "enjoys" from the yogi and is "made to carry" from the avayogi. */
export const YN_KARAKA = {
  Sun: 'தந்தை, அரசு, அதிகாரம், கௌரவம்',
  Moon: 'தாய், மனம், பயணம், நீர் / பால் சார்ந்தவை',
  Mars: 'சகோதரர், நிலம், வீடு, தைரியம்',
  Mercury: 'கல்வி, வியாபாரம், கணக்கு, தாய்மாமன், நண்பர்',
  Jupiter: 'குழந்தை, குரு, பணம், ஆன்மிகம்',
  Venus: 'மனைவி / களத்திரம், வாகனம், ஆடை ஆபரணம், சுகம்',
  Saturn: 'தொழில், வேலையாட்கள், உழைப்பு, ஆயுள் பலம்',
  Rahu: 'வெளிநாடு, அந்நியர், திடீர் லாபம், தொழில்நுட்பம்',
  Ketu: 'ஆன்மிகம், மருத்துவம், பாட்டன் வழி, தனிமை',
}

/** General rules (shown as a reference list). */
export const YN_RULES = [
  'யோகி 6/8/12-ம் அதிபதியாக இருந்தாலும், சூன்ய ராசியில் நின்றாலும் நன்மையே செய்வார்.',
  '1, 5, 9-ம் அதிபதி யோகியாக வருவது மிகச் சிறப்பு.',
  'யோகிக்கு சுபர் சம்பந்தம், கேந்திர / கோண நிலை, சுபர் நட்சத்திரம் கிடைத்தால் யோகம் இரட்டிப்பு.',
  'யோகி நட்சத்திரத்தில் / யோகி புள்ளியில் நிற்கும் கிரகங்கள் தங்கள் தசா புக்தியில் நன்மை செய்யும்; 2–3 கிரகங்கள் யோகி நட்சத்திரத்தில் இருந்தால் யோக ஜாதகம்.',
  'லக்ன நட்சத்திர அதிபதியே யோகியாக வந்தால் சிறப்பு. யோகியின் வீட்டில் ராகு / கேது நின்றால் அவர்களும் நன்மை செய்வர்.',
  'வக்கிர யோகி தன் பலத்துக்கேற்ப பலன் தருவார்.',
  'கண்டம், விஷ்கம்பம், பரிகம் யோகத்தில் பிறந்தவர்களுக்குச் சனி யோகம் செய்வார் – சனி ராகுவுடன் நெருங்கியோ ராகு நட்சத்திரத்திலோ இருந்தால் இது இல்லை.',
  'யோகி பலவீனமாகும் நிலை: அவயோகியுடன் சேர்க்கை, 6/8/12 தொடர்பு, சூன்யத் தொடர்பு, ராகு / கேது சேர்க்கை அல்லது நட்சத்திரம், அஸ்தமனம். அப்போதும் யோகி கெடுதல் செய்ய மாட்டார் – நன்மை குறையும் அவ்வளவே.',
  'அவயோகி ஆட்சி / உச்சம் பெற்றால் கெடுதல் அதிகம் – 1/5/9-ம் அதிபதியாக இருந்தாலும். லக்னத்தில் அவயோகி, லக்னாதிபதி பலவீனம் ஆகியவையும் கெடுதலைக் கூட்டும்.',
  'அவயோகி நட்சத்திரத்தில் நிற்கும் கிரகங்கள் தங்கள் தசா புக்தியில் சிரமம் தரும்; உச்ச கிரகமாக இருந்தாலும் மகிழ்ச்சி தராது.',
  'அவயோகி கெடுதல் குறையும் நிலை: ராகு / கேது தொடர்பு, சூன்ய ராசி அல்லது 6/8/12-ல் நிற்பது, அவரே சூன்யாதிபதி, அனுயோகியே அவயோகி, 6/8/12 பரிவர்த்தனை.',
  'அவயோகியின் காரகத்துவங்கள் ஜாதகர் மேல் "சுமத்தப்படும்" (விருப்பமில்லாமல் செய்ய வேண்டி வரும்); யோகியின் காரகத்துவங்களை ஜாதகர் அனுபவிப்பார்.',
  'சுக்ல பட்சம்: உப யோகி = யோகியிலிருந்து 4-வது தசா நாதர், உப அவயோகி = 9-வது. கிருஷ்ண பட்சம்: உப யோகி = 7-வது, உப அவயோகி = 3-வது.',
  'அனுயோகி = யோகி புள்ளி நின்ற ராசியின் அதிபதி – யோகிக்குத் துணை.',
  'சனி–சுக்கிரன்–செவ்வாய், சந்திரன்–குரு–கேது, சூரியன்–புதன்–ராகு: இந்த மூவரில் ஒருவர் யோகியானால் மற்ற இருவரும் உதவுவர்.',
]

export function yogiNama(chart, k, per) {
  const y = k?.yogi
  const pos = chart.positions || {}
  const asc = chart.ascSign
  if (!y || !Number.isInteger(asc) || !chart.panchang) return null
  const sign = (p) => pos[p]?.sign
  const house = (p) => (Number.isInteger(sign(p)) ? ((sign(p) - asc + 12) % 12) + 1 : null)
  const lordOf = (h) => SIGN_LORDS[(asc + h - 1) % 12]
  const lordsOf = (p) => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((h) => lordOf(h) === p)
  const nak = (p) => nakshatras.indexOf(pos[p]?.nakshatra)
  const starLord = (p) => (nak(p) >= 0 ? NAK_LORD(nak(p)) : null)
  const conj = (a, b) => a !== b && Number.isInteger(sign(a)) && sign(a) === sign(b)
  const aspects = (a, b) => Number.isInteger(sign(a)) && Number.isInteger(sign(b)) && (ASPECT[a] || [7]).includes(((sign(b) - sign(a) + 12) % 12) + 1)
  const linked = (a, b) => conj(a, b) || aspects(a, b) || aspects(b, a)
  const own = (p) => !!OWN_SIGNS[p]?.includes(sign(p))
  const exa = (p) => EXA[p] === sign(p)
  const deb = (p) => EXA[p] != null && (EXA[p] + 6) % 12 === sign(p)
  const combust = (p) => {
    if (!COMBUST[p] || pos[p]?.longitude == null || pos.Sun?.longitude == null) return false
    const d = Math.abs(((pos[p].longitude - pos.Sun.longitude + 540) % 360) - 180)
    return d < COMBUST[p]
  }
  const dus = (p) => [6, 8, 12].includes(house(p))
  const soonyaSigns = k.soonya?.signs || []
  const soonyaLords = k.soonya?.lords || []
  const inSoonya = (p) => soonyaSigns.includes(sign(p))
  const node = (p) => linked(p, 'Rahu') || linked(p, 'Ketu') || ['Rahu', 'Ketu'].includes(starLord(p))

  const shukla = chart.panchang.tithi < 15
  const { yogi, avayogi, sahayogi: anuyogi } = y
  const upayogi = step(yogi, shukla ? 3 : 6)
  const upaAvayogi = step(yogi, shukla ? 8 : 2)
  const group = (YOGI_GROUPS.find((g) => g.includes(yogi)) || []).filter((p) => p !== yogi)
  const yogaIdx = chart.panchang.yoga

  const good = []
  const weak = []
  if ([1, 5, 9].some((h) => lordOf(h) === yogi)) good.push(`யோகி ${lordsOf(yogi).filter((h) => [1, 5, 9].includes(h)).join(', ')}-ம் அதிபதி – மிகச் சிறப்பு`)
  if ([1, 4, 5, 7, 9, 10].includes(house(yogi))) good.push(`யோகி ${house(yogi)}-ம் இடத்தில் (கேந்திர / கோணம்)`)
  const benLinks = BEN.filter((b) => b !== yogi && linked(yogi, b))
  if (benLinks.length) good.push(`யோகிக்கு சுபர் சம்பந்தம் (${benLinks.map((b) => TA[b]).join(', ')})`)
  if (BEN.includes(starLord(yogi))) good.push(`யோகி சுபர் (${TA[starLord(yogi)]}) நட்சத்திரத்தில்`)
  if (own(yogi) || exa(yogi)) good.push(`யோகி ${exa(yogi) ? 'உச்சம்' : 'ஆட்சி'}`)
  const ascNak = chart.ascDetails?.nakshatra ? nakshatras.indexOf(chart.ascDetails.nakshatra) : -1
  if (ascNak >= 0 && NAK_LORD(ascNak) === yogi) good.push('லக்ன நட்சத்திர அதிபதியே யோகி')
  const atPoint = PL.filter((p) => nak(p) === y.nak)
  if (atPoint.length) good.push(`யோகி புள்ளி நட்சத்திரத்தில் (${nakshatras[y.nak]}) ${atPoint.map((p) => TA[p]).join(', ')} – இவர்கள் தசா புக்தியில் நன்மை`)
  const inYogi = (y.inYogiStars || []).filter((p) => p !== yogi)
  if (inYogi.length >= 2) good.push(`${inYogi.length} கிரகங்கள் யோகி நட்சத்திரங்களில் (${inYogi.map((p) => TA[p]).join(', ')}) – யோக ஜாதகம்`)
  const nodeHelp = ['Rahu', 'Ketu'].filter((n) => OWN_SIGNS[yogi]?.includes(sign(n)))
  if (nodeHelp.length) good.push(`யோகியின் வீட்டில் ${nodeHelp.map((n) => TA[n]).join(', ')} – நன்மை செய்வர்`)
  if (retro(pos, yogi)) good.push('யோகி வக்கிரம் – பலத்துக்கேற்ப பலன்')
  if ([0, 9, 18].includes(yogaIdx)) {
    const spoiled = conj('Saturn', 'Rahu') || starLord('Saturn') === 'Rahu'
    good.push(spoiled ? 'கண்டம் / விஷ்கம்பம் / பரிகம் யோகப் பிறப்பு – ஆனால் சனி ராகு தொடர்பில், சனி யோகம் குறையும்' : 'கண்டம் / விஷ்கம்பம் / பரிகம் யோகப் பிறப்பு – சனி யோகம் செய்வார்')
  }
  const yNav = pos[yogi]?.navamsaSign
  if (Number.isInteger(yNav) && yNav === sign(yogi)) good.push('யோகி வர்கோத்தமம் – வர்க பலம், பலன் உறுதி')
  const inYogiRasi = PL.filter((p) => p !== yogi && conj(p, yogi))
  if (inYogiRasi.length) good.push(`யோகி நின்ற ராசியில் ${inYogiRasi.map((p) => TA[p]).join(', ')} – அதிகம் தருவர்${inYogiRasi.some((p) => !BEN.includes(p)) ? ' (பாவர் இருந்தாலும் கெடுதல் குறையும்)' : ''}`)
  const inYogiNav = Number.isInteger(yNav) ? PL.filter((p) => p !== yogi && sign(p) === yNav) : []
  if (inYogiNav.length) good.push(`யோகியின் நவாம்ச ராசியில் (ராசிக் கட்டத்தில்) ${inYogiNav.map((p) => TA[p]).join(', ')} – யோகம் பெறுவர்`)
  if (inYogi.length >= 3) good.push(`${inYogi.length} கிரகங்கள் யோகி நட்சத்திரங்களில் – அதிர்ஷ்ட ஜாதகம்`)
  const jeevan = SIGN_LORDS[sign(yogi)]
  const aanma = starLord(yogi)
  const weakP = (p) => p && (deb(p) || combust(p) || dus(p) || inSoonya(p))
  if (jeevan !== yogi && weakP(jeevan)) weak.push(`யோகியின் ராசி அதிபதி (ஜீவன்) ${TA[jeevan]} பலவீனம் – யோகி பலன் முழுமையாகக் கிடைக்காது`)
  if (aanma && aanma !== yogi && weakP(aanma)) weak.push(`யோகியின் நட்சத்திர அதிபதி (ஆன்மா) ${TA[aanma]} பலவீனம் – யோகி பலன் முழுமையாகக் கிடைக்காது`)
  if (conj(yogi, avayogi)) weak.push('யோகி + அவயோகி சேர்க்கை')
  if (dus(yogi)) weak.push(`யோகி ${house(yogi)}-ம் இடத்தில் (6/8/12)`)
  if (inSoonya(yogi) || soonyaLords.includes(yogi)) weak.push(inSoonya(yogi) ? 'யோகி சூன்ய ராசியில்' : 'யோகியே சூன்யாதிபதி')
  if (yogi !== 'Rahu' && yogi !== 'Ketu' && node(yogi)) weak.push('யோகிக்கு ராகு / கேது தொடர்பு அல்லது நட்சத்திரம்')
  if (combust(yogi)) weak.push('யோகி அஸ்தமனம்')
  if (deb(yogi)) weak.push('யோகி நீசம்')

  const harm = []
  const safe = []
  if (own(avayogi) || exa(avayogi)) harm.push(`அவயோகி ${exa(avayogi) ? 'உச்சம்' : 'ஆட்சி'} – கெடுதல் அதிகம்`)
  if ([1, 5, 9].some((h) => lordOf(h) === avayogi)) harm.push(`அவயோகி ${lordsOf(avayogi).filter((h) => [1, 5, 9].includes(h)).join(', ')}-ம் அதிபதி – அப்படியிருந்தும் கவனம்`)
  if (house(avayogi) === 1) harm.push('அவயோகி லக்னத்தில்')
  const L1 = lordOf(1)
  if (deb(L1) || combust(L1) || dus(L1)) harm.push(`லக்னாதிபதி ${TA[L1]} பலவீனம் (${[deb(L1) && 'நீசம்', combust(L1) && 'அஸ்தமனம்', dus(L1) && `${house(L1)}-ல்`].filter(Boolean).join(', ')})`)
  if (retro(pos, avayogi) && (exa(avayogi) ? true : own(avayogi) || [1, 4, 7, 10].includes(house(avayogi)))) harm.push(exa(avayogi) ? 'அவயோகி வக்கிரம் + உச்சம் – கலப்புப் பலன்' : 'அவயோகி வக்கிரம் + பலம் – கெடுதல் கூடும்')
  if (lordOf(9) === avayogi && !(deb(avayogi) || dus(avayogi) || combust(avayogi))) harm.push('9-ம் அதிபதியே அவயோகி – அவர் பலவீனமாக இருப்பதே நல்லது; இங்கு பலமாக உள்ளார்')
  const inAvaOwn = PL.filter((p) => p !== avayogi && OWN_SIGNS[avayogi]?.includes(sign(p)))
  if (inAvaOwn.length) harm.push(`அவயோகியின் ராசியில் ${inAvaOwn.map((p) => TA[p]).join(', ')} – இவர்களின் யோகம் குறையும்`)
  if ([1, 4, 7, 10].includes(house(avayogi)) && [5, 9].some((h) => lordOf(h) === avayogi)) harm.push('ராஜயோகம் தரும் கிரகமே அவயோகி – யோகம் வந்தாலும் மன நிறைவு குறைவு')
  if ([6, 8, 12].some((h) => lordOf(h) === starLord(avayogi))) safe.push(`அவயோகி 6/8/12 அதிபதி ${TA[starLord(avayogi)]} சாரத்தில்`)
  if (avayogi !== 'Rahu' && avayogi !== 'Ketu' && node(avayogi)) safe.push('அவயோகிக்கு ராகு / கேது தொடர்பு')
  if (inSoonya(avayogi)) safe.push('அவயோகி சூன்ய ராசியில்')
  if (dus(avayogi)) safe.push(`அவயோகி ${house(avayogi)}-ம் இடத்தில்`)
  if (soonyaLords.includes(avayogi)) safe.push('அவயோகியே சூன்யாதிபதி')
  if (anuyogi === avayogi) safe.push('அனுயோகியே அவயோகி')
  const swap = PL.find((q) => q !== avayogi && OWN_SIGNS[q]?.includes(sign(avayogi)) && OWN_SIGNS[avayogi]?.includes(sign(q)))
  if (swap && (dus(avayogi) || dus(swap))) safe.push(`அவயோகி ${TA[swap]} உடன் 6/8/12 பரிவர்த்தனை`)
  const inAva = PL.filter((p) => p !== avayogi && starLord(p) === avayogi)
  const inAvaExa = inAva.filter((p) => exa(p))

  const bL = lordOf(badhakaHouse(asc))
  const roles = (p) => [
    p === yogi && 'யோகி', p === anuyogi && 'அனுயோகி', p === upayogi && 'உப யோகி', group.includes(p) && 'யோகி குழு',
    p === avayogi && 'அவயோகி', p === upaAvayogi && 'உப அவயோகி', p !== avayogi && starLord(p) === avayogi && 'அவயோகி நட்சத்திரத்தில்',
    p !== yogi && starLord(p) === yogi && 'யோகி நட்சத்திரத்தில்', p === bL && 'பாதகாதிபதி',
  ].filter(Boolean)
  const tone = (r) => (r.some((x) => /அவயோகி/.test(x)) ? (r.some((x) => /^(யோகி|அனுயோகி|உப யோகி)/.test(x)) ? 'mix' : 'bad') : r.length ? 'good' : 'none')
  const vip = []
  const soonyaBad = PL.filter((p) => inSoonya(p) && ([6, 8, 12].some((h) => lordOf(h) === p) || p === 'Rahu' || p === 'Ketu'))
  if (soonyaBad.length) vip.push(`சூன்ய ராசியில் 6/8/12 அதிபதி / ராகு-கேது (${soonyaBad.map((p) => TA[p]).join(', ')}) – சூன்யம் நன்மையாக மாறும்`)
  const soonyaNode = PL.filter((p) => (inSoonya(p) || soonyaLords.includes(p)) && ['Rahu', 'Ketu'].includes(starLord(p)))
  if (soonyaNode.length) vip.push(`சூன்யப் பாதிப்புள்ள ${soonyaNode.map((p) => TA[p]).join(', ')} ராகு / கேது நட்சத்திரத்தில் – பாதிப்பு நீங்கும்`)
  if (['Rahu', 'Ketu'].includes(starLord(avayogi))) vip.push('அவயோகி ராகு / கேது நட்சத்திரத்தில் – யோக ஜாதகங்களில் பொதுவாகக் காணப்படும் அமைப்பு')
  const strong = (p) => own(p) || exa(p) || BEN.some((b) => b !== p && aspects(b, p))
  const moonL = SIGN_LORDS[sign('Moon')]
  if (strong(L1) && strong(moonL)) vip.push(`லக்னாதிபதி ${TA[L1]}, ராசியாதிபதி ${TA[moonL]} இருவரும் பலம் / சுபர் பார்வை`)
  const both = per && [per.dasa, per.bhukti].every((l) => l && (l === yogi || l === anuyogi || l === upayogi || group.includes(l) || starLord(l) === yogi))
  const now = per ? [['தசை', per.dasa], ['புக்தி', per.bhukti]].filter(([, l]) => l).map(([w, l]) => {
    const r = roles(l)
    return { w, lord: l, roles: r, tone: tone(r) }
  }) : []

  const stars = (pl) => nakshatras.map((n, i) => (DASA_ORDER[i % 9] === pl ? n : null)).filter(Boolean)
  const starsOf = { yogi: stars(yogi), avayogi: stars(avayogi), upayogi: stars(upayogi), upaAvayogi: stars(upaAvayogi) }
  return { starsOf, vip, both, shukla, yogi, avayogi, anuyogi, upayogi, upaAvayogi, group, good, weak, harm, safe, inAva, inAvaExa, now, karaka: YN_KARAKA }
}

const retro = (pos, p) => p !== 'Rahu' && p !== 'Ketu' && (pos[p]?.speed ?? 0) < 0
const TA = { Sun: 'சூரியன்', Moon: 'சந்திரன்', Mars: 'செவ்வாய்', Mercury: 'புதன்', Jupiter: 'குரு', Venus: 'சுக்கிரன்', Saturn: 'சனி', Rahu: 'ராகு', Ketu: 'கேது' }
