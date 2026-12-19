// கோச்சார பலன்: transit of the nine grahas counted from the janma rasi (Moon sign),
// with the classical favourable houses used in Tamil panchangams.
import { planets } from './astro.js'

export const GOOD_HOUSES = {
  Sun: [3, 6, 10, 11],
  Moon: [1, 3, 6, 7, 10, 11],
  Mars: [3, 6, 11],
  Mercury: [2, 4, 6, 8, 10, 11],
  Jupiter: [2, 5, 7, 9, 11],
  Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12],
  Saturn: [3, 6, 11],
  Rahu: [3, 6, 11],
  Ketu: [3, 6, 11],
}

// general tendencies: [favourable, unfavourable]
export const GOCHARA_NOTE = {
  Sun: ['பதவி, அரசு ஆதரவு, ஆரோக்கியம், மதிப்பு உயர்வு', 'அலைச்சல், உஷ்ணம், அதிகாரிகளுடன் மனக்கசப்பு'],
  Moon: ['மன நிம்மதி, சுப செய்தி, நல்ல உணவு, சந்தோஷம்', 'மனக் குழப்பம், கவனக்குறைவு, சோர்வு'],
  Mars: ['தைரியம், நிலம் / வழக்கில் வெற்றி, எதிரிகள் அடங்குதல்', 'கோபம், அவசரம், காயம் / வாகனத்தில் கவனம், சகோதர மனக்கசப்பு'],
  Mercury: ['பேச்சு, வியாபாரம், கல்வி, நண்பர்கள் வழி முன்னேற்றம்', 'குழப்பம், ஒப்பந்தங்கள் / கணக்குகளில் கவனம்'],
  Jupiter: ['பண வரவு, சுப காரியம், திருமண / குழந்தை யோகம், பெரியோர் ஆசி', 'வீண் செலவு, இடமாற்றம், முயற்சியில் தாமதம்'],
  Venus: ['சுகம், வாகனம், ஆடை ஆபரணம், தம்பதி ஒற்றுமை', 'ஆடம்பரச் செலவு, உறவுகளில் மனக்கசப்பு'],
  Saturn: ['நீண்ட கால லாபம், வேலையாட்கள் ஆதரவு, எதிரிகள் விலகல்', 'தாமதம், உழைப்புக்கேற்ற பலன் குறைவு, உடல் சோர்வு'],
  Rahu: ['திடீர் லாபம், வெளியூர் / வெளிநாட்டுத் தொடர்பு, துணிச்சல்', 'குழப்பம், ஏமாற்றம், தவறான முடிவுகளில் கவனம்'],
  Ketu: ['ஆன்மீக முன்னேற்றம், தடைகள் நீங்குதல், ஞானம்', 'மன விரக்தி, சிறு உடல் உபாதை, பற்றின்மை'],
}

// The same tendencies worded for a child / student (age ≤ 17) and for elders (60+).
const YOUNG_NOTE = {
  Sun: ['பள்ளியில் பாராட்டு, தன்னம்பிக்கை, நல்ல ஆரோக்கியம்', 'அலைச்சல், உஷ்ணம் / காய்ச்சல், கண் கவனம்'],
  Mars: ['தைரியம், விளையாட்டில் வெற்றி, உடல் வலிமை', 'கோபம், அவசரம், சிறு காயம் கவனம், சகோதரருடன் சண்டை தவிர்க்கவும்'],
  Mercury: ['படிப்பில் முன்னேற்றம், நல்ல நண்பர்கள், பேச்சுத் திறமை', 'படிப்பில் கவனச் சிதறல், மறதி – திட்டமிட்டுப் படிக்கவும்'],
  Jupiter: ['படிப்பில் வளர்ச்சி, ஆசிரியர் / பெரியோர் ஆசி, சுப செய்தி', 'படிப்பில் தாமதம், இடமாற்றம், வீண் செலவு'],
  Venus: ['மகிழ்ச்சி, புதிய ஆடை / பொருட்கள், கலை ஆர்வம்', 'கவனச் சிதறல், நண்பர்களுடன் மனக்கசப்பு'],
  Saturn: ['உழைப்புக்குப் பலன், பொறுமை, நல்ல பழக்கம்', 'சோம்பல், தாமதம், உடல் சோர்வு – ஒழுக்கமாகப் படிக்கவும்'],
  Rahu: ['புதிய விஷயங்களில் ஆர்வம், துணிச்சல்', 'குழப்பம், தவறான நட்பில் கவனம்'],
}
const SENIOR_NOTE = {
  Jupiter: ['பண வரவு, குடும்ப சுப காரியம், பேரன் பேத்தி யோகம், பெரியோர் ஆசி', 'வீண் செலவு, இடமாற்றம், ஆரோக்கியத்தில் கவனம்'],
  Venus: ['சுகம், குடும்ப மகிழ்ச்சி, வாழ்க்கைத் துணையுடன் ஒற்றுமை', 'ஆடம்பரச் செலவு, உறவுகளில் மனக்கசப்பு'],
  Saturn: ['நீண்ட கால லாபம், பிள்ளைகளின் ஆதரவு, நிம்மதி', 'தாமதம், கால் / மூட்டு வலி, உடல் சோர்வு'],
}
const noteFor = (p, i, age) => ((age != null && age >= 0 && age <= 17 ? YOUNG_NOTE[p] : age >= 60 ? SENIOR_NOTE[p] : null) || GOCHARA_NOTE[p])[i]

