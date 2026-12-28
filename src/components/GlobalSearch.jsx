import { useEffect, useMemo, useRef, useState } from 'react'
import { nakName, signName } from '../lib/i18n.js'
import { SECTIONS } from '../lib/sections.js'

// One search box for the whole app: customers (name, phone, star, rasi, lagna, place, memo and
// every consultation note), result sections of the chart on screen, and the app's tabs.
// Opens from the 🔍 button, or with "/" or Ctrl+K on a keyboard.

const norm = (s) => String(s || '').toLowerCase().normalize('NFC')
const digits = (s) => String(s || '').replace(/\D/g, '')

/** Text a customer can be found by, with a label for each part (shown when a note matched). */
export function customerFields(c) {
  const ch = c.chart
  const P = ch?.panchang
  const moon = ch?.positions?.Moon?.sign
  const f = [
    ['', c.name],
    ['', c.birthPlace],
    ['குறிப்பு', c.memo],
  ]
  if (P && Number.isInteger(P.nakshatra)) f.push(['நட்சத்திரம்', `${nakName('ta', P.nakshatra)} ${nakName('en', P.nakshatra)}`])
  if (Number.isInteger(moon)) f.push(['ராசி', `${signName('ta', moon)} ${signName('en', moon)} ராசி`])
  if (Number.isInteger(ch?.ascSign)) f.push(['லக்னம்', `${signName('ta', ch.ascSign)} ${signName('en', ch.ascSign)} லக்னம்`])
  for (const n of c.notes || []) f.push([`ஆலோசனை ${n.date || ''}`, [n.label, n.text, n.remedy].filter(Boolean).join(' · ')])
  return f
}

/** Does a customer match every word of the query (or the phone digits)? */
export function customerMatches(c, q) {
  const words = norm(q).trim().split(/\s+/).filter(Boolean)
  if (!words.length) return true
  const t = norm(customerFields(c).map(([, v]) => v).join(' '))
  const kd = digits(q)
  return words.every((w) => t.includes(w)) || (kd.length >= 4 && digits(c.phone).includes(kd))
}

export function searchAll(q, { customers = [], chart, tabs = [] }) {
  const k = norm(q).trim()
  if (!k) return []
  const words = k.split(/\s+/)
  const hit = (s) => { const t = norm(s); return words.every((w) => t.includes(w)) }
  const out = []
  const kd = digits(k)
  for (const c of customers) {
    const fields = customerFields(c)
    const all = fields.map(([, v]) => v).join(' ')
    if (!(hit(all) || (kd.length >= 4 && digits(c.phone).includes(kd)))) continue
    const why = fields.find(([lab, v]) => lab && words.some((w) => norm(v).includes(w)))
    const nameHit = hit(c.name)
    out.push({ kind: 'cust', id: c.id, c, score: nameHit ? 0 : 2, title: c.name, sub: why ? `${why[0]}: ${String(why[1]).slice(0, 90)}` : [c.dob, c.birthPlace].filter(Boolean).join(' • ') })
  }
  for (const [id, label, show, , note] of SECTIONS) {
    if (!hit(`${label[0]} ${label[1]} ${note || ''}`)) continue
    out.push({ kind: 'sec', id, score: 1, title: label[0], sub: note || label[1], off: !chart || !show(chart) })
  }
  for (const [id, label] of tabs) if (hit(label)) out.push({ kind: 'tab', id, score: 1, title: label, sub: 'பக்கம்' })
  return out.sort((a, b) => a.score - b.score).slice(0, 40)
}

const ICON = { cust: '👤', sec: '📖', tab: '🗂' }

export default function GlobalSearch({ customers, chart, tabs, onCustomer, onSection, onTab }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [cur, setCur] = useState(0)
  const input = useRef(null)
  // Grouped in display order, so the arrow keys move down the list as shown.
  const res = useMemo(() => {
    const r = open ? searchAll(q, { customers, chart, tabs }) : []
    return ['cust', 'sec', 'tab'].flatMap((g) => r.filter((x) => x.kind === g))
  }, [open, q, customers, chart, tabs])

  useEffect(() => {
    const onKey = (e) => {
      const t = e.target
      const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing && !document.querySelector('.sec-stack.open'))) { e.preventDefault(); setOpen(true) }
    }
    const onOpen = () => setOpen(true)
    window.addEventListener('keydown', onKey)
    window.addEventListener('astro:search', onOpen)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('astro:search', onOpen) }
  }, [])
  useEffect(() => { if (open) setTimeout(() => input.current?.focus(), 30) }, [open])
  useEffect(() => setCur(0), [q])

  const close = () => { setOpen(false); setQ('') }
  const pick = (r) => {
    if (!r || r.off) return
    close()
    if (r.kind === 'cust') onCustomer(r.c)
    else if (r.kind === 'sec') onSection(r.id)
    else onTab(r.id)
  }
  const onKeyDown = (e) => {
    if (e.key === 'Escape') close()
    else if (e.key === 'ArrowDown') { e.preventDefault(); setCur((i) => Math.min(i + 1, res.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setCur((i) => Math.max(i - 1, 0)) }
    else if (e.key === 'Enter') { e.preventDefault(); pick(res[cur]) }
  }

  if (!open) return null
  const groups = [['cust', 'வாடிக்கையாளர்கள்'], ['sec', 'ஜாதகப் பகுதிகள்'], ['tab', 'பக்கங்கள்']]
  let idx = -1
  return (
    <div className="gs-back" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="gs" role="dialog" aria-modal="true" aria-label="தேடல்">
        <div className="gs-bar">
          <span aria-hidden="true">🔍</span>
          <input ref={input} type="search" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKeyDown}
            placeholder="பெயர், கைபேசி, நட்சத்திரம், ராசி, பிரச்சனை, பகுதி…" aria-label="தேடு" aria-controls="gs-list" />
          <button type="button" className="gs-x" onClick={close} aria-label="மூடு">✕</button>
        </div>
        <div id="gs-list" className="gs-list" role="listbox">
          {!q.trim() && (
            <p className="gs-tip">எ.கா. <b>பரணி</b> (அந்த நட்சத்திரக்காரர்கள்), <b>திருமணம்</b> (அந்தப் பிரச்சனைக்கு வந்தவர்கள் + தொடர்புள்ள பகுதிகள்), <b>தசா</b>, ஒரு கைபேசி எண்ணின் கடைசி 4 இலக்கம். Keyboard: <kbd>/</kbd> அல்லது <kbd>Ctrl K</kbd>.</p>
          )}
          {q.trim() && !res.length && <p className="gs-tip">பொருந்துவது எதுவும் இல்லை.</p>}
          {groups.map(([g, title]) => {
            const items = res.filter((r) => r.kind === g)
            if (!items.length) return null
            return (
              <div key={g} className="gs-group">
                <h4>{title} <small>{items.length}</small></h4>
                {items.map((r) => {
                  idx += 1
                  const i = idx
                  return (
                    <button key={r.kind + r.id} type="button" role="option" aria-selected={i === cur} disabled={r.off}
                      className={`gs-item${i === cur ? ' cur' : ''}`} onMouseEnter={() => setCur(i)} onClick={() => pick(r)}>
                      <span className="gs-ic" aria-hidden="true">{ICON[r.kind]}</span>
                      <span className="gs-t"><b>{r.title}</b><small>{r.off ? (chart ? 'இந்த ஜாதகத்துக்குப் பொருந்தாது' : 'முதலில் ஜாதகம் கணிக்கவும்') : r.sub}</small></span>
                    </button>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
