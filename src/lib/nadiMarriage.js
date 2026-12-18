// பஞ்ச அம்ச நாடி – திருமணப் பொருத்த விதிகள் (V1.99 PDF), reworded briefly.
// One chart: marriage / family yogas, timing by transit Guru, direction of the spouse, dasa cautions.
// Two charts: planet-on-planet overlays and cross rules, shown in the பொருத்தம் tab.
// Widow-yoga and similar points are kept softened, for the astrologer only (private: true).
import { makeCtx } from './goldenPoints2.js'
import { currentPeriod } from './dasa.js'
import { karmaAnalysis } from './karma.js'
import { SIGN_LORDS } from './tables.js'

export const NADI_MARRIAGE_SOURCE = 'பஞ்ச அம்ச நாடி ஜோதிடம் – திருமணப் பொருத்த விதிகள்'
export const NADI_MARRIAGE_NOTE = 'இவை ஒரு நூலின் நாடி விதிகள் – ஒரு விதி மட்டும் வைத்து முடிவு சொல்ல வேண்டாம்; குரு பார்வை, சாரம், மற்ற அமைப்புகள், இருவர் ஜாதகத்தையும் சேர்த்துப் பார்க்கவும்.'

const TA = { Sun: 'சூரியன்', Moon: 'சந்திரன்', Mars: 'செவ்வாய்', Mercury: 'புதன்', Jupiter: 'குரு', Venus: 'சுக்கிரன்', Saturn: 'சனி', Rahu: 'ராகு', Ketu: 'கேது' }
const SIGNS = ['மேஷம்', 'ரிஷபம்', 'மிதுனம்', 'கடகம்', 'சிம்மம்', 'கன்னி', 'துலாம்', 'விருச்சிகம்', 'தனுசு', 'மகரம்', 'கும்பம்', 'மீனம்']
const PL7 = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']
const BEN = ['Jupiter', 'Venus', 'Mercury', 'Moon']
const MAL = ['Sun', 'Mars', 'Saturn', 'Rahu', 'Ketu']
const COMBUST = { Moon: 12, Mars: 17, Mercury: 14, Jupiter: 11, Venus: 10, Saturn: 15 }
const RAHU_STARS = [5, 14, 23], KETU_STARS = [0, 9, 18]
const mod = (a, n) => ((a % n) + n) % n

const combust = (c, p) => {
  const a = c.pos[p]?.longitude, s = c.pos.Sun?.longitude
  if (a == null || s == null || !COMBUST[p]) return false
  return Math.abs(mod(a - s + 180, 360) - 180) < COMBUST[p]
}
const sunGap = (c, p) => { const a = c.pos[p]?.longitude, s = c.pos.Sun?.longitude; return a == null || s == null ? null : Math.abs(mod(a - s + 180, 360) - 180) }
const parivartana = (c, a, b) => SIGN_LORDS[c.sign(a)] === b && SIGN_LORDS[c.sign(b)] === a
const lordParivartana = (c, h1, h2) => { const a = c.lord(h1), b = c.lord(h2); return a !== b && c.house(a) === h2 && c.house(b) === h1 }
const odd = (s) => s % 2 === 0 // மேஷம் = ஆண் ராசி
const jupAsp = (c, p) => c.asp('Jupiter', p)

/** All 7 planets on one side of the Rahu–Ketu axis (காலசர்ப்பம்). */
function kalaSarpa(c) {
  const r = c.pos.Rahu?.longitude
  if (r == null) return false
  const side = PL7.map((p) => mod(c.pos[p].longitude - r, 360) < 180)
  return side.every(Boolean) || side.every((x) => !x)
}

/**
 * Single-chart marriage rules: [{ text, tone: 'good'|'bad'|'note', topic, private? }]
 * Female-only / male-only rules follow chart.gender ('male' / 'female'; unknown → both shown with a label).
 */
