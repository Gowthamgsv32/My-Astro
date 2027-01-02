// 🔱 மகா வியதீபாதம் (மார்கழி): the வியதீபாத நாமயோகம் that falls while the Sun is in தனுசு (மார்கழி).
// Its time, the day's panchangam and the yogi / avayogi of that moment are computed for any year;
// the notes on its meaning, on people born in this yoga and the remedies are summarised in our own
// words from a consultation note the user shared (traditional and devotional guidance only).
import { nakshatras, panchangNow, tarpanamDays, transitAt } from './astro.js'
import { DASA_ORDER, TITHIS } from './tables.js'

const STAR = 360 / 27
const lordOf = (star) => DASA_ORDER[star % 9]
const mod = (n) => ((n % 360) + 360) % 360
export const tithiName = (t) => (t === 14 ? 'பௌர்ணமி' : t === 29 ? 'அமாவாசை' : `${t < 15 ? 'வளர்பிறை' : 'தேய்பிறை'} ${TITHIS[t % 15][0]}`)

/** The next மார்கழி வியதீபாதங்கள் from `from` (one Margazhi may hold two). */
export async function nextMahaVyatipata(from = new Date()) {
  const list = (await tarpanamDays(from, 400)).filter((e) => e.kind === 'vyatipata' && e.sign === 8)
  return Promise.all(list.map(async (e) => {
    const mid = new Date((Date.parse(e.start) + Date.parse(e.end)) / 2)
    const t = await transitAt(mid)
    const yogi = mod(t.positions.Sun.longitude + t.positions.Moon.longitude + 93 + 1 / 3)
    const avayogi = mod(yogi + 186 + 2 / 3)
    const ys = Math.floor(yogi / STAR), as = Math.floor(avayogi / STAR)
    // the day to observe: the first day the yoga holds at 1 PM (அபராஹ்ணம்), else the day it starts
    const ist = (ms) => new Date(ms + 330 * 60000).toISOString().slice(0, 10)
    let day = ist(Date.parse(e.start))
    for (let d = day; d <= ist(Date.parse(e.end)); d = ist(Date.parse(`${d}T12:00:00Z`) + 864e5)) {
      const one = Date.parse(`${d}T07:30:00Z`)
      if (one >= Date.parse(e.start) && one <= Date.parse(e.end)) { day = d; break }
    }
    const p = await panchangNow({ timeZone: 'Asia/Kolkata' }, new Date(`${day}T01:30:00Z`))
    return {
      ...e, mid: mid.toISOString(), day,
      yogi: lordOf(ys), yogiStar: nakshatras[ys], avayogi: lordOf(as), avayogiStar: nakshatras[as],
      tithi: p.tithi, tithiStart: p.starts?.tithi, tithiEnd: p.ends?.tithi, star: p.nakshatra, starEnd: p.ends?.nakshatra, tamilDay: p.tamilDay, tamilMonth: p.tamilMonth, weekday: p.weekday,
    }
  }))
}

export const MV_ABOUT = [
  'ஆண்டில் வரும் 13 வியதீபாத நாட்களில், சூரியன் தனுசு ராசியில் இருக்கும் மார்கழி மாதத்தில் வருவது “மகா வியதீபாதம்” – முன்னோர் தர்ப்பணம், அன்னதானம், பெருமாள் வழிபாட்டுக்கு ஆண்டின் மிகச் சிறந்த நாள்.',
  'வியதீபாத யோகம் நடக்கும் நேரத்துக்குள் தர்ப்பணம் / தானம் செய்வது சிறப்பு. பஞ்சமி திதி, சதயம் போன்ற நட்சத்திரம் சேர்ந்தால் இன்னும் விசேஷமாகச் சொல்லப்படுகிறது.',
]

