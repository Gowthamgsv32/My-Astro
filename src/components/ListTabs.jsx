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

export function CustomersTab({ hidden, customers, onLoad, onDelete }) {
  return (
    <section id="customers" className={`tab${hidden ? ' hidden' : ''}`}>
      <article>
        <h2>Saved Customers</h2>
        {customers.length ? customers.map((c) => (
          <div className="item" key={c.id}>
            <div>
              <b>{c.name}</b>
              <p>{c.dob} {c.time} • {c.chart ? 'Chart saved' : 'No chart'}</p>
            </div>
            <div className="actions">
              <button onClick={() => onLoad(c)}>Load</button>
              <button className="danger" onClick={() => onDelete(c.id)}>Delete</button>
            </div>
          </div>
        )) : <p className="muted">Customers இல்லை.</p>}
      </article>
    </section>
  )
}
