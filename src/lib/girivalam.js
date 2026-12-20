// கிரிவல வழிகாட்டி – from a monthly astrology seminar talk on the secret of Girivalam, paraphrased.
// Girivalam = going round any temple hill (Thiruvannamalai, Thiruchengode, Velliangiri, Palani…);
// a "sacrificing" remedy that raises the merit of a weak planet / house. Checked against the chart.

import { SIGN_LORDS } from './tables.js'

export const GV_SOURCE = 'ஜோதிடக் கருத்தரங்க உரை – கிரிவலத்தின் ரகசியம்'
const DEBIL = { Sun: 6, Moon: 7, Mars: 3, Mercury: 11, Jupiter: 9, Venus: 5, Saturn: 0 }
const COMBUST = { Moon: 12, Mars: 17, Mercury: 14, Jupiter: 11, Venus: 10, Saturn: 15 }
const TA = { Sun: 'சூரியன்', Moon: 'சந்திரன்', Mars: 'செவ்வாய்', Mercury: 'புதன்', Jupiter: 'குரு', Venus: 'சுக்கிரன்', Saturn: 'சனி', Rahu: 'ராகு', Ketu: 'கேது' }
const NAK = 360 / 27

/** Why Girivalam belongs to it: planet / house / rasi / star / panchanga part. */
export const GV_KARAKA = [
  ['கிரகம்', 'சூரியன், சனி, ராகு', 'மலை = சூரியன்; கால் வலிக்க நடப்பது = சனி; வளைந்து நெளிந்த பாதை = ராகு'],
  ['பாவம்', '9, 12', '9 = ஆன்மீக யாத்திரை, கோவில் சுற்றுதல்; 12 = நடை, விரயம், மோட்சம்'],
  ['ராசி', 'தனுசு, மீனம்', 'கால புருஷனுக்கு 9, 12-ம் ராசிகள்'],
  ['நட்சத்திரம்', 'ரேவதி', 'பாதத்தைக் குறிக்கும் நட்சத்திரம் – பாதத்தால் கிரிவலம்'],
  ['பஞ்சாங்கம்', 'கரணம்', 'சனியின் கட்டுப்பாட்டில் உள்ள அங்கம் – நடக்கும்போது கரணம் இயங்கும்'],
]

/** Per lagna: what Pisces (the Girivalam sign) gives, and the houses Sun & Saturn rule. */
export const GV_LAGNA = [
  ['12-ம் பாவ நன்மை – தேவையற்ற விரயம் குறையும்', [5, 10, 11]],
  ['11-ம் பாவம் – லாபம், விருப்பங்கள் நிறைவேறும்', [4, 9, 10]],
  ['10-ம் பாவம் – தொழில் வெற்றி', [3, 8, 9]],
  ['9-ம் பாவம் – குருவருள், திருவருள், ஆன்மீக உயர்வு', [2, 7, 8]],
  ['8-ம் பாவம் – தீராத சிக்கல், அவசர நெருக்கடிக்குத் தீர்வு', [1, 6, 7]],
  ['7-ம் பாவம் – திருமணம், கூட்டுத் தொழில், சமூக உயர்வு', [12, 5, 6]],
  ['6-ம் பாவம் – மருத்துவ நன்மை, கடன் உதவி, வழக்கு வெற்றி', [11, 4, 5]],
  ['5-ம் பாவம் – குலதெய்வ அருள், குழந்தை பாக்கியம், பூர்வீகச் சொத்து', [10, 3, 4]],
  ['4-ம் பாவம் – வீடு, நிலம், வாகனம், தாயார் ஆதரவு', [2, 3, 9]],
  ['3-ம் பாவம் – முயற்சி வெற்றி, தேர்வுகளில் தேர்ச்சி', [1, 2, 8]],
  ['2-ம் பாவம் – பொருளாதார வளர்ச்சி, நல்ல குடும்பம், வாக்குப் பலிதம்', [1, 12, 7]],
  ['லக்ன பாவம் – புகழ், உயர்ந்த இடம், நல்ல சிந்தனை, தோற்றம்', [6, 11, 12]],
]