export function nadiMarriagePoints(chart) {
  if (!Number.isInteger(chart?.ascSign) || !chart.positions?.Sun) return []
  const c = makeCtx(chart)
  const g = chart.gender
  const male = g !== 'female', fem = g !== 'male'
  const tagM = g === 'male' ? '' : 'ஆண் ஜாதகமானால்: ', tagF = g === 'female' ? '' : 'பெண் ஜாதகமானால்: '
  const out = []
  const add = (ok, text, tone = 'bad', topic = 'திருமணம்', extra = {}) => { if (ok) out.push({ text, tone, topic, ...extra }) }
  const conj = (a, b) => c.conj(a, b)

  // --- general
  add(c.house('Saturn') === 7, '7-ல் சனி – திருமண வாழ்க்கையில் கடுமையான தோஷம் (தாமதம் / அனுசரிப்பு தேவை).')
  add(conj('Mars', 'Venus'), 'செவ்வாய் + சுக்கிரன் சேர்க்கை – சந்தோஷமான குடும்ப வாழ்க்கை.', 'good')
  add(conj('Jupiter', 'Venus'), 'குரு + சுக்கிரன் சேர்க்கை – சந்தோஷமான திருமண வாழ்க்கை.', 'good')
  add(combust(c, c.lord(2)), `2-ம் அதிபதி ${TA[c.lord(2)]} அஸ்தமனம் – குடும்ப அமைதி குறையும், பொருளாதார பாதிப்பு.`, 'bad', 'குடும்பம்')
  const comb2 = PL7.filter((p) => c.house(p) === 2 && combust(c, p))
  add(comb2.length > 0, `2-ல் அஸ்தமன கிரகம் (${comb2.map((p) => TA[p]).join(', ')}) – குடும்பத்தில் அமைதிக் குறைவு, பண இழப்பு.`, 'bad', 'குடும்பம்')
  add(c.house('Mars') === 12 && c.house('Saturn') === 12, '12-ல் செவ்வாய் + சனி – துரதிர்ஷ்டமான சூழ்நிலை; பொறுமை, பரிகாரம் தேவை.')
  add(c.aspS('Saturn', 2) || c.aspS('Saturn', 11), 'சனி மிதுனம் / மீனம் ராசியைப் பார்க்கிறார் – இயந்திரம் போன்ற, உணர்ச்சி குறைந்த திருமண வாழ்க்கை.')
  add(c.house(c.lord(3)) === 7 || c.house(c.lord(7)) === 3, '3-ம் அதிபதி 7-ல் / 7-ம் அதிபதி 3-ல் – திருமணத்திற்காக வீட்டை விட்டு வெளியேறும் நிலை.', 'note')
  const jSun = jupAsp(c, 'Sun'), jSat = jupAsp(c, 'Saturn')
  add((conj('Sun', 'Rahu') && !jSun) || (conj('Saturn', 'Ketu') && !jSat), 'சூரியன் + ராகு / சனி + கேது சேர்க்கை (குரு பார்வை இல்லை) – புத்திர பிராப்தி மிகவும் தடைபடும்.', 'bad', 'குழந்தை')
  add((conj('Sun', 'Rahu') && jSun) || (conj('Saturn', 'Ketu') && jSat), 'சூரியன் + ராகு / சனி + கேது சேர்க்கை உண்டு – ஆனால் குரு பார்வையால் விதிவிலக்கு.', 'note', 'குழந்தை')
  const rkStar = (p) => [...RAHU_STARS, ...KETU_STARS].includes(c.nak(p))
  add((rkStar('Sun') && !jSun) || (rkStar('Saturn') && !jSat), 'சூரியன் / சனி ராகு–கேது நட்சத்திரத்தில் (குரு பார்வை இல்லை) – புத்திர பிராப்தி தடை.', 'bad', 'குழந்தை')
  add(conj('Jupiter', 'Venus') && conj('Moon', 'Rahu'), 'குரு + சுக்கிரன், சந்திரன் + ராகு சேர்க்கை – காதல் திருமணம் அமையும்.', 'note')
  add(conj('Jupiter', 'Moon'), 'குரு + சந்திரன் சேர்க்கை – புத்திர தோஷம் / குழந்தை தாமதம் (மற்ற அமைப்புகளையும் பார்க்கவும்).', 'bad', 'குழந்தை')
  add(conj('Sun', 'Saturn'), 'சூரியன் + சனி சேர்க்கை – குழந்தை தாமதம், புத்திர தோஷம்.', 'bad', 'குழந்தை')
  add(c.house('Mars') === c.house('Saturn') && [5, 12].includes(c.house('Mars')), `செவ்வாய் + சனி ${c.house('Mars')}-ல் – கடுமையான புத்திர தோஷம் (சாரம், குரு நிலை பார்க்கவும்).`, 'bad', 'குழந்தை')
  add(c.house('Ketu') === 5, '5-ல் கேது – புத்திர தோஷம் (சாரம், குரு நிலை பார்க்கவும்).', 'bad', 'குழந்தை')
  add(c.house('Saturn') === 2, '2-ல் சனி – உடல்நலம் / ஆயுள் விஷயத்தைக் கவனிக்கவும்.', 'bad', 'உடல் நலம்', { private: true })
  add([2, 5, 7, 10].includes(c.house('Rahu')), `ராகு ${c.house('Rahu')}-ல் – இந்த நூல் முறைப்படி நாக (ராகு) தோஷம்.`, 'bad')
  add([1, 2, 4, 7, 8, 12].includes(c.house('Mars')), `செவ்வாய் ${c.house('Mars')}-ல் – இந்த நூல் முறைப்படி செவ்வாய் தோஷம் (விலக்குகளை தோஷம் பகுதியில் பார்க்கவும்).`, 'bad')
  add(parivartana(c, 'Moon', 'Venus') || parivartana(c, 'Moon', 'Mercury'), 'சந்திரன் – சுக்கிரன் / புதன் பரிவர்த்தனை – மறைமுக வாழ்க்கை அல்லது எதையாவது இழக்கும் நிலை.', 'bad')
  add([c.from('Venus', 'Saturn'), c.from('Venus', 'Rahu')].includes(4), 'சுக்கிரனுக்கு 4-ல் சனி / ராகு – முறையற்ற உறவு / கரு விஷயத்தில் கவனம் (மெதுவாகக் கேட்கவும்).', 'bad', 'திருமணம்', { private: true })

  // --- never-marry / delay structures
  add(conj('Venus', 'Saturn'), 'சுக்கிரன் + சனி சேர்க்கை – திருமணம் தடைபடும் / மிகத் தாமதமாகும் அமைப்பு.')
  add(conj('Mars', 'Saturn'), 'செவ்வாய் + சனி சேர்க்கை – திருமணம் தடைபடும் / மிகத் தாமதமாகும் அமைப்பு.')
  const vg = sunGap(c, 'Venus')
  add(vg != null && vg > 43.05, `சூரியன் – சுக்கிரன் இடைவெளி ${vg?.toFixed(1)}° (43.05°-க்கு மேல்) – திருமணம் தடைபடும் நிலை.`)
  add(kalaSarpa(c), 'எல்லா கிரகங்களும் ராகு–கேது பிடியில் (காலசர்ப்பம்) – ஆணுக்கு 32, பெண்ணுக்கு 27 வயது முடிந்த பின் திருமணம் நல்லது.', 'note')

  // --- Venus as kalathra karaka (7th from Venus)
  const v7 = PL7.concat(['Rahu', 'Ketu']).filter((p) => p !== 'Venus' && c.from('Venus', p) === 7)
  add(v7.some((p) => BEN.includes(p)) && !v7.some((p) => MAL.includes(p)), `சுக்கிரனுக்கு 7-ல் சுபர் (${v7.map((p) => TA[p]).join(', ')}) – அதிர்ஷ்டமான, குணமுள்ள, ஆயுள் முழுதும் உடனிருக்கும் வாழ்க்கைத் துணை.`, 'good')
  add(v7.some((p) => MAL.includes(p)), `சுக்கிரனுக்கு 7-ல் அசுபர் (${v7.filter((p) => MAL.includes(p)).map((p) => TA[p]).join(', ')}) – வாழ்க்கைத் துணையால் துன்பம் / துணையின் உடல்நலம் கவனம்.`)

  // --- male
  if (male) {
    add(conj('Venus', 'Ketu'), `${tagM}சுக்கிரன் + கேது – திருமணப் பிரிவு, வழக்கு வாய்ப்பு; இருவர் பாகையையும், பெண் ஜாதகத்தையும் ஒப்பிட்டுச் சொல்லவும்.`)
    add(conj('Venus', 'Rahu'), `${tagM}சுக்கிரன் + ராகு – பிரிவு, உடல்நலம், குடும்பத்துடன் விபத்து போன்ற பாதிப்பு; பெண் ஜாதகத்துடன் ஒப்பிடவும்.`)
    const vd = SIGN_LORDS[c.sign('Venus')]
    add([6, 8, 12].includes(c.house(vd)), `${tagM}சுக்கிரனுக்கு வீடு கொடுத்த ${TA[vd]} லக்னத்திற்கு ${c.house(vd)}-ல் – திருமணத்தில் சிரமம்.`)
    const v6812 = [6, 8, 12].map((h) => SIGN_LORDS[mod(c.sign('Venus') + h - 1, 12)])
    add(v6812.some((p) => c.house(p) === 7), `${tagM}சுக்கிரனுக்கு 6/8/12-ம் அதிபதி லக்னத்திற்கு 7-ல் – பொருத்தத்தில் கவனம்.`)
    add([6, 8].includes(c.from('Venus', 'Jupiter')), `${tagM}சுக்கிரன் – குரு 6/8 நிலை – பொருத்தத்தில் கவனம்.`)
    add([1, 4, 7, 10].includes(c.house('Mars')) && conj('Mars', 'Venus'), `${tagM}கேந்திரத்தில் செவ்வாய் + சுக்கிரன் – கலப்புத் திருமணம் அமையும் வாய்ப்பு.`, 'note')
    add(c.house('Mars') === 7 && c.house('Saturn') === 7, `${tagM}7-ல் செவ்வாய் + சனி – மறுமணம் / கலப்புத் திருமணம் அமையும் அமைப்பு.`, 'note', 'திருமணம்', { private: true })
    add(c.house('Moon') === 7 && c.house('Venus') === 7, `${tagM}7-ல் சந்திரன் + சுக்கிரன் – மறுமணம் / கலப்புத் திருமணம் அமையும் அமைப்பு.`, 'note', 'திருமணம்', { private: true })
    const kSV = conj('Sun', 'Venus') && [1, 4, 7, 10].includes(c.house('Sun'))
    add(kSV || combust(c, 'Venus') || c.deb('Venus'), `${tagM}சூரியன் + சுக்கிரன் கேந்திரம் / சுக்கிரன் அஸ்தமனம் / நீசம் – ஏதாவது ஒரு குறை உள்ள குடும்பத்தில் பெண் எடுப்பது நல்லது.`, 'note', 'திருமணம்', { private: true })
    const six78 = [6, 7, 8].map((h) => c.lord(h))
    const rel678 = lordParivartana(c, 6, 7) || lordParivartana(c, 7, 8) || lordParivartana(c, 6, 8) || conj(six78[0], six78[1]) || conj(six78[1], six78[2]) || conj(six78[0], six78[2])
    add(rel678 && new Set(six78).size > 1, `${tagM}6, 7, 8-ம் அதிபதிகள் பரிவர்த்தனை / சேர்க்கை – உறவில் திருமணம், வீட்டோடு மாப்பிள்ளை யோகம்; கடன், துணையின் கடுமையான குணம், திடீர் அதிர்ஷ்டம்.`, 'note', 'திருமணம்', { private: true })
    add(['Mars', 'Rahu', 'Ketu'].some((p) => c.house(p) === 3), `${tagM}3-ல் செவ்வாய் / ராகு / கேது – இந்த நூல் முறைப்படி ஆணுக்கு ஆகாத அமைப்பு.`)
  }

  // --- female
  if (fem) {
    add(conj('Mars', 'Ketu'), `${tagF}செவ்வாய் + கேது – திருமணப் பிரிவு, வழக்கு வாய்ப்பு; ஆண் ஜாதகத்துடன் ஒப்பிட்டுச் சொல்லவும்.`)
    add(conj('Mars', 'Rahu'), `${tagF}செவ்வாய் + ராகு – பிரிவு, உடல்நலம், குடும்பத்துடன் விபத்து போன்ற பாதிப்பு; ஆண் ஜாதகத்துடன் ஒப்பிடவும்.`)
    add(c.from('Venus', 'Saturn') === 10, `${tagF}சுக்கிரனுக்கு 10-ல் சனி – கணவனுடன் ஒத்துப்போகாத, விதண்டாவாதம் பேசும், உறவினரை மதிக்காத தன்மை.`)
    for (const p of ['Venus', 'Mars', 'Ketu']) {
      const h = c.house(p)
      if (![4, 6, 8, 12].includes(h)) continue
      add(true, jupAsp(c, p) ? `${tagF}${TA[p]} ${h}-ல் – குரு பார்வையால் தோஷம் இல்லை.` : `${tagF}${TA[p]} லக்னத்திற்கு ${h}-ல் – கணவனுடன் அடிக்கடி மனக்கசப்பு, பிரிவினை வாய்ப்பு (குரு பார்வை இல்லை).`, jupAsp(c, p) ? 'note' : 'bad')
    }
    const ex1 = PL7.filter((p) => c.house(p) === 1 && c.exa(p))
    add(ex1.length > 0, `${tagF}லக்னத்தில் உச்ச கிரகம் (${ex1.map((p) => TA[p]).join(', ')}) – செயற்கை முறை / வேறு வழியில் குழந்தை பெறும் நிலை.`, 'note', 'குழந்தை', { private: true })
    add(combust(c, c.lord(9)), `${tagF}9-ம் அதிபதி ${TA[c.lord(9)]} அஸ்தமனம் – கணவனிடம் சுகம் குறைவு.`, 'bad', 'திருமணம்', { private: true })
    const md = SIGN_LORDS[c.sign('Mars')]
    add([6, 8, 12].includes(c.house(md)), `${tagF}செவ்வாய்க்கு வீடு கொடுத்த ${TA[md]} லக்னத்திற்கு ${c.house(md)}-ல் – திருமணத்தில் சிரமம்.`)
    const m6812 = [6, 8, 12].map((h) => SIGN_LORDS[mod(c.sign('Mars') + h - 1, 12)])
    add(m6812.some((p) => c.house(p) === 7), `${tagF}செவ்வாய்க்கு 6/8/12-ம் அதிபதி 7-ல் – பொருத்தத்தில் கவனம்.`)
    add([6, 8].includes(c.from('Mars', 'Jupiter')), `${tagF}செவ்வாய் – குரு 6/8 நிலை – பொருத்தத்தில் கவனம்.`)
    add([6, 8].includes(c.from('Mars', 'Venus')), `${tagF}செவ்வாய் – சுக்கிரன் 6/8 நிலை – பொருத்தத்தில் கவனம்.`)
    const sunClose = ['Venus', 'Mars'].some((p) => conj('Sun', p) && [1, 4, 7, 10].includes(c.house('Sun'))) || ['Venus', 'Mars'].some((p) => (sunGap(c, p) ?? 99) < 3)
    add(sunClose, `${tagF}சூரியனுடன் சுக்கிரன் / செவ்வாய் கேந்திரத்தில் அல்லது மிக நெருக்கம் – ஏதாவது ஒரு குறை உள்ள குடும்பத்தில் திருமணம் நல்லது.`, 'note', 'திருமணம்', { private: true })
    const p8 = ['Saturn', 'Mars', 'Rahu'].filter((p) => c.house(p) === 8)
    add(p8.length > 0, `${tagF}8-ல் ${p8.map((p) => TA[p]).join(', ')} – மாங்கல்ய தோஷ அமைப்பு; 7-ம் அதிபதி வலுவானால் இரண்டாம் தார வரன் பொருந்தும் என்பது நூல் கருத்து.`, 'bad', 'திருமணம்', { private: true })
    const l2 = c.lord(2), l7 = c.lord(7)
    const weak = (p) => c.deb(p) || combust(c, p) || [6, 8, 12].includes(c.house(p))
    add(['Saturn', 'Sun'].some((p) => c.house(p) === 7) && (weak(l2) || weak(l7)), `${tagF}7-ல் சனி / சூரியன், 2 அல்லது 7-ம் அதிபதி பலவீனம் – இரண்டாம் தார வரன் பொருந்தும் என்பது நூல் கருத்து.`, 'note', 'திருமணம்', { private: true })
    add(c.house('Saturn') === 7 && c.house('Moon') === 7, `${tagF}7-ல் சனி + சந்திரன் – இரண்டாம் தார வரன் பொருந்தும் என்பது நூல் கருத்து.`, 'note', 'திருமணம்', { private: true })
    // widow-yoga birth combinations, softened
    const P = chart.panchang
    if (P) {
      const tn = (P.tithi % 15) + 1
      const combo = [[23, 7, 2], [8, 2, 6], [2, 12, 0]].some(([n, t, w]) => P.nakshatra === n && tn === t && P.weekday === w)
      const dual = [2, 5, 8, 11].includes(c.asc)
      const yoga2 = c.asc === 9 && c.house('Sun') === 5 && c.house('Mars') === 9
      const relief = c.house(c.lord(7)) === 7
      add((combo || yoga2) && !dual, `${tagF}நட்சத்திரம் + திதி + கிழமை / லக்ன அமைப்பு – மாங்கல்ய தோஷ அமைப்பு${relief ? ' (7-ம் அதிபதி 7-ல் ஆட்சி – நிவர்த்தி உண்டு)' : ''}; பொருத்தத்தை மிகக் கவனமாகப் பார்க்கவும்.`, relief ? 'note' : 'bad', 'திருமணம்', { private: true })
    }
  }

  // --- lagna / Moon / Venus in the right gender signs (இல்லற சுகம்)
  const trio = [c.asc, c.sign('Moon'), c.sign('Venus')]
  if (g === 'male' || g === 'female') {
    const want = g === 'male' ? (s) => !odd(s) : odd
    const n = trio.filter(want).length
    add(n === 3, 'லக்னம், சந்திரன், சுக்கிரன் மூன்றும் எதிர்பாலின ராசிகளில் – இல்லற சுகம் முழுமையாகக் கிடைக்கும் தகுதி.', 'good', 'திருமணம்', { private: true })
    add(n === 0, 'லக்னம், சந்திரன், சுக்கிரன் மூன்றும் சொந்தப் பாலின ராசிகளில் – இல்லற சுகம் குறையும்.', 'bad', 'திருமணம்', { private: true })
    add(n > 0 && n < 3 && want(c.sign('Venus')), 'சுக்கிரன் எதிர்பாலின ராசியில் – சுமார் 40% இல்லற சுகம் தருவார்.', 'note', 'திருமணம்', { private: true })
    const home = g === 'male' ? 1 : 6
    const pap = MAL.filter((p) => c.sign(p) === home)
    add(pap.length > 0, `${SIGNS[home]} ராசியில் பாவ கிரகம் (${pap.map((p) => TA[p]).join(', ')}) – இல்லற சுகம் தடைபடும்.`, 'bad', 'திருமணம்', { private: true })
  }

  // --- weekday + birth star (family elder's health before / after marriage)
  if (chart.panchang) {
    const W = [1, 13, 20, 22, 17, 19, 26]
    add(W[chart.panchang.weekday] === chart.panchang.nakshatra, 'பிறந்த கிழமை + நட்சத்திர அமைப்பு – திருமணத்திற்கு முன் / பின் குடும்பப் பெரியவர் உடல்நலம் கவனம்; நூல் பரிகாரம்: இரு குடும்ப அமைப்பையும் பார்த்துப் பொருத்துதல்.', 'note', 'பெற்றோர்', { private: true })
  }
  return out
}

