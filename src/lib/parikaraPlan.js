// பரிகாரத் திட்டம் – ஒரு அனுபவ ஜோதிடரின் பரிகாரத் தாளிலிருந்து கண்டறிந்த முறை (பெயர், தொடர்பு எண்கள் நீக்கப்பட்டது):
// ஒவ்வொரு பரிகாரமும் ஜாதகத்தின் ஒரு கர்மப் புள்ளியிலிருந்து வருகிறது, அந்தப் புள்ளிக்குரிய நாளில் செய்யப்படுகிறது.
//  1. பிறந்த திதி → திதிக் கோவில் (கர்மா நூல் பக். 22), எதிர் பட்சத்தின் அதே திதியில்
//  2. நாமயோகம் → யோக அதிதேவதை, அந்த யோகம் வரும் நாளில்
//  3. கரணம் → கரண விலங்கு → அந்த விலங்கோடு தொடர்புடைய தெய்வம்; கரண நாதனுக்கு 11 ஆரஞ்சு
//  4. முடக்கு நட்சத்திரம், 5. சூன்யாதிபதி நின்ற நட்சத்திரம், 6. வைநாசிக நட்சத்திரம்,
//  7. அவயோகி நின்ற நட்சத்திரம், 8. யோகி நின்ற நட்சத்திரம், 9. மாந்தி நின்ற நட்சத்திரம் → அந்த நட்சத்திரக் கோவில், சந்திரன் அந்த நட்சத்திரத்தில் வரும் நாளில்
//  10. அமாவாசை – முன்னோர் வழிபாடு
// விளக்கு: சிவன் / முருகன் / நாகர் – இலுப்பை எண்ணெய் + சிவப்புத் திரி; பெருமாள் – சுத்தமான நெய் + தாமரைத் தண்டுத் திரி.
import { STAR_TEMPLE, TEMPLE_KRISHNA, TEMPLE_SHUKLA, karmaAnalysis } from './karma.js'
import { YOGAS, YOGA_DEITY } from './tables.js'
import { KARANA_PALAN, karanaPalanIndex } from './panchangaPalan.js'

const NAK_SPAN = 360 / 27
const nakOf = (l) => Math.floor(l / NAK_SPAN) % 27
export const KARANA_DEITY = {
  சிங்கம்: 'நரசிம்மர் / துர்க்கை', புலி: 'ஐயப்பன்', பன்றி: 'வராகப் பெருமாள்', கழுதை: 'ஜேஷ்டா தேவி / சீதளா',
  யானை: 'விநாயகர்', எருது: 'நந்தீஸ்வரர் (பிரதோஷம்)', கோழி: 'முருகன்', காகம்: 'சனி பகவான் (காகத்துக்கு அன்னம்)',
  நாய்: 'பைரவர் (தேய்பிறை அஷ்டமி)', பாம்பு: 'நாகராஜா', புழு: 'விநாயகர் (எறும்புகளுக்கு அரிசி மாவு)',
}
export const lampFor = (temple) => (/பெருமாள்|ரங்க|நாராயண|விஷ்ணு|ஆண்டாள்|வராக|சாரங்கபாணி|திவ்ய|உத்தமர்|கோஷ்டியூர்/.test(temple) ? 'சுத்தமான நெய் + தாமரைத் தண்டுத் திரி' : 'இலுப்பை எண்ணெய் + சிவப்புத் திரி')

