import { useState } from 'react'
import BasicDetails from './BasicDetails.jsx'
import BirthForm from './BirthForm.jsx'
import DasaSection from './DasaSection.jsx'
import HoroscopeView, { modeLabel } from './HoroscopeView.jsx'
import ManualEntry from './ManualEntry.jsx'
import PanchangaPalanSection from './PanchangaPalanSection.jsx'
import PredictionPanel from './PredictionPanel.jsx'
import { SignOptions } from './options.jsx'
import { fmtDate } from '../lib/i18n.js'
import { predictionCategories } from '../lib/rules.js'

export default function ChartTab({ hidden, form, setForm, chart, setChart, prediction, busy, onGenerate, onSaveCustomer, onPredict, onSaveReport, notify }) {
  const [transitSign, setTransitSign] = useState('')
  const [category, setCategory] = useState('')
  const lang = form.lang

  return (
    <section id="chart" className={`tab${hidden ? ' hidden' : ''}`}>
      <div className="form-column">
        <BirthForm form={form} setForm={setForm} onGenerate={onGenerate} busy={busy} notify={notify} />
        <details className="manual-details">
          <summary>Manual Planet Entry (கிரக நிலைகளை நேரடியாக உள்ளிட)</summary>
          <ManualEntry onChart={setChart} notify={notify} />
        </details>
      </div>

      {chart && (
        <div id="results" className="results">
          <article className="result-card">
            <div className="result-head">
              <div>
                <h2>{chart.name || form.name || (lang === 'en' ? 'Horoscope' : 'ஜாதகம்')} <span className="mode">{modeLabel(chart)}</span></h2>
                {chart.method === 'automatic' && (
                  <p className="hint">
                    {fmtDate(chart.utc, chart)} • {chart.birthTime} • {chart.birthPlace} • UTC{chart.utcOffset}{chart.timeZone ? ` (${chart.timeZone})` : ''}
                  </p>
                )}
                {chart.method === 'manual' && <p className="hint">Manual Entry-ல் degrees இல்லாததால் பஞ்சாங்கம், நவாம்சம், தசா புத்தி கணக்கிட முடியாது.</p>}
              </div>
              <button type="button" onClick={onSaveCustomer}>Save Customer</button>
            </div>
            <BasicDetails chart={chart} lang={lang} />
            <HoroscopeView chart={chart} lang={lang} />
            <DasaSection key={chart.utc || 'manual'} chart={chart} lang={lang} />
            <PanchangaPalanSection chart={chart} lang={lang} />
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