/**
 * Timing: signs that transit Guru must reach for marriage, the spouse's direction and dasa cautions.
 * transit: { positions: { Jupiter: { sign } } } (optional).
 */
export function nadiMarriageTiming(chart, transit = null) {
  if (!Number.isInteger(chart?.ascSign) || !chart.positions?.Sun) return null
  const c = makeCtx(chart)
  const lon = (p) => c.pos[p]?.longitude
  const sumSign = (a, b) => Math.floor(mod(lon(a) + lon(b), 360) / 30)
  const moonLord = SIGN_LORDS[c.sign('Moon')], moon7 = SIGN_LORDS[mod(c.sign('Moon') + 6, 12)]
  const rules = []
  const s1 = sumSign(moonLord, moon7)
  rules.push({ why: `சந்திர ராசி அதிபதி ${TA[moonLord]} + சந்திரனுக்கு 7-ம் அதிபதி ${TA[moon7]} பாகை கூட்டல்`, signs: [s1, mod(s1 + 4, 12), mod(s1 + 8, 12)], mode: 'in' })
  const L1 = c.lord(1), L7 = c.lord(7)
  rules.push({ why: `லக்னாதிபதி ${TA[L1]} + 7-ம் அதிபதி ${TA[L7]} பாகை கூட்டல்`, signs: [sumSign(L1, L7)], mode: 'in' })
  const n9 = c.pos[c.lord(9)]?.navamsaSign
  if (Number.isInteger(n9)) rules.push({ why: `9-ம் அதிபதி ${TA[c.lord(9)]} நவாம்சத்தில் நிற்கும் ராசி`, signs: [n9], mode: 'in' })
  rules.push({ why: `லக்னாதிபதி, 7-ம் அதிபதி, சுக்கிரன் நிற்கும் ராசிகள் (குரு வந்தாலும் பார்த்தாலும்)`, signs: [...new Set([c.sign(L1), c.sign(L7), c.sign('Venus')])], mode: 'touch' })
  const n7 = c.pos[L7]?.navamsaSign
  if (Number.isInteger(n7)) rules.push({ why: `7-ம் அதிபதி ${TA[L7]} நவாம்ச ராசி – அழகான வாழ்க்கைத் துணை`, signs: [n7], mode: 'in' })
  const gs = transit?.positions?.Jupiter?.sign
  const guruAsp = (s) => [1, 5, 7, 9].includes(mod(s - gs, 12) + 1)
  for (const r of rules) r.now = Number.isInteger(gs) && r.signs.some((s) => (r.mode === 'touch' ? guruAsp(s) : s === gs))

  const DIR = { Sun: 'கிழக்கு', Moon: 'வடமேற்கு', Mars: 'தெற்கு', Mercury: 'வடக்கு', Jupiter: 'வடகிழக்கு', Venus: 'தென்கிழக்கு', Saturn: 'மேற்கு' }
  const direction = { lord: L7, dir: DIR[L7] }

  // dasa cautions: soonya lords in the 10th / 12th; Rahu period helps
  const cautions = []
  let soonyaLords = []
  try { soonyaLords = karmaAnalysis(chart)?.soonya?.lords || [] } catch { soonyaLords = [] }
  const bad = soonyaLords.filter((p) => [10, 12].includes(c.house(p)))
  const per = chart.dasa ? currentPeriod(chart.dasa) : null
  if (bad.length) cautions.push({ tone: 'bad', text: `திதி சூன்ய அதிபதி ${bad.map((p) => TA[p]).join(', ')} லக்னத்திற்கு 10 / 12-ல் – இவர்களின் தசா / புத்தியில் திருமணமோ நிச்சயதார்த்தமோ வேண்டாம்.${per && (bad.includes(per.dasa) || bad.includes(per.bhukti)) ? ' (இப்போது நடப்பது அந்தக் காலம்!)' : ''}` })
  if (per && [per.dasa, per.bhukti, per.antara].includes('Rahu')) cautions.push({ tone: 'good', text: 'இப்போது தசா / புத்தி / அந்தரத்தில் ராகு தொடர்பு – தடைபட்ட திருமணத்தை நடத்தி வைக்கும் காலம்.' })
  else cautions.push({ tone: 'note', text: 'கோச்சாரம், தசா புத்தி, அந்தரத்தில் ராகு தொடர்பு வரும்போது தடைபட்ட திருமணம் நடக்கும்.' })
  return { rules, guru: gs, direction, cautions }
}

