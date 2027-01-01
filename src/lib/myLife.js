// 🙏 என் வாழ்க்கை – the astrologer's own plan from their own chart: what to keep daily, weekly and
// monthly, built from the dasa / bhukti lords, birth star, doshas and Saturn's transit. The chart is
// chosen once and kept only on this device (localStorage).
import { currentPeriod } from './dasa.js'
import { NAK_INFO } from './nakshatraWorship.js'
import { EXALTATION, OWN_SIGNS } from './tables.js'
import { planetTa } from './questionBank.js'
import { computeDoshas } from './dosha.js'

export const ME_KEY = 'astro.me.v1'
const DONE = 'astro.me.done.'
export const NOTES_KEY = 'astro.me.notes'

// The owner's own birth data can come from the build (a secret Netlify variable, never in the repo):
// it is read in memory only, never shown and never stored.
export function builtInBirth() {
  const v = import.meta.env.VITE_ME
  if (!v) return null
  try { const b = JSON.parse(atob(String(v).trim().split('').reverse().join(''))); return b?.d && b?.t ? b : null } catch { return null }
}

export const loadMe = () => { try { return JSON.parse(localStorage.getItem(ME_KEY) || 'null') } catch { return null } }
export const saveMe = (me) => { try { if (me) localStorage.setItem(ME_KEY, JSON.stringify(me)); else localStorage.removeItem(ME_KEY) } catch { /* full */ } }
export const loadDone = (ymd) => { try { return JSON.parse(localStorage.getItem(DONE + ymd) || '[]') } catch { return [] } }
export const saveDone = (ymd, ids) => { try { localStorage.setItem(DONE + ymd, JSON.stringify(ids)) } catch { /* full */ } }

// Planet → deity, weekday (0 = ஞாயிறு) and a simple daily / weekly act.
export const PLANET_WAY = {
  Sun: { god: 'சிவன் / சூரிய பகவான்', day: 0, act: 'சூரிய உதயத்தில் சூரிய நமஸ்காரம், ஆதித்ய ஹ்ருதயம்' },
  Moon: { god: 'அம்பாள் (பார்வதி)', day: 1, act: 'அம்பாளுக்கு நெய் தீபம்; அம்மாவிடம் ஆசி' },
  Mars: { god: 'முருகன்', day: 2, act: 'முருகனுக்கு நெய் தீபம், கந்த சஷ்டி கவசம்' },
  Mercury: { god: 'பெருமாள் (விஷ்ணு)', day: 3, act: 'விஷ்ணு சகஸ்ரநாமம் / பெருமாள் தரிசனம்' },
  Jupiter: { god: 'தட்சிணாமூர்த்தி / குரு', day: 4, act: 'தட்சிணாமூர்த்திக்கு நெய் தீபம்; குருவுக்கு மரியாதை' },
  Venus: { god: 'மகாலட்சுமி', day: 5, act: 'மகாலட்சுமிக்கு தீபம், வீட்டில் சுத்தம், இனிப்பு நைவேத்தியம்' },
  Saturn: { god: 'ஆஞ்சநேயர் / சனீஸ்வரர்', day: 6, act: 'ஆஞ்சநேயர் தரிசனம், நல்லெண்ணெய் தீபம், உழைப்பாளிகளுக்கு உதவி' },
  Rahu: { god: 'துர்க்கை', day: 0, act: 'ஞாயிறு ராகு காலம் (மாலை 4.30–6) துர்க்கைக்கு நெய் தீபம்' },
  Ketu: { god: 'விநாயகர்', day: 2, act: 'விநாயகருக்கு அருகம்புல்; சங்கடஹர சதுர்த்தி வழிபாடு' },
}
export const WEEKDAY_TA = ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி']

/** How a planet stands in the chart: [tone, text]. */
export function strength(chart, p) {
  const x = chart.positions?.[p]
  if (!x) return ['', '']
  const s = x.sign, h = x.house
  if (EXALTATION[p] === s) return ['good', 'உச்சம் – வலுவான காலம்']
  if (EXALTATION[p] != null && (EXALTATION[p] + 6) % 12 === s) return ['weak', 'நீசம் – முயற்சியும் பரிகாரமும் தேவை']
  if (OWN_SIGNS[p]?.includes(s)) return ['good', 'ஆட்சி – வலுவான காலம்']
  if ([6, 8, 12].includes(h)) return ['weak', `${h}-ம் இடம் (மறைவு) – கவனமாக நகர வேண்டிய காலம்`]
  if ([1, 4, 5, 7, 9, 10].includes(h)) return ['good', `${h}-ம் இடம் (கேந்திர / திரிகோணம்) – சாதகமான காலம்`]
  return ['', `${h}-ம் இடம் – நடுத்தரம்`]
}

