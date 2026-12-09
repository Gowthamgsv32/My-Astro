import { signs } from '../lib/astro.js'
import { groupByCategory } from '../lib/rules.js'

export default function PredictionPanel({ prediction, hasChart, onSave }) {
  if (!prediction) {
    return (
      <article>
        <h2>Prediction Preview</h2>
        <div id="preview" className="result muted">{hasChart ? 'Prediction உருவாக்கு என்பதை அழுத்தவும்.' : 'முதலில் ஜாதகத்தை கணக்கிட்டு, Rules பதிவு செய்யவும்.'}</div>
        <div className="actions"><button disabled>Save Report</button><button disabled>Print / Save PDF</button></div>
      </article>
    )
  }

  const { name, chart, transitSign, matches } = prediction
  const groups = groupByCategory(matches)
  return (
    <article>
      <h2>Prediction Preview</h2>
      <div id="preview" className="result">
        <h3>{name} – ஜோதிட விதிகள் அடிப்படையிலான பலன்கள்</h3>
        <p>லக்னம்: {signs[chart.ascSign]} | கோச்சார ராகு: {transitSign === '' ? 'தேர்வு செய்யவில்லை' : signs[Number(transitSign)]} | பொருந்திய விதிகள்: {matches.length}</p>
        {matches.length ? Object.entries(groups).map(([category, items]) => (
          <div key={category}>
            <h3>{category} ({items.length})</h3>
            {items.map((r, i) => (
              <div className="prediction" key={r.id + '-' + i}>
                <b>{r.title}</b>
                <p>{r.text}</p>
                {r.conditionNotes && <p className="hint">⚠ Additional unverified condition: {r.conditionNotes}</p>}
                <small>Rule ID: {r.id} {r.source ? ' • ' + r.source : ''}</small>
              </div>
            ))}
          </div>
        )) : <p>பொருந்தும் விதி இல்லை. PDF Knowledge-ல் விதிகளை Approve செய்யவும் அல்லது நிபந்தனைகளை மாற்றவும்.</p>}
        <p className="hint">இந்த பலன்கள் ஜோதிடக் குறிப்புகளின் நேரடி உரைகள்; AI உருவாக்கிய விளக்கங்கள் அல்ல. மருத்துவம்/சட்டம்/நிதி முடிவுகளுக்குப் பயன்படுத்த வேண்டாம்.</p>
      </div>
      <div className="actions">
        <button onClick={onSave}>Save Report</button>
        <button onClick={() => window.print()}>Print / Save PDF</button>
      </div>
    </article>
  )
}
