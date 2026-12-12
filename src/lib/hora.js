// ஓரை (planetary hours): the first hora after sunrise belongs to the weekday lord,
// then the Chaldean order Sun → Venus → Mercury → Moon → Saturn → Jupiter → Mars.
export const HORA_ORDER = ['Sun', 'Venus', 'Mercury', 'Moon', 'Saturn', 'Jupiter', 'Mars']
export const WEEKDAY_LORD = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']
export const SUBHA_HORA = ['Jupiter', 'Venus', 'Mercury', 'Moon']

// what each hora suits (general Tamil panchangam guidance)
export const HORA_USE = {
  Sun: 'அரசு / அதிகாரி சந்திப்பு, பதவி தொடர்பான காரியம்',
  Moon: 'பயணம், புதிய முயற்சி, பெண்கள் தொடர்பான காரியம்',
  Mars: 'நிலம், வழக்கு, தைரியமான செயல் – சுப காரியம் தவிர்க்கவும்',
  Mercury: 'கல்வி, எழுத்து, வியாபாரம், ஒப்பந்தம்',
  Jupiter: 'சுப காரியம், திருமணப் பேச்சு, பணம், ஆன்மீகம்',
  Venus: 'திருமணம், வாகனம், ஆடை ஆபரணம், கலை',
  Saturn: 'பழைய வேலை, இரும்பு / எண்ணெய் – சுப காரியம் தவிர்க்கவும்',
}

/**
 * 24 horas from sunrise to next sunrise. mode 'equal' = 60-minute horas from sunrise
 * (as printed in many Tamil calendars); 'prop' = day and night each split into 12.
 */
export function horas({ sunrise, sunset, nextSunrise, weekday }, mode = 'prop', now = Date.now()) {
  const r = Date.parse(sunrise), s = Date.parse(sunset), n = Date.parse(nextSunrise)
  const start = HORA_ORDER.indexOf(WEEKDAY_LORD[weekday])
  return Array.from({ length: 24 }, (_, i) => {
    let a, b
    if (mode === 'equal') { a = r + i * 3600000; b = a + 3600000 } else if (i < 12) { a = r + (i * (s - r)) / 12; b = r + ((i + 1) * (s - r)) / 12 } else { a = s + ((i - 12) * (n - s)) / 12; b = s + ((i - 11) * (n - s)) / 12 }
    const lord = HORA_ORDER[(start + i) % 7]
    return { i, lord, start: new Date(a).toISOString(), end: new Date(b).toISOString(), day: i < 12, subha: SUBHA_HORA.includes(lord), now: now >= a && now < b }
  })
}
