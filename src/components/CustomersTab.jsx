import { useMemo, useState } from 'react'
import { nakName, signName } from '../lib/i18n.js'
import { PROBLEMS } from '../lib/problemSolver.js'
import { PN } from '../lib/quickReading.js'
import { uid } from '../lib/storage.js'

// வாடிக்கையாளர் பதிவேடு: every customer with phone, family links and a timeline of consultations
// (problem, what was said, remedy given, follow-up date). The top list shows who to contact today:
// follow-ups that are due, birthdays this week and bhukti changes within a month.

const DAY = 86400000
const isoDay = (t = Date.now()) => {
  const d = new Date(t)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const fmt = (iso) => (iso ? new Date(`${iso}T12:00:00`).toLocaleDateString('ta-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '')
const digits = (p) => (p || '').replace(/\D/g, '').slice(-10)
const wa = (phone, text) => `https://wa.me/${digits(phone).length === 10 ? `91${digits(phone)}` : ''}?text=${encodeURIComponent(text)}`

/** Days from today to the next birthday (0 = today), from a YYYY-MM-DD date. */
function daysToBirthday(dob) {
  const m = /^\d{4}-(\d{2})-(\d{2})$/.exec(dob || '')
  if (!m) return null
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  let b = new Date(now.getFullYear(), +m[1] - 1, +m[2])
  if (b < today) b = new Date(now.getFullYear() + 1, +m[1] - 1, +m[2])
  return Math.round((b - today) / DAY)
}

/** The next bhukti that starts within `days` days, from the saved chart. */
function nextBhukti(chart, days = 30) {
  const t = Date.now()
  for (const d of chart?.dasa?.dasas || []) {
    for (const b of d.bhuktis) {
      const s = Date.parse(b.start)
      if (s > t && s - t <= days * DAY) return { dasa: d.lord, bhukti: b.lord, start: b.start }
    }
  }
  return null
}

const pendingNotes = (c, today = isoDay()) => (c.notes || []).filter((n) => n.followUp && !n.done && n.followUp <= today)

/** Things to do today, across all customers. */
export function agenda(customers) {
  const today = isoDay()
  const out = []
  for (const c of customers) {
    pendingNotes(c, today).forEach((n) => out.push({
      kind: 'follow', c, n, when: n.followUp,
      text: `${n.label || 'ஆலோசனை'} – follow-up${n.followUp < today ? ` (${fmt(n.followUp)} முதல் நிலுவையில்)` : ''}`,
      msg: `வணக்கம் ${c.name}, ${fmt(n.date)} அன்று ${n.label ? n.label.replace(/^\S+\s/, '') : 'உங்கள் ஜாதகம்'} பற்றிப் பேசினோம். சொன்ன பரிகாரங்களைச் செய்தீர்களா? இப்போது எப்படி இருக்கிறது? ஏதேனும் சந்தேகம் இருந்தால் தயங்காமல் கேளுங்கள். 🙏`,
    }))
    const bd = daysToBirthday(c.dob)
    if (bd !== null && bd <= 7) out.push({
      kind: 'birthday', c, when: isoDay(Date.now() + bd * DAY),
      text: bd === 0 ? 'இன்று பிறந்தநாள் 🎂' : `${bd} நாளில் பிறந்தநாள் 🎂`,
      msg: `இனிய பிறந்தநாள் நல்வாழ்த்துகள் ${c.name}! 🎂 இந்த ஆண்டு உங்களுக்கு எல்லா நலன்களும் கிடைக்க இறைவனைப் பிரார்த்திக்கிறேன். 🙏`,
    })
    const nb = nextBhukti(c.chart)
    if (nb) out.push({
      kind: 'bhukti', c, when: nb.start.slice(0, 10),
      text: `${fmt(nb.start.slice(0, 10))} முதல் ${PN[nb.dasa]} தசை – ${PN[nb.bhukti]} புத்தி தொடக்கம்`,
      msg: `வணக்கம் ${c.name}, ${fmt(nb.start.slice(0, 10))} முதல் உங்களுக்கு ${PN[nb.bhukti]} புத்தி தொடங்குகிறது. இந்தக் காலம் எப்படி இருக்கும், என்ன கவனிக்க வேண்டும் என்று ஒருமுறை ஜாதகம் பார்த்துக்கொள்ளலாம். 🙏`,
    })
  }
  return out.sort((a, b) => (a.kind === 'follow' ? -1 : 0) - (b.kind === 'follow' ? -1 : 0) || a.when.localeCompare(b.when))
}

/** Count for the side-menu badge: due follow-ups and birthdays today. */
export const dueCount = (customers) => customers.reduce((n, c) => n + pendingNotes(c).length + (daysToBirthday(c.dob) === 0 ? 1 : 0), 0)

const KIND_ICON = { follow: '📞', birthday: '🎂', bhukti: '🔄' }

function NoteForm({ onAdd }) {
  const blank = { date: isoDay(), problem: '', text: '', remedy: '', followUp: isoDay(Date.now() + 21 * DAY) }
  const [v, setV] = useState(blank)
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value })
  const submit = (e) => {
    e.preventDefault()
    if (!v.text.trim() && !v.problem) return
    const p = PROBLEMS.find((x) => x.id === v.problem)
    onAdd({ ...v, label: p ? `${p.icon} ${p.label}` : '', text: v.text.trim(), remedy: v.remedy.trim(), followUp: v.followUp || null })
    setV(blank)
  }
  return (
    <form className="note-form" onSubmit={submit}>
      <label>தேதி <input type="date" value={v.date} onChange={set('date')} /></label>
      <label>பிரச்சனை
        <select value={v.problem} onChange={set('problem')}>
          <option value="">— பொது —</option>
          {PROBLEMS.map((p) => <option key={p.id} value={p.id}>{p.icon} {p.label}</option>)}
        </select>
      </label>
      <label className="wide">என்ன பேசினோம் / சொன்ன பலன் <textarea rows="2" value={v.text} onChange={set('text')} /></label>
      <label className="wide">கொடுத்த பரிகாரம் <input value={v.remedy} onChange={set('remedy')} /></label>
      <label>Follow-up தேதி <input type="date" value={v.followUp} onChange={set('followUp')} /></label>
      <button type="submit" className="primary">+ பதிவு சேர்</button>
    </form>
  )
}

function CustomerCard({ c, all, open, onToggle, onLoad, onDelete, onUpdate }) {
  const [rel, setRel] = useState({ id: '', rel: '' })
  const P = c.chart?.panchang
  const star = P ? `${nakName('ta', P.nakshatra)}${Number.isInteger(c.chart.positions?.Moon?.sign) ? ` • ${signName('ta', c.chart.positions.Moon.sign)} ராசி` : ''}` : ''
  const notes = c.notes || []
  const due = pendingNotes(c).length
  const family = [
    ...(c.family || []).map((f) => ({ ...f, other: all.find((x) => x.id === f.id) })),
    ...all.filter((x) => x.id !== c.id && (x.family || []).some((f) => f.id === c.id)).map((x) => ({ id: x.id, rel: (x.family.find((f) => f.id === c.id).rel || '') + ' (அவர் பக்கம்)', other: x })),
  ].filter((f) => f.other)
  const up = (fn) => onUpdate(c.id, fn)

  return (
    <div className={`cust${open ? ' open' : ''}`}>
      <div className="cust-head">
        <button type="button" className="cust-name" onClick={onToggle} aria-expanded={open}>
          <b>{c.name}</b>
          <small>{[c.dob && fmt(c.dob), c.time, star].filter(Boolean).join(' • ')}</small>
          <small>{notes.length ? `${notes.length} ஆலோசனை • கடைசி: ${fmt(notes[0].date)}` : 'ஆலோசனைப் பதிவு இல்லை'}{c.phone ? ` • 📱 ${c.phone}` : ''}</small>
        </button>
        {due > 0 && <span className="cust-due">{due} follow-up</span>}
        <div className="actions">
          <button type="button" onClick={() => onLoad(c)}>ஜாதகம் திற</button>
          {c.phone && <a className="button wa" href={wa(c.phone, `வணக்கம் ${c.name}, `)} target="_blank" rel="noreferrer">WhatsApp</a>}
        </div>
      </div>
      {open && (
        <div className="cust-body">
          <div className="cust-fields">
            <label>📱 கைபேசி <input inputMode="tel" defaultValue={c.phone || ''} onBlur={(e) => e.target.value !== (c.phone || '') && up((x) => ({ ...x, phone: e.target.value.trim() }))} placeholder="98xxxxxxxx" /></label>
            <label className="wide">குறிப்பு <input defaultValue={c.memo || ''} onBlur={(e) => e.target.value !== (c.memo || '') && up((x) => ({ ...x, memo: e.target.value }))} placeholder="எ.கா. மகள் திருமணம் பற்றி கவலை; வியாழன் மட்டும் வர முடியும்" /></label>
          </div>

          <h4>👨‍👩‍👧 குடும்பம்</h4>
          {family.length > 0 && (
            <ul className="cust-family">
              {family.map((f) => (
                <li key={f.id + f.rel}>
                  <button type="button" className="linkish" onClick={() => onLoad(f.other)}>{f.other.name}</button> {f.rel && <small>– {f.rel}</small>}
                  {(c.family || []).some((x) => x.id === f.id) && <button type="button" className="x" aria-label="நீக்கு" onClick={() => up((x) => ({ ...x, family: x.family.filter((y) => y.id !== f.id) }))}>×</button>}
                </li>
              ))}
            </ul>
          )}
          {all.length > 1 && (
            <div className="cust-link">
              <select value={rel.id} onChange={(e) => setRel({ ...rel, id: e.target.value })} aria-label="குடும்ப உறுப்பினர்">
                <option value="">குடும்ப உறுப்பினரை இணை…</option>
                {all.filter((x) => x.id !== c.id && !family.some((f) => f.id === x.id)).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </select>
              <input value={rel.rel} onChange={(e) => setRel({ ...rel, rel: e.target.value })} placeholder="உறவு (எ.கா. மனைவி, மகன்)" aria-label="உறவு" />
              <button type="button" disabled={!rel.id} onClick={() => { up((x) => ({ ...x, family: [...(x.family || []), { id: rel.id, rel: rel.rel.trim() }] })); setRel({ id: '', rel: '' }) }}>இணை</button>
            </div>
          )}

          <h4>🗂 ஆலோசனைப் பதிவுகள்</h4>
          <NoteForm onAdd={(n) => up((x) => ({ ...x, notes: [{ id: uid(), done: false, ...n }, ...(x.notes || [])].sort((a, b) => b.date.localeCompare(a.date)) }))} />
          {notes.length > 0 && (
            <ol className="timeline">
              {notes.map((n) => (
                <li key={n.id}>
                  <div className="tl-date">{fmt(n.date)}</div>
                  <div className="tl-body">
                    {n.label && <b>{n.label}</b>}
                    {n.text && <p>{n.text}</p>}
                    {n.remedy && <p className="tl-remedy">🙏 {n.remedy}</p>}
                    {n.followUp && (
                      <label className={`tl-follow${n.done ? ' done' : n.followUp <= isoDay() ? ' due' : ''}`}>
                        <input type="checkbox" checked={!!n.done} onChange={() => up((x) => ({ ...x, notes: x.notes.map((y) => (y.id === n.id ? { ...y, done: !y.done } : y)) }))} />
                        Follow-up {fmt(n.followUp)} {n.done ? '– முடிந்தது' : ''}
                      </label>
                    )}
                  </div>
                  <button type="button" className="x" aria-label="பதிவை நீக்கு" onClick={() => confirm('இந்தப் பதிவை நீக்கவா?') && up((x) => ({ ...x, notes: x.notes.filter((y) => y.id !== n.id) }))}>×</button>
                </li>
              ))}
            </ol>
          )}
          <div className="cust-foot">
            <span className="muted">பதிவு செய்தது: {c.created ? fmt(c.created.slice(0, 10)) : '-'}</span>
            <button type="button" className="danger" onClick={() => onDelete(c.id)}>வாடிக்கையாளரை நீக்கு</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function CustomersTab({ hidden, customers, onLoad, onDelete, onUpdate }) {
  const [q, setQ] = useState('')
  const [openId, setOpenId] = useState(null)
  const todo = useMemo(() => agenda(customers), [customers])
  const list = useMemo(() => {
    const k = q.trim().toLowerCase()
    if (!k) return customers
    return customers.filter((c) => c.name.toLowerCase().includes(k) || digits(c.phone).includes(k.replace(/\D/g, '') || '§') || (c.memo || '').toLowerCase().includes(k))
  }, [customers, q])
  const visits = customers.reduce((n, c) => n + (c.notes?.length || 0), 0)
  const repeat = customers.filter((c) => (c.notes?.length || 0) > 1).length

  return (
    <section id="customers" className={`tab${hidden ? ' hidden' : ''}`}>
      <article>
        <h2>வாடிக்கையாளர் பதிவேடு</h2>
        <div className="crm-stats">
          <span><b>{customers.length}</b><small>வாடிக்கையாளர்கள்</small></span>
          <span><b>{visits}</b><small>ஆலோசனைகள்</small></span>
          <span><b>{repeat}</b><small>மீண்டும் வந்தவர்கள்</small></span>
          <span><b>{todo.filter((x) => x.kind === 'follow').length}</b><small>follow-up நிலுவை</small></span>
        </div>

        {todo.length > 0 && (
          <div className="crm-today">
            <h3>📌 இன்று கவனிக்க வேண்டியவை</h3>
            <ul>
              {todo.slice(0, 30).map((x, i) => (
                <li key={x.kind + x.c.id + (x.n?.id || '') + i} className={`kind-${x.kind}`}>
                  <span className="k-icon" aria-hidden="true">{KIND_ICON[x.kind]}</span>
                  <span className="k-text"><button type="button" className="linkish" onClick={() => setOpenId(x.c.id)}>{x.c.name}</button> – {x.text}</span>
                  <span className="k-act">
                    <a className="button wa" href={wa(x.c.phone, x.msg)} target="_blank" rel="noreferrer">{x.c.phone ? 'WhatsApp' : 'செய்தி'}</a>
                    {x.kind === 'follow' && <button type="button" onClick={() => onUpdate(x.c.id, (c) => ({ ...c, notes: c.notes.map((y) => (y.id === x.n.id ? { ...y, done: true } : y)) }))}>✓ முடிந்தது</button>}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <input className="crm-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="🔍 பெயர் / கைபேசி / குறிப்பு தேடு" aria-label="தேடு" />
        {list.length ? list.map((c) => (
          <CustomerCard key={c.id} c={c} all={customers} open={openId === c.id} onToggle={() => setOpenId(openId === c.id ? null : c.id)} onLoad={onLoad} onDelete={onDelete} onUpdate={onUpdate} />
        )) : <p className="muted">{customers.length ? 'பொருந்தும் வாடிக்கையாளர் இல்லை.' : 'இன்னும் வாடிக்கையாளர் இல்லை. ஜாதகம் கணித்து "Save" அல்லது "பிரச்சனை → தீர்வு" பகுதியில் "பதிவேட்டில் சேர்" அழுத்தினால் இங்கே வரும்.'}</p>}
        <p className="q-tip">தரவு இந்த browser-இல் மட்டுமே சேமிக்கப்படுகிறது. வாரம் ஒருமுறை பக்க மெனுவில் உள்ள "⬇ Backup" எடுத்து வைக்கவும்.</p>
      </article>
    </section>
  )
}

