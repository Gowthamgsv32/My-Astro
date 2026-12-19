// மருத்துவமும் சோதிடமும் (2006 நூல், பதிவேற்றிய PDF) – நோய் யோகங்கள், நோய் தொடங்கிய நாள், சிகிச்சை /
// மருந்து / எண்ணெய்க் குளியல் நாட்கள். The book is copyrighted, so every line is reworded briefly.
// Its "மரணம்" lines are never shown as such: they become "தீவிரம் – உடனே மருத்துவம்". Snake-bite / poison
// days are left out (emergency care only). Astrology here only adds caution; it never replaces a doctor.
import { evalRule, makeCtx } from './goldenPoints2.js'
import { SIGN_LORDS } from './tables.js'

export const HD_SOURCE = 'மருத்துவமும் சோதிடமும் – தமிழர் வாழ்வில் சித்த மருத்துவம் (பதிவேற்றிய PDF, சுருக்கி மாற்றி எழுதியது)'
const MAL = ['Sun', 'Mars', 'Saturn', 'Rahu', 'Ketu']

// ---------------------------------------------------------------- ஜாதக நோய் யோகங்கள் (3.09, 4.11)
/** [rule, text, private?] – rule uses the goldenPoints2 rule language, or a function of ctx */
export const DISEASE_YOGAS = [
  ['Ra@4|Ke@4', '4-ல் ராகு / கேது → வயிறு (உதரம்) கவனம்; உணவு நேரம் தவற வேண்டாம்.'],
  ['Sa@8&Mo@1', '8-ல் சனி, லக்னத்தில் சந்திரன் → வயிற்று உபாதைப் போக்கு.'],
  ['Mo+Sa&Ma>Mo', 'சந்திரன் + சனியைச் செவ்வாய் பார்க்கிறார் → நரம்பு / வலிப்புப் போக்கு; அறிகுறி இருந்தால் நரம்பியல் பரிசோதனை.'],
  ['Mo+Ra&Mo@8', '8-ல் சந்திரன் + ராகு → நரம்பு / வலிப்புப் போக்கு; தூக்கம், மன அமைதி அவசியம்.'],
  ['Sa+Ma+Su&Sa@8', '8-ல் சனி, செவ்வாய், சூரியன் → நரம்பு / வலிப்பு மற்றும் பல உபாதைகள்; தொடர் பரிசோதனை.'],
  ['Mo+Ve+mal&Mo#3,7,11', 'நீர் ராசியில் சந்திரன் + சுக்கிரன் + பாவி → தோலில் வெண்புள்ளி போக்கு; தோல் மருத்துவர்.'],
  ['Ma@2&Sa@12&Mo@1&Su@7', '2-ல் செவ்வாய், 12-ல் சனி, லக்னத்தில் சந்திரன், 7-ல் சூரியன் → தோல் வெண்புள்ளி போக்கு.'],
  ['Ju+Ra&Ju@1', 'லக்னத்தில் குரு + ராகு → பல் கவனம்.'],
  ['Mo@6&Sa@8&mal@12', '6-ல் சந்திரன், 8-ல் சனி, 12-ல் பாவி → சைனஸ் / நீர்க்கோர்வை (பீனிசம்) போக்கு.'],
  [(c) => [0, 1].includes(c.sign('Saturn')) && Object.keys(c.pos).filter((p) => !['Mandi', 'Asc', 'Saturn'].includes(p) && [3, 7, 11].includes(c.sign(p))).length >= 3, 'மேஷ / ரிஷபச் சனி, பல கிரகங்கள் நீர் ராசியில் → சைனஸ் / சளிப் போக்கு.'],
  ['Sa@9|Ra@9', '9-ல் சனி / ராகு → நாள்பட்ட செரிமானக் கோளாறு (கிரகணி) போக்கு; உணவுக் கட்டுப்பாடு.'],
  ['Mo+Ve&Mo@8', '8-ல் சந்திரன் + சுக்கிரன் → வயிற்றுப்போக்குத் தொல்லை வாய்ப்பு.'],
  ['Ra+Me&Ra@1&Ma+Sa&Ma@7', 'லக்னத்தில் ராகு + புதன், 7-ல் செவ்வாய் + சனி → வயிற்றுப்போக்கு / குடல் கவனம்.'],
  ['Mo+Ma', 'சந்திரன் + செவ்வாய் → ரத்த பித்தம், காய்ச்சல், பசி மந்தம் போக்கு.'],
  ['Su#3&Su+Me', 'கடகத்தில் சூரியன் + புதன் → கபம் (சளி) சம்பந்த உபாதை.'],
  ['Su#3&Sa>Su', 'கடகச் சூரியனைச் சனி பார்க்கிறார் → வாத (மூட்டு / வாயு) நோய்ப் போக்கு.'],
  ['Mo+mal&Sa@7', 'சந்திரன் பாவியுடன், 7-ல் சனி → மூச்சு, இரைப்பு, வயிற்றுப் புண் கவனம்.'],
  ['Me#3,4', 'கடக / சிம்மப் புதன் → தோல், மூலம், ரத்தம் சம்பந்த உபாதைப் போக்கு.'],
  ['Ma#3', 'கடகச் செவ்வாய் (நீசம்) → ரத்த பித்தம்; உஷ்ணம் தவிர்க்கவும்.'],
  [(c) => MAL.filter((p) => [8, 11].includes(c.sign(p))).length >= 2, 'தனுசு / மீனத்தில் இரு பாவிகள் → பசியின்மை, மந்தம் (அஜீரணம்).'],
  ['Ju@8', '8-ல் குரு → ஆமவாதம் (மூட்டு வாதம்) போக்கு.'],
  ['Ma+Su&Ma@8', '8-ல் செவ்வாய் + சூரியன் → உஷ்ணக் காய்ச்சல், அதிக தாகம்.'],
  ['Sa+Ra&Sa@7', '7-ல் சனி + ராகு → சிறுநீர்ப் பாதைக் கவனம்.'],
  ['Su:deb', 'சூரியன் நீசம் → சூரிய தசை / புக்தியில் கண் பார்வைக் கவனம் (வலது கண்).'],
  ['waning&!Mo:exa&!Mo:own', 'தேய்பிறைப் பிறப்பு → சந்திர தசை / புக்தியில் கண் பார்வைக் கவனம் (இடது கண்).'],
  // அந்தரங்கம் / பெரிய நோய் – ஜோதிடருக்கு மட்டும், பயமுறுத்தாமல்
  [(c) => [6, 8, 12].includes(c.house(c.lord(1))) && (c.asp('Saturn', c.lord(1)) || c.asp('Rahu', c.lord(1)) || c.conj('Saturn', c.lord(1)) || c.conj('Rahu', c.lord(1))) && c.lord(1) !== 'Saturn', 'லக்னாதிபதி 6 / 8 / 12-ல் சனி / ராகு தொடர்புடன் → கட்டி / செல் வளர்ச்சிப் போக்கு என்பது நூல் கருத்து; ஆண்டுதோறும் பொதுப் பரிசோதனை பரிந்துரைக்கவும் (ஜாதகரிடம் நோய்ப் பெயர் சொல்ல வேண்டாம்).', true],
  [(c) => c.sign('Sun') === 4 && [6, 8, 12].some((h) => c.lord(h) !== 'Sun' && c.asp(c.lord(h), 'Sun')), 'சிம்மச் சூரியனை 6 / 8 / 12 அதிபதி பார்க்கிறார் → கட்டி / செல் வளர்ச்சிப் போக்கு (நூல்); முன்கூட்டிய பரிசோதனை மட்டும் பரிந்துரைக்கவும்.', true],
  ['Ve+Ma+mal&Ve@7', '7-ல் சுக்கிரன் + செவ்வாய் + பாவி → பால்வினைத் தொற்றுக் கவனம்; பாதுகாப்பான பழக்கம் அறிவுறுத்தவும்.', true],
]

