import { useEffect, useState } from 'react'
import { addDays, dayLabel, enableNotifications, loadReminders, notifyDue, notifySupported, remindersIcs, todayYmd } from '../lib/reminders.js'

// 🔔 Home-screen reminder: today's / tomorrow's tarpanam day as a banner, the next few days,
// a switch for phone notifications and a calendar file for the whole year.
export default function RemindersCard({ notify }) {
  const [list, setList] = useState(null)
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
  return (
    <div className="rem-card" id="reminders">
      <h3>🔔 என் நினைவூட்டல் – தர்ப்பண நாட்கள்</h3>
      {!list ? <p className="muted">கணக்கிடுகிறது…</p> : (
        <>
          {now.map((x) => <div key={x.kind} className="rem-banner today"><b>இன்று: {x.title}</b><small>{x.time}</small></div>)}
          {next.map((x) => <div key={x.kind} className="rem-banner tom"><b>நாளை: {x.title}</b><small>{x.time}</small></div>)}
          {!now.length && !next.length && <p className="rem-none">இன்றும் நாளையும் தர்ப்பண நாள் இல்லை.</p>}
          <ul className="rem-list">{soon.map((x) => <li key={x.date + x.kind}><b>{dayLabel(x.date)}</b> {x.title}<small>{x.time}</small></li>)}</ul>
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
        </>
      )}
    </div>
  )
}
