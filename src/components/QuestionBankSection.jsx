import { useMemo, useState } from 'react'
import { QB_COUNT, QB_GROUPS, QB_TONE, QB_TOPICS, answerText, answerTopic, looseQuestions, planetTa, searchQuestions } from '../lib/questionBank.js'
import MicButton from './MicButton.jsx'
import { goSection } from '../lib/nav.js'
import { sectionsFor } from '../lib/sections.js'
import { signName } from '../lib/i18n.js'

// ❓ கேள்வி வங்கி: pick the customer's question → houses and karakas to check, how they stand in
// this chart, a verdict, and the dasa-bhukti periods that bring the matter.
const fmt = (iso) => iso.slice(0, 10).split('-').reverse().join('-')

export default function QuestionBankSection({ chart, name, notify }) {
  const [q, setQ] = useState('')
  const [group, setGroup] = useState('')
  const [pick, setPick] = useState(null) // { id, i }
  const secName = useMemo(() => Object.fromEntries(sectionsFor(chart).map((x) => [x[0], x[1][0]])), [chart])
  const term = q.trim()
  const strict = term ? searchQuestions(term) : null
  const loose = term && !strict.length
  const list = term ? (strict.length ? strict : looseQuestions(term)) : QB_TOPICS.filter((t) => !group || t.group === group).flatMap((t) => t.qs.map((qq, i) => ({ topic: t, q: qq, i })))
  const topic = pick && QB_TOPICS.find((t) => t.id === pick.id)
  const ans = useMemo(() => (topic ? answerTopic(chart, topic) : null), [chart, topic])
  const question = topic?.qs[pick.i]

  const open = (t, i) => {
    setPick({ id: t.id, i })
    setTimeout(() => document.getElementById('qb-answer')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
  }
  const heard = (t) => {
    setQ(t)
    const best = searchQuestions(t)[0] || looseQuestions(t, 1)[0]
    if (best) open(best.topic, best.i); else notify?.('பொருந்தும் கேள்வி இல்லை – வேறு வார்த்தையில் சொல்லுங்கள்', true)
  }
  const copy = async () => { try { await navigator.clipboard.writeText(answerText(name, question, topic, ans)); notify?.('நகலெடுக்கப்பட்டது') } catch { notify?.('நகலெடுக்க முடியவில்லை', true) } }

  return (
    <section id="sec-qbank" className="result-block qb">
      <h2 className="result-title">❓ கேள்வி வங்கி</h2>
      <p className="hint">வாடிக்கையாளர் கேட்கும் {QB_COUNT} கேள்விகள், {QB_GROUPS.length} பிரிவுகளில். கேள்வியைத் தொட்டால் எந்த பாவம் / காரகன் பார்க்க வேண்டும், இந்த ஜாதகத்தில் அவை எப்படி இருக்கின்றன, எந்த தசா-புத்தியில் நடக்கும் என்று வரும்.</p>
      <div className="qb-find">
        <input type="search" className="qb-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="கேள்வியைத் தேடுங்கள் அல்லது 🎤 சொல்லுங்கள்… (உதா: கல்யாணம் எப்போ?)" aria-label="கேள்வியைத் தேடு" />
        <MicButton onText={heard} notify={notify} label="கேள்வியைக் குரலில் சொல்லுங்கள்" />
      </div>
      {loose && list.length > 0 && <p className="hint">“{term}” – நெருங்கிய கேள்விகள்:</p>}
      {!term && (
        <div className="qb-groups" role="tablist">
          <button type="button" className={!group ? 'on' : ''} onClick={() => setGroup('')}>எல்லாம்</button>
          {QB_GROUPS.map(([id, label]) => <button key={id} type="button" className={group === id ? 'on' : ''} onClick={() => setGroup(group === id ? '' : id)}>{label}</button>)}
        </div>
      )}

      {ans && (
        <div id="qb-answer" className={`qb-answer t-${ans.tone}`}>
          <div className="qb-ahead">
            <b>❓ {question}</b>
            <button type="button" className="qb-x" onClick={() => setPick(null)} aria-label="மூடு">✕</button>
          </div>
          <div className="qb-look">
            {topic.houses.map((h) => <span key={h} className="qb-h">{h}-ம் இடம்</span>)}
            {ans.karakas.map((k) => <span key={k} className="qb-k">காரகன்: {planetTa(k)}</span>)}
          </div>
          <p className="qb-note"><b>பார்க்கும் முறை:</b> {topic.look}</p>
          <div className="qb-verdict"><span className="cal-tag">{QB_TONE[ans.tone][0]}</span> {QB_TONE[ans.tone][1]}</div>
          <div className="qb-tw"><table className="qb-table">
            <thead><tr><th>பாவம்</th><th>ராசி</th><th>அதிபதி நிலை</th><th>உள்ள கிரகம்</th><th>பரல்</th></tr></thead>
            <tbody>
              {ans.houses.map((x) => (
                <tr key={x.h}>
                  <td><b>{x.h}</b></td>
                  <td>{signName('ta', x.sign)}</td>
                  <td>{planetTa(x.lord)} → {x.lordHouse}-ல்{x.dig ? ` (${x.dig})` : ''}</td>
                  <td>{x.occ.map(planetTa).join(', ') || '—'}</td>
                  <td className={x.sav >= 28 ? 'av-hi' : x.sav < 25 ? 'av-lo' : ''}>{x.sav ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
          <ul className="qb-points">
            {ans.points.map((p, i) => <li key={i} className={p.good ? 'good' : p.warn ? 'warn' : ''}>{p.text}</li>)}
          </ul>
          <div className="qb-time">
            <b>⏳ எப்போது?</b>
            {ans.cur && <p>இப்போது: {planetTa(ans.cur.dasa)} தசை – {planetTa(ans.cur.bhukti)} புத்தி → {ans.curRel >= 3 ? <b className="qb-yes">இந்த விஷயத்தைத் தூண்டும் காலம்</b> : ans.curRel >= 1.5 ? 'ஓரளவு துணை செய்யும்' : 'இந்த விஷயத்துடன் நேரடித் தொடர்பு குறைவு'}</p>}
            {ans.periods.length ? (
              <ul>
                {ans.periods.map((p) => <li key={p.start} className={p.now ? 'now' : ''}>{p.now && <b>இப்போது · </b>}{planetTa(p.dasa)} – {planetTa(p.bhukti)} புத்தி: {fmt(p.start)} → {fmt(p.end)} <small>({p.why.join(', ')})</small></li>)}
              </ul>
            ) : <p className="hint">அடுத்த 15 ஆண்டில் நேரடியாகத் தொடர்புடைய புத்தி குறைவு – அந்தரம், குரு கோச்சாரம் பார்த்து முடிவு செய்யவும்.</p>}
          </div>
          <div className="actions">
            <button type="button" onClick={() => goSection(topic.sec)}>➜ {secName[topic.sec] || 'விவரம்'}</button>
            <button type="button" onClick={() => goSection('sec-dasa')}>➜ தசா புத்தி</button>
            <button type="button" onClick={copy}>📋 நகல்</button>
            <button type="button" className="rx-wa" onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(answerText(name, question, topic, ans))}`, '_blank', 'noopener')}>WhatsApp</button>
          </div>
          <p className="hint">இது பாவ-அதிபதி-காரகன் அடிப்படையிலான முதல் பார்வை. நவாம்சம், யோகங்கள், நடப்பு கோச்சாரம் சேர்த்து இறுதி முடிவு சொல்லவும்.</p>
        </div>
      )}

      <ol className="qb-list">
        {list.slice(0, term ? 60 : 400).map(({ topic: t, q: qq, i }) => (
          <li key={t.id + i}><button type="button" className={pick?.id === t.id && pick.i === i ? 'on' : ''} onClick={() => open(t, i)}>{qq}<small>{t.houses.join(', ')}-ம் இடம்</small></button></li>
        ))}
      </ol>
      {term && !list.length && <p className="hint">பொருந்தும் கேள்வி இல்லை – வேறு சொல்லில் தேடுங்கள்.</p>}
    </section>
  )
}
