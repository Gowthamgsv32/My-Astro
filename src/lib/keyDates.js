// இந்த ஜாதகரின் முக்கியத் தேதிகள் – புத்தி, சனி / குரு / ராகு பெயர்ச்சி, ராகு நட்சத்திரம் & ஜனன கிரகம் மேல், கிரகணம்,
// யோகி / அவயோகி புள்ளி, பிறந்தநாள் – ஒரே காலவரிசையில்.
import { mercuryRetro, nakshatras, rahuStarsAndHits, signIngresses, signs, transitHits, upcomingEclipses } from './astro.js'
import { nextBirthdays } from './birthdays.js'
import { karmaAnalysis } from './karma.js'
import { TA } from './nutpam.js'

const mod = (x, m = 12) => ((x % m) + m) % m
export const ISO = () => new Date().toISOString().slice(0, 10)
export const dmy = (d) => d.slice(0, 10).split('-').reverse().join('-')
export const readLoc = () => { try { return JSON.parse(localStorage.getItem('astro.todayLoc')) || null } catch { return null } }
export const CHENNAI = { lat: 13.0827, lon: 80.2707, timeZone: 'Asia/Kolkata', label: 'சென்னை' }
export const KINDS = [['', 'எல்லாம்'], ['dasa', 'புத்தி'], ['transit', 'கோச்சாரம்'], ['rahu', 'ராகு'], ['eclipse', 'கிரகணம்'], ['karma', 'யோகி'], ['bday', 'பிறந்தநாள்']]
const SAT_FROM_MOON = { 12: 'ஏழரைச் சனி தொடக்கம் (விரயச் சனி)', 1: 'ஏழரைச் சனி – ஜன்மச் சனி', 2: 'ஏழரைச் சனி – பாதச் சனி', 3: 'ஏழரைச் சனி முடிவு – நிம்மதி', 4: 'அர்த்தாஷ்டமச் சனி', 5: 'அர்த்தாஷ்டமச் சனி முடிவு', 8: 'அஷ்டமச் சனி – கவனம்', 9: 'அஷ்டமச் சனி முடிவு' }
const JUP_GOOD = [2, 5, 7, 9, 11]