// ---------------------------------------------------------------- two charts

// பால் உள்ள மரம் (milk-sap trees) by star index
const MILK = [0, 1, 4, 5, 6, 13, 14, 15, 16, 22, 23, 25]
export const STAR_TREE = ['எட்டி', 'நெல்லி', 'அத்தி', 'நாவல்', 'கருங்காலி', 'செங்கருங்காலி', 'மூங்கில்', 'அரசு', 'புன்னை', 'ஆல்', 'பலா', 'அலரி', 'வேலம்', 'வில்வம்', 'மருதம்', 'விளா', 'மகிழ்', 'பிராய்', 'மா', 'வஞ்சி', 'பலா', 'எருக்கு', 'வன்னி', 'கடம்பு', 'தேமா', 'வேம்பு', 'இலுப்பை']

/** Star-only rules (no chart needed): girl / boy = { nakshatra, pada }. */
export function nadiStarRules(girl, boy) {
  const out = []
  const g = girl.nakshatra, b = boy.nakshatra
  const n = mod(b - g, 27) + 1
  const mg = MILK.includes(g), mb = MILK.includes(b)
  out.push({ tone: mg && mb ? 'good' : mg || mb ? 'note' : 'bad', text: `மரப் பொருத்தம்: பெண் ${STAR_TREE[g]}${mg ? ' (பால் உள்ளது)' : ''}, ஆண் ${STAR_TREE[b]}${mb ? ' (பால் உள்ளது)' : ''} – ${mg && mb ? 'புத்திர பாக்கியம் உறுதி' : mg || mb ? 'மத்திமம்' : 'பொருத்தம் இல்லை'}.` })
  if (n === 2) out.push({ tone: 'bad', text: 'பெண் நட்சத்திரத்திலிருந்து 2-வது ஆண் நட்சத்திரம் – வாழ்க்கையில் பணத் தேவை இருந்துகொண்டே இருக்கும்.' })
  if (n === 4) out.push({ tone: 'note', text: 'பெண் நட்சத்திரத்திலிருந்து 4-வது ஆண் நட்சத்திரம் – திருமணத்திற்குப் பின் அடிக்கடி வீடு மாறுவார்கள்.' })
  if (n === 7) out.push({ tone: 'bad', text: 'பெண் நட்சத்திரத்திலிருந்து 7-வது ஆண் நட்சத்திரம் – பெண் அடிக்கடி தாய் வீட்டில் இருப்பாள்.' })
  if (n > 4 && n !== 7) out.push({ tone: 'good', text: `பெண் நட்சத்திரத்திலிருந்து ஆண் நட்சத்திரம் ${n}-வது (4-க்கு மேல்) – உத்தமம்.` })
  if (g === b) {
    out.push({ tone: boy.pada < girl.pada ? 'good' : 'note', text: boy.pada < girl.pada ? 'ஒரே நட்சத்திரம் – ஆண் பாதம் முன்னால், பெண் பாதம் பின்னால் – சரியான வரிசை.' : 'ஒரே நட்சத்திரம், பாத வரிசை சரியில்லை – இருவருக்கும் ஒரே தசா புத்தி (உ.தா. இருவருக்கும் புதன் புத்தி) நடக்கும் காலத்தில் திருமணம் வேண்டாம்.' })
    if ([1, 8, 14, 17, 18, 22, 23, 24].includes(g)) out.push({ tone: 'bad', text: 'இருவருக்கும் ஒரே நட்சத்திரம் (பரணி, ஆயில்யம், சுவாதி, கேட்டை, மூலம், அவிட்டம், சதயம், பூரட்டாதி இவற்றில் ஒன்று) – தினப் பொருத்தம் இல்லை, தவிர்க்கவும்.' })
  }
  const trio = [8, 17, 26]
  if (trio.includes(g) && trio.includes(b) && g !== b) out.push({ tone: 'bad', text: 'ஆயில்யம் / கேட்டை / ரேவதி ஒன்றோடொன்று சேர்க்கை – சேர்க்கக்கூடாது (உடல் நோய் வரும் என்பது நூல் கருத்து).' })
  if (g === 17 && b === 17) out.push({ tone: 'bad', text: 'இருவருக்கும் கேட்டை – ஜேஷ்டா நட்சத்திரம் ஒன்றோடொன்று சேர்க்கக்கூடாது.' })
  return out
}

