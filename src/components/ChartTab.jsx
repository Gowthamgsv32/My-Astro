import { useEffect, useState } from 'react'
import BasicDetails from './BasicDetails.jsx'
import BirthForm from './BirthForm.jsx'
import DasaSection from './DasaSection.jsx'
import HoroscopeView, { modeLabel } from './HoroscopeView.jsx'
import { AgathiyarEmblem, SivaLingaEmblem } from './Emblems.jsx'
import KarakaSection from './KarakaSection.jsx'
import KarmaSection from './KarmaSection.jsx'
import KelviSection from './KelviSection.jsx'
import ManualEntry from './ManualEntry.jsx'
import PanchangaPalanSection from './PanchangaPalanSection.jsx'
import PhotoImport from './PhotoImport.jsx'
import PredictionPanel from './PredictionPanel.jsx'
import RahuGocharaSection from './RahuGocharaSection.jsx'
import { SignOptions } from './options.jsx'
import { fmtDate, nakName, planetName, signName, t } from '../lib/i18n.js'
import { currentPeriod } from '../lib/dasa.js'
import { RAHU_CATEGORIES } from '../lib/rahuPredict.js'
import { rahuTransit, signs } from '../lib/astro.js'

export default function ChartTab({ hidden, form, setForm, chart, setChart, prediction, busy, onGenerate, onSaveCustomer, onPredict, onSaveReport, notify }) {
  const [transitSign, setTransitSign] = useState('')
  const [category, setCategory] = useState('')
  const [todayRahu, setTodayRahu] = useState(null)
  const lang = form.lang

  // Fill today's transit Rahu sign once a chart is shown (the user can still change it).
  const hasChart = !!chart
  useEffect(() => {
    if (!hasChart || todayRahu != null) return
    let live = true
    rahuTransit(new Date().toISOString().slice(0, 10)).then((t) => {
      if (!live) return
      setTodayRahu(t.sign)
      setTransitSign((v) => (v === '' ? String(t.sign) : v))
    }).catch(() => {})
    return () => { live = false }
  }, [hasChart, todayRahu])

  return (
    <section id="chart" className={`tab${hidden ? ' hidden' : ''}`}>
      <div className="home-grid">
        <IntroPanel />
        <div className="form-column">
        <BirthForm form={form} setForm={setForm} onGenerate={onGenerate} busy={busy} notify={notify} />
        <PhotoImport setForm={setForm} onChart={setChart} notify={notify} />
        <details className="manual-details">
          <summary>Manual Planet Entry (கிரக நிலைகளை நேரடியாக உள்ளிட)</summary>
          <ManualEntry onChart={setChart} notify={notify} />
        </details>
        </div>
      </div>

      {chart && (
        <div id="results" className="results">
          <article className="result-card">
            <ResultHero chart={chart} name={chart.name || form.name} lang={lang} onSave={onSaveCustomer} />
            <SectionDock chart={chart} lang={lang} />
            <BasicDetails chart={chart} lang={lang} />
            <KelviSection key={'kelvi-' + (chart.utc || 'manual')} chart={chart} lang={lang} />
            <RahuGocharaSection chart={chart} lang={lang} />
            <HoroscopeView chart={chart} lang={lang} />
            <DasaSection key={chart.utc || 'manual'} chart={chart} lang={lang} />
            <KarakaSection chart={chart} lang={lang} />
            <PanchangaPalanSection chart={chart} lang={lang} />
            <KarmaSection key={'karma-' + (chart.utc || 'manual')} chart={chart} lang={lang} />
          </article>

          <article className="rules-card">
            <h2>கோச்சார ராகு பலன் – PDF Knowledge + உங்கள் Rules</h2>
            <p className="hint">கோச்சார ராகு பாட PDF-களில் உள்ள விதிகள் இந்த ஜாதகத்துக்குப் பொருத்தப்பட்டு, வகை வாரியாக Rule ID, PDF பக்கத்துடன் வரும்.</p>
            <label>கோச்சார ராகு ராசி {todayRahu != null && <span className="muted">(இன்று: {signs[todayRahu]} – வேறு ராசியும் தேர்வு செய்யலாம்)</span>}
              <select value={transitSign} onChange={(e) => setTransitSign(e.target.value)}><option value="">தேர்வு செய்யவும்</option><SignOptions /></select>
            </label>
            <label>பலன் வகை
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">அனைத்து வகைகள்</option>
                {RAHU_CATEGORIES.map((x) => <option key={x}>{x}</option>)}
              </select>
            </label>
            <button className="primary" onClick={() => onPredict(transitSign, category)}>கோச்சார ராகு பலன் உருவாக்கு</button>
          </article>
          <PredictionPanel prediction={prediction} hasChart onSave={onSaveReport} />
        </div>
      )}
    </section>
  )
}

