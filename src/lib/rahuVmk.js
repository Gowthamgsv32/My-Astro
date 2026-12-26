// கோச்சார ராகு – விதி / மதி / கதி (லக்னம் / சந்திரன் / சூரியன்), கிரக இணைப்பு & காரகம், ஜனன அமைப்புக் குறிப்புகள்
// (பயனர் பகிர்ந்த 2 பக்க வகுப்புக் குறிப்பு; சுருக்கி, மென்மையாக்கி எழுதப்பட்டது).
import { SIGN_LORDS } from './tables.js'

export const VMK_SOURCE = 'கோச்சார ராகு வகுப்பு ஆய்வுக் குறிப்பு'
const mod = (x, m = 12) => ((x % m) + m) % m
const GOOD = [3, 6, 10, 11]
const HOUSE_NOTE = { 1: 'உடல், சுயம் – குழப்பம், மாற்றம்', 2: 'குடும்பம், பணம், பேச்சு – கவனம்', 3: 'துணிவு, முயற்சி – வெற்றி', 4: 'வீடு, தாய், வாகனம் – அலைச்சல்', 5: 'குழந்தை, மனம் – கவலை', 6: 'எதிரி, கடன் – வெற்றி', 7: 'திருமணம், கூட்டாளி – சிக்கல் / மாற்றம்', 8: 'திடீர் நிகழ்வு – மிகக் கவனம்', 9: 'தந்தை, பாக்கியம் – தடை', 10: 'தொழில் – முன்னேற்றம், புதிய வாய்ப்பு', 11: 'லாபம் – நல்ல வரவு', 12: 'விரயம், வெளியூர் – செலவு, பயணம்' }
// கோச்சார ராகு / கேது தொடும்போது செயல்படும் காரகங்கள்
export const KARAKA = {
  Sun: 'தந்தை, அரசு, பதவி, அதிகாரம்',
  Moon: 'தாய், மனம், உடல் பரிசோதனை / ஸ்கேன், இடமாற்றம்',
  Mars: 'சகோதரன், கணவன் (பெண் ஜாதகம்), சொத்து, பூமி',
  Mercury: 'கல்வி, வியாபாரம், ஒப்பந்தம், தாய்மாமன்',
  Jupiter: 'குழந்தைகள், தந்தை, மாமனார், குரு',
  Venus: 'மனைவி / காதல் (ஆண் ஜாதகம்), வாகனம், ஆடம்பரம்',
  Saturn: 'வேலை, ஊழியர், நீண்ட கால விஷயம், தாமதம்',
  Lagna: 'உடல், இடமாற்றம், சுய முடிவு',
}

