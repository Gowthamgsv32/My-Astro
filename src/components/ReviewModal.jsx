import { useEffect } from 'react'
import { reviewCategories, validateReviewedRule } from '../lib/rules.js'
import { AdvancedRuleFields, HouseOptions, PlanetOptions } from './options.jsx'

export default function ReviewModal({ block, existing, onApprove, onClose, notify }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const submit = (e) => {
    e.preventDefault()
    const v = Object.fromEntries(new FormData(e.target))
    const problem = validateReviewedRule(v)
    if (problem) return notify(problem, true)
    onApprove(v)
  }

  const d = existing || {}
  return (
    <div className="review-overlay">
      <div className="review-modal" role="dialog" aria-modal="true">
        <h2>PDF Rule Review</h2>
        <p><b>{block.source_file} • Page {block.page}</b></p>
        <p className="source-text">{block.text}</p>
        <form onSubmit={submit}>
          <label>Rule Name<input name="title" required defaultValue={d.title || 'PDF Rule ' + block.id} /></label>
          <label>Rule Type
            <select name="ruleType" defaultValue={d.ruleType || 'transit_planet'}>
              <option value="transit_planet">கோச்சார ராகு – ஜனன கிரகம் மீது</option>
              <option value="transit_house">கோச்சார ராகு – பாவகம்</option>
              <option value="natal">ஜனன கிரகம்</option>
            </select>
          </label>
          <label>ஜனன கிரகம்<select name="planet" defaultValue={d.planet || ''}><option value="">தேர்வு இல்லை</option><PlanetOptions /></select></label>
          <label>பாவகம் (Transit House அல்லது கூடுதல் Condition)<select name="house" defaultValue={d.house || ''}><option value="">தேர்வு இல்லை</option><HouseOptions /></select></label>
          <label>பலன் வகை<select name="category" defaultValue={d.category || reviewCategories[0]}>{reviewCategories.map((v) => <option key={v}>{v}</option>)}</select></label>
          <AdvancedRuleFields defaults={d} />
          <label>Prediction Text – OCR பிழைகளைத் திருத்தவும்<textarea name="text" rows={5} required defaultValue={d.text || block.text} /></label>
          <div className="actions">
            <button className="primary" type="submit">Approve & Save Rule</button>
            <button type="button" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  )
}