// குழந்தைப் பேறு (3.10) – ஜோதிடருக்கு மட்டும்
export const CHILD_YOGAS = [
  ['mal@5&L5:deb&!Ju>h5', '5-ல் பாவி, 5-ம் அதிபதி நீசம், குரு பார்வை இல்லை'],
  ['Mo#8,11&mal@5&!Ju>h5', 'தனுசு / மீனச் சந்திரன், 5-ல் பாவி, சுபர் பார்வை இல்லை'],
  ['mal@5&L5@6,8,12&!Ju>L5', '5-ல் பாவி, 5-ம் அதிபதி 6 / 8 / 12-ல் சுபர் பார்வையின்றி'],
  ['L7:deb&mal@5', '7-ம் அதிபதி நீசம், 5-ல் பாவி'],
  ['Su+Ma&Su@9|Ma@9&Su>Ma', '9-ல் சூரியன் + செவ்வாய் (அல்லது 9-ம் செவ்வாயைச் சூரியன் பார்வை)'],
  ['L1+Sa&L1@11', 'லக்னாதிபதி சனியுடன் 11-ல்'],
  ['Me@5&mal@1', '5-ல் புதன், லக்னத்தில் பாவி'],
  ['Ra@5|Ke@5', '5-ல் ராகு / கேது (நாக தோஷம் போன்றது)'],
  ['L5@7', '5-ம் அதிபதி 7-ல் (புத்திர தோஷம் எனும் நூல்)'],
  ['L5@12', '5-ம் அதிபதி 12-ல் – கர்ப்ப காலத்தில் கூடுதல் மருத்துவக் கண்காணிப்பு'],
]
export const CHILD_NOTE = 'இவை தாமதப் போக்குகள் மட்டும்; இருவரின் ஜாதகமும் பார்த்து, மருத்துவப் பரிசோதனையுடன் சொல்லவும். பெண் ஜாதகத்தில் 9-ம் இடம் கணவர், 7-ம் இடம் குழந்தை என்றும் நூல் பார்க்கிறது.'
// காலற்ற / உடலற்ற / தலையற்ற நாள்: கரு உருவாக உகந்தது அல்ல என்னும் நூல் (ஜோதிடருக்கு மட்டும்)
export const CONCEIVE_AVOID = [[2, 11, 20], [4, 13, 22], [6, 15, 24]]

