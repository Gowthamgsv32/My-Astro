// ஓரை ரகசியங்கள் (பயிற்சி நூல், ஓரை அத்தியாயம்) – paraphrased.
const LORDS = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter']
const signLord = (s) => LORDS[s]

export const HS_SOURCE = 'ஜோதிடப் பயிற்சி நூல் – ஓரை ரகசியங்கள்'
// 0 = ஞாயிறு
export const HS_WEEK = [
  { fail: ['Venus'], bad: ['Venus', 'Saturn'], severe: ['Saturn'], win: ['Sun', 'Mercury', 'Jupiter', 'Moon'] },
  { fail: ['Venus', 'Mercury'], bad: ['Venus', 'Mercury', 'Saturn'], severe: [], win: ['Moon', 'Jupiter', 'Sun'] },
  { fail: ['Mercury'], bad: ['Mercury', 'Saturn'], severe: ['Saturn'], win: ['Jupiter', 'Moon', 'Venus', 'Sun'] },
  { fail: ['Jupiter', 'Moon'], bad: ['Jupiter', 'Moon', 'Mars'], severe: [], win: ['Venus', 'Mercury', 'Sun'] },
  { fail: ['Venus', 'Mercury'], bad: ['Venus', 'Mercury', 'Moon'], severe: [], win: ['Jupiter', 'Saturn', 'Moon', 'Sun'] },
  { fail: ['Jupiter', 'Moon'], bad: ['Jupiter', 'Moon', 'Sun'], severe: [], win: ['Venus', 'Mercury'] },
  { fail: ['Moon'], bad: ['Moon', 'Mars', 'Sun'], severe: ['Mars', 'Sun'], win: ['Jupiter', 'Venus', 'Mercury'] },
]
export const HS_USE = {
  Sun: 'உத்தியோக ஓரை – அரசு காரியம், பதவி ஏற்பு, தந்தை / பெரியோர் ஆதரவு, பிரபலங்கள் தொடர்பு, சிவ வழிபாடு. அசுப ஓரை அல்ல (மத்திமம்).',
  Moon: 'அமுத ஓரை – பயணம் (விரைவும் வெற்றியும்), உணவுப் பொருள், திருமணப் பேச்சு, அம்பாள் வழிபாடு, கற்பனை சார்ந்த செயல். அமாவாசை, பிரதமை, தேய்பிறையில் தவிர்க்கவும்.',
  Mars: 'ரோக ஓரை – கடன் வாங்கக் கூடாது (திருப்பித் தரலாம்); தடை, தாமதம், விபத்து, சண்டை; புதிய முயற்சி தவிர்க்கவும்.',
  Mercury: 'லாப ஓரை – கல்வி, வித்யாரம்பம், எழுத்து / பேச்சு, நூல் ஆய்வு, வியாபாரம், உத்தியோகம், திருமண காரியம்.',
  Jupiter: 'தன ஓரை – 100% சுபம்: கல்வி, ஆலய வழிபாடு, திருமணம், ஆடை ஆபரணம் வாங்க / அணிய.',
  Venus: 'சுக ஓரை – கலை கற்க, ஆடை ஆபரணம், வீடு / வாகனம் கிரயம், வங்கிக் கணக்கு தொடக்கம், பெண் பார்க்க, கொடுத்த கடன் வசூல் (பணம் கொடுக்கக் கூடாது).',
  Saturn: 'சோர ஓரை – எந்த சுப காரியமும் கூடாது; தடை, தோல்வி, விபத்து வாய்ப்பு; ஒதுங்கி இருப்பது நல்லது.',
}
export const HS_RULES = [
  'பலம்: வருடாதிபதி 25%, மாதாதிபதி 50%, வாராதிபதி 75%, ஓரை அதிபதி 100% – ஓரையே அந்த ஒரு மணி நேரத்தின் "முதல்வர்".',
  'பிறந்த ஓரையின் கிரகம் ஜாதகருக்கு எப்போதும் நன்மை செய்யும்; அதன் நட்பு கிரக ஓரைகள் நன்மை, பகை கிரக ஓரைகள் தீமை.',
  'லக்னாதிபதியின் ஓரையில் தொடங்கும் செயல் வெற்றி; யோகி / இந்து லக்னாதிபதி ஓரையும், சுப பலம் பெற்ற கிரக ஓரையும் நன்மை.',
  'லக்னத்துக்கு 6, 8, 12, பாதகாதிபதிகளின் ஓரையும், நீசம் / அஸ்தமனம் / பகை / வக்கிரம் பெற்ற கிரக ஓரையும் சுபம் தராது.',
  'நடப்பு தசா / புத்தி நாதர்களின் ஓரையில் தான் அந்த தசா புத்தி பலன் நடைமுறைக்கு வரும் (நல்ல தசை – நன்மை; கெட்ட தசை – அந்த ஓரையில் எச்சரிக்கை).',
  'ராகு தசா / புத்தியில் ராகு நின்ற ராசியாதிபதி ஓரையிலும், கேது தசா / புத்தியில் கேது நின்ற ராசியாதிபதி ஓரையிலும் பலன் நடக்கும்.',
  'பிறப்பில் சூரியன் / சந்திரன் ராகு–கேதுவுடன் சேர்ந்திருந்தால் சூரிய, சந்திர ஓரைகள் சரியாகப் பலன் தராது.',
  'புதன் கிழமையில் குரு ஓரை "சுப ஓரை" என்று எதையும் தொடங்கக் கூடாது. சனிக்கிழமை செவ்வாய் ஓரை மிகக் கடுமை.',
]
const SIGN_OF = (c, p) => c.positions?.[p]?.sign
const SEVEN = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']
const FRIEND = { Sun: ['Jupiter', 'Mars', 'Moon'], Moon: ['Jupiter', 'Mars'], Mars: ['Jupiter', 'Sun', 'Moon'], Mercury: ['Venus', 'Saturn'], Jupiter: ['Sun', 'Moon', 'Mars'], Venus: ['Saturn', 'Mercury'], Saturn: ['Venus', 'Mercury'] }
const ENEMY = { Sun: ['Venus', 'Saturn'], Moon: ['Venus', 'Saturn', 'Mercury'], Mars: ['Mercury', 'Saturn'], Mercury: ['Jupiter', 'Moon', 'Mars'], Jupiter: ['Venus', 'Mercury'], Venus: ['Sun', 'Moon'], Saturn: ['Mars', 'Sun', 'Moon'] }
const DEB = { Sun: 6, Moon: 7, Mars: 3, Mercury: 11, Jupiter: 9, Venus: 5, Saturn: 0 }
const BADHAKA = (asc) => [0, 3, 6, 9].includes(asc) ? 10 : [1, 4, 7, 10].includes(asc) ? 8 : 6 // house no.

