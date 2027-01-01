// 🪔 48 நாள் பரிகாரக் கண்காணிப்பு: a remedy given in a consultation becomes a plan on the note
// ({ start, days }) – the client gets a card, a daily reminder line can be sent, and the
// astrologer is reminded to check in at the half-way day and on the last day.
import { DAY, isoDay } from './customerDue.js'

export const PLAN_DAYS = [21, 48, 90]
const at = (iso) => Date.parse(`${iso}T12:00:00`)
export const planDay = (p, today = isoDay()) => Math.floor((at(today) - at(p.start)) / DAY) + 1
export const planEnd = (p) => isoDay(at(p.start) + (p.days - 1) * DAY)
export const planActive = (p, today = isoDay()) => !!p && planDay(p, today) >= 1 && planDay(p, today) <= p.days
/** The check-in days: half-way and last. */
export const checkDays = (p) => [Math.ceil(p.days / 2), p.days]

/** Check-ins due for a note's plan: [{ k, when, text, msg }] */
export function dueChecks(c, n, today = isoDay()) {
  const p = n.plan
  if (!p) return []
  const d = planDay(p, today)
  return checkDays(p).filter((k) => d >= k && !p.checks?.[k]).map((k) => {
    const when = isoDay(at(p.start) + (k - 1) * DAY)
    const last = k === p.days
    return {
      k, when,
      text: last ? `${p.days} நாள் பரிகாரம் நிறைவு – எப்படி இருக்கிறது என்று கேளுங்கள்` : `பரிகாரம் பாதி தூரம் (நாள் ${k}/${p.days}) – தொடர்கிறாரா என்று கேளுங்கள்`,
      msg: last
        ? `வணக்கம் ${c.name} 🙏 ${p.days} நாள் பரிகாரம் (${n.remedy}) இன்றுடன் நிறைவடைகிறது. மனமார்ந்த வாழ்த்துகள்! இந்த நாட்களில் என்ன மாற்றங்கள் தெரிந்தன? அடுத்து என்ன செய்யலாம் என்று பேசலாம்.`
        : `வணக்கம் ${c.name} 🙏 பரிகாரம் தொடங்கி ${k} நாட்கள் ஆகிவிட்டன – பாதி தூரம் வந்துவிட்டீர்கள்! தொடர்ந்து செய்கிறீர்களா? ஏதேனும் மாற்றம் தெரிகிறதா? இன்னும் ${p.days - k} நாட்கள் மட்டுமே.`,
    }
  })
}

export const dailyMsg = (c, n, today = isoDay()) => {
  const p = n.plan, d = planDay(p, today)
  return `🪔 ${c.name}, பரிகாரம் நாள் ${d}/${p.days}: ${n.remedy}. இன்றும் மனமுவந்து செய்யுங்கள் 🙏${p.days - d > 0 ? ` (இன்னும் ${p.days - d} நாட்கள்)` : ' – இன்று நிறைவு நாள்!'}`
}
