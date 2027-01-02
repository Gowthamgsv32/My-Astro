// ஆன்லைன் ஆலோசனை: for AstroTalk / Astrolocal chats. 1) screenshot or pasted text of the client's
// details → birth details → chart; 2) paste the client's question → topic → a reply drafted from
// the app's own rules (problemSolver.js), in Tamil and English, ready to copy into the chat.
// OCR and all reading run on this device; only the place name goes to the map search.
import { useEffect, useMemo, useRef, useState } from 'react'
import { names } from '../lib/astro.js'
import { currentPeriod } from '../lib/dasa.js'
import { customerQuestion } from '../lib/kelvi.js'
import { asksWhen, chartLine, detectTopics, parseConsult, solveEnglish } from '../lib/consult.js'
import { problemsFor, solveProblem, solveSummary, solveText } from '../lib/problemSolver.js'
import { ageOf, ym } from '../lib/quickReading.js'
import { birthDateTime, DateSelects, PlaceField, placeFromItem, TimeSelects } from './fields.jsx'
import { ocrImage } from './PhotoImport.jsx'
import { jupiterMonths } from './ProblemSolverSection.jsx'
import SouthIndianChart from './SouthIndianChart.jsx'
import ConsultSession from './ConsultSession.jsx'
import MicButton from './MicButton.jsx'
import ShareCard from './ShareCard.jsx'
import QuickReplies from './QuickReplies.jsx'
import FirstMinute from './FirstMinute.jsx'
import PrashnaCard from './PrashnaCard.jsx'
import Fold from './Fold.jsx'
import ChartPhotoBirth from './ChartPhotoBirth.jsx'

const pad = (n) => String(n).padStart(2, '0')
const MARITAL_TA = { single: 'திருமணம் ஆகவில்லை', married: 'திருமணம் ஆனவர்', separated: 'பிரிந்து வாழ்பவர்', widowed: 'துணையை இழந்தவர்' }

/** Parsed details → birth-form fields (only those found). */
function formPatch(d) {
  const p = {}
  if (d.name) p.name = d.name
  if (d.gender) p.gender = d.gender
  if (d.date) Object.assign(p, { year: String(d.date.y), month: String(d.date.m), day: String(d.date.d) })
  if (d.time) Object.assign(p, { hour: String(d.time.h), minute: String(d.time.m), ampm: d.time.ampm })
  if (d.place) Object.assign(p, { placeText: d.place, place: null })
  return p
}

