import { names, signs } from '../lib/astro.js'
import { ruleCategories, validateNewRule } from '../lib/rules.js'
import { AdvancedRuleFields, HouseOptions, PlanetOptions, SignOptions } from './options.jsx'

export default function RulesTab({ hidden, rules, onAdd, onDelete, notify }) {
  const submit = (e) => {
    e.preventDefault()
    const v = Object.fromEntries(new FormData(e.target))
    const problem = validateNewRule(v)
    if (problem === false) return
    if (problem) return notify(problem, true)
    if (onAdd(v)) {
      e.target.reset()
      notify('Rule saved')
    }
  }

  return (
    <section id="rules" className={`tab${hidden ? ' hidden' : ''}`}>
      <article>
        <h2>புதிய Astrology Rule</h2>
        <p className="hint">விதி பொருந்த வேண்டிய கிரகம், பாவகம், ராசியை தேர்வு செய்யவும். Any = எந்த மதிப்பும். ஒரே Rule-இன் அனைத்து நிபந்தனைகளும் பொருந்த வேண்டும்.</p>
        <form onSubmit={submit}>
          <label>விதியின் பெயர்<input name="title" required placeholder="உதா: திருமண விதி 01" /></label>
          <label>Category<select name="category">{ruleCategories.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label>கிரகம்<select name="planet"><option value="">Any</option><PlanetOptions /></select></label>
          <label>பாவகம்<select name="house"><option value="">Any</option><HouseOptions /></select></label>
          <label>ராசி<select name="sign"><option value="">Any</option><SignOptions /></select></label>
          <label>Rule வகை
            <select name="ruleType">
              <option value="natal">ஜனன கிரக நிலை</option>
              <option value="transit_planet">கோச்சார ராகு – ஜனன கிரகம் மீது</option>
              <option value="transit_house">கோச்சார ராகு – பாவகம்</option>
            </select>
          </label>
          <AdvancedRuleFields />
          <label>மூல PDF / Page (விருப்பம்)<input name="source" placeholder="PDF பெயர், பக்கம்" /></label>
          <label>உங்கள் Prediction Text<textarea name="text" rows={4} required placeholder="உங்கள் சொந்த ஜோதிட விளக்கம்" /></label>
          <button className="primary" type="submit">Save Rule</button>
        </form>
      </article>
      <article>
        <h2>Saved Rules <span>({rules.length})</span></h2>
        {rules.length ? rules.map((r) => (
          <div className="item" key={r.id}>
            <div>
              <b>{r.title}</b>
              <p>{r.category} | {r.planet ? names[r.planet] : 'Any'} | House: {r.house || 'Any'} | Sign: {r.sign !== '' && r.sign != null ? signs[Number(r.sign)] : 'Any'}</p>
              <p>{r.text}</p>
            </div>
            <button className="danger" onClick={() => onDelete(r.id)}>Delete</button>
          </div>
        )) : <p className="muted">இன்னும் Rules இல்லை.</p>}
      </article>
    </section>
  )
}
