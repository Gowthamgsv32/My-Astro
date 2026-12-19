// கண்டாந்தம் – the water-to-fire junctions of the zodiac (கடகம்|சிம்மம், விருச்சிகம்|தனுசு,
// மீனம்|மேஷம்). From an uploaded note on gandanta stars, rewritten in our own words:
//  • star level: 4th pada of ஆயில்யம், கேட்டை, ரேவதி (நிறைவுப் புள்ளி) and 1st pada of மகம், மூலம், அசுவினி (உற்பத்திப் புள்ளி);
//  • the tight window is 5 நாழிகை of the Moon's motion before the junction (≈ 66.67′ of arc) and
//    3 நாழிகை after it (≈ 40′); அபுக்த மூலம் = last 2 நாழிகை of கேட்டை + first 2 of மூலம் (≈ 26.67′ each);
//  • kinds: by day பித்ரு, by night மாத்ரு; ரேவதி–அசுவினி ஸ்வ, ஆயில்யம்–மகம் மாத்ரு, கேட்டை–மூலம் பித்ரு;
//  • மூல நிவாசம் by Tamil month; lagna gandanta touches the intellect, rasi (Moon) gandanta the life force;
//  • remedy: worship the lord of the affected rasi / lagna.
// The note's lines that a child will not live are left out; the father-sees-child custom is kept for the astrologer only.

const JUNCTIONS = [[120, 'ஆயில்யம்–மகம்', 'மாத்ரு (தாய்) கண்டாந்தம்', 'கடகம்', 'சிம்மம்'], [240, 'கேட்டை–மூலம்', 'பித்ரு (தந்தை) கண்டாந்தம்', 'விருச்சிகம்', 'தனுசு'], [0, 'ரேவதி–அசுவினி', 'ஸ்வ (தன்) கண்டாந்தம்', 'மீனம்', 'மேஷம்']]
const PADA = 360 / 108
const LORDS = ['செவ்வாய்', 'சுக்கிரன்', 'புதன்', 'சந்திரன்', 'சூரியன்', 'புதன்', 'சுக்கிரன்', 'செவ்வாய்', 'குரு', 'சனி', 'சனி', 'குரு']
// மூல நிவாசம்: Tamil month (0 = சித்திரை) → world
const MOOLA_LOKA = { 1: 'பாதாளம்', 2: 'பாதாளம்', 8: 'பாதாளம்', 11: 'பாதாளம்', 0: 'ம்ருத்யு', 4: 'ம்ருத்யு', 7: 'ம்ருத்யு', 9: 'ம்ருத்யு', 3: 'சுவர்க்கம்', 5: 'சுவர்க்கம்', 6: 'சுவர்க்கம்', 10: 'சுவர்க்கம்' }

/** Gandanta status of one sidereal longitude: null, or { junction, side, tight, arcMin, abhukta }. */
export function gandantaOf(lon) {
  if (lon == null) return null
  for (const [j, name, kind, waterSign, fireSign] of JUNCTIONS) {
    const d = ((lon - j + 540) % 360) - 180 // degrees from the junction (− before, + after)
    if (d < 0 && d >= -PADA) return { name, kind, side: 'end', sign: waterSign, arcMin: Math.round(-d * 60), tight: -d * 60 <= 66.67, abhukta: j === 240 && -d * 60 <= 26.67 }
    if (d >= 0 && d < PADA) return { name, kind, side: 'start', sign: fireSign, arcMin: Math.round(d * 60), tight: d * 60 <= 40, abhukta: j === 240 && d * 60 <= 26.67 }
  }
  return null
}

/** Moon (rasi) and lagna gandanta for a chart, with kind, day/night, மூல நிவாசம் and remedy. */
export function gandantaInfo(chart) {
  const moonLon = chart.positions?.Moon?.longitude, ascLon = chart.asc ?? chart.ascDetails?.longitude
  const moon = gandantaOf(moonLon), lagna = gandantaOf(ascLon)
  if (!moon && !lagna) return null
  const d = chart.panchang?.dayJd
  const byDay = d?.rise != null && d?.set != null && d?.birth != null ? d.birth >= d.rise && d.birth < d.set : null
  const m = chart.panchang?.tamilMonth
  const moolaLoka = moon?.name === 'கேட்டை–மூலம்' && Number.isInteger(m) ? MOOLA_LOKA[m] : null
  const lordOf = (g) => LORDS[['மேஷம்', 'ரிஷபம்', 'மிதுனம்', 'கடகம்', 'சிம்மம்', 'கன்னி', 'துலாம்', 'விருச்சிகம்', 'தனுசு', 'மகரம்', 'கும்பம்', 'மீனம்'].indexOf(g.sign)]
  return {
    moon, lagna, byDay, moolaLoka,
    dayKind: byDay == null ? null : byDay ? 'பகல் பிறப்பு – பித்ரு (தந்தை) கண்டாந்தம்' : 'இரவு பிறப்பு – மாத்ரு (தாய்) கண்டாந்தம்',
    remedy: [
      moon && `ராசி கண்டாந்தம் – ராசி அதிபதி ${lordOf(moon)} வழிபாடு`,
      lagna && `லக்ன கண்டாந்தம் – லக்னாதிபதி ${lordOf(lagna)} வழிபாடு`,
      (moon?.tight || lagna?.tight) && 'சரியான கண்டாந்த நேரத்தில் பிறப்பு – நட்சத்திர சாந்தி / கண்டாந்த சாந்தி ஹோமம் செய்து கொள்வது நல்லது',
    ].filter(Boolean),
  }
}