const fromSign = (base, sign) => ((sign - base + 12) % 12) + 1

/** Saturn's special phases from the Moon sign. */
export function saniPhase(house) {
  if (house === 12) return ['ஏழரைச் சனி – விரயச் சனி (முதல் 2½ ஆண்டு)', 'bad']
  if (house === 1) return ['ஏழரைச் சனி – ஜென்மச் சனி (நடு 2½ ஆண்டு)', 'bad']
  if (house === 2) return ['ஏழரைச் சனி – பாதச் சனி (கடைசி 2½ ஆண்டு)', 'bad']
  if (house === 4) return ['அர்த்தாஷ்டமச் சனி', 'bad']
  if (house === 7) return ['கண்டகச் சனி', 'bad']
  if (house === 8) return ['அஷ்டமச் சனி', 'bad']
  if ([3, 6, 11].includes(house)) return ['சனி சாதகமான இடத்தில் – நல்ல காலம்', 'good']
  return ['சனி சாதாரண இடத்தில்', 'mid']
}

/**
 * Gochara report for a chart and a live transit ({positions}).
 * Returns per-planet rows, a score and the headline alerts.
 */
export function gocharaReport(chart, transit, { age } = {}) {
  const moon = chart?.positions?.Moon?.sign
  if (!Number.isInteger(moon) || !transit) return null
  const lagna = Number.isInteger(chart.ascSign) ? chart.ascSign : null
  const rows = planets.map((p) => {
    const t = transit.positions[p]
    const house = fromSign(moon, t.sign)
    const good = GOOD_HOUSES[p].includes(house)
    return {
      planet: p, sign: t.sign, degree: t.degree, retro: t.retro, house,
      fromLagna: lagna == null ? null : fromSign(lagna, t.sign), good,
      note: noteFor(p, good ? 0 : 1, age),
    }
  })
  const by = Object.fromEntries(rows.map((r) => [r.planet, r]))
  const score = rows.filter((r) => r.good).length
  const sani = saniPhase(by.Saturn.house)
  const guru = GOOD_HOUSES.Jupiter.includes(by.Jupiter.house)
  const alerts = [
    { key: 'sani', text: sani[0], tone: sani[1] },
    { key: 'guru', text: guru ? `குரு பலம் உண்டு – ராசிக்கு ${by.Jupiter.house}-ம் இடம் (${age != null && age <= 17 ? 'படிப்பு, வளர்ச்சிக்கு உகந்தது' : 'சுப காரியங்களுக்கு உகந்தது'})` : `குரு பலம் இல்லை – ராசிக்கு ${by.Jupiter.house}-ம் இடம்`, tone: guru ? 'good' : 'bad' },
    by.Moon.house === 8 ? { key: 'moon', text: `இன்று சந்திராஷ்டமம் – சுப காரியங்கள், முக்கிய முடிவுகள், பயணம், வாக்குவாதம் தவிர்க்கவும் (அன்றாட வேலைகள் செய்யலாம்)${lagna != null && [6, 12].includes(fromSign(lagna, moon)) ? '; ஜனன சந்திரன் லக்னத்திற்கு 6 / 12-ல் இருப்பதால் பாதிப்பு குறைவு' : ''}`, tone: 'bad' } : null,
    [1, 7].includes(by.Rahu.house) ? { key: 'rahu', text: `ராகு ராசிக்கு ${by.Rahu.house}-ம் இடம் – கவனம் தேவை`, tone: 'bad' } : null,
  ].filter(Boolean)
  return { moon, lagna, rows, score, alerts, chandrashtamaSign: (moon + 7) % 12 }
}
