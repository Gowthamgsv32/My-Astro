import { names, nakshatras, signs } from './astro.js'
import { NAKSHATRA_EN, PLANET_EN, SIGN_EN } from './tables.js'

export const LANGS = [['ta', 'Tamil'], ['en', 'English']]

const L = {
  basicDetails: ['அடிப்படை விவரங்கள்', 'Basic Details'],
  tamilDate: ['தமிழ் தேதி', 'Tamil Date'],
  nakshatra: ['நட்சத்திரம்', 'Nakshatra'],
  weekday: ['வாரம்', 'Weekday'],
  tithi: ['திதி', 'Tithi'],
  yoga: ['யோகம்', 'Yoga'],
  karana: ['கரணம்', 'Karana'],
  nakLord: ['நட்சத்திர அதிபதி', 'Nakshatra Lord'],
  nakDeity: ['நட்சத்திர தேவதை', 'Nakshatra Deity'],
  animal: ['மிருகம்', 'Animal'],
  rasi: ['ராசி', 'Rasi (Moon Sign)'],
  rasiLord: ['ராசி அதிபதி', 'Rasi Lord'],
  lagna: ['லக்கினம்', 'Lagna (Ascendant)'],
  lagnaLord: ['லக்கின அதிபதி', 'Lagna Lord'],
  tree: ['மரம்', 'Tree'],
  gana: ['கணம்', 'Gana'],
  bird: ['பறவை', 'Bird'],
  birthTime: ['பிறந்த நேரம்', 'Birth Time'],
  birthPlace: ['பிறந்த இடம்', 'Birth Place'],
  dasaTitle: ['புத்தி - தசாபுத்திகளுடைய விவரங்கள்', 'Dasa - Bhukti Details'],
  dasaBalance: ['பிறப்பில் தசா இருப்பு', 'Dasa balance at birth'],
  mahadasa: ['மஹா திசை', 'Mahadasa'],
  bhukti: ['புத்தி', 'Bhukti'],
  start: ['தொடங்கு', 'Starts'],
  end: ['முடிவு', 'Ends'],
  current: ['நடப்பு', 'Current'],
  palan: ['பலன்', 'Palan'],
  generalPalan: ['பொதுப் பலன்', 'General palan'],
  inChart: ['இந்த ஜாதகத்தில்', 'In this chart'],
  house: ['பாவம்', 'house'],
  years: ['ஆண்டுகள்', 'years'],
  palanNote: ['பொதுப் பலன்கள் பாரம்பரிய குறிப்புகள் மட்டுமே; உங்கள் சொந்த Rules மூலம் தனிப்பட்ட பலன்களைச் சேர்க்கலாம்.', 'General palan is traditional reference text only; add your own rules for personal predictions.'],
  charts: ['ஜாதக கட்டங்கள்', 'Horoscope Charts'],
  planets: ['கிரக நிலைகள்', 'Planet Positions'],
  pada: ['பாதம்', 'pada'],
}

export const t = (lang, key) => (L[key] || [key, key])[lang === 'en' ? 1 : 0]
export const pick = (lang, pair) => (pair ? pair[lang === 'en' ? 1 : 0] : '')
export const planetName = (lang, p) => (lang === 'en' ? PLANET_EN[p] : names[p])
export const signName = (lang, s) => (lang === 'en' ? SIGN_EN[s] : signs[s])
export const nakName = (lang, n) => (lang === 'en' ? NAKSHATRA_EN[n] : nakshatras[n])

const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/** '29-Jun, 1991' style date in the birth time zone (or fixed offset string). */
export function fmtDate(iso, chart) {
  const d = new Date(iso)
  let shifted
  if (chart?.timeZone) {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: chart.timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(d)
    const get = (k) => +parts.find((p) => p.type === k).value
    return `${String(get('day')).padStart(2, '0')}-${MONTHS_EN[get('month') - 1]}, ${get('year')}`
  }
  const m = /^([+-])(\d\d):(\d\d)$/.exec(chart?.utcOffset || '+05:30')
  const off = m ? (m[1] === '-' ? -1 : 1) * (+m[2] * 60 + +m[3]) : 330
  shifted = new Date(+d + off * 60000)
  return `${String(shifted.getUTCDate()).padStart(2, '0')}-${MONTHS_EN[shifted.getUTCMonth()]}, ${shifted.getUTCFullYear()}`
}
