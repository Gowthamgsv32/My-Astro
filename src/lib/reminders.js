import { tarpanamDays, upcomingEclipses } from './astro.js'
import { TAMIL_MONTHS, TITHIS } from './tables.js'

// 🔔 Personal reminders for the 4 monthly tarpanam days (அமாவாசை, தமிழ் மாதப் பிறப்பு, வியதீபாதம்,
// வைதிருதி). Computed in the browser for about a year, kept in localStorage, shown on the home
// screen, exported as a calendar (.ics) file, and handed to the service worker so it can show a
// notification (where the phone allows background checks) – nothing leaves the device.
const ZONE = 'Asia/Kolkata'
const KEY = 'astro.reminders.v6'
const SENT = 'astro.reminders.sent'
export const REM_CACHE = 'astro-reminders'
const LABEL = { amavasai: 'அமாவாசை', vyatipata: 'வியதீபாத யோகம்', vaidhriti: 'வைதிருதி யோகம்', bhishma: 'பீஷ்மாஷ்டமி', ratha: 'ரதஸப்தமி', akshaya: 'அக்ஷய த்ருதீயை' }
const BIG_AMA = { 3: 'ஆடி அமாவாசை', 5: 'மஹாளய அமாவாசை', 9: 'தை அமாவாசை' }
const MAHALAYA_DAY = { 22: 'மத்யாஷ்டமி', 23: 'அவிதவா நவமி' }
const title = (e) => {
  if (e.kind === 'month') return `${TAMIL_MONTHS[e.sign][0]} மாதப் பிறப்பு`
  if (e.kind === 'amavasai') return BIG_AMA[e.sign] || `${TAMIL_MONTHS[e.sign][0]} அமாவாசை`
  if (e.kind === 'mahalaya') return `மஹாளய பக்ஷம் – ${MAHALAYA_DAY[e.tithi] || TITHIS[e.tithi % 15][0]}`
  if (e.kind === 'yama') return e.naraka ? 'நரக சதுர்த்தசி – யம' : 'க்ருஷ்ணாங்காரக சதுர்த்தசி – யம'
  if (e.kind === 'vyatipata' && e.sign === 8) return 'மகா வியதீபாதம் (மார்கழி)'
  if (e.kind === 'grahanam') return e.solar ? 'சூரிய கிரகணம்' : 'சந்திர கிரகணம்'
  return LABEL[e.kind]
}
const ymd = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)
const TIME = new Intl.DateTimeFormat('ta-IN', { timeZone: ZONE, hour: 'numeric', minute: '2-digit', hour12: true })
const DAYF = new Intl.DateTimeFormat('ta-IN', { timeZone: ZONE, day: 'numeric', month: 'short', weekday: 'short' })

export const todayYmd = () => ymd(new Date())
export const addDays = (s, n) => { const d = new Date(s + 'T12:00:00+05:30'); d.setDate(d.getDate() + n); return ymd(d) }
export const dayLabel = (s) => DAYF.format(new Date(s + 'T12:00:00+05:30'))

// The day to observe: a tithi / yoga – the first day it holds at 1 PM (அபராஹ்ணம்), else the day it
// starts; a Tamil month birth – that day if it starts before 6 PM, otherwise the next day.
const hourIst = (d) => Number(new Intl.DateTimeFormat('en-GB', { timeZone: ZONE, hour: '2-digit', hour12: false }).format(d))
const observeDay = (e) => {
  const s = new Date(e.start), d0 = ymd(s)
  if (e.kind === 'month') return hourIst(s) < 18 ? d0 : addDays(d0, 1)
  const end = new Date(e.end)
  for (let d = d0; d <= ymd(end); d = addDays(d, 1)) { const noon = new Date(d + 'T13:00:00+05:30'); if (noon >= s && noon <= end) return d }
  return d0
}
const toItem = (e) => ({
  kind: e.kind, sign: e.sign, naraka: e.naraka, solar: e.solar,
  date: e.kind === 'grahanam' ? ymd(new Date(e.start)) : observeDay(e),
  big: !!(BIG_AMA[e.sign] && e.kind === 'amavasai') || ['mahalaya', 'grahanam', 'yama', 'bhishma'].includes(e.kind) || (e.kind === 'vyatipata' && e.sign === 8),
  title: title(e) + ' – தர்ப்பணம்',
  time: e.kind === 'month' ? `${DAYF.format(new Date(e.start))} ${TIME.format(new Date(e.start))} முதல்` : `${DAYF.format(new Date(e.start))} ${TIME.format(new Date(e.start))} முதல் ${DAYF.format(new Date(e.end))} ${TIME.format(new Date(e.end))} வரை`,
})