const ruleHit = (c, r) => { try { return typeof r === 'function' ? !!r(c) : evalRule(c, r) } catch { return false } }

/** Chart yogas from the 2006 book. Returns { points:[{text}], private:[text], child:[text] } or null. */
export function bookHealthYogas(chart) {
  if (!Number.isInteger(chart?.ascSign) || !chart.positions) return null
  const c = makeCtx(chart)
  const out = { points: [], private: [], child: [] }
  for (const [r, text, priv] of DISEASE_YOGAS) if (ruleHit(c, r)) (priv ? out.private : out.points).push(text)
  for (const [r, text] of CHILD_YOGAS) if (ruleHit(c, r)) out.child.push(text)
  const fem = chart.gender === 'female'
  const m9 = chart.positions.Moon?.navamsaSign
  if (fem && [3, 7].includes(m9) && c.mates('Moon').some((q) => MAL.includes(q))) out.private.push('நவாம்சத்தில் கடக / விருச்சிகச் சந்திரன், ராசியில் பாவியுடன் → கருப்பை / மாதவிடாய்க் கவனம்.')
  // ரோக ஸ்தானம் ராசித் தன்மை → நோய் போக்கு
  const s6 = (chart.ascSign + 5) % 12
  out.cure = ['சர ராசி – நோய் விரைவில் குணமாகும்', 'ஸ்திர ராசி – நோய் நீடிக்கும்; தொடர் சிகிச்சை', 'உபய ராசி – மீண்டும் வரும், ஆனால் மிதமாக'][s6 % 3]
  out.L6 = SIGN_LORDS[s6]
  return out
}

