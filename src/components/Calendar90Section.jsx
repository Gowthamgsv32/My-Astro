import { useEffect, useMemo, useState } from 'react'
import { calendar90, calendarText } from '../lib/calendar90.js'
import { CHENNAI, readLoc } from '../lib/keyDates.js'
import { nakshatras, signs } from '../lib/astro.js'
import { TAMIL_MONTHS } from '../lib/tables.js'

// 📆 90 நாள் நாள்காட்டி – a month grid coloured by the person's day quality; tap a day for why.
const WD = ['ஞா', 'தி', 'செ', 'பு', 'வி', 'வெ', 'ச']
const WD_LONG = ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி']
const MONTH = ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்']
const TONE = { good: 'நல்ல நாள்', mid: 'சாதாரணம்', warn: 'கவனம்', bad: 'சந்திராஷ்டமம்' }
// Short star names for the day cells (a plain slice would cut Tamil letters in half).
const NAK_SHORT = ['அசுவி', 'பரணி', 'கார்த்', 'ரோகி', 'மிரு', 'திரு', 'புனர்', 'பூசம்', 'ஆயி', 'மகம்', 'பூரம்', 'உத்ரம்', 'அஸ்த', 'சித்', 'சுவா', 'விசா', 'அனு', 'கேட்டை', 'மூலம்', 'பூரா', 'உத்ரா', 'ஓணம்', 'அவி', 'சதயம்', 'பூரட்', 'உத்ரட்', 'ரேவதி']
const dmy = (d) => d.split('-').reverse().join('-')
const FILTERS = [['', 'எல்லா நிகழ்வுகளும்'], ['dasa', 'தசா / புத்தி / அந்தரம்'], ['transit', 'கிரகப் பெயர்ச்சி'], ['bday', 'நட்சத்திர நாள் / பிறந்தநாள்'], ['moon', 'அமாவாசை / பௌர்ணமி']]

