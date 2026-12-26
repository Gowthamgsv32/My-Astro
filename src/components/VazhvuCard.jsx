import { useMemo, useState } from 'react'
import { SIGNS, TA, VZ_SOURCE, pastBhuktis, vazhvu, yogaPlanet } from '../lib/vazhvu.js'

const ym = (s) => s.split('-').reverse().join('/')

/** வாழ்க்கையில் ஜெயிக்க: 12 பாவ வடிகட்டல் (ராசி→நவாம்சம் ✓/✗), சேர்க்கை, தசை கூட்டணி, வாழ்வியல் பரிகாரம். */
export default function VazhvuCard({ chart }) {
  const v = useMemo(() => vazhvu(chart), [chart])
  const past = useMemo(() => (chart.utc && chart.dasa ? pastBhuktis(chart) : []), [chart])
  const [picked, setPicked] = useState({})
  if (!v) return null
  const yp = yogaPlanet(past, picked)
  const good = v.rows.filter((r) => r.tone === 'g').map((r) => r.h), weak = v.rows.filter((r) => r.tone === 'b').map((r) => r.h)
  const tally = v.rows.filter((r) => r.net < 0).map((r) => r.h)
  return (
    <details id="nt-vazhvu" className="nt-card vz">
      <summary><b>🏆 வாழ்க்கையில் ஜெயிக்க – 12 பாவ வடிகட்டல் & வாழ்வியல் பரிகாரம்</b></summary>

      <h4>1. பாவாதிபதி: ராசி → நவாம்சம் (✓ / ✗)</h4>
      <p className="vz-sum">
        <span className="t-g">பலமான பாவங்கள்: {good.join(', ') || '—'}</span> · <span className="t-b">கவனிக்க: {weak.join(', ') || '—'}</span>
      </p>
      <table className="mini-table vz-table">
        <thead><tr><th>பாவம்</th><th>அதிபதி</th><th>ராசி→நவாம்சம்</th><th>நிலை</th><th className="astro-only">+ / −</th></tr></thead>
        <tbody>{v.rows.map((r) => (
          <tr key={r.h} className={`t-${r.tone}`}>
            <td><b>{r.h}</b></td><td>{TA[r.L]}</td><td>{SIGNS[r.sign]} → {SIGNS[r.d9]} ({r.n})</td>
            <td>{r.mark} {r.label}</td>
            <td className="astro-only">+{r.plus} / −{r.minus}{r.star === 'g' ? ' ⭐' : r.star === 'b' ? ' ⚠' : ''}</td>
          </tr>
        ))}</tbody>
      </table>
      <p className="hint astro-only">🔒 + = {v.protect.map(([p, l]) => `${l} ${TA[p]}`).join(', ')} தொடர்பு · − = {v.danger.map(([p, l]) => `${l} ${TA[p]}`).join(', ')} தொடர்பு (சேர்க்கை / பார்வை / சாரம்). ⭐ = சார நாதன் 5 / 9-ம் அதிபதி; ⚠ = 8-ம் / பாதக அதிபதி. யோகி / அவயோகியையும் கர்மா பகுதியில் சேர்த்துப் பாருங்கள்.{tally.length ? ` சமன் செய்த பின் (Tally) தடை அதிகமான பாவங்கள்: ${tally.join(', ')}.` : ''}</p>

      {v.combos.length > 0 && <>
        <h4>2. முக்கியச் சேர்க்கைகள்</h4>
        <ul className="su-list">{v.combos.map((c) => <li key={c.title} className={`t-${c.tone}`}><b>{c.title}:</b> {c.text}</li>)}</ul>
      </>}

      {v.dasa && <>
        <h4>3. நடப்பு {TA[v.dasa.D]} தசை – கூட்டணி & களம்</h4>
        <ul className="su-list">
          <li className="t-g"><b>கூட்டணி (தசா நாதனைப் பார்ப்பவர் / சேர்ந்தவர்):</b> {v.dasa.allies.map((p) => TA[p]).join(', ') || 'இல்லை – தனித்து இயங்கும் தசை'}</li>
          <li><b>செயல்படும் களம் (தசா நாதன் பார்க்கும் பாவம்):</b> {v.dasa.field.join(', ')}</li>
          <li className="t-b"><b>முரண் (தசா நாதனுக்கு 6 / 8-ல்):</b> {v.dasa.clash.map((p) => TA[p]).join(', ') || 'இல்லை'}{v.dasa.clashBad >= 2 ? ' – இரு தடைக் கிரகங்கள் 6 / 8-ல் மறைவதால் சில நேரம் மோதல் குறையும்' : ''}</li>
          <li><b>வேகம்:</b> தசா நாதன் {v.dasa.mod} ராசியில் – {v.dasa.mod === 'சரம்' ? 'நிகழ்வுகள் விரைவாக நடக்கும்' : v.dasa.mod === 'ஸ்திரம்' ? 'ஆவணச் சரிபார்ப்புக்குப் பின் மெதுவான முன்னேற்றம்' : 'தகுதி, சூழலுக்கு ஏற்ப மாறும்'}.</li>
        </ul>
      </>}

      <h4>4. வாழ்வியல் பரிகாரம்</h4>
      <ul className="su-list">
        {v.l1.map((t) => <li key={t}>{t}</li>)}
        {v.niv.map((x) => <li key={x.p} className="astro-only">🔒 <b>நிவர்த்தி ஸ்தானம்:</b> {x.role} அதிபதி {TA[x.p]} தசை / புத்தி நடக்கிறது – அதற்கு 7-ம் இடம் {SIGNS[x.sign]}; எதிர் நட்சத்திரம் {x.nak}{x.tree ? ` – விருட்சம் ${x.tree}; அந்த மரமுள்ள தலத்தில் வழிபாடு` : ''}.</li>)}
        {v.balance.map((t) => <li key={t} className="t-b">{t}</li>)}
        {v.tr.map((t) => <li key={t} className="t-g">{t}</li>)}
        <li>கடந்த கால கர்மாவுக்கு: பறவை / உயிரினங்களுக்கு உணவு. எதிர்கால மாற்றத்துக்கு: மரம் நடுதல், விருட்சத் தல வழிபாடு.</li>
      </ul>

      {past.length > 0 && <>
        <h4>5. யோகக் கிரகத்தைக் கண்டறி</h4>
        <p className="hint">வாடிக்கையாளரிடம் "எந்த வருடங்களில் மகிழ்ச்சியாக இருந்தீர்கள்?" என்று கேட்டு அந்தப் புத்திகளைத் தொடுங்கள். எந்தக் கிரகமும் நிரந்தரமாக நல்லதோ கெட்டதோ அல்ல.</p>
        <div className="vz-past">{past.map((x) => (
          <button key={x.key} type="button" className={picked[x.key] ? 'on' : ''} onClick={() => setPicked((s) => ({ ...s, [x.key]: !s[x.key] }))}>
            {TA[x.dasa]}–{TA[x.bhukti]} <small>{ym(x.start)}–{ym(x.end)}</small>
          </button>
        ))}</div>
        {yp.length > 0 && <p className="vz-yp">⭐ யோகக் கிரகம்: <b>{TA[yp[0][0]]}</b>{yp[1] ? ` · அடுத்து ${TA[yp[1][0]]}` : ''} – இவரின் தசை / புத்தி, கிழமை, நிறம் சாதகம்.</p>}
      </>}
      <p className="page">({VZ_SOURCE})</p>
    </details>
  )
}