// People born in the வியதீபாத நாமயோகம்
export const MV_BIRTH = {
  good: 'மிகுந்த கருணை, பிறருக்கு உதவும் மனம், கடின உழைப்பு, குடும்பத்துக்காகத் தியாகம் செய்யும் தன்மை.',
  tests: [
    'சட்டச் சிக்கல், பண இழப்பு, வேலை மாற்றம், பிரிவு போன்ற சோதனைகள் வாழ்வில் ஏதாவது ஒரு கட்டத்தில் வரலாம்.',
    '“ஒன்று தீர்ந்தால் அடுத்தது” என்பது போல் தொடர்ந்து வரும் சிறு சோதனைகள் – பொறுமையும் வழிபாடும் துணை.',
    'யோகி / அவயோகி கிரகங்களின் நிலையைப் பொறுத்து இல்லற வாழ்க்கையிலும் பணத்திலும் அழுத்தம் வரலாம் – ஜாதகத்துடன் சேர்த்துப் பாருங்கள்.',
  ],
  karma: [
    'பரம்பரையில் விலங்குகளுக்குத் தீங்கு, முறையற்ற உறவு, உரிமையில்லாத சொத்தை எடுத்துக்கொள்ளல், உடன்பிறந்தோர் / பங்காளிகளை ஏமாற்றுதல், அதிகார துஷ்பிரயோகம் போன்றவற்றின் கர்மப் பதிவாகப் பார்க்கப்படுகிறது.',
    'வியதீபாதம், வரியான், கண்டம், அதிகண்டம், வைதிருதி நாமயோகங்கள், கர்ம நட்சத்திரங்கள், அஷ்டமி திதி, அனுஷம் நட்சத்திரம், சனிக்கிழமை பிறப்பு – இவை கர்மப் பின்னணியைக் கவனிக்க வேண்டிய பிறப்புக் குறிப்புகள்.',
    'பாடம்: பதவியும் அதிகாரமும் வந்தால் அதைப் பிறருக்கு உதவும் வாய்ப்பாகப் பயன்படுத்த வேண்டும்.',
  ],
}

export const MV_REMEDIES = [
  ['🍚 அன்னதானம்', 'மகா வியதீபாத நாளில் இயன்ற அளவு அன்னதானம். வெளியூர் / வெளிநாட்டில் உள்ளவர்கள் ஒரு அறக்கட்டளை வழியாகச் சேர்ந்து செய்யலாம்.'],
  ['🛕 பெருமாள் கோவில் வழிபாடு (6-ன் கணக்கு)', '6 கிலோ பச்சரிசி, 1 கிலோ துவரம்பருப்பு, 1 கிலோ பாசிப்பருப்பு, 1 கிலோ நாட்டு மாட்டு நெய்; பாதாம், பிஸ்தா, முந்திரி, உலர் திராட்சை (வசதிக்கேற்ப சுமார் 60 கிராம் வீதம்); 6 பழங்கள். பெருமாள், தாயார், ஆண்டாள், ராமானுஜர், மணவாள மாமுனிகள், கருடாழ்வார் மற்றும் பரிவார சன்னதிகளுக்குத் தலா 6 தாமரை (வெண் / செந்தாமரை).'],
  ['🙏 ஆத்ம சாந்தி & தானம்', 'முன்னோர் ஆத்ம சாந்திக்காகப் பூஜை; ஆதரவற்றோரின் இறுதிச் சடங்குக்கு உதவி; வசதி இருந்தால் கோசாலை / மடத்துக்குப் பசு–கன்று தானம். லக்னம் / ஜாதகத்துக்கு ஏற்ப சொக்கநாதர் அல்லது ரங்கநாதர் வழிபாடு.'],
]
export const MV_NOTE = 'இவை பாரம்பரிய ஜோதிட, ஆன்மிக வழிகாட்டுதல்கள் மட்டுமே; மருத்துவ, சட்ட, பண முடிவுகளுக்கு அடிப்படையாகக் கொள்ள வேண்டாம்.'