/** Planet-on-planet overlay: girl's planet sign holds boy's planet. [girlPlanet][boyPlanet] → [tone, text] */
const OVER = {
  Asc: { Sun: ['good', 'மிகச் சிறப்பு, மிக உத்தமம்'], Moon: ['note', 'மோசமில்லை'], Mars: ['note', 'மோசமில்லை'], Mercury: ['note', 'மோசமில்லை'], Venus: ['note', 'மோசமில்லை'], Saturn: ['note', 'மோசமில்லை'], Jupiter: ['good', 'நல்ல அன்யோன்ய உறவு'], Rahu: ['note', 'பூர்வ ஜென்ம பந்தம்'], Ketu: ['note', 'பூர்வ ஜென்ம பந்தம்'] },
  Sun: { Moon: ['good', 'மிகச் சிறப்பு'], Mars: ['bad', 'தம்பதிகளுக்குள் அதிக கோபம், உயிரணு குறைபாடு'], Mercury: ['note', 'மோசமில்லை'], Jupiter: ['good', 'நல்ல கௌரவம், நல்ல புத்திரன், சிறந்த அன்யோன்யம்'], Venus: ['note', 'மோசமில்லை'], Saturn: ['bad', 'கடுமையான புத்திர தோஷம், குழந்தை தாமதம்'], Rahu: ['bad', 'கடுமையான புத்திர தோஷம், மாமனாரை மதிக்காத தன்மை'], Ketu: ['bad', 'கடுமையான புத்திர தோஷம்'] },
  Moon: { Moon: ['good', 'சுபம் (ராசி நட்பு, பகை பார்க்கவும்)'], Mars: ['note', 'கண்டிப்பும் காவலும் அதிகம்'], Mercury: ['bad', 'புதியவர் வரவால் மனசஞ்சலம், குடும்பத்தில் கசப்பு – மூன்றாம் நபர் தலையீட்டைக் குறைக்கவும்'], Jupiter: ['good', 'மிக அருமையான பொருத்தம் – அன்யோன்யம், விரைவில் குழந்தை, பாதுகாப்பு'], Venus: ['bad', 'அதிக ஆசைகள்; பிறந்த வீடு – புகுந்த வீடு சண்டை'], Saturn: ['bad', 'கணவன் – மனைவிக்குள் மன நெருக்கடி, கடுமையான வேலைப்பளு'], Rahu: ['bad', 'பயம், மன அழுத்தம் (பூர்வ ஜென்ம வினை)'], Ketu: ['bad', 'பயம், சட்டச் சிக்கல், மன உளைச்சல் (பூர்வ ஜென்ம பந்தம்)'] },
  Mars: { Mars: ['good', 'சுபம் – விட்டுக்கொடுக்கும் அன்யோன்யம், சண்டை வந்தாலும் விரைவில் சமாதானம்'], Mercury: ['bad', 'கடுமையான செவ்வாய் தோஷம் – புரிதலில் பிரச்சனை'], Jupiter: ['good', 'சுகமான வாழ்க்கை, இரு குடும்பத்திற்கும் நல்லுறவு'], Venus: ['good', 'அன்யோன்யம், விரைவில் குழந்தை'], Saturn: ['bad', 'தொழில் ரீதியான நெருக்கடி, சோம்பல் – கடுமையான செவ்வாய் தோஷம்'], Ketu: ['bad', 'சகோதரர்களால் பயம், பூர்வீக சொத்தில் சட்டச் சிக்கல்'], Rahu: ['bad', 'நெருக்கடி, பிரிவினை வாய்ப்பு, உடலில் வியாதிகள்'] },
  Mercury: { Jupiter: ['good', 'குடும்பம் கலகலப்பாக இருக்கும்'], Venus: ['good', 'குடும்பம் கலகலப்பாக இருக்கும்'], Mercury: ['good', 'குடும்பம் கலகலப்பாக இருக்கும்'], Saturn: ['note', 'மோசமில்லை'], Rahu: ['bad', 'புதிய ஒருவரால் மனசலனம், பிரிவு வாய்ப்பு'], Ketu: ['bad', 'புதிய ஒருவரால் மனசலனம், பிரிவு வாய்ப்பு'] },
  Jupiter: { Jupiter: ['good', 'நல்ல அன்யோன்ய உறவு'], Venus: ['good', 'அன்யோன்யம், வசதி, வாழ்க்கைநிலை உயரும்'], Saturn: ['good', 'நல்ல வருமானம், வாழ்க்கைநிலை உயர்ந்துகொண்டே இருக்கும்'], Rahu: ['bad', 'கடுமையான புத்திர தோஷம் / குறைபாட்டுடன் குழந்தை வாய்ப்பு'], Ketu: ['bad', 'கடுமையான புத்திர தோஷம்'] },
  Venus: { Saturn: ['good', 'நல்ல வருமானம், வாழ்க்கைநிலை உயரும்'], Venus: ['good', 'நல்ல அன்யோன்ய உறவு'], Rahu: ['bad', 'மனப் பிரிவினை, திருப்தியின்மை; வாயாடி மனைவி'], Ketu: ['bad', 'மனப் பிரிவினை, திருப்தியின்மை; மிக நுணுக்கமான அறிவே பிரச்சனையாகும்'] },
  Saturn: { Saturn: ['note', 'மோசமில்லை'], Rahu: ['bad', 'தொழில் ரீதியான கடுமையான நெருக்கடி, சோம்பல்'], Ketu: ['bad', 'தொழில் ரீதியான சட்ட நெருக்கடி, மனநோய், சோம்பல்'] },
  Rahu: { Rahu: ['good', 'அன்யோன்யம், உறுதியான பிரிவினை தவிர்க்கப்படும் (பூர்வ ஜென்ம பந்தம்)'], Ketu: ['good', 'அன்யோன்யம், பிரிவினை தவிர்க்கப்படும் (பூர்வ ஜென்ம பந்தம்)'] },
  Ketu: { Ketu: ['good', 'அன்யோன்யம், பிரிவினை தவிர்க்கப்படும் (பூர்வ ஜென்ம பந்தம்)'] },
}