/** The plan: { now, daily[], weekly[], focus[] } – daily items carry ids for the tick list. */
export function lifePlan(chart, { saturnSign } = {}) {
  const now = chart.dasa ? currentPeriod(chart.dasa) : null
  const nak = chart.panchang?.nakshatra
  const star = Number.isInteger(nak) ? NAK_INFO[nak] : null
  const daily = [
    { id: 'sun', text: 'சூரிய உதயத்தில் எழுந்து சூரிய நமஸ்காரம் / சூரியனை வணங்குதல்', why: 'ஆயுள், ஆரோக்கியம், ஆத்ம பலம்' },
  ]
  if (star) daily.push({ id: 'star', text: `ஜென்ம நட்சத்திர தெய்வம் ${star.deity} – ஒரு நிமிடம் தியானம்${star.tree ? ` (மரம்: ${star.tree})` : ''}`, why: 'நட்சத்திர பலம்' })
  if (now) daily.push({ id: 'dasa', text: `${planetTa(now.dasa)} தசை: ${PLANET_WAY[now.dasa].god} நாமம் 11 முறை`, why: 'நடப்பு தசா நாதன் அருள்' })
  daily.push(
    { id: 'dharma', text: 'ஒரு உயிருக்கு உணவு – காகம், எறும்பு, பசு அல்லது மீன்களுக்குப் பொரி', why: 'பித்ரு சாபம், பாவம் குறைய (சித்தர் பரிகாரம்)' },
    { id: 'lamp', text: 'மாலை வீட்டில் விளக்கு ஏற்றி இஷ்ட / குல தெய்வ வழிபாடு', why: 'வீட்டில் அமைதி, லட்சுமி கடாட்சம்' },
  )
  const weekly = []
  const addWeek = (p, label, fixed) => {
    const w = PLANET_WAY[p]
    if (weekly.some((x) => x.planet === p)) return
    const [tone, note] = fixed || strength(chart, p)
    weekly.push({ planet: p, day: w.day, label: `${label}: ${planetTa(p)}`, god: w.god, act: w.act, tone, note, transit: !!fixed })
  }
  if (now) { addWeek(now.dasa, 'தசா நாதன்'); addWeek(now.bhukti, 'புத்தி நாதன்'); if (now.antara) addWeek(now.antara, 'அந்தர நாதன்') }
  let sat = null
  if (Number.isInteger(saturnSign) && chart.positions?.Moon) {
    const h = ((saturnSign - chart.positions.Moon.sign + 12) % 12) + 1
    if ([12, 1, 2].includes(h)) sat = `ஏழரைச் சனி நடக்கிறது (சனி ராசிக்கு ${h}-ம் இடம்)`
    else if (h === 8) sat = 'அஷ்டமச் சனி நடக்கிறது'
    else if (h === 4) sat = 'அர்த்தாஷ்டமச் சனி (4-ம் இடம்)'
    if (sat) addWeek('Saturn', 'கோச்சார சனி', ['weak', sat.replace(' நடக்கிறது', '')])
  }
  weekly.sort((a, b) => a.day - b.day)
  const focus = []
  if (sat) focus.push(['warn', sat + ' – சனிக்கிழமை ஆஞ்சநேயர் / சிவன் வழிபாடு, பொறுமை, கடின உழைப்பு.'])
  const DOSHA_TIP = {
    chevvai: 'செவ்வாய் தோஷம் – செவ்வாய்க்கிழமை முருகன் வழிபாடு (எளிய பரிகாரம் 47).',
    rahuKetu: 'ராகு–கேது தோஷம் – கருடாழ்வார் சன்னதியில் நெய் தீபம் (83), நாகர் வழிபாடு.',
    kalaSarpa: 'கால சர்ப்ப அமைப்பு – கருடாழ்வார் / நாகர் வழிபாடு, ராகு காலத்தில் துர்க்கை.',
  }
  for (const d of computeDoshas(chart)) if (d.present) focus.push(['warn', DOSHA_TIP[d.id]])
  if (now) {
    const [tone, note] = strength(chart, now.dasa)
    focus.unshift([tone === 'weak' ? 'warn' : 'good', `இப்போது ${planetTa(now.dasa)} தசை › ${planetTa(now.bhukti)} புத்தி${now.antara ? ` › ${planetTa(now.antara)} அந்தரம்` : ''}. தசா நாதன் ${note}.`])
  }
  return { now, daily, weekly, focus }
}
