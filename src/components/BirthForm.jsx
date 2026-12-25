import { useState } from 'react'
import { AYANAMSAS, getAyanamsaKey, setAyanamsaKey } from '../lib/astro.js'
import { LANGS } from '../lib/i18n.js'
import { ClearableInput, DateSelects, PlaceField, TimeSelects } from './fields.jsx'

export { birthDateTime, formFieldsFrom, placeFromItem } from './fields.jsx'

export const emptyBirthForm = {
  name: '', gender: 'male', year: '', month: '', day: '', hour: '', minute: '', ampm: 'AM',
  placeText: '', place: null, offset: '+05:30', lang: 'ta',
}

export default function BirthForm({ form, setForm, onGenerate, busy, notify }) {
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const [aya, setAya] = useState(getAyanamsaKey)
  const changeAya = (e) => { setAyanamsaKey(e.target.value); setAya(e.target.value) }

  const submit = (e) => {
    e.preventDefault()
    onGenerate()
  }

  return (
    <form className="birth-card" onSubmit={submit}>
      <h2 className="birth-title"><span aria-hidden="true">☼</span> பிறப்பு விவரங்கள்</h2>
      <p className="birth-sub">பிறந்த தேதி, நேரம், இடம் கொடுத்தால் முழு ஜாதகமும் உடனே.</p>

      <label className="field-label" htmlFor="bf-name">பெயர்</label>
      <ClearableInput id="bf-name" value={form.name} onChange={set('name')} onClear={() => setForm((f) => ({ ...f, name: '' }))} placeholder="பெயர்" />

      <span className="field-label">பாலினம்</span>
      <div className="radios" role="radiogroup" aria-label="பாலினம்">
        <label><input type="radio" name="gender" value="male" checked={form.gender === 'male'} onChange={set('gender')} /> ஆண்</label>
        <label><input type="radio" name="gender" value="female" checked={form.gender === 'female'} onChange={set('gender')} /> பெண்</label>
      </div>

      <span className="field-label">பிறந்த தேதி</span>
      <DateSelects form={form} setForm={setForm} />

      <span className="field-label">பிறந்த நேரம்</span>
      <TimeSelects form={form} setForm={setForm} />

      <label className="field-label" htmlFor="bf-place">பிறந்த இடம்</label>
      <PlaceField id="bf-place" form={form} setForm={setForm} notify={notify} />

      <details className="form-settings">
        <summary>⚙️ அமைப்புகள் <small>{LANGS.find(([v]) => v === form.lang)?.[1] || 'Tamil'} · {AYANAMSAS[aya]?.ta}</small></summary>
      <div className="form-pair">
        <div>
          <label className="field-label" htmlFor="bf-lang">மொழி</label>
          <select id="bf-lang" value={form.lang} onChange={set('lang')}>
            {LANGS.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="bf-aya">அயனாம்சம்</label>
          <select id="bf-aya" value={aya} onChange={changeAya}>
            {Object.entries(AYANAMSAS).map(([k, a]) => <option key={k} value={k}>{a.ta}</option>)}
          </select>
        </div>
      </div>
      </details>

      <div className="generate-row">
        <button type="submit" className="generate" disabled={busy}>{busy ? <><span className="spinner" aria-hidden="true" />கணக்கிடுகிறது…</> : <>ஜாதகத்தை உருவாக்குங்கள் <span aria-hidden="true">→</span></>}</button>
      </div>
    </form>
  )
}