const badhakaLord = (asc) => SIGN_LORDS[mod(asc + ([0, 3, 6, 9].includes(asc) ? 10 : [1, 4, 7, 10].includes(asc) ? 8 : 6), 12)]

/** Two-chart rules: [{ tone, text, group }] (group: 'overlay' | 'cross'). */
export function nadiPairRules(girlChart, boyChart) {
  if (!Number.isInteger(girlChart?.ascSign) || !Number.isInteger(boyChart?.ascSign)) return []
  const G = makeCtx(girlChart), B = makeCtx(boyChart)
  const out = []
  const add = (ok, tone, text, group = 'cross') => { if (ok) out.push({ tone, text, group })}
  const gs = (p) => (p === 'Asc' ? G.asc : G.sign(p))
  const hIn = (C, sign) => mod(sign - C.asc, 12) + 1 // house of a sign in chart C
  const debIn = (C, p) => { const e = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 }[p]; return e != null && mod(e + 6, 12) === C.sign(p) }
  const combIn = (C, p) => combust(C, p)

  // overlays
  for (const [gp, row] of Object.entries(OVER)) {
    for (const [bp, [tone, text]] of Object.entries(row)) {
      if (gs(gp) === B.sign(bp)) add(true, tone, `பெண் ${gp === 'Asc' ? 'லக்னம்' : TA[gp]} உள்ள ${SIGNS[gs(gp)]} ராசியில் ஆண் ${TA[bp]} – ${text}.`, 'overlay')
    }
  }
  add(G.asc === B.asc, 'good', 'இருவர் லக்னமும் ஒரே ராசி – சுபம்.', 'overlay')
  add(B.sign('Mars') === G.sign('Venus') || G.sign('Mars') === B.sign('Venus'), 'good', 'ஒருவரின் செவ்வாய் நின்ற ராசியில் மற்றவரின் சுக்கிரன் – நல்ல பொருத்தம், அன்யோன்யம்.', 'overlay')
  add(B.sign('Mars') === G.sign('Saturn'), 'bad', 'ஆண் செவ்வாய் நின்ற ராசியில் பெண் சனி – சிறப்பு இல்லை.', 'overlay')

  // combination clashes
  add(G.conj('Mars', 'Ketu') && B.conj('Venus', 'Ketu'), 'bad', 'பெண் செவ்வாய் + கேது, ஆண் சுக்கிரன் + கேது – சேர்க்கக்கூடாது (பிரிவு, வழக்கு).')
  add(G.conj('Mars', 'Rahu') && B.conj('Venus', 'Rahu'), 'bad', 'பெண் செவ்வாய் + ராகு, ஆண் சுக்கிரன் + ராகு – சேர்க்கக்கூடாது (பிரிவு, உடல்நலம், விபத்து).')
  add(B.conj('Venus', 'Ketu') && G.conj('Mars', 'Rahu'), 'bad', 'ஆண் சுக்கிரன் + கேது, பெண் செவ்வாய் + ராகு – சேர்க்கக்கூடாது.')
  add(B.conj('Jupiter', 'Rahu') && G.conj('Mars', 'Rahu'), 'bad', 'ஆண் குரு + ராகு, பெண் செவ்வாய் + ராகு – இணைக்கக்கூடாது.')
  add(B.conj('Moon', 'Rahu') && G.conj('Moon', 'Rahu'), 'bad', 'இருவருக்கும் சந்திரன் + ராகு – கண்டிப்பாக இணைக்கக்கூடாது.')
  add(B.conj('Sun', 'Rahu') && G.conj('Sun', 'Rahu'), 'bad', 'இருவருக்கும் சூரியன் + ராகு – கண்டிப்பாக இணைக்கக்கூடாது.')
  add([1, 5, 9].includes(G.from('Mars', 'Ketu')) && [1, 5, 9].includes(B.from('Venus', 'Ketu')), 'bad', 'பெண் செவ்வாய்க்கு 1/5/9-ல் கேது, ஆண் சுக்கிரனுக்கு 1/5/9-ல் கேது – இணைக்கக்கூடாது.')
  add([6, 8].includes(G.from('Mars', 'Jupiter')) && [6, 8].includes(B.from('Mars', 'Venus')), 'bad', 'பெண் செவ்வாய் – குரு 6/8, ஆண் செவ்வாய் – சுக்கிரன் 6/8 – கண்டிப்பாக இணைக்கக்கூடாது.')

  // 5th lords, 7th lords, 10th lords, lagna lords, 8th lord
  add([1, 5, 9].includes(B.house(B.lord(5))) && [1, 5, 9].includes(G.house(G.lord(5))), 'good', 'இருவருக்கும் 5-ம் அதிபதி திரிகோணத்தில் – அன்யோன்ய தம்பதிகள்.')
  add([6, 8, 12].includes(hIn(B, B.sign(G.lord(7)))), 'bad', `பெண்ணின் 7-ம் அதிபதி ${TA[G.lord(7)]} ஆண் ஜாதகத்தில் ${hIn(B, B.sign(G.lord(7)))}-ல் – ஆகாது.`)
  add([6, 8, 12].includes(hIn(G, G.sign(B.lord(7)))), 'bad', `ஆணின் 7-ம் அதிபதி ${TA[B.lord(7)]} பெண் ஜாதகத்தில் ${hIn(G, G.sign(B.lord(7)))}-ல் – ஆகாது.`)
  add([6, 8, 12].includes(mod(G.sign('Mars') - B.sign('Venus'), 12) + 1), 'bad', 'பெண் செவ்வாய், ஆண் சுக்கிரனுக்கு 6/8/12-ல் – ஆகாது.')
  const bL10 = B.lord(10), gL10 = G.lord(10)
  add(debIn(G, bL10), 'bad', `ஆணின் 10-ம் அதிபதி ${TA[bL10]} பெண் ஜாதகத்தில் நீசம் – புத்திர / மாங்கல்ய தோஷம், திருமணத்திற்குப் பின் தொழில் பாதிப்பு.`)
  add(debIn(B, gL10), 'bad', `பெண்ணின் 10-ம் அதிபதி ${TA[gL10]} ஆண் ஜாதகத்தில் நீசம் – புத்திர / மாங்கல்ய தோஷ வாய்ப்பு.`)
  add([6, 8, 12].includes(hIn(G, G.sign(bL10))), 'bad', `ஆணின் 10-ம் அதிபதி ${TA[bL10]} பெண் ஜாதகத்தில் ${hIn(G, G.sign(bL10))}-ல் – புத்திர / மாங்கல்ய தோஷ வாய்ப்பு.`)
  add([6, 8, 12].includes(hIn(B, B.sign(gL10))), 'bad', `பெண்ணின் 10-ம் அதிபதி ${TA[gL10]} ஆண் ஜாதகத்தில் ${hIn(B, B.sign(gL10))}-ல் – புத்திர / மாங்கல்ய தோஷ வாய்ப்பு.`)
  add(combIn(B, gL10), 'bad', `பெண்ணின் 10-ம் அதிபதி ${TA[gL10]} ஆண் ஜாதகத்தில் அஸ்தமனம் – புத்திர / மாங்கல்ய தோஷ வாய்ப்பு.`)
  add([6, 8].includes(mod(B.sign(gL10) - B.sign(bL10), 12) + 1), 'bad', 'இருவரின் 10-ம் அதிபதிகள் 6/8 நிலையில் – ஆகாது.')
  add([6, 8].includes(mod(G.sign('Mars') - B.sign('Moon'), 12) + 1) || [6, 8].includes(mod(B.sign('Mars') - G.sign('Moon'), 12) + 1), 'bad', 'ஒருவரின் சந்திரன் – மற்றவரின் செவ்வாய் 6/8 – ஆகாது.')
  add([6, 8].includes(mod(B.sign('Sun') - G.sign('Moon'), 12) + 1), 'bad', 'பெண் சந்திர ராசிக்கு 6/8-ல் ஆண் சூரியன் – ஆகாது.')
  add([1, 7].includes(hIn(G, G.sign(B.lord(8)))), 'bad', `ஆணின் 8-ம் அதிபதி ${TA[B.lord(8)]} பெண் ஜாதகத்தில் லக்னம் / 7-ல் – ஆகாது.`)
  add(hIn(G, G.sign(B.lord(1))) === 8, 'bad', `ஆணின் லக்னாதிபதி ${TA[B.lord(1)]} பெண் ஜாதகத்தில் 8-ல் – ஆகாது.`)
  add(hIn(B, B.sign(G.lord(1))) === 8, 'bad', `பெண்ணின் லக்னாதிபதி ${TA[G.lord(1)]} ஆண் ஜாதகத்தில் 8-ல் – ஆகாது.`)
  add(hIn(B, B.sign(G.lord(5))) === 7 || hIn(B, B.sign(G.lord(7))) === 5, 'bad', 'பெண்ணின் 5 / 7-ம் அதிபதி ஆண் ஜாதகத்தில் 7 / 5-ல் (குறுக்கு பரிவர்த்தனை) – ஆகாது.')
  add([1, 4, 7, 10].includes(G.asc) && [1, 4, 7, 10].includes(B.asc), 'bad', 'இருவர் லக்னமும் ஸ்திர லக்னம் – ஆகாது.')
  add(lordParivartana(G, 7, 11) || lordParivartana(B, 7, 11), 'bad', '7, 11-ம் அதிபதிகள் பரிவர்த்தனை (ஒருவர் ஜாதகத்தில்) – ஆகாது.')
  const gl7nak = B.nak(G.lord(7)), bbad = badhakaLord(B.asc)
  add(gl7nak >= 0 && ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'][gl7nak % 9] === bbad, 'bad', `பெண்ணின் 7-ம் அதிபதி ஆண் ஜாதகத்தில் பாதகாதிபதி ${TA[bbad]} சாரத்தில் – ஆகாது.`)
  const rkLord = (C) => [...new Set(['Rahu', 'Ketu'].map((p) => SIGN_LORDS[C.sign(p)]))]
  add(rkLord(G).some((p) => debIn(B, p)), 'bad', 'பெண்ணின் ராகு / கேது நின்ற வீட்டு அதிபதி ஆண் ஜாதகத்தில் நீசம் – ஆகாது.')
  add(rkLord(B).some((p) => debIn(G, p)), 'bad', 'ஆணின் ராகு / கேது நின்ற வீட்டு அதிபதி பெண் ஜாதகத்தில் நீசம் – ஆகாது.')
  const padaOf = (C, p) => Math.floor(mod(C.pos[p]?.longitude, 360) / (40 / 3))
  add(['Rahu', 'Ketu'].some((p) => padaOf(G, p) === padaOf(B, 'Moon')), 'bad', 'ஆண் சந்திரன் நிற்கும் பாதத்திலேயே பெண்ணின் ராகு / கேது – ஆகாது.')
  add(['Rahu', 'Ketu'].some((p) => padaOf(B, p) === padaOf(G, 'Moon')), 'bad', 'பெண் சந்திரன் நிற்கும் பாதத்திலேயே ஆணின் ராகு / கேது – ஆகாது.')

  // dasa lords combust in the other chart
  const gp = girlChart.dasa ? currentPeriod(girlChart.dasa) : null, bp = boyChart.dasa ? currentPeriod(boyChart.dasa) : null
  add(!!gp && combIn(B, gp.dasa), 'bad', `பெண்ணின் நடப்பு தசா நாதர் ${TA[gp?.dasa]} ஆண் ஜாதகத்தில் அஸ்தமனம் – மனப்போராட்டம், பிரிவினை.`)
  add(!!bp && combIn(G, bp.dasa), 'bad', `ஆணின் நடப்பு தசா நாதர் ${TA[bp?.dasa]} பெண் ஜாதகத்தில் அஸ்தமனம் – மனப்போராட்டம், பிரிவினை.`)
  add(!!gp && !!bp && gp.bhukti === bp.bhukti && girlChart.panchang?.nakshatra === boyChart.panchang?.nakshatra, 'bad', `இருவருக்கும் இப்போது ஒரே ${TA[gp?.bhukti]} புத்தி – ஒரே நட்சத்திரம் என்பதால் இந்தக் காலத்தில் திருமணம் வேண்டாம்.`)

  // tithi, soonya, mudakku, yogi
  let gk = null, bk = null
  try { gk = karmaAnalysis(girlChart); bk = karmaAnalysis(boyChart) } catch { gk = bk = null }
  const P = (C) => C.panchang
  if (P(girlChart) && P(boyChart)) {
    const tn = (t) => (t % 15) + 1
    const a = tn(P(girlChart).tithi), b = tn(P(boyChart).tithi)
    add((a === 8 && b === 5) || (a === 5 && b === 8), 'bad', 'ஒருவர் அஷ்டமி, மற்றவர் பஞ்சமி திதியில் பிறந்தவர் – சேர்க்கக்கூடாது (உடல் நோய் என்பது நூல் கருத்து).')
  }
  if (gk && bk) {
    const tara = (star) => [star, mod(star + 9, 27), mod(star + 18, 27)]
    const bStar = P(boyChart)?.nakshatra, gStar = P(girlChart)?.nakshatra
    const gsL = gk.soonya?.lords || [], bsL = bk.soonya?.lords || []
    add(gsL.some((p) => tara(bStar).includes(G.nak(p))), 'bad', 'பெண்ணின் திதி சூன்ய கிரகம் நிற்கும் நட்சத்திரம் ஆணுக்கு ஜென்ம / அனுஜென்ம / திரிஜென்ம நட்சத்திரம் – ஆகாது.')
    add(bsL.some((p) => tara(gStar).includes(B.nak(p))), 'bad', 'ஆணின் திதி சூன்ய கிரகம் நிற்கும் நட்சத்திரம் பெண்ணுக்கு ஜென்ம / அனுஜென்ம / திரிஜென்ம நட்சத்திரம் – ஆகாது.')
    const bsS = bk.soonya?.allSigns || [], gsS = gk.soonya?.allSigns || []
    add(bsS.some((s) => hIn(G, s) === 8), 'bad', 'ஆணின் திதி சூன்ய ராசி பெண்ணுக்கு 8-ம் வீடு – ஆகாது.')
    add(gsS.some((s) => hIn(B, s) === 12), 'bad', 'பெண்ணின் திதி சூன்ய ராசி ஆணுக்கு 12-ம் வீடு – ஆகாது.')
    const SOONYA_EFFECT = { Sun: 'கண் சம்பந்த நோய்', Moon: 'நுரையீரல், மார்பு, ஆஸ்துமா', Mars: 'கர்ப்பப்பை சம்பந்த நோய்', Mercury: 'நரம்பு சம்பந்த நோய்', Jupiter: 'மந்த புத்தி', Venus: 'மலட்டுத்தன்மை', Saturn: 'அந்தரங்க உறுப்பு பிரச்சனை', Rahu: 'மன அழுத்தம், திடீர் கோபம், சண்டை', Ketu: 'தேவையற்ற குழப்பம்' }
    const shared = gsL.filter((p) => bsL.includes(p))
    add(shared.length > 0, 'bad', `இருவருக்கும் ஒரே திதி சூன்ய கிரகம் (${shared.map((p) => `${TA[p]} – ${SOONYA_EFFECT[p]}`).join('; ')}).`)
    const gm = gk.mudakku?.lord, bm = bk.mudakku?.lord
    add(!!gm && gm === bm, 'bad', `இருவருக்கும் ஒரே முடக்கு கிரகம் (${TA[gm]}) – குழந்தை விஷயத்தில் கவனம்.`)
    const ptr = (k) => k.mudakku?.pointing
    add(Number.isInteger(ptr(gk)) && tara(bStar).includes(ptr(gk)), 'bad', 'பெண்ணின் முடக்கு காட்டும் நட்சத்திரம் ஆணுக்கு ஜென்ம / அனு / திரிஜென்ம நட்சத்திரம் – குழந்தை விஷயத்தில் கவனம்.')
    add(Number.isInteger(ptr(bk)) && tara(gStar).includes(ptr(bk)), 'bad', 'ஆணின் முடக்கு காட்டும் நட்சத்திரம் பெண்ணுக்கு ஜென்ம / அனு / திரிஜென்ம நட்சத்திரம் – குழந்தை விஷயத்தில் கவனம்.')
    add(bk.yogi?.nak === gStar, 'good', 'பெண்ணின் ஜென்ம நட்சத்திரம் ஆணின் யோகி நட்சத்திரம் – திருமணத்திற்குப் பின் கணவன் வசதி வாய்ப்புடன் இருப்பார்.')
    add(bk.yogi?.avayogiNak === gStar, 'bad', 'பெண்ணின் ஜென்ம நட்சத்திரம் ஆணின் அவயோகி நட்சத்திரம் – கணவர் வாழ்க்கையில் தோல்விகள் அதிகம்.')
  }

  // single-chart position rules that the book gives for matching
  add(['Mars', 'Rahu', 'Ketu'].some((p) => G.house(p) === 8), 'bad', 'பெண்ணுக்கு 8-ல் செவ்வாய் / ராகு / கேது – ஆகாது.')
  add(['Mars', 'Rahu', 'Ketu'].some((p) => B.house(p) === 3), 'bad', 'ஆணுக்கு 3-ல் செவ்வாய் / ராகு / கேது – ஆகாது.')
  const good25 = (C) => [2, 5].every((h) => !MAL.some((p) => C.house(p) === h))
  add(!good25(G) && !good25(B), 'note', 'இருவரில் ஒருவருக்காவது 2, 5-ம் இடம் சுத்தமாக இருக்க வேண்டும் – இருவருக்கும் பாவ கிரகம் உள்ளது.')
  if (P(girlChart) && P(boyChart)) {
    add(P(girlChart).tamilMonth === 2 && P(boyChart).tamilMonth === 2, 'note', 'இருவரும் ஆனி மாதத்தில் பிறந்தவர்கள் – இருவரும் தலைச்சன் குழந்தையானால் சேர்க்கக்கூடாது (ஜேஷ்ட தோஷம்) – கேட்டு உறுதி செய்யவும்.')
  }
  return out
}