/** rahuSign: கோச்சார ராகு ராசி (0..11) */
export function rahuVmk(chart, rahuSign) {
  const pos = chart.positions, asc = chart.ascSign
  if (!pos?.Sun || !Number.isInteger(asc) || !Number.isInteger(rahuSign)) return null
  const ketu = mod(rahuSign + 6)
  const sg = (p) => (p === 'Lagna' ? asc : pos[p]?.sign)
  const lordOf = (h) => SIGN_LORDS[mod(asc + h - 1)]
  const hs = (p) => mod(sg(p) - asc) + 1
  const fem = chart.gender === 'female'

  // 1. விதி–மதி–கதி
  const vmk = [['விதி', 'ஜனன லக்னம்', 'வெளிச் சூழல், விதிப்படி நடக்கும் சம்பவம்', asc], ['மதி', 'சந்திரன்', 'மனநிலை, விருப்பம், உடனடி மாற்றம்', pos.Moon.sign], ['கதி', 'சூரியன்', 'ஆத்மபலம், திசை, இறுதி முடிவு', pos.Sun.sign]]
    .map(([k, base, use, s]) => { const h = mod(rahuSign - s) + 1; return { k, base, use, h, good: GOOD.includes(h), note: HOUSE_NOTE[h] } })
  const agree = vmk.filter((x) => x.good).length
  const verdict = agree === 3 ? ['g', 'மூன்றிலும் சாதகம் – நிகழ்வு வலுவாக நடக்கும்'] : agree === 0 ? ['b', 'மூன்றிலும் சாதகமில்லை – தாமதம் / நிராகரிப்பு வாய்ப்பு; முக்கிய முடிவுகளை ஒத்திப்போடலாம்'] : ['n', `${agree}/3 சாதகம் – கலப்புப் பலன்; தசா புத்தியும் பார்த்து முடிவு செய்யவும்`]

  // 2. கோச்சார ராகு / கேது தொடும் ஜனன கிரகங்கள் (சேர்க்கை; ராகுவின் 5 / 7 / 9 பார்வை)
  const hits = []
  for (const p of ['Lagna', 'Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']) {
    const s = sg(p)
    if (!Number.isInteger(s)) continue
    let how = ''
    if (s === rahuSign) how = 'ராகு மேல்'
    else if (s === ketu) how = 'கேது மேல் (ராகு 7-ம் பார்வை)'
    else if ([5, 9].includes(mod(s - rahuSign) + 1)) how = `ராகு ${mod(s - rahuSign) + 1}-ம் பார்வை`
    if (!how) continue
    const extra = []
    if (p !== 'Lagna') { for (let h = 1; h <= 12; h++) if (lordOf(h) === p) extra.push(h) }
    hits.push({ p, how, karaka: p === 'Mars' && !fem ? 'சகோதரன், சொத்து, பூமி' : p === 'Venus' && fem ? 'வாகனம், ஆடம்பரம், கலை' : KARAKA[p], lordOf: extra })
  }
  const l2 = lordOf(2), l7 = lordOf(7)
  const events = []
  if (hits.some((x) => x.p === l2)) events.push(['g', `2-ம் அதிபதி தொடர்பு – வருமான உயர்வு, சம்பள உயர்வு, பதவி உயர்வு வாய்ப்பு.`])
  const moonHit = hits.find((x) => x.p === 'Moon')
  if (moonHit && pos.Moon.sign === rahuSign) events.push(['n', 'சந்திரன் மீது ராகு – மருத்துவப் பரிசோதனை / ஸ்கேன், இடமாற்றம், பிரிந்த உறவுகள் மீண்டும் இணையும் வாய்ப்பு.'])
  const h7 = mod(asc + 6)
  if (moonHit || [rahuSign, ketu].includes(h7)) events.push(['n', `ராகு–கேது ${moonHit ? 'சந்திரனுடன்' : ''}${moonHit && [rahuSign, ketu].includes(h7) ? ' & ' : ''}${[rahuSign, ketu].includes(h7) ? '7-ம் இடத்துடன்' : ''} – காதல், திருமணம் அல்லது ஊர் மாற்றம் வாய்ப்பு.`])
  if (hits.some((x) => x.p === l7 || x.p === 'Venus' || (fem && x.p === 'Mars'))) events.push(['n', '7-ம் அதிபதி / களத்திர காரகன் தொடர்பு – திருமண விஷயம் இயங்கும் காலம் (தசா புத்தி, வயது ஒத்துவந்தால்).'])

  // 3. ஜனன அமைப்புக் குறிப்புகள் (ஜோதிடருக்கு)
  const parv = (a, b) => OWNS(a).includes(sg(b)) && OWNS(b).includes(sg(a))
  const natal = []
  if (parv('Mars', 'Venus')) natal.push(['b', 'செவ்வாய்–சுக்கிரன் பரிவர்த்தனை – திருமண வாழ்க்கையில் திருப்தியின்மை, தாமதம் அல்லது மாற்றுச் சூழல் குறித்து கவனமான ஆய்வு தேவை.'])
  if (parv('Saturn', 'Venus')) natal.push(['n', `சனி–சுக்கிரன் பரிவர்த்தனை – ${linked6(chart, lordOf(6)) ? '6-ம் அதிபதி / குரு தொடர்பும் உள்ளது; ' : ''}இந்த நேரங்களில் திருமணத்தைவிட வேலை, வெளியூர் இடமாற்றம் முன்னுரிமை பெறலாம்.`])
  const bH = [0, 3, 6, 9].includes(asc) ? 11 : [1, 4, 7, 10].includes(asc) ? 9 : 7
  const bl = lordOf(bH)
  const blParv = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].find((q) => q !== bl && parv(bl, q))
  if (blParv) natal.push(['b', `பாதகாதிபதி (${bH}-ம் அதிபதி) பரிவர்த்தனையில் – கூடுதல் சிக்கல், தாமதம் வரலாம்.`])
  const l4 = lordOf(4)
  if (hs(l4) === 8) natal.push(['n', '4-ம் அதிபதி 8-ல் – காரகாதிபதி / செவ்வாய் தொடர்பு இல்லாத மாதங்களில் பத்திரப் பதிவு, கிரகப்பிரவேசம் தள்ளிப்போகலாம்.'])
  const l5 = lordOf(5)
  const with7 = [l5, 'Jupiter', 'Moon'].filter((q) => q !== l7 && sg(q) === sg(l7))
  if (with7.length) natal.push(['n', `7-ம் அதிபதி ${with7.length} கிரகத்துடன் (5-ம் அதிபதி / குரு / சந்திரன்) – திருமண / குடும்ப அமைப்பில் சிறப்புச் சூழல்கள் வரலாம்.`])

  return { vmk, verdict, hits, events, natal }
}

const OWN = { Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5], Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10] }
const OWNS = (p) => OWN[p] || []
function linked6(chart, l6) {
  const s = chart.positions.Venus.sign, t = chart.positions.Saturn.sign
  return [l6, 'Jupiter'].some((q) => [s, t].includes(chart.positions[q]?.sign))
}