/** [{ date ISO, kind 'dasa'|'transit'|'rahu'|'eclipse'|'karma'|'bday', text, tone 'g'|'b'|'n' }] for `years` ahead. */
export function keyDates(chart, loc = readLoc() || CHENNAI) {
  const today = ISO(), now = Date.now(), until = now + 3 * 365.25 * 86400000
  const pos = chart.positions, asc = chart.ascSign, moon = pos?.Moon?.sign
  const birthNak = nakshatras.indexOf(pos?.Moon?.nakshatra)
  const k = karmaAnalysis(chart)
  const out = []
  const add = (date, kd, text, tone = 'n') => { if (date >= today && Date.parse(date) <= until) out.push({ date, kind: kd, text, tone }) }
  const role = (p) => (k ? (p === k.yogi.yogi ? ' – யோகி ✓' : p === k.yogi.avayogi ? ' – அவயோகி ⚠' : p === k.mudakku.lord ? ' – முடக்கு அதிபதி' : '') : '')
  // புத்தி மாற்றங்கள்
  for (const d of chart.dasa?.dasas || []) {
    if (Date.parse(d.start) > now && Date.parse(d.start) < until) add(d.start.slice(0, 10), 'dasa', `🔄 ${TA[d.lord]} மகா தசை தொடக்கம்${role(d.lord)}`, role(d.lord).includes('✓') ? 'g' : role(d.lord).includes('⚠') ? 'b' : 'n')
    for (const b of d.bhuktis) if (Date.parse(b.start) > now) add(b.start.slice(0, 10), 'dasa', `${TA[d.lord]} தசை – ${TA[b.lord]} புத்தி தொடக்கம்${role(b.lord)}`, role(b.lord).includes('✓') ? 'g' : role(b.lord).includes('⚠') ? 'b' : 'n')
  }
  const targets = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].map((p) => ({ key: p, lon: pos[p].longitude })).concat([{ key: 'Lagna', lon: chart.asc }])
  return Promise.all([
    signIngresses(today, ['Saturn', 'Jupiter', 'Rahu'], 3),
    rahuStarsAndHits(today, 5, targets, 3),
    upcomingEclipses(loc, new Date(), 14),
    k ? transitHits(today, ['Jupiter', 'Saturn'], [{ key: 'yogi', lon: k.yogi.point }, { key: 'avayogi', lon: k.yogi.avayogiPoint }], 3) : [],
    nextBirthdays(chart, loc).catch(() => null),
    mercuryRetro(new Date(), 3 * 365).catch(() => []),
  ]).then(([ing, rh, ecl, yh, bd, mr]) => {
    for (const x of mr) if (x.start) add(x.start.slice(0, 10), 'transit', `☿ புதன் வக்ரம் ${x.end ? x.end.slice(0, 10).split('-').reverse().join('-') : ''} வரை – ஒப்பந்தம் / பயணம் / தகவலில் கவனம்; வக்ரம் முடியும் வாரத்தில் பங்குச் சந்தை அசைவு சற்று அதிகம்`, 'b')

    for (const x of ing) {
      const fm = Number.isInteger(moon) ? mod(x.sign - moon) + 1 : null, fl = mod(x.sign - asc) + 1
      if (x.planet === 'Saturn') add(x.date, 'transit', `🪐 சனி ${signs[x.sign]} பெயர்ச்சி – ராசிக்கு ${fm}, லக்னத்துக்கு ${fl}${SAT_FROM_MOON[fm] ? ` · ${SAT_FROM_MOON[fm]}` : ''}`, [12, 1, 2, 8, 4].includes(fm) ? 'b' : [3, 6, 11].includes(fm) ? 'g' : 'n')
      if (x.planet === 'Jupiter') add(x.date, 'transit', `🟡 குரு ${signs[x.sign]} பெயர்ச்சி – ராசிக்கு ${fm}${JUP_GOOD.includes(fm) ? ' – குரு பலம் ✓' : ''}, லக்னத்துக்கு ${fl}`, JUP_GOOD.includes(fm) ? 'g' : 'n')
      if (x.planet === 'Rahu') add(x.date, 'rahu', `☊ ராகு ${signs[x.sign]} பெயர்ச்சி – லக்னத்துக்கு ${fl}-ம் இடம், கேது ${mod(fl + 5) + 1}-ம் இடம்`)
    }
    for (const s of rh.stars.slice(1)) add(s.start, 'rahu', `⭐ ராகு ${nakshatras[s.nakshatra]} நட்சத்திரத்தில் நுழைவு${birthNak >= 0 && mod(s.nakshatra - birthNak, 27) % 9 === 0 ? ' – ஜன்ம / அனுஜன்ம தாரை ⚠' : ''}`)
    for (const h of rh.hits) add(h.date, 'rahu', `🎯 ${h.node === 'Rahu' ? 'ராகு' : 'கேது'} ஜனன ${h.key === 'Lagna' ? 'லக்ன' : TA[h.key]} பாகையில்`, h.key === 'Moon' || h.key === 'Lagna' ? 'b' : 'n')
    for (const e of ecl) {
      const n = e.nakshatra
      const hit = birthNak >= 0 && ([mod(n - 1, 27), n, mod(n + 1, 27)].includes(birthNak) ? 'நேரடி' : [mod(n + 9, 27), mod(n + 18, 27)].includes(birthNak) ? 'திரிகோண' : null)
      if (e.type !== 'penumbral' || hit) add(e.max.slice(0, 10), 'eclipse', `🌑 ${e.kind === 'solar' ? 'சூரிய' : 'சந்திர'} கிரகணம் (${nakshatras[n]})${e.local.visible ? ` – ${loc.label || 'இங்கு'} தெரியும்` : ''}${hit ? ` · ஜாதகர் நட்சத்திரம் ${hit} பாதிப்பு ⚠` : ''}`, hit ? 'b' : 'n')
    }
    for (const h of yh) add(h.date, 'karma', `${h.planet === 'Jupiter' ? '🟡 குரு' : '🪐 சனி'} ${h.key === 'yogi' ? 'யோகி' : 'அவயோகி'} புள்ளியில்`, (h.key === 'yogi') === (h.planet === 'Jupiter') ? (h.key === 'yogi' ? 'g' : 'n') : 'b')
    if (bd) {
      if (bd.star[0]) add(bd.star[0].date, 'bday', '🎂 நட்சத்திரப் பிறந்தநாள் – கோவில் வழிபாடு, அன்னதானம்', 'g')
      if (bd.tithi[0]) add(bd.tithi[0].date, 'bday', '🎂 திதிப் பிறந்தநாள்', 'g')
    }
    out.sort((a, b) => a.date.localeCompare(b.date))
    return out
  }).catch(() => out.sort((a, b) => a.date.localeCompare(b.date)))
}