/** The reminder list from today for about a year; recomputed when the stored one runs short. */
export async function loadReminders() {
  const today = todayYmd()
  try {
    const st = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (st?.list?.length && st.until > addDays(today, 60)) return st.list.filter((x) => x.date >= today)
  } catch { /* recompute */ }
  const raw = await tarpanamDays(new Date(), 380)
  // கிரகண தர்ப்பணம் – only eclipses seen from Tamil Nadu (Chennai).
  try {
    const until = Date.now() + 380 * 864e5
    for (const g of await upcomingEclipses({}, new Date(), 5)) if (g.local.visible && g.type !== 'penumbral' && Date.parse(g.max) < until) raw.push({ kind: 'grahanam', solar: g.kind === 'solar', start: g.local.begin || g.max, end: g.local.end || g.max })
  } catch { /* skip eclipses */ }
  // யம தர்ப்பணம்: தேய்பிறை சதுர்த்தசி only when it falls on a Tuesday, or நரக சதுர்த்தசி.
  // A kshaya tithi in மஹாளயம் shares its day with the next one – keep the later (the one at 1 PM).
  const items = raw.map(toItem)
  const list = items.filter((x, i) => (x.kind !== 'yama' || x.naraka || new Date(x.date + 'T12:00:00+05:30').getDay() === 2)
    && !(x.kind === 'mahalaya' && items.some((y, k) => k > i && y.kind === 'mahalaya' && y.date === x.date)))
    .sort((a, b) => a.date.localeCompare(b.date))
  try { localStorage.setItem(KEY, JSON.stringify({ until: addDays(today, 380), list })) } catch { /* full */ }
  shareWithWorker(list)
  return list
}

/** Give the list to the service worker (Cache Storage) for its background check. */
export function shareWithWorker(list) {
  if (!('caches' in window)) return
  caches.open(REM_CACHE).then((c) => c.put('./__reminders.json', new Response(JSON.stringify(list), { headers: { 'content-type': 'application/json' } }))).catch(() => {})
}

export const notifySupported = () => 'Notification' in window && 'serviceWorker' in navigator

/** Ask once for permission and, where the browser offers it, a daily background check. */
export async function enableNotifications() {
  if (!notifySupported()) return 'unsupported'
  const p = await Notification.requestPermission()
  if (p !== 'granted') return p
  try {
    const reg = await navigator.serviceWorker.ready
    if ('periodicSync' in reg) await reg.periodicSync.register('tarpanam', { minInterval: 12 * 60 * 60 * 1000 })
  } catch { /* background check not allowed – the on-open check still works */ }
  return 'granted'
}

/** On opening the app: a notification for today's / tomorrow's tarpanam, once per day. */
export async function notifyDue(list) {
  if (!notifySupported() || Notification.permission !== 'granted') return
  const today = todayYmd(), tom = addDays(today, 1)
  const due = list.filter((x) => x.date === today || x.date === tom)
  if (!due.length || localStorage.getItem(SENT) === today) return
  try {
    const reg = await navigator.serviceWorker.ready
    for (const x of due) await reg.showNotification(`${x.date === today ? 'இன்று' : 'நாளை'}: ${x.title}`, { body: `${x.time} · முன்னோர்களுக்குத் தர்ப்பணம் கொடுக்க வேண்டிய நாள்`, icon: './icon-192.png', badge: './icon-192.png', tag: 'tp-' + x.date })
    localStorage.setItem(SENT, today)
  } catch { /* ignore */ }
}

/** A calendar file: all-day events with alerts the evening before (7 PM) and that morning (6 AM). */
export function remindersIcs(list) {
  const esc = (s) => s.replace(/[,;\\]/g, (c) => '\\' + c)
  const d8 = (s) => s.replaceAll('-', '')
  const now = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'
  const ev = list.map((x, i) => [
    'BEGIN:VEVENT', `UID:tp-${d8(x.date)}-${x.kind}-${i}@astro`, `DTSTAMP:${now}`,
    `DTSTART;VALUE=DATE:${d8(x.date)}`, `DTEND;VALUE=DATE:${d8(addDays(x.date, 1))}`,
    `SUMMARY:${esc(x.title)}`, `DESCRIPTION:${esc(x.time + ' – முன்னோர்களுக்குத் தர்ப்பணம்')}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc('நாளை ' + x.title)}`, 'TRIGGER:-PT5H', 'END:VALARM',
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc('இன்று ' + x.title)}`, 'TRIGGER:PT6H', 'END:VALARM',
    'END:VEVENT'].join('\r\n'))
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//astro//tarpanam//TA', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:தர்ப்பண நாட்கள்', ...ev, 'END:VCALENDAR'].join('\r\n') + '\r\n'
}
