import { useState } from 'react'
import BirthForm from './BirthForm.jsx'
import HoroscopeView, { modeLabel } from './HoroscopeView.jsx'
import ManualEntry from './ManualEntry.jsx'
import PredictionPanel from './PredictionPanel.jsx'
import { SignOptions } from './options.jsx'
import { predictionCategories } from '../lib/rules.js'

export default function ChartTab({ hidden, form, setForm, chart, setChart, prediction, onCalculate, onSaveCustomer, onPredict, onSaveReport, notify }) {
  const [transitSign, setTransitSign] = useState('')
  const [category, setCategory] = useState('')

  return (
    <section id="chart" className={`tab${hidden ? ' hidden' : ''}`}>
      <div className="columns">
        <BirthForm form={form} setForm={setForm} onCalculate={onCalculate} onSaveCustomer={onSaveCustomer} notify={notify} />
        <ManualEntry onChart={setChart} notify={notify} />
      </div>
      <article>
        <h2>ஜாதக கிரக நிலைகள் <span>{modeLabel(chart)}</span></h2>
        <HoroscopeView chart={chart} />
        <label>கோச்சார ராகு ராசி (நீங்கள் சரிபார்த்து உள்ளிடவும்)
          <select value={transitSign} onChange={(e) => setTransitSign(e.target.value)}><option value="">தேர்வு செய்யவும்</option><SignOptions /></select>
        </label>
        <label>பலன் வகை
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">அனைத்து வகைகள்</option>
            {predictionCategories.map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>
        <button className="primary" disabled={!chart} onClick={() => onPredict(transitSign, category)}>உங்கள் Rules மூலம் Prediction உருவாக்கு</button>
      </article>
      <PredictionPanel prediction={prediction} hasChart={!!chart} onSave={onSaveReport} />
    </section>
  )
}