// ---------------------------------------------------------------- நோய் தொடங்கிய நாள் (4.01 – 4.10)
// 4.01 நட்சத்திர பாதம் → நோய் விலகும் நாள் (H = நூல் கடுமை என்பது; "தீவிரம் – உடனே மருத்துவம்")
const H = 'H'
export const PADA_DAYS = [[9, H, 15, H], [3, 7, 15, 15], [9, 10, 15, 48], [10, 18, 32, 82], [30, 28, 15, 35], [9, H, 10, 25], [7, 10, 18, H], [7, 12, 9, 27], [9, 20, 90, 39], [H, 30, 85, 5], [H, 25, 26, 81], [8, 30, 52, H], [8, 15, 28, 82], [9, 15, 12, 41], [12, H, 88, 12], [9, 3, 40, 81], [H, 20, 90, 40], [H, 20, 31, null], [H, 9, 10, 18], [9, H, 10, 54], [7, 20, 50, 40], [11, 10, 8, H], [9, 15, 32, 39], [7, 10, 4, 5], [H, 16, 71, 41], [7, 18, 7, 28], [H, 11, 18, 26]]
// 4.04 நட்சத்திரம் → நோய் தீரும் காலம் (இன்னொரு நூல்)
export const STAR_CURE2 = ['1 அல்லது 9 நாள்', '5, 11 அல்லது 20 நாள்', '7, 9 நாள் அல்லது 2 மாதம்', '3, 7, 28 நாள்', '7, 12, 30 நாள்', '6, 20 நாள் அல்லது 7 மாதம்', '7, 15, 19 நாள்', '2, 7, 15 நாள்', '7, 9 நாள் அல்லது 6 மாதம்', '8, 15, 21 நாள்', '11, 30 நாள் அல்லது 2 மாதம்', '7, 22 நாள் அல்லது 3 மாதம்', '8, 15, 30 நாள்', '7, 15 நாள் அல்லது 3 மாதம்', '7, 10 நாள் அல்லது 2 மாதம்', '7, 13 நாள் அல்லது 1 மாதம்', '6, 10, 13 நாள்', '9, 13, 30 நாள்', '11, 15, 28 நாள்', '8, 11 நாள் அல்லது 1 மாதம்', '12, 30 நாள் அல்லது 7 மாதம்', '11, 20 நாள் அல்லது 2 மாதம்', '8, 10, 15 நாள்', '7, 10, 20 நாள்', '11, 25 நாள் அல்லது 3 மாதம்', '7, 14, 45 நாள்', '6, 8, 10 நாள்']
// [weekday, stars, tithi-in-paksha numbers (1..15, 30 = அமாவாசை)] – இந்தக் கிழமையில் இவை சேர்ந்தால் நோய் நீடிக்கும் / தீவிரம் (4.02, 4.07, 4.10)
const SLOW = [
  [0, [1, 21], []], [1, [13, 5], []], [2, [20, 13, 2], [1, 6, 11]], [3, [12, 26, 8], [2, 7, 12]],
  [4, [17, 26, 9], [3, 8, 13]], [5, [19, 15, 22], [4, 9, 14]], [6, [26, 2, 1], [5, 10, 30]],
]
// 4.08 / 4.09 – நூல் "கடினம்" என்னும் நட்சத்திரங்களும் திதிகளும்
export const HARD_STARS = [24, 17, 1, 2, 5, 23, 22, 14, 8, 10, 19, 16, 26]
const HARD_TITHI = [4, 6, 9, 12]
const pakshaNo = (t) => (t === 29 ? 30 : (t % 15) + 1)
/** True when the weekday + star / tithi combination makes an illness linger (SLOW table). */
export const slowDay = (weekday, star, tithi) => { const s = SLOW[weekday]; return !!s && (s[1].includes(star) || s[2].includes(pakshaNo(tithi))) }

/** If an illness starts at `today` (panchangNow), what the books say. */
export function onsetToday(today, chart) {
  if (!today || !Number.isInteger(today.nakshatra)) return null
  const n = today.nakshatra, pd = Number.isInteger(today.pada) ? today.pada : null
  const v = pd == null ? null : PADA_DAYS[n][pd]
  const pada = v == null ? null : v === H ? 'தீவிரமாகலாம் – தாமதிக்காமல் மருத்துவம்' : `சுமார் ${v} நாளில் விலகும்`
  const t = pakshaNo(today.tithi)
  const notes = []
  const slow = SLOW.find((s) => s[0] === today.weekday)
  if (slow && (slow[1].includes(n) || slow[2].includes(t))) notes.push('இந்தக் கிழமை + நட்சத்திரம் / திதி சேர்க்கையில் தொடங்கும் நோய் நீடிக்கும் என்பது நூல்; தாமதிக்காமல் மருத்துவம்.')
  if (HARD_STARS.includes(n) || HARD_TITHI.includes(t)) notes.push('நூல் கடினம் என்னும் நட்சத்திரம் / திதி – அலட்சியம் வேண்டாம்.')
  if (today.weekday === 0 && n === 2) notes.push('ஞாயிறு + கார்த்திகை: சுமார் 20 நாளில் தீரும்.')
  if (today.weekday === 2 && today.tithi === 28) notes.push('செவ்வாய் + தேய்பிறைச் சதுர்த்தசி: சுமார் 45 நாள் வருத்தும்.')
  if (today.weekday === 6 && t === 8) notes.push('சனி + அஷ்டமி: சுமார் 23 நாளில் தீரும்.')
  if (n === 1 && today.tithi === 29) notes.push('பரணி + அமாவாசை: நீண்ட நாள் (மாதக் கணக்கில்) நீடிக்கலாம்.')
  const P = chart?.panchang
  if (P) {
    if (P.nakshatra === n) notes.push('ஜன்ம நட்சத்திர நாளில் தொடங்கும் நோய் சுமார் 45 நாளில் தீரும் என்பது நூல்.')
    if (P.weekday === today.weekday) notes.push('பிறந்த கிழமையில் தொடங்கும் நோய் சுமார் 28 நாளில் தீரும்.')
    if (P.tithi === today.tithi) notes.push('ஜன்ம திதியில் தொடங்கும் நோய் சுமார் 30 நாளில் தீரும்.')
  }
  return { pada, cure2: STAR_CURE2[n], notes }
}

