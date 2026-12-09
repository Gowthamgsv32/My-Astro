import { useDeferredValue, useMemo, useState } from 'react'

export default function KnowledgeTab({ hidden, library, reviewed, rules, onReview }) {
  const [query, setQuery] = useState('')
  const q = useDeferredValue(query).trim().toLocaleLowerCase()

  const found = useMemo(
    () => library.filter((x) => !q || x.text.toLocaleLowerCase().includes(q) || x.source_file.toLocaleLowerCase().includes(q)),
    [library, q],
  )
  const approvedIds = useMemo(() => new Set(rules.filter((r) => r.knowledgeId).map((r) => r.knowledgeId)), [rules])

  return (
    <section id="knowledge" className={`tab${hidden ? ' hidden' : ''}`}>
      <article>
        <h2>PDF Knowledge Bank – 5 Books</h2>
        <p className="hint">அனைத்து extracted பகுதிகளும் ஆய்வுக்காக மட்டுமே. தானாக Rule எனக் கருதப்படாது. 8 ஆரம்ப மாதிரி விதிகள் இணைக்கப்பட்டுள்ளன. பிற பகுதிகளை நீங்கள் சரிபார்த்து Approve செய்யலாம்.</p>
        <label>PDF உரையில் தேடவும்<input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ராகு / திருமணம் / குரு ..." /></label>
        <div>{library.length} PDF text blocks • {found.length} search matches • {approvedIds.size} approved imports • {reviewed.length} sample rules</div>
        <p className="hint">குறிப்பு: OCR உரையில் பிழைகள் இருக்கலாம். ஒவ்வொரு விதியின் நிபந்தனையையும் திருத்தி Approve செய்யுங்கள். Approve செய்யாத பகுதிகள் Prediction-க்கு வராது.</p>
        <div>
          {found.length ? found.slice(0, 100).map((x) => (
            <div className="item" key={x.id}>
              <div>
                <small>{x.id} • {x.source_file} • Page {x.page} • {approvedIds.has(x.id) ? 'Approved' : 'Needs review'}</small>
                <p>{x.text}</p>
              </div>
              <button onClick={() => onReview(x.id)}>Review / Import</button>
            </div>
          )) : <p>முடிவுகள் இல்லை</p>}
        </div>
      </article>
    </section>
  )
}
