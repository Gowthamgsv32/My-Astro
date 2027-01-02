import { Suspense, lazy, memo, useCallback, useEffect, useRef, useState } from 'react'
import InstallButton from './components/InstallButton.jsx'
import { useTheme } from './lib/theme.js'
import { isLocked, logout } from './lib/lock.js'
import ChartTab from './components/ChartTab.jsx'
import { birthDateTime, emptyBirthForm, formFieldsFrom, placeFromItem } from './components/BirthForm.jsx'
import { AgathiyarEmblem, Thunai } from './components/Emblems.jsx'
import { SECTION_GROUPS, sectionsFor } from './lib/sections.js'
import ReviewModal from './components/ReviewModal.jsx'
import { calculateChart } from './lib/astro.js'
import { matchRule } from './lib/rules.js'
import { rahuPredictions } from './lib/rahuPredict.js'
import { CloudButton } from './components/CloudGate.jsx'
import { onCloud, schedule as cloudSchedule, getConfig as cloudConfig, session as cloudSession } from './lib/cloud.js'
import { exportBackup, loadDb, readBackup, saveDb, uid } from './lib/storage.js'

// Other tabs load their code the first time they are opened.
const KarakaTab = lazy(() => import('./components/KarakaTab.jsx'))
const KnowledgeTab = lazy(() => import('./components/KnowledgeTab.jsx'))
const PanchangTab = lazy(() => import('./components/PanchangTab.jsx'))
const ReportsTab = lazy(() => import('./components/ListTabs.jsx').then((m) => ({ default: m.ReportsTab })))
const CustomersTab = lazy(() => import('./components/CustomersTab.jsx'))
import { dueCount } from './lib/customerDue.js'
import GlobalSearch from './components/GlobalSearch.jsx'
const PoruthamTab = lazy(() => import('./components/PoruthamTab.jsx'))
const BabyNameTab = lazy(() => import('./components/BabyNameTab.jsx'))
const RulesTab = lazy(() => import('./components/RulesTab.jsx'))
const PanchaPakshiTab = lazy(() => import('./components/PanchaPakshiTab.jsx'))
const JaiminiTab = lazy(() => import('./components/JaiminiTab.jsx'))
const StockTab = lazy(() => import('./components/StockTab.jsx'))
const ConsultTab = lazy(() => import('./components/ConsultTab.jsx'))
const MyLifeTab = lazy(() => import('./components/MyLifeTab.jsx'))