async function firstPlace(q) {
  const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(q)}`, { headers: { Accept: 'application/json' } })
  if (!r.ok) throw Error('place')
  const [x] = await r.json()
  return x ? placeFromItem({ name: x.display_name, lat: x.lat, lon: x.lon }) : null
}

function CopyBtn({ text, label = '📋 Copy' }) {
  const [ok, setOk] = useState(false)
  const copy = () => navigator.clipboard?.writeText(text).then(() => { setOk(true); setTimeout(() => setOk(false), 1800) }).catch(() => {})
  return <button type="button" onClick={copy}>{ok ? '✓ நகலெடுக்கப்பட்டது' : label}</button>
}

export default function ConsultTab({ hidden, form, setForm, chart, busy, onGenerate, notify, onAddNote, customer, onOpenChart }) {
  const [raw, setRaw] = useState('')
  const [shot, setShot] = useState(null)
  const [reading, setReading] = useState('')
  const [found, setFound] = useState(null)
  const [question, setQuestion] = useState('')
  const [topics, setTopics] = useState([])
  const [history, setHistory] = useState([])
  const [jup, setJup] = useState(null)
  const fileRef = useRef(null)
  const formRef = useRef(form)
  useEffect(() => { formRef.current = form }, [form])
  useEffect(() => () => { if (shot) URL.revokeObjectURL(shot) }, [shot])
  useEffect(() => { let live = true; jupiterMonths().then((m) => live && setJup(m)); return () => { live = false } }, [])

  /** Text of the client's details (from OCR or paste) → form → place → chart. */
  const useDetails = async (text) => {
    const d = parseConsult(text)
    setFound(d)
    if (d.concern && !question.trim()) setQuestion(d.concern)
    if (!d.date && !d.time && !d.place) return notify('பிறந்த விவரம் கண்டுபிடிக்க முடியவில்லை – கீழே நேரடியாக நிரப்பவும்.', true)
    let f = { ...formRef.current, ...formPatch(d) }
    setForm(f)
    if (d.place) {
      setReading('பிறந்த இடம் தேடுகிறது…')
      try {
        const place = await firstPlace(d.place)
        if (place) { f = { ...f, place, placeText: place.name }; setForm(f) }
      } catch { /* the user can search by hand below */ }
      setReading('')
    }
    if (birthDateTime(f) && f.place) { onGenerate(f); notify('விவரங்கள் படிக்கப்பட்டன – ஜாதகம் கணிக்கப்படுகிறது') }
    else notify('சில விவரங்கள் இல்லை – கீழே சரிபார்த்து “ஜாதகம் கணி” அழுத்தவும்.', true)
  }

  const readImage = async (file) => {
    if (!file?.type?.startsWith('image/')) return notify('Screenshot படம் (JPG / PNG) தேர்வு செய்யவும்', true)
    if (shot) URL.revokeObjectURL(shot)
    setShot(URL.createObjectURL(file))
    setReading('OCR தயாராகிறது…')
    try {
      const text = await ocrImage(file, setReading)
      setRaw(text)
      setReading('')
      await useDetails(text)
    } catch {
      setReading('')
      notify('Screenshot படிக்க முடியவில்லை – விவரங்களை copy செய்து paste செய்யவும்.', true)
    }
  }

  // Ctrl+V of a screenshot anywhere on this tab.
  useEffect(() => {
    if (hidden) return undefined
    const onPaste = (e) => {
      const item = [...(e.clipboardData?.items || [])].find((x) => x.type.startsWith('image/'))
      if (item) { e.preventDefault(); readImage(item.getAsFile()) }
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  })

  const list = useMemo(() => (chart ? problemsFor(chart) : []), [chart])
  const likely = useMemo(() => {
    const cp = chart?.dasa ? currentPeriod(chart.dasa) : null
    const q = cp && Number.isInteger(chart.ascSign) ? customerQuestion(chart, { dasaLord: cp.dasa, bhuktiLord: cp.bhukti }) : null
    return new Set([q?.main?.house, q?.sub?.house].filter(Boolean))
  }, [chart])
  useEffect(() => { setTopics(detectTopics(question, { marital: found?.marital })) }, [question, found])
  useEffect(() => { setHistory([]) }, [chart])

  const name = form.name.trim() || chart?.name || ''
  const answer = () => {
    if (!chart) return notify('முதலில் ஜாதகம் கணிக்கவும்', true)
    if (!topics.length) return notify('கேள்வியின் விஷயத்தைக் கீழே தேர்வு செய்யவும்', true)
    const items = topics.map((id) => solveProblem(chart, id, { jupiter: jup })).filter(Boolean)
    setHistory((h) => [{ id: Date.now(), q: question.trim(), when: asksWhen(question), items }, ...h])
  }
  const toggle = (id) => setTopics((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id]))

  const age = chart ? ageOf(chart) : undefined
  const cp = chart?.dasa ? currentPeriod(chart.dasa) : null
  const bEnd = cp && chart.dasa.dasas.find((d) => d.lord === cp.dasa && Date.parse(d.start) <= Date.now() && Date.now() < Date.parse(d.end))?.bhuktis.find((b) => b.lord === cp.bhukti)?.end

  return (
    <section id="consult" className={`tab consult${hidden ? ' hidden' : ''}`}>
      <ConsultSession name={form.name.trim() || chart?.name || ''} chart={chart} history={history} notify={notify} />
      <QuickReplies name={form.name.trim() || chart?.name || ''} notify={notify} />
      <Fold className="birth-card consult-card pr-wrap" id="cs-chart-photo" summary={<>📷 கட்டப் படத்திலிருந்து பிறந்த விவரம் <small>– தேதி / நேரம் தெரியாதவர்களுக்கு</small></>}><ChartPhotoBirth form={form} setForm={setForm} onGenerate={onGenerate} notify={notify} /></Fold>
      <Fold className="birth-card consult-card pr-wrap" id="prashna" summary={<>🔢 ப்ரஸ்னம் <small>– பிறந்த நேரம் தெரியாதவர்களுக்கு (எண் 1–108 / கேள்வி நேரம்)</small></>}><PrashnaCard notify={notify} /></Fold>
      <div className="birth-card consult-card">
        <h2 className="birth-title"><span aria-hidden="true">💬</span> ஆன்லைன் ஆலோசனை <small>AstroTalk / Astrolocal</small></h2>
        <p className="birth-sub">① வாடிக்கையாளர் விவரத்தின் screenshot-ஐக் கொடுக்கவும் (அல்லது Ctrl+V) – ஜாதகம் தானாகக் கணிக்கப்படும். ② அவர் கேட்ட கேள்வியை paste செய்தால் பதில் தயார். படம் இந்தச் சாதனத்திலேயே படிக்கப்படுகிறது; வெளியே அனுப்பப்படுவதில்லை.</p>
        <div className="consult-in">
          <button type="button" className="primary" onClick={() => fileRef.current?.click()} disabled={!!reading}>📷 Screenshot தேர்வு</button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { readImage(e.target.files[0]); e.target.value = '' }} />
          <span className="hint">அல்லது chat-ல் உள்ள விவரங்களை copy செய்து கீழே paste செய்யவும்:</span>
        </div>
        <textarea className="consult-raw" rows={4} value={raw} onChange={(e) => setRaw(e.target.value)} placeholder={'Name: Priya\nGender: Female\nDOB: 15-June-1995\nTOB: 06:45 AM\nPOB: Dharmapuri, Tamil Nadu'} />
        <div className="consult-in">
          <button type="button" onClick={() => useDetails(raw)} disabled={!raw.trim() || !!reading}>🔍 விவரங்களைப் படி</button>
          {reading && <span className="hint"><span className="spinner" aria-hidden="true" /> {reading}</span>}
        </div>
        {shot && <img className="consult-shot" src={shot} alt="பதிவேற்றிய screenshot" />}
        {found && (
          <p className="q-tip">
            கண்டறிந்தவை: {[found.name && `பெயர் ${found.name}`, found.gender && (found.gender === 'female' ? 'பெண்' : 'ஆண்'), found.date && `${pad(found.date.d)}-${pad(found.date.m)}-${found.date.y}`, found.time && `${found.time.h}:${pad(found.time.m)} ${found.time.ampm}${found.time.guessed ? ' (AM/PM சரிபார்க்கவும்)' : ''}`, found.place, found.marital && MARITAL_TA[found.marital]].filter(Boolean).join(' • ') || 'எதுவும் இல்லை'}
          </p>
        )}

        <details className="consult-edit" open={!chart}>
          <summary>✏️ விவரங்களைச் சரிபார் / மாற்று</summary>
          <label className="field-label" htmlFor="cs-name">பெயர்</label>
          <input id="cs-name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          <div className="radios" role="radiogroup" aria-label="பாலினம்">
            <label><input type="radio" name="cs-gender" checked={form.gender === 'male'} onChange={() => setForm((f) => ({ ...f, gender: 'male' }))} /> ஆண்</label>
            <label><input type="radio" name="cs-gender" checked={form.gender === 'female'} onChange={() => setForm((f) => ({ ...f, gender: 'female' }))} /> பெண்</label>
          </div>
          <span className="field-label">பிறந்த தேதி</span>
          <DateSelects form={form} setForm={setForm} idPrefix="cs-" />
          <span className="field-label">பிறந்த நேரம்</span>
          <TimeSelects form={form} setForm={setForm} idPrefix="cs-" />
          <label className="field-label" htmlFor="cs-place">பிறந்த இடம்</label>
          <PlaceField id="cs-place" form={form} setForm={setForm} notify={notify} />
          <div className="generate-row">
            <button type="button" className="generate" disabled={busy} onClick={() => onGenerate(form)}>{busy ? 'கணக்கிடுகிறது…' : 'ஜாதகம் கணி →'}</button>
          </div>
        </details>
      </div>

      {chart && (
        <div className="birth-card consult-card consult-client">
          <div>
            <h3>👤 {name || 'வாடிக்கையாளர்'} {age != null && <small>· வயது {age}</small>}</h3>
            <p>{chartLine(chart)}</p>
            {cp && <p>நடப்பு: <b>{names[cp.dasa]} தசை – {names[cp.bhukti]} புத்தி</b>{bEnd && <> ({ym(bEnd)} வரை)</>}</p>}
            {chart.birthPlace && <p className="hint">{chart.birthPlace} • {chart.birthTime}</p>}
            <p><button type="button" className="ghost" onClick={onOpenChart}>📜 முழு ஜாதகம் பார்</button></p>
            <details className="scard-wrap"><summary>🖼️ WhatsApp ஜாதக அட்டை</summary><ShareCard chart={chart} name={name} notify={notify} /></details>
          </div>
          <div className="consult-chart"><SouthIndianChart chart={chart} kind="d1" /></div>
          <FirstMinute chart={chart} jup={jup} name={name} />
        </div>
      )}

      <div className="birth-card consult-card">
        <h2 className="birth-title"><span aria-hidden="true">❓</span> வாடிக்கையாளர் கேள்வி <MicButton onText={(t) => setQuestion((q) => (q.trim() ? `${q.trim()} ${t}` : t))} notify={notify} label="கேள்வியைக் குரலில் சொல்லுங்கள்" /></h2>
        <textarea className="consult-q" rows={3} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="கேள்வியை இங்கே paste செய்யவும் – எ.கா. “When will I get married?”, “Job change eppo?”, “வெளிநாடு போக வாய்ப்பு உண்டா?”" />
        {chart ? (
          <>
            <p className="hint">விஷயம் {topics.length ? '(கேள்வியிலிருந்து கண்டறிந்தது – மாற்றலாம்)' : '– தேர்வு செய்யவும்'}{[...likely].length > 0 && ' • ⭐ = நடப்பு தசைப்படி கேட்க வாய்ப்புள்ளது'}:</p>
            <div className="solve-chips" role="group" aria-label="கேள்வியின் விஷயம்">
              {list.map((p) => (
                <button type="button" key={p.id} className={topics.includes(p.id) ? 'on' : ''} aria-pressed={topics.includes(p.id)} onClick={() => toggle(p.id)}>
                  {p.icon} {p.label}{likely.has(p.houses[0]) && ' ⭐'}
                </button>
              ))}
            </div>
            <div className="generate-row"><button type="button" className="generate" onClick={answer} disabled={!topics.length}>பதில் உருவாக்கு →</button></div>
          </>
        ) : <p className="hint">ஜாதகம் கணித்த பிறகு பதில் உருவாக்கலாம்.</p>}
      </div>

      {history.map((h) => <Answer key={h.id} h={h} chart={chart} name={name} customer={customer} onAddNote={onAddNote} />)}
    </section>
  )
}

function Answer({ h, chart, name, customer, onAddNote }) {
  const [saved, setSaved] = useState(false)
  const en = [`Namaste${name ? ` ${name.split(' ')[0]}` : ''} 🙏\n${chartLine(chart, 'en')}`, ...h.items.map((s) => solveEnglish(s, chart)), 'Stay positive – God bless you 🙏'].join('\n\n')
  const ta = [`வணக்கம்${name ? ` ${name}` : ''} 🙏\n${chartLine(chart)}`, ...h.items.map((s) => solveText(s)), 'நம்பிக்கையுடன் இருங்கள் – இறையருள் துணை நிற்கும் 🙏'].join('\n\n')
  const save = () => {
    const ok = onAddNote?.({ problem: h.items[0]?.id, label: `💬 ஆன்லைன்: ${h.items.map((s) => `${s.prob.icon} ${s.prob.label}`).join(', ')}`, text: `${h.q ? `கேள்வி: ${h.q} — ` : ''}${h.items.map((s) => s.verdict.text).join(' / ')}`, remedy: h.items.map(solveSummary).join(' • ') })
    if (ok) setSaved(true)
  }
  return (
    <div className="birth-card consult-card consult-ans">
      {h.q && <p className="consult-asked">❓ {h.q}</p>}
      {h.items.map((s) => (
        <div key={s.id} className="consult-one">
          <div className={`solve-verdict tone-${s.verdict.tone}`}><b>{s.prob.icon} {s.prob.label}</b><span>{s.verdict.text}</span></div>
          <div className="solve-grid">
            <div className="q-card s-when" style={h.when ? { order: -1 } : undefined}>
              <h3>📅 எப்போது?</h3>
              {s.now && <p className={`tone-${s.now.tone}`}>{s.now.text}</p>}
              {s.antaraNow && <p className={`tone-${s.antaraNow.tone}`}>🗓 {s.antaraNow.text}</p>}
              <ul>{s.windows.map((w) => <li key={w.start}><b>{ym(w.from)} – {ym(w.end)}</b>{w.best && ' ⭐'} {w.text}{w.guru && <div className="s-guru">🌟 {w.guru}</div>}</li>)}</ul>
            </div>
            <div className="q-card s-why">
              <h3>🔍 ஜாதகக் காரணம்</h3>
              <ul>{s.reasons.map((r) => <li key={r.text} className={`tone-${r.tone}`}>{r.text}</li>)}</ul>
            </div>
            <div className="q-card s-fix">
              <h3>✅ பரிகாரம்</h3>
              <ul>{s.worship.map((w) => <li key={w.text}>{w.text}</li>)}{s.books.slice(0, 2).map((b) => <li key={b.title}><b>{b.title}:</b> {b.text}</li>)}</ul>
            </div>
          </div>
        </div>
      ))}
      <div className="consult-drafts">
        <div>
          <h4>✉️ Chat-க்கான பதில் (English)</h4>
          <textarea readOnly rows={10} value={en} />
          <CopyBtn text={en} label="📋 English Copy" />
        </div>
        <div>
          <h4>✉️ தமிழ் பதில்</h4>
          <textarea readOnly rows={10} value={ta} />
          <CopyBtn text={ta} label="📋 தமிழ் Copy" />
        </div>
      </div>
      <div className="solve-actions">
        <button type="button" className="primary" onClick={save} disabled={saved}>{saved ? '✓ பதிவேட்டில் சேர்ந்தது' : '📒 பதிவேட்டில் சேர்'}</button>
        {customer && <span className="hint">பதிவேடு: {customer.name} – {customer.notes?.length || 0} பதிவுகள்</span>}
        <span className="hint">பதிலை அனுப்பும் முன் ஒருமுறை படித்து, தேவையானதை மாற்றிக்கொள்ளவும்.</span>
      </div>
    </div>
  )
}