const SECTIONS = [
  ['sec-basic', ['விவரங்கள்', 'Details'], (c) => c.panchang],
  ['sec-kelvi', ['கேள்வி', 'Question'], () => true],
  ['sec-rahu', ['கோச்சார ராகு', 'Transit Rahu'], (c) => Number.isInteger(c.ascSign)],
  ['sec-charts', ['கட்டங்கள்', 'Charts'], () => true],
  ['sec-dosha', ['தோஷம்', 'Doshas'], () => true],
  ['sec-planets', ['கிரகங்கள்', 'Planets'], () => true],
  ['sec-dasa', ['தசா புத்தி', 'Dasa'], (c) => c.dasa],
  ['sec-karaka', ['காரகத்துவம்', 'Karakas'], () => true],
  ['sec-palan', ['பலன்', 'Palan'], (c) => c.panchang],
  ['sec-karma', ['கர்மா', 'Karma'], (c) => c.panchang],
]

/** Summary at the top of the results: name, birth line, key facts and section links. */
function ResultHero({ chart, name, lang, onSave }) {
  const en = lang === 'en'
  const P = chart.panchang
  const now = chart.dasa ? currentPeriod(chart.dasa) : null
  const moon = chart.positions.Moon?.sign
  const facts = [
    [en ? 'Rasi (Moon sign)' : 'ராசி', Number.isInteger(moon) ? signName(lang, moon) : '—'],
    [en ? 'Nakshatra' : 'நட்சத்திரம்', P ? `${nakName(lang, P.nakshatra)} • ${P.pada + 1}` : '—'],
    [en ? 'Lagna' : 'லக்னம்', Number.isInteger(chart.ascSign) ? signName(lang, chart.ascSign) : '—'],
    [en ? 'Current Dasa / Bhukti' : 'நடப்பு தசை / புத்தி', now ? `${planetName(lang, now.dasa)} / ${planetName(lang, now.bhukti)}` : '—'],
  ]
  return (
    <div className="result-hero">
      <div className="hero-top">
        <div>
          <p className="eyebrow">{en ? 'Horoscope' : 'ஜாதகம்'} • {modeLabel(chart)}</p>
          <h2>{name || (en ? 'Horoscope' : 'ஜாதகம்')}</h2>
          {chart.method === 'automatic' ? (
            <div className="chips">
              <span className="chip">📅 {fmtDate(chart.utc, chart)}</span>
              <span className="chip">🕘 {chart.birthTime}</span>
              <span className="chip">📍 {chart.birthPlace}</span>
              <span className="chip">UTC{chart.utcOffset}{chart.timeZone ? ` · ${chart.timeZone}` : ''}</span>
            </div>
          ) : (
            <p className="hint">Manual Entry-ல் degrees இல்லாததால் பஞ்சாங்கம், நவாம்சம், தசா புத்தி கணக்கிட முடியாது.</p>
          )}
        </div>
        <div className="hero-actions">
          <button type="button" className="ghost" onClick={() => window.print()}>🖨 {en ? 'Print' : 'அச்சிடு'}</button>
          <button type="button" className="primary" onClick={onSave}>💾 Save Customer</button>
        </div>
      </div>
      <div className="facts">
        {facts.map(([k, v]) => <div key={k} className="fact"><span>{k}</span><strong>{v}</strong></div>)}
      </div>
    </div>
  )
}

/** Sticky section links under the app bar; highlights the section being read. */
function SectionDock({ chart, lang }) {
  const en = lang === 'en'
  const items = SECTIONS.filter(([, , show]) => show(chart))
  const [active, setActive] = useState(items[0]?.[0])
  const ids = items.map(([id]) => id).join(',')

  useEffect(() => {
    const els = ids.split(',').map((id) => document.getElementById(id)).filter(Boolean)
    if (!els.length || typeof IntersectionObserver === 'undefined') return
    const seen = new Map()
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) seen.set(e.target.id, e.isIntersecting)
      const first = els.find((el) => seen.get(el.id))
      if (first) setActive(first.id)
    }, { rootMargin: '-35% 0px -55% 0px' })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [ids])

  useEffect(() => {
    const link = document.querySelector(`.section-dock a[href="#${active}"]`)
    const bar = link?.parentElement
    if (link && bar) bar.scrollTo({ left: link.offsetLeft - bar.clientWidth / 2 + link.clientWidth / 2, behavior: 'smooth' })
  }, [active])

  const jump = (id) => (e) => {
    e.preventDefault()
    setActive(id)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  return (
    <nav className="section-dock" aria-label={t(lang, 'charts')}>
      <div className="dock-scroll">
        {items.map(([id, label]) => (
          <a key={id} href={`#${id}`} onClick={jump(id)} className={active === id ? 'active' : ''} aria-current={active === id ? 'true' : undefined}>{label[en ? 1 : 0]}</a>
        ))}
      </div>
    </nav>
  )
}