export default function Calendar90Section({ chart, name }) {
  const [cal, setCal] = useState(null)
  const [err, setErr] = useState(false)
  const [sel, setSel] = useState(null)
  const [kind, setKind] = useState('')
  const [copied, setCopied] = useState(false)
  const loc = useMemo(() => readLoc() || CHENNAI, [])
  useEffect(() => {
    let live = true
    setCal(null)
    calendar90(chart, loc).then((c) => { if (live) { setCal(c); setSel(c?.days[0]?.date || null) } }).catch(() => live && setErr(true))
    return () => { live = false }
  }, [chart, loc])

  const months = useMemo(() => {
    if (!cal) return []
    const out = []
    for (const d of cal.days) {
      const k = d.date.slice(0, 7)
      let m = out[out.length - 1]
      if (!m || m.key !== k) { m = { key: k, days: [] }; out.push(m) }
      m.days.push(d)
    }
    return out
  }, [cal])

  if (err) return <section id="sec-cal" className="result-block cal90"><h2 className="result-title">📆 90 நாள் நாள்காட்டி</h2><p className="hint">கணக்கிட முடியவில்லை. பக்கத்தை மீண்டும் திறந்து பாருங்கள்.</p></section>
  const day = cal?.days.find((d) => d.date === sel)
  const count = (t) => cal?.days.filter((d) => d.tone === t).length || 0
  const evList = (cal?.events || []).filter((e) => e.kind !== 'moon' || kind === 'moon').filter((e) => (kind ? e.kind === kind : e.kind !== 'bday' || /பிறந்தநாள்/.test(e.text)))
  // Tapping a day shows its details just below the calendar: bring that into view.
  const pickDay = (d) => {
    setSel(d)
    setTimeout(() => document.querySelector('#sec-cal .cal-detail')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50)
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(calendarText(name, cal)); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { /* blocked */ }
  }

  return (
    <section id="sec-cal" className="result-block cal90">
      <h2 className="result-title">📆 90 நாள் நாள்காட்டி</h2>
      <p className="hint">
        ஜென்ம நட்சத்திரம் <b>{cal ? nakshatras[cal.natal.nak] : '…'}</b>, ராசி <b>{cal ? signs[cal.natal.sign] : '…'}</b> – ஒவ்வொரு நாளும் சூரிய உதய நேர நட்சத்திரத்தின் தாரா பலம் + சந்திர பலம் ({loc.label || 'உங்கள் ஊர்'} உதயம்).
      </p>
      {!cal ? <p className="hint"><span className="tab-spin" /> 90 நாள் கணக்கிடுகிறது…</p> : (
        <>
          <div className="cal-legend">
            <span className="t-good"><i />நல்ல நாள் <b>{count('good')}</b></span>
            <span className="t-mid"><i />சாதாரணம் <b>{count('mid')}</b></span>
            <span className="t-warn"><i />கவனம் <b>{count('warn')}</b></span>
            <span className="t-bad"><i />சந்திராஷ்டமம் <b>{count('bad')}</b></span>
            <span className="t-ev"><i />• = நிகழ்வு உண்டு</span>
          </div>
          {months.map((m) => {
            const [y, mo] = m.key.split('-').map(Number)
            const lead = new Date(Date.UTC(y, mo - 1, +m.days[0].date.slice(8))).getUTCDay()
            return (
              <div key={m.key} className="cal-month">
                <h3>{MONTH[mo - 1]} {y}</h3>
                <div className="cal-grid" role="grid">
                  {WD.map((w) => <span key={w} className="cal-wd" aria-hidden="true">{w}</span>)}
                  {Array.from({ length: lead }, (_, i) => <span key={'e' + i} />)}
                  {m.days.map((d) => (
                    <button key={d.date} type="button" className={`cal-day t-${d.tone}${d.date === sel ? ' sel' : ''}${d.events.length ? ' has-ev' : ''}`}
                      onClick={() => pickDay(d.date)} aria-pressed={d.date === sel}
                      aria-label={`${dmy(d.date)} ${WD_LONG[d.weekday]} – ${TONE[d.tone]}${d.events.length ? `, ${d.events.length} நிகழ்வு` : ''}`}>
                      <b>{+d.date.slice(8)}</b>
                      <small>{NAK_SHORT[d.nak]}</small>
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
          {day && (
            <div className={`cal-detail t-${day.tone}`} aria-live="polite">
              <h4>{dmy(day.date)} · {WD_LONG[day.weekday]} · {TAMIL_MONTHS[day.tamilMonth]?.[0]} {day.tamilDay} <span className="cal-tag">{TONE[day.tone]}</span></h4>
              <p>நட்சத்திரம்: <b>{day.star}</b>{day.later && <> → பின்னர் <b>{day.later}</b></>} · {day.taraName} · சந்திரன் {signs[day.moonSign]} (ராசிக்கு {day.moonHouse})</p>
              <ul>{day.why.map((w) => <li key={w}>{w}</li>)}</ul>
              {day.events.length > 0 && <ul className="cal-ev">{day.events.map((e, i) => <li key={i} className={`t-${e.tone}`}>{e.text}</li>)}</ul>}
            </div>
          )}
          <h3 className="cal-h">முக்கிய நிகழ்வுகள்</h3>
          <div className="kd-filter">{FILTERS.map(([k, l]) => <button key={k || 'all'} type="button" className={kind === k ? 'on' : ''} onClick={() => setKind(k)}>{l}</button>)}</div>
          {evList.length ? (
            <ul className="kd-list cal-events">
              {evList.map((e, i) => <li key={i} className={`t-${e.tone === 'good' ? 'g' : e.tone === 'warn' ? 'b' : 'n'}`}><b><button type="button" className="linkish" onClick={() => pickDay(e.date)}>{dmy(e.date)}</button></b><span>{e.text}</span></li>)}
            </ul>
          ) : <p className="hint">இந்த 90 நாளில் இந்த வகை நிகழ்வு இல்லை.</p>}
          <button type="button" className="secondary" onClick={copy}>{copied ? 'Copy ஆனது ✓' : '📋 வாடிக்கையாளருக்கு Copy (நல்ல நாட்கள் + சந்திராஷ்டமம்)'}</button>
          <p className="hint">தாரா பலம் (சம்பத்து, ஷேம, சாதக, மைத்ர, பரம மைத்ர = நல்லது; விபத்து, பிரத்யக், வதை = கவனம்) + சந்திரன் ஜென்ம ராசிக்கு 1, 3, 6, 7, 10, 11-ல் = சந்திர பலம். இரண்டும் இருந்தால் "நல்ல நாள்". முகூர்த்தத்துக்கு பஞ்சாங்கம் பக்கத்தில் உள்ள முகூர்த்தம் கருவியையும் பாருங்கள்.</p>
        </>
      )}
    </section>
  )
}
