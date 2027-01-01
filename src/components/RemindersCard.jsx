import { Suspense, lazy, useEffect, useState } from 'react'
import { addDays, dayLabel, enableNotifications, loadReminders, notifyDue, notifySupported, remindersIcs, todayYmd } from '../lib/reminders.js'

const SankalpamPanel = lazy(() => import('./SankalpamPanel.jsx'))
const ANY_KINDS = [['amavasai', 'அமாவாசை'], ['month', 'மாதப் பிறப்பு'], ['vyatipata', 'வியதீபாதம்'], ['vaidhriti', 'வைதிருதி'], ['mahalaya', 'மஹாளய பக்ஷம்'], ['grahanam', 'கிரகணம்'], ['yama', 'யம தர்ப்பணம்'], ['bhishma', 'பீஷ்மாஷ்டமி']]

// 🔔 Home-screen reminder: today's / tomorrow's tarpanam day as a banner, the next few days,
// a switch for phone notifications and a calendar file for the whole year.
export default function RemindersCard({ notify }) {
  const [list, setList] = useState(null)
  const [open, setOpen] = useState(null)
  const [anyDate, setAnyDate] = useState('')
  const [anyKind, setAnyKind] = useState('amavasai')
  const [perm, setPerm] = useState(notifySupported() ? Notification.permission : 'unsupported')
  useEffect(() => {
    let live = true
    const run = () => loadReminders().then((l) => { if (!live) return; setList(l); notifyDue(l) }).catch(() => live && setList([]))
    const id = setTimeout(run, 800)
    return () => { live = false; clearTimeout(id) }
  }, [])
  const today = todayYmd(), tom = addDays(today, 1)
  const now = list?.filter((x) => x.date === today) || []
  const next = list?.filter((x) => x.date === tom) || []
  const soon = list?.filter((x) => x.date > tom).slice(0, 4) || []
  const turnOn = async () => {
    const r = await enableNotifications()
    setPerm(r)
    if (r === 'granted') { notify?.('🔔 நினைவூட்டல் ஆன் ஆனது'); notifyDue(list || []) } else if (r === 'denied') notify?.('Browser அனுமதி மறுக்கப்பட்டது – site settings-ல் Notifications-ஐ Allow செய்யவும்', true)
  }
  const ics = () => {
    const url = URL.createObjectURL(new Blob([remindersIcs(list)], { type: 'text/calendar' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: 'tarpanam-days.ics' })
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000)
  }
  const daysTo = (d) => Math.round((Date.parse(d + 'T12:00:00+05:30') - Date.parse(today + 'T12:00:00+05:30')) / 864e5)
  const skp = (x) => <button type="button" className="rem-skp" onClick={() => setOpen(open === x ? null : x)}>📜 சங்கல்பம்</button>
  const openAny = () => {
    if (!anyDate) return
    const hit = list?.find((x) => x.date === anyDate && x.kind === anyKind)
    setOpen(hit || { kind: anyKind, date: anyDate, title: ANY_KINDS.find((k) => k[0] === anyKind)[1] + ' – தர்ப்பணம்' })
  }
  return (
    <div className="rem-card" id="reminders">
      <h3>🔔 தர்ப்பண நினைவூட்டல்</h3>
      {!list ? <p className="muted">கணக்கிடுகிறது…</p> : (
        <>
          {now.map((x) => <div key={x.kind} className="rem-banner today"><b>இன்று: {x.title}</b><small>{x.time}</small>{skp(x)}</div>)}
          {next.map((x) => <div key={x.kind} className="rem-banner tom"><b>நாளை: {x.title}</b><small>{x.time}</small>{skp(x)}</div>)}
          {!now.length && !next.length && soon[0] && (
            <div className={'rem-next' + (soon[0].big ? ' big' : '')}>
              <span className="rem-in">{daysTo(soon[0].date)}<small>நாளில்</small></span>
              <span className="rem-what"><b>{soon[0].title.replace(' – தர்ப்பணம்', '')}</b><small>{dayLabel(soon[0].date)} · தர்ப்பணம்</small></span>
              {skp(soon[0])}
            </div>
          )}
          {open && <Suspense fallback={<p className="muted">…</p>}><SankalpamPanel item={open} onClose={() => setOpen(null)} notify={notify} /></Suspense>}
          <details className="rem-more">
            <summary>அடுத்த நாட்கள் · சங்கல்பம் · Notification</summary>
          <ul className="rem-list">{soon.slice(now.length || next.length ? 0 : 1).map((x) => <li key={x.date + x.kind} className={x.big ? 'big' : undefined}><b>{dayLabel(x.date)}</b><span>{x.title}<small>{x.time}</small></span>{skp(x)}</li>)}</ul>
          <details className="rem-any">
            <summary>📜 வேறு தேதிக்கு சங்கல்பம்</summary>
            <div className="rem-any-row">
              <input type="date" value={anyDate} onChange={(e) => setAnyDate(e.target.value)} aria-label="தேதி" />
              <select value={anyKind} onChange={(e) => setAnyKind(e.target.value)} aria-label="எதற்கு">{ANY_KINDS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
              <button type="button" onClick={openAny} disabled={!anyDate}>காட்டு</button>
            </div>
          </details>
          <details className="rem-all">
            <summary>📅 ஒரு வருடப் பட்டியல் ({list.length} நாட்கள்)</summary>
            <ul className="rem-list">{list.map((x) => <li key={'a' + x.date + x.kind} className={x.big ? 'big' : undefined}><b>{dayLabel(x.date)}</b><span>{x.title}</span>{skp(x)}</li>)}</ul>
          </details>
          <div className="actions">
            {perm === 'granted' ? <span className="pill uttamam">🔔 Notification ஆன்</span> : perm !== 'unsupported' && <button type="button" onClick={turnOn}>🔔 Notification ஆன் செய்</button>}
            <button type="button" onClick={ics}>📅 Calendar-ல் சேர் (1 வருடம்)</button>
          </div>
          <details className="rem-help">
            <summary>எப்படி வேலை செய்யும்?</summary>
            <ul>
              <li><b>App திறக்கும்போது:</b> இன்று / நாளை தர்ப்பண நாள் என்றால் மேலே வண்ணத்தில் தெரியும்; Notification ஆன் செய்திருந்தால் phone notification-உம் வரும்.</li>
              <li><b>App திறக்காவிட்டாலும் நினைவூட்ட (உறுதியான வழி):</b> "Calendar-ல் சேர்" அழுத்தினால் tarpanam-days.ics file வரும். அதைத் திறந்து phone calendar-ல் சேர்த்தால், ஒவ்வொரு தர்ப்பண நாளுக்கும் முந்தைய நாள் மாலை 7 மணிக்கும், அன்று காலை 6 மணிக்கும் alarm வரும். Google Calendar என்றால் கணினியில் calendar.google.com → Settings → Import-ல் இந்த file-ஐச் சேர்க்கவும்.</li>
              <li>App-ஐ home screen-ல் install செய்திருந்தால், சில Android phone-களில் app மூடியிருந்தாலும் notification வரலாம் (phone அனுமதிப்பதைப் பொறுத்தது).</li>
              <li>எல்லாக் கணக்கும் உங்கள் phone-லேயே – எந்த server-க்கும் அனுப்பப்படாது.</li>
            </ul>
          </details>
          </details>
        </>
      )}
    </div>
  )
}