const ZODIAC = ['மேஷம்', 'ரிஷபம்', 'மிதுனம்', 'கடகம்', 'சிம்மம்', 'கன்னி', 'துலாம்', 'விருச்சிகம்', 'தனுசு', 'மகரம்', 'கும்பம்', 'மீனம்']
const FEATURES = [
  ['M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z', 'Swiss Ephemeris துல்லியம்', 'லஹிரி / திருக்கணிதம் அயனாம்சம்'],
  ['M4 19V5m0 14h16M8 15l3-4 3 2 5-6', '9 × 9 தசா புத்தி பலன்', 'நடப்பு தசை, புத்தி உடனே'],
  ['M12 21s-7-4.4-9.3-9A5.3 5.3 0 0 1 12 6a5.3 5.3 0 0 1 9.3 6c-2.3 4.6-9.3 9-9.3 9z', 'தோஷம் & திருமணப் பொருத்தம்', '10 பொருத்தம் + தோஷ ஒப்பீடு'],
  ['M12 3v3m0 12v3M3 12h3m12 0h3M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'கர்மா, யோகி – அவயோகி', 'முடக்கு, திதி சூன்யம், பரிகாரம்'],
  ['M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0m6-3l6 6m0-6l-6 6', 'கோச்சார ராகு & கேள்வி', 'வாடிக்கையாளர் வந்த காரணம்'],
  ['M12 3l8 4v5c0 5-3.4 8.5-8 9-4.6-.5-8-4-8-9V7z', '100% உங்கள் browser-ல்', 'தரவு எங்கும் அனுப்பப்படாது'],
]

/** Introduction beside the birth form (desktop): zodiac wheel and what the app gives. */
function IntroPanel() {
  return (
    <aside className="intro-panel" aria-label="அம்சங்கள்">
      <div className="wheel-wrap" aria-hidden="true">
        <svg className="wheel" viewBox="0 0 200 200">
          <defs>
            <radialGradient id="wheel-core" cx="50%" cy="50%" r="50%">
              <stop offset="0" stopColor="#ffd77a" /><stop offset=".55" stopColor="#f2b544" /><stop offset="1" stopColor="#f2b54400" />
            </radialGradient>
          </defs>
          <circle cx="100" cy="100" r="96" className="ring" />
          <circle cx="100" cy="100" r="70" className="ring" />
          <circle cx="100" cy="100" r="44" className="ring faint" />
          {ZODIAC.map((name, i) => {
            const a = (i * 30 - 90) * Math.PI / 180
            const b = ((i * 30) + 15 - 90) * Math.PI / 180
            return (
              <g key={name}>
                <line x1={100 + 70 * Math.cos(a)} y1={100 + 70 * Math.sin(a)} x2={100 + 96 * Math.cos(a)} y2={100 + 96 * Math.sin(a)} className="spoke" />
                <text x={100 + 83 * Math.cos(b)} y={100 + 83 * Math.sin(b)} transform={`rotate(${i * 30 + 15} ${100 + 83 * Math.cos(b)} ${100 + 83 * Math.sin(b)})`}>{name}</text>
              </g>
            )
          })}
        </svg>
        <AgathiyarEmblem className="wheel-sage" />
      </div>
      <div className="thunai">
        <SivaLingaEmblem className="thunai-linga" />
        <span>அண்ணாமலையார் துணை</span>
      </div>
      <p className="intro-eyebrow">தமிழ் ஜோதிட கணிப்பு</p>
      <h2 className="intro-title">துல்லியமான ஜாதகம், <span>ஒரே இடத்தில்</span></h2>
      <ul className="feature-list">
        {FEATURES.map(([d, title, sub]) => (
          <li key={title}>
            <span className="feature-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg></span>
            <span><b>{title}</b><small>{sub}</small></span>
          </li>
        ))}
      </ul>
    </aside>
  )
}