/** Weekday (0 = Sunday) → what Girivalam on that day helps. */
export const GV_DAYS = [
  ['ஞாயிறு', 'பித்ரு சாப நிவர்த்தி, எல்லா விதமான முன்னேற்றம்'],
  ['திங்கள்', 'மன அமைதி, குடும்ப ஒற்றுமை, கணவன்–மனைவி பிரச்சனை தீர்வு'],
  ['செவ்வாய்', 'கடன், நோய், கிரக தோஷ நிவர்த்தி'],
  ['புதன்', 'கல்வி, அறிவு, வெளிநாடு, தகவல் தொடர்பு / ஐடி வேலை, உயர் பதவி'],
  ['வியாழன்', 'குழந்தை பாக்கியம், குடும்ப வளம், செல்வம், சகல தோஷ நிவர்த்தி'],
  ['வெள்ளி', 'திருமணம், வீடு–நிலம், வாகனம், சுக வாழ்க்கை'],
  ['சனி', 'நவகிரக தோஷம், சகலவிதக் கிரக தோஷ நிவர்த்தி'],
]

/** Thiruvannamalai's eight direction lingams, for a vastu problem in that corner. */
export const GV_LINGAMS = [
  ['கிழக்கு', 'இந்திர லிங்கம்'], ['தென்கிழக்கு (அக்னி மூலை)', 'அக்னி லிங்கம்'], ['தெற்கு', 'எம லிங்கம்'], ['தென்மேற்கு (கன்னி / நிருதி மூலை)', 'நிருதி லிங்கம்'],
  ['மேற்கு', 'வருண லிங்கம்'], ['வடமேற்கு (வாயு மூலை)', 'வாயு லிங்கம்'], ['வடக்கு', 'குபேர லிங்கம்'], ['வடகிழக்கு (ஈசானியம்)', 'ஈசானிய லிங்கம்'],
]

/** Day and hill temple for a reverse Girivalam, by planet. */
const REVERSE_DAY = { Jupiter: 'வியாழன்', Saturn: 'சனி', Mars: 'செவ்வாய்', Mercury: 'புதன்', Venus: 'வெள்ளி', Moon: 'திங்கள்', Sun: 'ஞாயிறு' }
const REVERSE_HILL = { Mars: 'முருகன் மலைக்கோவில்', Sun: 'சிவன் மலைக்கோவில்', Mercury: 'பெருமாள் மலைக்கோவில்' }

const nakOf = (x) => Math.floor(x.longitude / NAK) % 27
const angle = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d }

/**
 * Girivalam check for a chart. `period` = current dasa period, `transit` = live positions (optional).
 * Returns { go: [reasons], must: [reasons], caution: [reasons], lagna, fire, reverse, star27, star12, lord12 }.
 */