const VERSION = 'V2.84'
const TABS = [
  ['chart', 'ஜாதகம்', 'M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4'],
  ['mylife', 'என் வாழ்க்கை', 'M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10zM12 7v6M9 10h6'],
  ['consult', 'ஆன்லைன் ஆலோசனை', 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5'],
  ['porutham', 'திருமணப் பொருத்தம்', 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z'],
  ['panchang', 'பஞ்சாங்கம் & முகூர்த்தம்', 'M4 5h16v15H4zM4 10h16M9 3v4M15 3v4M8 14h3M13 14h3M8 17h3'],
  ['babyname', 'குழந்தை பெயர் எழுத்து', 'M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM6 21v-3a6 6 0 0 1 12 0v3M9 15h6'],
  ['karaka', 'காரகத்துவம்', 'M12 2l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 14.3 7.2 16.9l.9-5.4L4.2 7.7l5.4-.8zM5 21h14'],
  ['pakshi', 'பஞ்சபட்சி', 'M3 14c3-1 5-4 6-7 2 2 5 2 7 0l2-2 3 1-2 3c0 5-4 9-9 9H5zM14 8h.01'],
  ['jaimini', 'ஜைமினி சர தசை', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 3M12 3v2M12 19v2M3 12h2M19 12h2'],
  ['stock', 'பங்குச் சந்தை', 'M3 20h18M5 16l4-5 4 3 6-8M15 6h4v4'],
  ['customers', 'வாடிக்கையாளர் பதிவேடு', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 11a3 3 0 1 0 0-6M22 21a6 6 0 0 0-5-6'],
  ['reports', 'Prediction Reports', 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6'],
  ['rules', 'Astrology Rules', 'M4 6h16M4 12h16M4 18h10'],
  ['knowledge', 'PDF Knowledge', 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5'],
]
// Sidebar headings: the tab that starts each group.
const TAB_HEAD = { chart: 'ஆலோசனை', babyname: 'கருவிகள்', customers: 'பதிவுகள் & அறிவு' }
const asset = (file) => `${import.meta.env.BASE_URL}${file}`

// Tabs whose props do not change while typing in the birth form: skip re-rendering them on each key.
const PanchangTabM = memo(PanchangTab)
const PoruthamTabM = memo(PoruthamTab)
const KarakaTabM = memo(KarakaTab)
const KnowledgeTabM = memo(KnowledgeTab)

// Sections off screen are not laid out (content-visibility), so their height is an estimate:
// jump, then correct once the sections passed over have been measured.
function scrollToId(id) {
  const go = () => document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' })
  go()
  requestAnimationFrame(() => requestAnimationFrame(go))
  setTimeout(go, 260)
}

export default function App() {
  const [db, setDb] = useState(loadDb)
  const [tab, setTab] = useState('chart')
  // Tabs are built the first time they are opened, then kept (so their inputs survive switching).
  const [seenTab, setSeenTab] = useState(() => new Set(['chart']))
  useEffect(() => { setSeenTab((x) => (x.has(tab) ? x : new Set(x).add(tab))) }, [tab])
  const [ppHidden, setPpHidden] = useState(() => { try { return localStorage.getItem('pp.hidden') === '1' } catch { return false } })
  const togglePakshi = (hide) => {
    setPpHidden(hide)
    try { localStorage.setItem('pp.hidden', hide ? '1' : '0') } catch { /* private mode */ }
    if (hide) goTab('chart')
  }
  const [theme, toggleTheme] = useTheme()
  const [form, setForm] = useState(emptyBirthForm)
  const [busy, setBusy] = useState(false)
  const [chart, setChartState] = useState(null)
  const [currentId, setCurrentId] = useState(null)
  const [prediction, setPrediction] = useState(null)
  const [library, setLibrary] = useState([])
  const [reviewed, setReviewed] = useState([])
  const [reviewId, setReviewId] = useState(null)
  const [toast, setToast] = useState(null)
  const [showTop, setShowTop] = useState(false)
  const appbarRef = useRef(null)
  const [drawer, setDrawer] = useState(false)
  const [openSec, setOpenSec] = useState(null)
  const [view, setViewState] = useState(() => {
    try { return localStorage.getItem('astro.view') === 'scroll' ? 'scroll' : 'popup' } catch { return 'popup' }
  })
  const setView = (v) => {
    setViewState(v)
    setOpenSec(null)
    try { localStorage.setItem('astro.view', v) } catch { /* private mode */ }
  }
  const goTab = (id) => { setTab(id); setOpenSec(null); setDrawer(false); window.scrollTo({ top: 0 }) }
  // A result section opens as a popup, or (in the full-page view) scrolls into place.
  const openSection = (id) => {
    setTab('chart')
    setDrawer(false)
    if (view === 'popup') return setOpenSec(id)
    setTimeout(() => scrollToId(id), 30)
  }
  // Links between sections (goSection): remember where we came from so the popup can go back.
  const [secBack, setSecBack] = useState([])
  const navRef = useRef({})
  navRef.current = { openSec, view, openSection }
  useEffect(() => {
    const onGo = (e) => {
      const { sec, anchor } = e.detail || {}
      const { openSec: cur, view: v, openSection: open } = navRef.current
      if (!sec) return
      if (v === 'popup' && cur && cur !== sec) setSecBack((b) => [...b.slice(-9), cur])
      if (v === 'popup' && cur === sec && !anchor) return
      open(sec)
      if (anchor || v === 'popup') {
        // The section may still be loading its code: look for the anchor for up to ~3 s.
        let tries = 0
        const find = () => {
          const el = anchor && document.getElementById(anchor)
          if (!el) { if (anchor && ++tries < 20) setTimeout(find, 150); return }
          for (let d = el.closest('details'); d; d = d.parentElement?.closest('details')) d.open = true
          if (el.tagName === 'DETAILS') el.open = true
          scrollToId(anchor)
          el.classList.add('go-flash')
          setTimeout(() => el.classList.remove('go-flash'), 1600)
        }
        setTimeout(find, 180)
      }
    }
    window.addEventListener('astro:go', onGo)
    return () => window.removeEventListener('astro:go', onGo)
  }, [])
  const secGoBack = () => {
    const prev = secBack[secBack.length - 1]
    setSecBack(secBack.slice(0, -1))
    if (prev) setOpenSec(prev)
  }
  useEffect(() => { if (!openSec) setSecBack([]) }, [openSec])

  // Esc closes the popup or the drawer; the page behind does not scroll while one is open.
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { setOpenSec(null); setDrawer(false) } }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  useEffect(() => {
    document.body.classList.toggle('no-scroll', Boolean(openSec || drawer))
  }, [openSec, drawer])

  // Keep the app-bar height in a CSS variable for sticky offsets, and show the back-to-top button after scrolling.
  useEffect(() => {
    const bar = appbarRef.current
    const setH = () => document.documentElement.style.setProperty('--appbar-h', `${bar?.offsetHeight || 0}px`)
    setH()
    const ro = typeof ResizeObserver !== 'undefined' && bar ? new ResizeObserver(setH) : null
    ro?.observe(bar)
    // No scroll listener (reading scrollY on every scroll event forced a layout each time):
    // the button shows once a marker 900px below the top of the page leaves the screen.
    const mark = document.createElement('div')
    mark.setAttribute('aria-hidden', 'true')
    mark.style.cssText = 'position:absolute;top:900px;left:0;width:1px;height:1px;pointer-events:none'
    document.body.appendChild(mark)
    const io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(([e]) => setShowTop(!e.isIntersecting && e.boundingClientRect.top < 0))
      : null
    io?.observe(mark)
    return () => { ro?.disconnect(); io?.disconnect(); mark.remove() }
  }, [])
  const toastTimer = useRef()

  const notify = useCallback((text, error = false) => {
    clearTimeout(toastTimer.current)
    setToast({ text, error })
    toastTimer.current = setTimeout(() => setToast(null), 4500)
  }, [])

  useEffect(() => {
    Promise.all([fetch(asset('knowledge_blocks.json')).then((r) => r.json()), fetch(asset('reviewed_transit_rules.json')).then((r) => r.json())])
      .then(([a, b]) => { setLibrary(a); setReviewed(b) })
      .catch(() => notify('PDF knowledge files could not be loaded', true))
  }, [notify])

  /** Apply a change to the saved data; returns false (and keeps old data) if storage fails. */
  const updateDb = (fn) => {
    const next = fn(db)
    try {
      saveDb(next)
      cloudSchedule()
    } catch {
      notify('Storage full; backup and free space', true)
      return false
    }
    setDb(next)
    return true
  }

  // Any new chart clears the previous prediction preview.
  const setChart = (c) => { setChartState(c); setPrediction(null); setOpenSec(null) }

  const generate = async (f = form) => {
    const bt = birthDateTime(f)
    if (!bt) return notify('பிறந்த தேதி மற்றும் நேரத்தை முழுமையாகத் தேர்வு செய்யவும்.', true)
    if (!f.place) return notify('பிறந்த இடத்தைத் தேடி, பட்டியலிலிருந்து தேர்வு செய்யவும்.', true)
    setBusy(true)
    try {
      const data = await calculateChart({ ...bt, tz: f.place.tz, offset: f.offset, lat: f.place.lat, lon: f.place.lon })
      const match = db.customers.find((c) => c.name === f.name.trim() && c.dob === bt.date && c.time === bt.time)
      setCurrentId(match?.id || null)
      setChart({ ...data, name: f.name.trim(), gender: f.gender, lat: +f.place.lat, lon: +f.place.lon, birthPlace: f.place.name, birthTime: f.hour.padStart(2, '0') + ':' + f.minute.padStart(2, '0') + ' ' + f.ampm })
      setTimeout(() => document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' }), 50)
    } catch (e) {
      notify(e.message, true)
    } finally {
      setBusy(false)
    }
  }

  /** The customer record for the form as it is now (not saved). */
  const newCustomer = () => {
    const bt = birthDateTime(form)
    return {
      id: uid(), name: form.name.trim(), gender: form.gender, dob: bt?.date || '', time: bt?.time || '', offset: chart?.utcOffset || form.offset,
      tz: form.place?.tz || null, lang: form.lang,
      birthPlace: form.place?.name || form.placeText, lat: form.place?.lat ?? null, lon: form.place?.lon ?? null,
      chart: chart ? structuredClone(chart) : null, created: new Date().toISOString(), phone: '', notes: [], family: [],
    }
  }

  const saveCustomer = () => {
    if (!form.name.trim()) return notify('பெயரை உள்ளிடவும்', true)
    if (currentId && db.customers.some((c) => c.id === currentId)) {
      if (updateDb((d) => ({ ...d, customers: d.customers.map((c) => (c.id === currentId ? { ...c, chart: chart ? structuredClone(chart) : c.chart } : c)) }))) notify('ஏற்கனவே பதிவேட்டில் உள்ளார் – ஜாதகம் புதுப்பிக்கப்பட்டது')
      return
    }
    const customer = newCustomer()
    if (updateDb((d) => ({ ...d, customers: [customer, ...d.customers] }))) { setCurrentId(customer.id); notify('Customer saved') }
  }

  /** Add a consultation note to the customer of the chart on screen (saving the customer first if needed). */
  const addNote = (note) => {
    const n = { id: uid(), date: new Date().toISOString().slice(0, 10), done: false, ...note }
    const known = currentId && db.customers.some((c) => c.id === currentId)
    if (!known && !form.name.trim()) { notify('முதலில் பெயரை உள்ளிடவும்', true); return false }
    const fresh = known ? null : newCustomer()
    const ok = updateDb((d) => ({
      ...d,
      customers: fresh ? [{ ...fresh, notes: [n] }, ...d.customers] : d.customers.map((c) => (c.id === currentId ? { ...c, notes: [n, ...(c.notes || [])] } : c)),
    }))
    if (ok) { if (fresh) setCurrentId(fresh.id); notify('பதிவேட்டில் சேர்க்கப்பட்டது') }
    return ok
  }

  /** முதல் பார்வை ✓ / ✗ marks: kept on the customer (pre-filled next visit) and as one note per day. */
  const saveSpot = (marks, labels) => {
    if (!currentId || !db.customers.some((c) => c.id === currentId)) return false
    const date = new Date().toISOString().slice(0, 10)
    const ids = Object.keys(marks).filter((k) => marks[k])
    const pick = (v) => ids.filter((k) => marks[k] === v).map((k) => labels[k] || k)
    const [yes, no] = [pick('y'), pick('n')]
    const note = { id: `spot-${date}`, date, done: false, label: `✨ முதல் பார்வை – ${yes.length} / ${ids.length} பொருந்தியது`, text: [yes.length && `✓ ${yes.join(' • ')}`, no.length && `✗ ${no.join(' • ')}`].filter(Boolean).join('  |  ') }
    return updateDb((d) => ({
      ...d,
      customers: d.customers.map((c) => (c.id !== currentId ? c : {
        ...c,
        spot: { date, marks: Object.fromEntries(ids.map((k) => [k, marks[k]])) },
        notes: [...(ids.length ? [note] : []), ...(c.notes || []).filter((n) => n.id !== note.id)],
      })),
    }))
  }

  const updateCustomer = (id, fn) => updateDb((d) => ({ ...d, customers: d.customers.map((c) => (c.id === id ? fn(c) : c)) }))

  const loadCustomer = (c) => {
    const hasPlace = c.lat != null && c.lon != null && c.birthPlace
    const place = hasPlace ? placeFromItem({ name: c.birthPlace, lat: c.lat, lon: c.lon, tz: c.tz }) : null
    const f = {
      ...emptyBirthForm, ...formFieldsFrom(c.dob, c.time),
      name: c.name || '', gender: c.gender || 'male', lang: c.lang || form.lang, offset: c.offset || '+05:30',
      placeText: c.birthPlace || '', place,
    }
    setForm(f)
    setTab('chart')
    setCurrentId(c.id)
    // Recalculate automatic charts so older saved customers also get panchang and dasa.
    if (place && c.dob && c.time && c.chart?.method !== 'manual') generate(f)
    else setChart(c.chart)
    setCurrentId(c.id)
    notify('Customer loaded')
  }

  const predict = (transitSign, category) => {
    if (!chart) return
    const custom = db.rules.filter((r) => matchRule(r, chart, transitSign))
    // PDF கோச்சார ராகு knowledge first, then the user's own rules.
    const rahu = rahuPredictions(chart, transitSign)
    const matches = [...rahu.items, ...custom.map((r) => ({ ...r, category: r.category || 'பொதுப்பலன்' }))].filter((r) => !category || r.category === category)
    setPrediction({ name: form.name.trim() || chart.name || 'பெயர் குறிப்பிடப்படவில்லை', chart, transitSign, matches, rahuHouse: rahu.house })
    notify(`${matches.length} பலன்கள் பொருந்தின`)
  }

  const saveReport = () => {
    if (!chart || !prediction) return
    const report = { id: uid(), name: form.name.trim() || 'Unnamed', chart: structuredClone(chart), rules: structuredClone(prediction.matches), created: new Date().toISOString() }
    if (updateDb((d) => ({ ...d, reports: [report, ...d.reports] }))) notify('Report saved')
  }

  const remove = (field) => (id) => {
    if (confirm('Delete this item?') && updateDb((d) => ({ ...d, [field]: d[field].filter((x) => x.id !== id) }))) notify('Deleted')
  }

  const addRule = (v) => updateDb((d) => ({ ...d, rules: [{ ...v, id: uid(), created: new Date().toISOString() }, ...d.rules] }))

  const reviewBlock = reviewId ? library.find((b) => b.id === reviewId) : null
  const reviewExisting = reviewId ? db.rules.find((r) => r.knowledgeId === reviewId) : null
  const approveReview = (v) => {
    const x = reviewBlock
    const existing = reviewExisting
    const rule = { ...v, id: existing?.id || uid(), knowledgeId: x.id, source: x.source_file + ' • பக்கம் ' + x.page, sign: '', created: existing?.created || new Date().toISOString() }
    const ok = updateDb((d) => ({ ...d, rules: existing ? d.rules.map((a) => (a.id === existing.id ? rule : a)) : [rule, ...d.rules] }))
    if (ok) {
      setReviewId(null)
      notify('PDF rule approved')
    }
  }

  const restore = async (e) => {
    try {
      const f = e.target.files[0]
      if (!f) return
      const { restoreExtra, ...data } = await readBackup(f)
      if (!confirm('Current local data will be replaced. Continue?')) return
      if (updateDb(() => data)) { restoreExtra(); notify('Backup restored') }
    } catch (err) {
      notify(err.message, true)
    } finally {
      e.target.value = ''
    }
  }

  // A newer copy arrived from the cloud (another device): show it.
  useEffect(() => onCloud((e) => e.type === 'data' && setDb(e.db)), [])

  const due = dueCount(db.customers)

  return (
    <>
      <aside className={`sidebar${drawer ? ' open' : ''}`} aria-label="பக்க மெனு">
        <div className="side-brand">
          <AgathiyarEmblem className="logo" />
          <div>
            <h1>My Astrology AI <small>{VERSION}</small></h1>
            <p>உங்கள் சொந்த விதிகளின் அடிப்படையில் ஜாதக ஆய்வு</p>
          </div>
        </div>
        <Thunai className="side-thunai" />
        <button type="button" className="side-search" onClick={() => window.dispatchEvent(new Event('astro:search'))}>🔍 தேடு <kbd>/</kbd></button>
        <nav aria-label="Sections" className="side-nav">
          {TABS.filter(([id]) => id !== 'pakshi' || !ppHidden).map(([id, label, icon]) => (
            <div key={id} className="side-group">
              {TAB_HEAD[id] && <span className="side-head">{TAB_HEAD[id]}</span>}
              <button className={tab === id ? 'selected' : ''} aria-current={tab === id ? 'page' : undefined} onClick={() => goTab(id)}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon} /></svg>{label}
                {id === 'customers' && due > 0 && <span className="side-badge" title="இன்று கவனிக்க வேண்டியவை">{due}</span>}
              </button>
              {id === 'chart' && chart && (
                <div className="side-sub">
                  {(() => {
                    const have = Object.fromEntries(sectionsFor(chart).map((x) => [x[0], x]))
                    return SECTION_GROUPS.map(([g, ids]) => {
                      const list = ids.filter((sid) => have[sid])
                      if (!list.length) return null
                      return (
                        <div key={g} className="side-step">
                          <span className="side-step-title">{g}</span>
                          {list.map((sid) => (
                            <a key={sid} href={`#${sid}`} className={openSec === sid ? 'active' : ''} onClick={(e) => { e.preventDefault(); openSection(sid) }}>{have[sid][1][0]}</a>
                          ))}
                        </div>
                      )
                    })
                  })()}
                  <div className="view-switch" role="group" aria-label="காட்சி முறை">
                    <button type="button" className={view === 'popup' ? 'on' : ''} onClick={() => setView('popup')}>Popup</button>
                    <button type="button" className={view === 'scroll' ? 'on' : ''} onClick={() => setView('scroll')}>முழு பக்கம்</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </nav>
        <button type="button" className="theme-toggle" onClick={toggleTheme} aria-pressed={theme === 'dark'}>
          <span className="tt-track"><span className="tt-knob">{theme === 'dark' ? '🌙' : '☀️'}</span></span>
          {theme === 'dark' ? 'இருண்ட theme' : 'வெளிச்ச theme'}
        </button>
        <InstallButton />
        <div className="side-foot">
          <button className="ghost" onClick={() => exportBackup(db)}>⬇ Backup</button>
          <label className="button ghost">⬆ Restore <input type="file" accept="application/json" hidden onChange={restore} /></label>
          <CloudButton notify={notify} />
          {isLocked() && <button className="ghost" onClick={logout}>🔒 வெளியேறு</button>}
          {ppHidden && <button className="ghost" onClick={() => togglePakshi(false)} title="மறைத்த பஞ்சபட்சி டேபை மீண்டும் காட்ட">🦅 பஞ்சபட்சி காட்டு</button>}
        </div>
      </aside>
      <div className={`side-backdrop${drawer ? ' show' : ''}`} onClick={() => setDrawer(false)} aria-hidden="true" />
      <div className="main-col">
      <div className="topbar" ref={appbarRef}>
        <button type="button" className="menu-btn" aria-label="மெனு" aria-expanded={drawer} onClick={() => setDrawer(true)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
        <AgathiyarEmblem className="logo" />
        <div className="topbar-title"><b>My Astrology AI</b><small>{TABS.find(([id]) => id === tab)?.[1]}</small></div>
        <button type="button" className="topbar-search" onClick={() => window.dispatchEvent(new Event('astro:search'))} aria-label="தேடு">🔍</button>
        <button type="button" className="topbar-theme" onClick={toggleTheme} aria-label={theme === 'dark' ? 'வெளிச்ச theme' : 'இருண்ட theme'}>{theme === 'dark' ? '☀️' : '🌙'}</button>
      </div>
      <main>
        <ChartTab
          hidden={tab !== 'chart'} form={form} setForm={setForm} chart={chart} setChart={setChart} prediction={prediction} busy={busy}
          onGenerate={(f) => generate(f?.place !== undefined && f?.year ? f : undefined)} onSaveCustomer={saveCustomer} onPredict={predict} onSaveReport={saveReport} notify={notify}
          customer={currentId ? db.customers.find((c) => c.id === currentId) : null} onAddNote={addNote} onSpot={saveSpot}
          view={view} openSec={openSec} onOpen={openSection} onClose={() => setOpenSec(null)} onBack={secBack.length ? secGoBack : null} onPanchang={() => goTab('panchang')}
        />
        <Suspense fallback={<div className="tab-loading" role="status"><span className="tab-spin" /> திறக்கிறது…</div>}>
        {seenTab.has('consult') && <ConsultTab
          hidden={tab !== 'consult'} form={form} setForm={setForm} chart={chart} busy={busy} notify={notify}
          onGenerate={(f) => { setForm(f); generate(f) }} onAddNote={addNote} customer={currentId ? db.customers.find((c) => c.id === currentId) : null}
          onOpenChart={() => goTab('chart')}
        />}
        {seenTab.has('mylife') && <MyLifeTab hidden={tab !== 'mylife'} chart={chart} customers={db.customers} notify={notify} />}
        {seenTab.has('panchang') && <PanchangTabM hidden={tab !== 'panchang'} chart={chart} lang={form.lang} />}
        {seenTab.has('porutham') && <PoruthamTabM hidden={tab !== 'porutham'} customers={db.customers} notify={notify} />}
        {seenTab.has('babyname') && <BabyNameTab hidden={tab !== 'babyname'} customers={db.customers} mainForm={form} notify={notify} />}
        {seenTab.has('karaka') && <KarakaTabM hidden={tab !== 'karaka'} />}
        {seenTab.has('pakshi') && <PanchaPakshiTab hidden={tab !== 'pakshi'} chart={chart} onHide={() => togglePakshi(true)} />}
        {seenTab.has('jaimini') && <JaiminiTab hidden={tab !== 'jaimini'} chart={chart} />}
        {seenTab.has('stock') && <StockTab hidden={tab !== 'stock'} chart={chart} />}
        {seenTab.has('rules') && <RulesTab hidden={tab !== 'rules'} rules={db.rules} onAdd={addRule} onDelete={remove('rules')} notify={notify} />}
        {seenTab.has('reports') && <ReportsTab hidden={tab !== 'reports'} reports={db.reports} onDelete={remove('reports')} />}
        {seenTab.has('customers') && <CustomersTab hidden={tab !== 'customers'} customers={db.customers} onLoad={loadCustomer} onDelete={remove('customers')} onUpdate={updateCustomer} notify={notify} onBackup={() => exportBackup(db)} />}
        {seenTab.has('knowledge') && <KnowledgeTabM hidden={tab !== 'knowledge'} library={library} reviewed={reviewed} rules={db.rules} onReview={setReviewId} />}
        </Suspense>
      </main>
      {reviewBlock && (
        <ReviewModal key={reviewId} block={reviewBlock} existing={reviewExisting} onApprove={approveReview} onClose={() => setReviewId(null)} notify={notify} />
      )}
      <GlobalSearch customers={db.customers} chart={chart} tabs={TABS} onCustomer={loadCustomer} onSection={openSection} onTab={goTab} />
      <button type="button" className={`to-top${showTop ? ' show' : ''}`} aria-label="மேலே செல்" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>↑</button>
      <div id="toast" role="status" className={toast?.error ? 'error' : ''}>{toast?.text}</div>
      <footer>{VERSION} • {cloudConfig() && cloudSession() ? 'Cloud sync (encrypted) + device copy' : 'இந்த device-ல் மட்டும் சேமிப்பு'} • ஜோதிட விளக்கங்கள் உங்கள் சொந்த விதிகளிலிருந்து மட்டுமே உருவாகும். இது அறிவியல் ரீதியாக உறுதிப்படுத்தப்பட்ட கணிப்பு அல்ல.</footer>
      </div>
    </>
  )
}