/** Personal good / avoid horas for a chart: { good: [[planet, why]], avoid: [[planet, why]] }. */
export function personalHoras(chart, birthHoraLord, dasaLords = []) {
  const asc = chart.ascSign
  if (!Number.isInteger(asc)) return null
  const lordOf = (h) => signLord((asc + h - 1) % 12)
  const good = new Map(), avoid = new Map()
  const add = (m, p, why) => { if (!SEVEN.includes(p)) return; m.set(p, [...(m.get(p) || []), why]) }
  if (birthHoraLord) { add(good, birthHoraLord, 'பிறந்த ஓரை'); FRIEND[birthHoraLord]?.forEach((p) => add(good, p, 'பிறந்த ஓரைக்கு நட்பு')); ENEMY[birthHoraLord]?.forEach((p) => add(avoid, p, 'பிறந்த ஓரைக்கு பகை')) }
  add(good, lordOf(1), 'லக்னாதிபதி')
  ;[6, 8, 12].forEach((h) => add(avoid, lordOf(h), `${h}-ம் அதிபதி`))
  add(avoid, lordOf(BADHAKA(asc)), 'பாதகாதிபதி')
  for (const p of SEVEN) {
    const pos = chart.positions?.[p]
    if (!pos) continue
    if (SIGN_OF(chart, p) === DEB[p]) add(avoid, p, 'நீசம்')
    if (pos.speed < 0 && p !== 'Sun' && p !== 'Moon') add(avoid, p, 'வக்கிரம்')
  }
  const nodeTouch = ['Rahu', 'Ketu'].some((n) => ['Sun', 'Moon'].some((l) => SIGN_OF(chart, n) === SIGN_OF(chart, l)))
  if (nodeTouch) ['Sun', 'Moon'].filter((l) => ['Rahu', 'Ketu'].some((n) => SIGN_OF(chart, n) === SIGN_OF(chart, l))).forEach((l) => add(avoid, l, 'ராகு / கேது சேர்க்கை'))
  const dasa = dasaLords.flatMap((p) => (p === 'Rahu' || p === 'Ketu') ? [[signLord(SIGN_OF(chart, p)), `${p === 'Rahu' ? 'ராகு' : 'கேது'} நின்ற ராசியாதிபதி (தசா / புத்தி)`]] : [[p, 'நடப்பு தசா / புத்தி நாதன்']])
  return { good: [...good], avoid: [...avoid], dasa }
}