/** Wedding-day checklist from the book (shown with the முகூர்த்தம் finder). */
export const WEDDING_DAY_RULES = [
  'அமாவாசை, பிரதமை, பௌர்ணமி, அஷ்டமி, நவமி திதிகள் வேண்டாம் (சதுர்த்தி, சதுர்த்தசியும் ஆகாது).',
  'ஞாயிறு, செவ்வாய், சனி கிழமைகள் வேண்டாம்; திங்கள், புதன், வியாழன், வெள்ளி சிறந்தவை.',
  'ராகு காலம், எமகண்டம், கரிநாள், தனிய நாள் வேண்டாம்.',
  'ஒரு நாளில் மூன்று திதிகள் (அவம்), ஒரு திதி மூன்று நாள் (திரிதினஸ்புருக்) வேண்டாம்.',
  'பரணி, கார்த்திகை, திருவாதிரை, ஆயில்யம், பூரம், விசாகம், கேட்டை, பூராடம், பூரட்டாதி நட்சத்திரங்கள் வேண்டாம்.',
  'மிகச் சிறந்த நட்சத்திரம்: ரோகிணி, உத்திரம், சுவாதி, அனுஷம், மூலம், உத்திராடம், திருவோணம், சதயம், உத்திரட்டாதி, ரேவதி. நடுத்தரம்: அசுவினி, மிருகசீரிஷம், பூசம், சித்திரை, அவிட்டம்.',
  'சுக்கிரன், குரு அஸ்தமனத்தில் இருக்கக்கூடாது.',
  'ஆண் – பெண் இருவருக்கும் சந்திராஷ்டமம், படு பட்சி இருக்கக்கூடாது; தாரா பலம் இருக்க வேண்டும்.',
  'இருவரின் ஜென்ம நட்சத்திரம், 10-வது (அனுஜென்மம்), 19-வது (திரிஜென்மம்) நட்சத்திர நாள் வேண்டாம்; ஆணின் ஜென்ம நட்சத்திர நாளில் கண்டிப்பாக வேண்டாம்.',
  'மேஷம், சிம்மம், விருச்சிகம், மகரம் லக்னங்கள் வேண்டாம்; முகூர்த்த லக்னத்திற்கு 7, 8-ம் இடம் கிரகம் இல்லாமல் சுத்தமாக இருக்க வேண்டும்.',
  'மரண, நாச, உற்பாத, பிரபலாரிஷ்ட யோகங்கள் வேண்டாம்.',
  'ஜாதகத்தின் திதி சூன்ய ராசி, பாதகாதிபதியின் ராசி முகூர்த்த லக்னமாக வரக்கூடாது.',
  'வளர்பிறை பஞ்சமி முதல் தேய்பிறை சப்தமி வரை யோகம் தரும் நாட்கள்.',
]
