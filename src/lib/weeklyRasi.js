// 📣 வார ராசி பலன்: a week's general palan for all 12 rasis from the live transit, counted from each
// Moon sign with the same favourable houses as the gochara section (gochara.js): the slow planets
// (Jupiter, Saturn, Rahu–Ketu) set the tone, the fast ones add to it, the Moon's daily sign gives the
// good days and the chandrashtamam days. General (by rasi only) – a personal chart says more.
import { signs, sunriseDays, transitAt } from './astro.js'
import { GOCHARA_NOTE, GOOD_HOUSES, saniPhase } from './gochara.js'
import { PLANET_WAY, WEEKDAY_TA } from './myLife.js'

const W = { Jupiter: 3, Saturn: 3, Rahu: 2, Ketu: 1, Sun: 1, Mars: 1, Venus: 1, Mercury: 1 }
const MAX = Object.values(W).reduce((a, b) => a + b, 0)
export const RASI_ICON = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓']
const PN = { Sun: 'சூரியன்', Mars: 'செவ்வாய்', Mercury: 'புதன்', Jupiter: 'குரு', Venus: 'சுக்கிரன்', Saturn: 'சனி', Rahu: 'ராகு', Ketu: 'கேது' }
const house = (base, s) => ((s - base + 12) % 12) + 1
const MOON_GOOD = [1, 3, 6, 7, 10, 11]

/** → { start, end, rows: [{ rasi, stars 1–5, good:[text], care:[text], goodDays, chandra:[{day, part}], sani, remedy }] } */
export async function weekRasiPalan(startYmd, loc) {
  const tr = await transitAt(new Date(`${startYmd}T12:00:00+05:30`))
  const days = await sunriseDays(startYmd, 7, loc)
  const rows = signs.map((name, r) => {
    let score = 0
    const good = [], care = []
    for (const p of Object.keys(W)) {
      const h = house(r, tr.positions[p].sign)
      const ok = GOOD_HOUSES[p].includes(h)
      if (ok) score += W[p]
      if (W[p] >= 2 || p === 'Ketu') (ok ? good : care).push({ p, h, text: GOCHARA_NOTE[p][ok ? 0 : 1] })
    }
    const fastGood = ['Sun', 'Mars', 'Venus', 'Mercury'].filter((p) => GOOD_HOUSES[p].includes(house(r, tr.positions[p].sign)))
    if (fastGood.length >= 3) good.push({ p: fastGood[0], text: GOCHARA_NOTE[fastGood[0]][0] })
    const chandra = []
    const goodDays = []
    for (const d of days) {
      const a = d.rise.moonSign === (r + 7) % 12, b = d.later.moonSign === (r + 7) % 12
      if (a || b) chandra.push({ day: d.date, wd: d.weekday, part: a && b ? 'முழு நாள்' : a ? 'காலை' : 'பிற்பகல் முதல்' })
      else if (MOON_GOOD.includes(house(r, d.rise.moonSign))) goodDays.push({ day: d.date, wd: d.weekday })
    }
    const sani = saniPhase(house(r, tr.positions.Saturn.sign))
    const weak = ['Jupiter', 'Saturn', 'Rahu'].find((p) => !GOOD_HOUSES[p].includes(house(r, tr.positions[p].sign))) || 'Jupiter'
    // 2–5 stars: a public post should not frighten anyone; the week's cautions are in the text.
    const stars = Math.max(2, Math.min(5, Math.round(2 + (3 * score) / MAX - (chandra.length > 1 ? 0.4 : 0))))
    return { rasi: r, name, stars, good, care, goodDays, chandra, sani, remedy: { p: weak, ...PLANET_WAY[weak] } }
  })
  const slow = ['Jupiter', 'Saturn', 'Rahu', 'Ketu'].map((p) => `${PN[p]} – ${signs[tr.positions[p].sign]}`).join(' · ')
  return { start: startYmd, end: days[6].date, rows, slow }
}

const fmt = (ymd) => `${+ymd.slice(8)}/${+ymd.slice(5, 7)}`
const starStr = (n) => '★'.repeat(n) + '☆'.repeat(5 - n)

/** Plain text of one rasi for WhatsApp / social posts. */
export function rasiText(x) {
  const lines = [`${RASI_ICON[x.rasi]} *${x.name}* ${starStr(x.stars)}`]
  if (x.good.length) lines.push(`✅ ${x.good.slice(0, 2).map((g) => g.text).join('; ')}`)
  if (x.care.length) lines.push(`⚠️ கவனம்: ${x.care.slice(0, 1).map((g) => g.text).join('; ')}`)
  if (x.goodDays.length) lines.push(`📅 நல்ல நாட்கள்: ${x.goodDays.slice(0, 3).map((d) => `${WEEKDAY_TA[d.wd]} (${fmt(d.day)})`).join(', ')}`)
  if (x.chandra.length) lines.push(`🌙 சந்திராஷ்டமம்: ${x.chandra.map((d) => `${WEEKDAY_TA[d.wd]} ${d.part}`).join(', ')}`)
  lines.push(`🙏 பரிகாரம்: ${WEEKDAY_TA[x.remedy.day]} – ${x.remedy.god}`)
  return lines.join('\n')
}

export function weekText(w, brand) {
  return [`🔮 *வார ராசி பலன்* (${fmt(w.start)} – ${fmt(w.end)})`, '', ...w.rows.map((x) => `${rasiText(x)}\n`), '(இது ராசி வாரியான பொதுப் பலன்; உங்கள் ஜாதகப்படி தனிப்பட்ட பலன் மாறலாம்.)', brand ? `— ${brand} 🙏` : ''].filter((x, i, a) => x || i < a.length - 1).join('\n')
}
