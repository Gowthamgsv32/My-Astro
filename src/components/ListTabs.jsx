export function ReportsTab({ hidden, reports, onDelete }) {
  return (
    <section id="reports" className={`tab${hidden ? ' hidden' : ''}`}>
      <article>
        <h2>Saved Prediction Reports</h2>
        {reports.length ? reports.map((r) => (
          <div className="item" key={r.id}>
            <div>
              <b>{r.name}</b>
              <p>{new Date(r.created).toLocaleString('en-IN')} • {r.rules.length} matched rules</p>
              {r.rules.map((x, i) => <p key={i}><b>{x.title}:</b> {x.text}</p>)}
            </div>
            <button className="danger" onClick={() => onDelete(r.id)}>Delete</button>
          </div>
        )) : <p className="muted">Saved Reports இல்லை.</p>}
      </article>
    </section>
  )
}
