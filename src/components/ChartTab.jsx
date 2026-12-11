import { useState } from 'react'
import BasicDetails from './BasicDetails.jsx'
import BirthForm from './BirthForm.jsx'
import DasaSection from './DasaSection.jsx'
import HoroscopeView, { modeLabel } from './HoroscopeView.jsx'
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
import { predictionCategories } from '../lib/rules.js'

export default function ChartTab({ hidden, form, setForm, chart, setChart, prediction, busy, onGenerate, onSaveCustomer, onPredict, onSaveReport, notify }) {
  const [transitSign, setTransitSign] = useState('')
  const [category, setCategory] = useState('')
  const lang = form.lang

  return (
    <section id="chart" className={`tab${hidden ? ' hidden' : ''}`}>
      <div className="form-column">
        <BirthForm form={form} setForm={setForm} onGenerate={onGenerate} busy={busy} notify={notify} />
        <PhotoImport setForm={setForm} onChart={setChart} notify={notify} />
        <details className="manual-details">
          <summary>Manual Planet Entry (கிரக நிலைகளை நேரடியாக உள்ளிட)</summary>
          <ManualEntry onChart={setChart} notify={notify} />
        </details>
      </div>

      {chart && (
        <div id="results" className="results">
          <article className="result-card">
            <ResultHero chart={chart} name={chart.name || form.name} lang={lang} onSave={onSaveCustomer} />
            <BasicDetails chart={chart} lang={lang} />
            <KelviSection key={'kelvi-' + (chart.utc || 'manual')} chart={chart} lang={lang} />
            <RahuGocharaSection chart={chart} lang={lang} />
            <HoroscopeView chart={chart} lang={lang} />
            <DasaSection key={chart.utc || 'manual'} chart={chart} lang={lang} />
            <PanchangaPalanSection chart={chart} lang={lang} />
            <KarmaSection key={'karma-' + (chart.utc || 'manual')} chart={chart} lang={lang} />
          </article>

          <article>
            <h2>உங்கள் Rules மூலம் பலன்</h2>
            <label>கோச்சார ராகு ராசி (நீங்கள் சரிபார்த்து உள்ளிடவும்)
              <select value={transitSign} onChange={(e) => setTransitSign(e.target.value)}><option value="">தேர்வு செய்யவும்</option><SignOptions /></select>
            </label>
            <label>பலன் வகை
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">அனைத்து வகைகள்</option>
                {predictionCategories.map((x) => <option key={x}>{x}</option>)}
              </select>
            </label>
            <button className="primary" onClick={() => onPredict(transitSign, category)}>உங்கள் Rules மூலம் Prediction உருவாக்கு</button>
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
  const jump = (id) => (e) => {
    e.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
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
      <nav className="section-nav" aria-label={t(lang, 'charts')}>
        {SECTIONS.filter(([, , show]) => show(chart)).map(([id, label]) => (
          <a key={id} href={`#${id}`} onClick={jump(id)}>{label[en ? 1 : 0]}</a>
        ))}
      </nav>
    </div>
  )
}