// ---------------------------------------------------------------- சிகிச்சை / மருந்து நாள் (5.01 – 5.17)
// உ = உத்தமம், ம = மத்திமம், அ = அதமம்
export const GRADE_WEEKDAY = 'உஉமஅமமஅ'
export const GRADE_TITHI = 'அஉமஉஉஅஉஉஅஉஅமமஅ' // பிரதமை..சதுர்த்தசி; பௌர்ணமி ம, அமாவாசை அ
export const GRADE_STAR = 'உமமமமஅஅஅஉமஅஅஅஅமஅஅஉமஅஅமஅஉஉஅம'
export const GRADE_LAGNA = 'மமஅஉஅமமஅமமஉம'
export const GRADE_MONTH = 'உஉமமஅஅஅஅஅஅஅஅ'
const gTithi = (t) => (t === 14 ? 'ம' : t === 29 ? 'அ' : GRADE_TITHI[t % 15])
// மருந்து உண்ணத் தொடங்க உகந்த நட்சத்திரங்கள் (5.09 + 5.10)
export const MED_STARS = [0, 3, 4, 6, 7, 10, 11, 12, 13, 14, 16, 20, 21, 22, 23, 25, 26]
export const DOSHA_DAYS = [
  ['வாதம்', [0, 8, 21], [3, 8, 13], 4],
  ['பித்தம்', [7, 14, 18], [6, 11], 4],
  ['கபம்', [1, 2, 5, 18], [], 2],
  ['காய்ச்சல் / சளி', [0, 6, 12, 13], [], null],
  ['சர்க்கரை (பிரமேகம்)', [6, 14, 21, 1, 9, 10, 0, 7, 12], [4, 9, 14], 3],
  ['உடல் தேற்றும் மருந்து (சஞ்சீவி)', [1, 5, 15, 16], [4, 9, 14], 0],
]
export const SURGERY_BOOK = 'நூல்: அறுவைக்கு ஆயில்யம், திருவாதிரை, மூலம், கேட்டை; ஞாயிறு, சனி, செவ்வாய்; சதுர்த்தி, நவமி, சஷ்டி, அஷ்டமி, துவாதசி, சதுர்த்தசி; கன்னி, துலாம், மேஷம், கடகம் லக்னத்தில் 8-ம் இடம் சுத்தமாக இருக்க வேண்டும். இன்று பலர் சுப நாளே பார்க்கிறார்கள்.'
export const MOON_PHASE_NOTE = 'அமாவாசை, பௌர்ணமி, அஷ்டமி, நவமியில் பித்தம், விஷக்கடி, சில நோய்களின் தீவிரம் கூடும் என்பது நூல் – இந்நாட்களில் கூடுதல் கவனம்.'

/** Grades and suggestions for treatment today. */
export function treatToday(today, chart) {
  if (!today || !Number.isInteger(today.nakshatra)) return null
  const n = today.nakshatra, t = pakshaNo(today.tithi), w = today.weekday
  const grades = [
    ['கிழமை', GRADE_WEEKDAY[w]], ['திதி', gTithi(today.tithi)], ['நட்சத்திரம்', GRADE_STAR[n]],
    ...(Number.isInteger(today.tamilMonth) ? [['மாதம்', GRADE_MONTH[today.tamilMonth]]] : []),
  ]
  const u = grades.filter((g) => g[1] === 'உ').length, a = grades.filter((g) => g[1] === 'அ').length
  const overall = a >= 2 ? 'bad' : u >= 2 && a === 0 ? 'good' : 'mid'
  const med = MED_STARS.includes(n) && ![4, 9, 14].includes(t)
  const dosha = DOSHA_DAYS.filter(([, stars, tithis, wd]) => stars.includes(n) || (tithis.includes(t) && (wd == null || wd === w))).map((d) => d[0])
  // எண்ணெய்க் குளியல் (5.16)
  const fem = chart?.gender === 'female'
  const oilBadStar = [11, 17, 5, 21].includes(n) || (Number.isInteger(chart?.panchang?.nakshatra) && chart.panchang.nakshatra % 9 === n % 9)
  const oilBadTithi = [1, 6, 8, 11, 12, 14].includes(t) || today.tithi === 14 || today.tithi === 29
  const oilDay = [1, 3, 6].includes(w) || (fem && [2, 5].includes(w))
  const oil = !oilBadStar && !oilBadTithi && oilDay ? 'good' : oilBadStar || oilBadTithi ? 'bad' : 'mid'
  // நோய் தேறியவர் குளிக்க (5.17)
  const bath = [6, 26, 14, 25, 9, 8, 3].includes(n) || [1, 5].includes(w) || [4, 9, 14, 10].includes(t)
  return { grades, overall, med, dosha, oil, bath, phase: [8, 9, 15, 30].includes(t) }
}
