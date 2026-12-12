// பரிகார சீட்டு (Rx): the astrologer picks remedies like a doctor writes tablets – each line with
// when (day), how long (course) and time – kept per chart in localStorage and shared by every
// section through a tiny store, so a "+ சீட்டு" button anywhere adds to the same pad.

import { useCallback, useSyncExternalStore } from 'react'

export const DAY_OPTS = ['தினமும்', 'ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி', 'அமாவாசை', 'பௌர்ணமி', 'தேய்பிறை அஷ்டமி', 'சங்கடஹர சதுர்த்தி', 'பிரதோஷம்', 'ஏகாதசி', 'ஜென்ம நட்சத்திர நாள்', 'நட்சத்திர நாள்', 'பிறந்த திதி', 'ஒரு முறை (தல யாத்திரை)', 'வசதியான நாள்']
export const FREQ_OPTS = ['1 முறை', '3 முறை', '9 நாட்கள்', '11 நாட்கள்', '21 நாட்கள்', '27 நாட்கள்', '48 நாட்கள் (மண்டலம்)', '7 வாரம்', '9 வாரம்', '11 வாரம்', '21 வாரம்', '26 வாரம்', '52 வாரம்', '3 மாதம்', '6 மாதம்', '1 வருடம்', 'தொடர்ந்து']
export const TIME_OPTS = ['', 'பிரம்ம முகூர்த்தம்', 'அதிகாலை', 'காலை', 'நண்பகல்', 'மாலை', 'இரவு', 'ராகு காலம்', 'ஓரை நேரம்']

const DAY_RX = [
  [/தினமும்|தினசரி|அன்றாடம்/, 'தினமும்'], [/ஞாயிற்று|ஞாயிறு/, 'ஞாயிறு'], [/திங்கள்/, 'திங்கள்'], [/செவ்வாய்க்கிழமை|செவ்வாய்தோறும்/, 'செவ்வாய்'],
  [/புதன்கிழமை/, 'புதன்'], [/வியாழக்கிழமை/, 'வியாழன்'], [/வெள்ளிக்கிழமை/, 'வெள்ளி'], [/சனிக்கிழமை/, 'சனி'],
  [/தேய்பிறை அஷ்டமி/, 'தேய்பிறை அஷ்டமி'], [/அமாவாசை/, 'அமாவாசை'], [/பௌர்ணமி|பெளர்ணமி/, 'பௌர்ணமி'], [/சங்கடஹர/, 'சங்கடஹர சதுர்த்தி'],
  [/பிரதோஷ/, 'பிரதோஷம்'], [/ஏகாதசி/, 'ஏகாதசி'], [/ஜென்ம நட்சத்திர|பிறந்த நட்சத்திர/, 'ஜென்ம நட்சத்திர நாள்'], [/நட்சத்திர நாள/, 'நட்சத்திர நாள்'],
  [/பிறந்த திதி/, 'பிறந்த திதி'], [/கோவில்|ஆலய|தலம்|ஸ்தல/, 'ஒரு முறை (தல யாத்திரை)'],
]
const TIME_RX = [[/ராகு கால/, 'ராகு காலம்'], [/பிரம்ம முகூர்த்த/, 'பிரம்ம முகூர்த்தம்'], [/அதிகாலை/, 'அதிகாலை'], [/ஓரை/, 'ஓரை நேரம்'], [/மாலை/, 'மாலை'], [/இரவு|படுக்கும் முன்/, 'இரவு'], [/காலை/, 'காலை']]

/** A doctor-like default dose read from the remedy text. */
export function guessDose(text = '') {
  const day = DAY_RX.find(([re]) => re.test(text))?.[1] || 'வசதியான நாள்'
  const time = TIME_RX.find(([re]) => re.test(text))?.[1] || ''
  let m = text.match(/(\d+)\s*(நாட்கள்|நாள்)/)
  let freq = m ? (m[1] === '48' ? '48 நாட்கள் (மண்டலம்)' : `${m[1]} நாட்கள்`) : ''
  if (!freq && (m = text.match(/(\d+)\s*(வாரம்|செவ்வாய்|வியாழக்கிழமை|வெள்ளிக்கிழமை|சனிக்கிழமை|ஞாயிறு)/))) freq = `${m[1]} வாரம்`
  if (!freq && (m = text.match(/(\d+)\s*மாத/))) freq = `${m[1]} மாதம்`
  if (!freq) freq = day === 'தினமும்' ? '48 நாட்கள் (மண்டலம்)' : day.startsWith('ஒரு முறை') ? '1 முறை' : ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி'].includes(day) ? '9 வாரம்' : '3 முறை'
  return { day, freq, time }
}

// ---- store ----
const subs = new Set()
const cache = {}
export const rxKey = (chart) => `astro.rx.${chart?.utc || 'manual'}|${chart?.name || ''}`
const read = (k) => {
  if (!(k in cache)) { try { cache[k] = JSON.parse(localStorage.getItem(k) || '[]') } catch { cache[k] = [] } }
  return cache[k]
}
const write = (k, list) => {
  cache[k] = list
  try { localStorage.setItem(k, JSON.stringify(list)) } catch { /* storage full / private */ }
  subs.forEach((f) => f())
}
const subscribe = (f) => { subs.add(f); return () => subs.delete(f) }

/** The pad of a chart: { list, has, add, toggle, update, remove, move, clear }. */
export function useRx(chart) {
  const k = rxKey(chart)
  const list = useSyncExternalStore(subscribe, () => read(k))
  const has = useCallback((id) => read(k).some((x) => x.id === id), [k])
  const add = useCallback((item) => {
    if (read(k).some((x) => x.id === item.id)) return
    write(k, [...read(k), { ...guessDose(item.title + ' ' + item.text), note: '', ...item }])
  }, [k])
  const remove = useCallback((id) => write(k, read(k).filter((x) => x.id !== id)), [k])
  const toggle = useCallback((item) => (read(k).some((x) => x.id === item.id) ? remove(item.id) : add(item)), [k, add, remove])
  const update = useCallback((id, patch) => write(k, read(k).map((x) => (x.id === id ? { ...x, ...patch } : x))), [k])
  const move = useCallback((id, d) => {
    const l = [...read(k)]; const i = l.findIndex((x) => x.id === id); const j = i + d
    if (i < 0 || j < 0 || j >= l.length) return
    ;[l[i], l[j]] = [l[j], l[i]]; write(k, l)
  }, [k])
  const clear = useCallback(() => write(k, []), [k])
  return { list, has, add, toggle, update, remove, move, clear }
}

const DOC_KEY = 'astro.rx.doctor'
/** Name under the signature line when no other astrologer name is typed on the pad. */
export const DEFAULT_SIGN = 'பத்மநாபன் G'
export const signerName = (doc) => (doc?.name || '').trim() || DEFAULT_SIGN
export const getDoctor = () => { try { return JSON.parse(localStorage.getItem(DOC_KEY) || '{}') } catch { return {} } }
export const setDoctor = (d) => { try { localStorage.setItem(DOC_KEY, JSON.stringify(d)) } catch { /* ignore */ } }