/** items: [{ id, why, what, lamp?, when: { kind: 'star'|'tithi'|'yoga'|'amavasai'|null, value } }] */
export function parikaraPlan(chart) {
  const k = karmaAnalysis(chart)
  const P = chart.panchang, pos = chart.positions
  if (!k || !P) return []
  const out = []
  const star = (id, why, n, extra = '') => out.push({ id, why, star: n, what: `${STAR_TEMPLE[n]}${extra}`, lamp: lampFor(STAR_TEMPLE[n]), when: { kind: 'star', value: n } })
  const tn = k.soonya.n
  const shukla = k.soonya.shukla
  const t = shukla ? TEMPLE_SHUKLA[tn === 15 ? 15 : tn] : TEMPLE_KRISHNA[tn === 30 ? 15 : tn]
  const opp = P.tithi < 15 ? P.tithi + 15 : P.tithi - 15
  if (t) out.push({ id: 'tithi', why: `பிறந்த திதி (${shukla ? 'வளர்பிறை' : 'தேய்பிறை'}) – அதிதேவதை ${t[0]}`, what: t[1], lamp: lampFor(t[1]), when: { kind: 'tithi', value: opp, label: `${shukla ? 'தேய்பிறை' : 'வளர்பிறை'}யில் அதே திதி` } })
  out.push({ id: 'yoga', why: `நாமயோகம் ${YOGAS[P.yoga][0]} – அதிதேவதை ${YOGA_DEITY[P.yoga]}`, what: `${YOGA_DEITY[P.yoga]} வழிபாடு${/ருத்ர/.test(YOGA_DEITY[P.yoga]) ? ' – சிவன் கோவிலில் ருத்ர அபிஷேகம்' : ''}`, when: { kind: 'yoga', value: P.yoga, label: `${YOGAS[P.yoga][0]} யோகம் வரும் நாள்` } })
  if (Number.isInteger(P.karana)) {
    const an = KARANA_PALAN[karanaPalanIndex(P.karana)][0]
    out.push({ id: 'karana', why: `கரணம் – விலங்கு ${an}`, what: `${KARANA_DEITY[an] || an} வழிபாடு; கரண நாதனுக்கு 11 ஆரஞ்சுப் பழம்`, lamp: /வராக|பெருமாள்/.test(KARANA_DEITY[an] || '') ? lampFor('பெருமாள்') : null, when: null })
  }
  star('mudakku', `முடக்கு நட்சத்திரம் (சூரியன் நட்சத்திரத்திலிருந்து)`, k.mudakku.pointing)
  star('soonya', `திதி சூன்யாதிபதி நின்ற நட்சத்திரம்`, k.soonya.lordStar)
  star('vainasika', 'வைநாசிக நட்சத்திரம் (ஜன்மத்திலிருந்து 22-வது)', k.yogi.vainasika)
  if (pos[k.yogi.avayogi]) star('avayogi', 'அவயோகி நின்ற நட்சத்திரம்', nakOf(pos[k.yogi.avayogi].longitude))
  if (pos[k.yogi.yogi]) star('yogi', 'யோகி நின்ற நட்சத்திரம் (யோகியை வலுப்படுத்த)', nakOf(pos[k.yogi.yogi].longitude))
  if (chart.mandhi?.longitude != null) star('mandi', 'மாந்தி நின்ற நட்சத்திரம் – முன்னோர் / ஜீவசமாதி வழிபாடு, அன்னதானம்', nakOf(chart.mandhi.longitude))
  out.push({ id: 'pitru', why: 'முன்னோர் கடன் (எல்லா ஜாதகத்துக்கும்)', what: 'அமாவாசை தர்ப்பணம், எள் தானம்; புதிய வேஷ்டி / புடவை படைத்துப் பிறகு தானம்', when: { kind: 'amavasai', value: 29, label: 'அமாவாசை' } })
  // ஒரே நட்சத்திரம் இருமுறை வந்தால் காரணங்களை இணைக்கவும்
  const seen = {}
  return out.filter((x) => {
    if (x.star == null) return true
    if (seen[x.star]) { seen[x.star].why += ` + ${x.why}`; return false }
    seen[x.star] = x
    return true
  })
}

/** Next date (YYYY-MM-DD) for each item's `when`, from sunriseDays() rows. */
export function nextDates(items, days) {
  const hit = (w, d) => (w.kind === 'star' ? d.rise.nakshatra === w.value || d.later.nakshatra === w.value
    : w.kind === 'tithi' || w.kind === 'amavasai' ? d.rise.tithi === w.value
      : w.kind === 'yoga' ? d.rise.yoga === w.value : false)
  return items.map((x) => (x.when ? days.find((d) => hit(x.when, d))?.date || null : null))
}