export function girivalamFor(chart, period, transit) {
  const pos = chart?.positions
  const asc = chart?.ascSign
  if (!pos?.Sun || !Number.isInteger(asc)) return null
  const house = (s) => ((s - asc + 12) % 12) + 1
  const lord = (h) => SIGN_LORDS[(asc + h - 1) % 12]
  const go = []
  const weak = (p) => {
    const x = pos[p]
    if (!x) return ''
    if (DEBIL[p] === x.sign) return 'நீசம்'
    if (COMBUST[p] && angle(x.longitude, pos.Sun.longitude) < COMBUST[p]) return 'அஸ்தமனம்'
    if (x.degreeInSign < 2 || x.degreeInSign > 28) return `குறைந்த / எல்லைப் பாகை (${x.degreeInSign.toFixed(1)}°)`
    return ''
  }
  const l9 = lord(9)
  const l12 = lord(12)
  for (const [p, why] of [['Sun', 'சூரியன்'], ['Saturn', 'சனி'], ['Rahu', 'ராகு'], [l9, `9-ம் அதிபதி ${TA[l9]}`], [l12, `12-ம் அதிபதி ${TA[l12]}`]]) {
    const w = weak(p)
    if (w && !go.some((g) => g.startsWith(why))) go.push(`${why} ${w} – வலு குறைவு`)
  }
  const in12 = Object.keys(TA).filter((p) => pos[p] && (house(pos[p].sign) === 12 || pos[p].sign === 11))
  const runs = [period?.dasa, period?.bhukti].filter(Boolean)
  for (const p of runs) {
    if (in12.includes(p)) go.push(`நடப்பு ${TA[p]} தசா / புக்தி – ${TA[p]} 12-ம் இடத்தில் / மீனத்தில்`)
    if (p === l12) go.push(`நடப்பு 12-ம் அதிபதி ${TA[p]} தசா / புக்தி`)
    else if (p === 'Jupiter') go.push('நடப்பு குரு தசா / புக்தி')
  }

  const must = []
  if (transit?.positions) {
    for (const p of ['Rahu', 'Ketu', 'Saturn', 'Jupiter']) {
      const s = transit.positions[p]?.sign
      if (Number.isInteger(s) && house(s) === 12) must.push(`கோச்சார ${TA[p]} லக்னத்துக்கு 12-ல் (${p === 'Jupiter' ? 'குரு' : TA[p]}) – கடும் விரயத்தைக் கட்டுப்படுத்த கிரிவலம் அவசியம்`)
    }
  }

  const caution = []
  const birth = chart.panchang?.nakshatra
  if (Number.isInteger(birth)) {
    const tara = ((26 - birth + 27) % 27) % 9 // 0-based tara of Revathi from the birth star
    if ([2, 4, 6].includes(tara)) caution.push(`ரேவதி உங்கள் ஜென்ம நட்சத்திரத்துக்கு ${['', '', 'விபத்து (3-ம்)', '', 'பிரத்யக் (5-ம்)', '', 'நைதனம் (7-ம்)'][tara]} தாரை – கிரிவலத்தில் கவனம், ஓய்வெடுத்து நடக்கவும்`)
  }
  for (const p of ['Saturn', 'Rahu', 'Sun']) {
    if (pos[p] && DEBIL[p] === pos[p].sign && [6, 8, 12].includes(house(pos[p].sign))) caution.push(`${TA[p]} நீசமாகி ${house(pos[p].sign)}-ல் – மிகவும் பலவீனம்; உடல் நிலைக்கேற்ப நடக்கவும் அல்லது மானசீகக் கிரிவலம்`)
  }

  const moon = pos.Moon?.sign
  const fire = [0, 4, 8].includes(asc) || [0, 4, 8].includes(moon) || birth === 2
  const reverse = Object.keys(REVERSE_DAY).filter((p) => pos[p] && ((pos[p].speed ?? 0) < 0 || ['Rahu', 'Ketu'].some((n) => pos[n] && pos[n].sign === pos[p].sign)))
    .map((p) => ({ p, why: (pos[p].speed ?? 0) < 0 ? 'வக்கிரம்' : 'ராகு / கேது சேர்க்கை', day: REVERSE_DAY[p], hill: REVERSE_HILL[p] || 'அருகிலுள்ள மலைக்கோவில்' }))
  if (reverse.some((r) => r.why.startsWith('ராகு'))) reverse.forEach((r) => { if (r.p === 'Mars') r.day = 'செவ்வாய் (ராகு)'; if (r.p === 'Mercury') r.day = 'புதன் (கேது)' })

  return {
    go: [...new Set(go)], must, caution, fire, reverse,
    lagna: GV_LAGNA[asc],
    star27: Number.isInteger(birth) ? (birth + 26) % 27 : null,
    lord12: l12, star12: pos[l12] ? nakOf(pos[l12]) : null,
    taName: TA,
  }
}
