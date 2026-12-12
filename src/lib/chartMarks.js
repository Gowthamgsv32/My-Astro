import { planets } from './astro.js'
import { karmaAnalysis } from './karma.js'

// Colour keys for the special points drawn on the ராசி கட்டம் (D1).
export const MARK_STYLE = {
  mudakkuSign: { color: '#e5483b', fill: '#ffe0dc', ta: 'முடக்கு ராசி', en: 'Mudakku rasi', kind: 'sign', tag: 'முடக்கு' },
  soonyaSign: { color: '#7c4dff', fill: '#ebe3ff', ta: 'திதி சூன்ய ராசி', en: 'Tithi soonya rasi', kind: 'sign', tag: 'சூன்யம்' },
  avayogi: { color: '#e07b00', ta: 'அவயோகி', en: 'Avayogi', kind: 'planet' },
  mudakkuLord: { color: '#c62828', ta: 'முடக்கு அதிபதி', en: 'Mudakku lord', kind: 'planet' },
  soonyaLord: { color: '#6a3fd8', ta: 'திதி சூன்ய அதிபதி', en: 'Tithi soonya lord', kind: 'planet' },
  yogi: { color: '#12924a', ta: 'யோகி', en: 'Yogi', kind: 'planet' },
  vainasika: { color: '#1565c0', ta: 'வைநாசிக நட்சத்திரத்தில்', en: 'In vainasika star', kind: 'planet' },
  mudakkuStar: { color: '#ad1457', ta: 'முடக்கு நட்சத்திரத்தில்', en: 'In mudakku star', kind: 'planet' },
}
// order = which colour wins when one planet has several roles
const PLANET_ROLES = ['avayogi', 'mudakkuLord', 'soonyaLord', 'yogi', 'vainasika', 'mudakkuStar']

const nakOfLon = (x) => Math.floor(x / (360 / 27)) % 27

/** Signs and planets to highlight on the D1 chart, with the facts behind each colour. */
export function chartMarks(chart) {
  const k = chart && karmaAnalysis(chart)
  if (!k) return null
  const pos = chart.positions
  const inStar = (n) => planets.filter((p) => Number.isFinite(pos[p]?.longitude) && nakOfLon(pos[p].longitude) === n)
  const facts = {
    mudakkuSign: { signs: [k.mudakku.sign], house: k.mudakku.house },
    soonyaSign: { signs: k.soonya.signs },
    avayogi: { planets: [k.yogi.avayogi], nak: k.yogi.avayogiNak },
    mudakkuLord: { planets: [k.mudakku.lord] },
    soonyaLord: { planets: k.soonya.lords },
    yogi: { planets: [k.yogi.yogi], nak: k.yogi.nak },
    vainasika: { planets: inStar(k.yogi.vainasika), nak: k.yogi.vainasika },
    mudakkuStar: { planets: inStar(k.mudakku.pointing), nak: k.mudakku.pointing },
  }
  const signRoles = {}
  for (const r of ['mudakkuSign', 'soonyaSign']) for (const s of facts[r].signs) (signRoles[s] ||= []).push(r)
  const planetRoles = {}
  for (const r of PLANET_ROLES) for (const p of facts[r].planets) (planetRoles[p] ||= []).push(r)
  return { facts, signRoles, planetRoles }
}
