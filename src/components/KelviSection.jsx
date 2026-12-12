import { useState } from 'react'
import { currentPeriod, subPeriods } from '../lib/dasa.js'
import { fmtDate, planetName, signName } from '../lib/i18n.js'
import { GRADE_TEXT, HOUSE_HEADLINE, HOUSE_MATTERS, KELVI_SOURCE, ageNote, customerQuestion, grade, houseSummary } from '../lib/kelvi.js'
import { planets } from '../lib/astro.js'
import { DASA_ORDER } from '../lib/tables.js'

const today = () => new Date().toISOString().slice(0, 10)
const TONE = {
  good: ['நன்மை', 'Good'],
  'mixed-good': ['ஓரளவு நன்மை', 'Mostly good'],
  mixed: ['கலப்பு', 'Mixed'],
  bad: ['தீமை', 'Adverse'],
}

/** "எதற்காக ஜாதகம் பார்க்க வந்தார்?" – customer's question, planet grades and house summary. */
export default function KelviSection({ chart, lang }) {
  const en = lang === 'en'
  const [date, setDate] = useState(today)
  const [manualDasa, setManualDasa] = useState('')
  const [manualBhukti, setManualBhukti] = useState('')
  const [showAll, setShowAll] = useState(false)
  if (!Number.isInteger(chart.ascSign)) return null

  const at = date ? new Date(date + 'T12:00:00') : new Date()
  const period = chart.dasa ? currentPeriod(chart.dasa, at) : null
  const dasaLord = period?.dasa || manualDasa
  const bhuktiLord = period?.bhukti || manualBhukti
  const dasaRow = chart.dasa?.dasas.find((d) => d.lord === dasaLord)
  const q = customerQuestion(chart, { dasaLord, bhuktiLord, dasa: dasaRow })
  const age = chart.utc ? Math.floor((at - new Date(chart.utc)) / (365.2425 * 86400000)) : null
  const P = (p) => planetName(lang, p)
  const ord = (n) => (en ? `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}` : `${n}-ம்`)
  const gradeOf = (p) => grade(p, chart.positions[p]?.house)
  const triggerNow = q?.trigger && at >= new Date(q.trigger.start) && at < new Date(q.trigger.end)
  const counts = [1, 2, 3].map((g) => planets.filter((p) => gradeOf(p) === g))

  return (
    <section id="sec-kelvi" className="result-block kelvi">
      <h2 className="result-title">{en ? "Customer's Question – why have they come?" : 'வாடிக்கையாளர் கேள்வி – எதற்காக ஜாதகம் பார்க்க வந்தார்?'}</h2>

      <div className="kelvi-controls">
        <label>{en ? 'Consultation date' : 'ஜாதகம் பார்க்கும் தேதி'}
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        {age != null && age >= 0 && <div className="kelvi-age"><span>{en ? 'Age' : 'வயது'}</span><b>{age}</b></div>}
        {!chart.dasa && (
          <>
            <label>{en ? 'Dasa lord' : 'திசா நாதன்'}
              <select value={manualDasa} onChange={(e) => setManualDasa(e.target.value)}>
                <option value="">{en ? 'Choose' : 'தேர்வு செய்யவும்'}</option>
                {DASA_ORDER.map((p) => <option key={p} value={p}>{P(p)}</option>)}
              </select>
            </label>
            <label>{en ? 'Bhukti lord' : 'புத்தி நாதன்'}
              <select value={manualBhukti} onChange={(e) => setManualBhukti(e.target.value)}>
                <option value="">—</option>
                {DASA_ORDER.map((p) => <option key={p} value={p}>{P(p)}</option>)}
              </select>
            </label>
          </>
        )}
      </div>

      {q ? (
        <div className="kelvi-answer">
          <p className="eyebrow">{en ? 'They have come to ask about' : 'இவர் கேட்க வந்த கேள்வி'}</p>
          <h3><span className="house-no">{q.main.house}</span>{en ? ` ${ord(q.main.house)} house – ` : '-ம் பாவம் – '}{HOUSE_HEADLINE[q.main.house - 1][en ? 1 : 0]}</h3>
          <ol className="kelvi-steps">
            <li>
              {en ? 'Running dasa' : 'நடப்பு திசை'}: <b>{P(dasaLord)}</b>{bhuktiLord ? <> / {en ? 'bhukti' : 'புத்தி'}: <b>{P(bhuktiLord)}</b></> : null}
            </li>
            <li>
              {P(dasaLord)} {en ? `is in the ${ord(q.main.from)} house from Lagna` : `லக்னத்திலிருந்து ${q.main.from}-ம் இடத்தில் உள்ளார்`}
              {gradeOf(dasaLord) && <> – <GradePill g={gradeOf(dasaLord)} lang={lang} /> ({GRADE_TEXT[gradeOf(dasaLord)][en ? 3 : 2]})</>}
            </li>
            <li>
              {en
                ? `${P(dasaLord)} affects the ${ord(q.main.nth)} house from where it stands = the ${ord(q.main.house)} house from Lagna (${signName(lang, q.main.sign)}, lord ${P(q.main.lord)}).`
                : `${P(dasaLord)} நின்ற இடத்திலிருந்து ${q.main.nth === 1 ? 'அதே' : `${q.main.nth}-ம்`} இடம் பாதிக்கும் = லக்னத்திலிருந்து ${q.main.house}-ம் இடம் (${signName(lang, q.main.sign)}, அதிபதி ${P(q.main.lord)}).`}
            </li>
            {q.trigger && (
              <li className={triggerNow ? 'now' : ''}>
                {en
                  ? `It surely comes up in ${P(q.main.lord)} bhukti: ${fmtDate(q.trigger.start, chart)} – ${fmtDate(q.trigger.end, chart)}`
                  : `${P(q.main.lord)} புத்தியில் (${fmtDate(q.trigger.start, chart)} – ${fmtDate(q.trigger.end, chart)}) இந்த இடத்தின் பாதிப்பு கண்டிப்பாக வரும்; அதற்கு முன்பே தெரியத் தொடங்கும்.`}
                {triggerNow && <em className="badge">{en ? 'Now' : 'இப்போது'}</em>}
                {(() => {
                  // Peak inside that bhukti: the antaram of the dasa lord (it is the dasa lord that points at this house).
                  const pk = subPeriods(q.trigger.lord, q.trigger.start, q.trigger.end).find((x) => x.lord === dasaLord)
                  return pk && (
                    <div className="kelvi-peak">
                      {en
                        ? `Peak: ${P(dasaLord)} antara in it, ${fmtDate(pk.start, chart)} – ${fmtDate(pk.end, chart)}`
                        : `உச்சக்கட்டம்: அந்த புத்தியில் ${P(dasaLord)} அந்தரம் (${fmtDate(pk.start, chart)} – ${fmtDate(pk.end, chart)}) – தசா நாதனே இந்த இடத்தைத் தொடுவதால் இந்த மாதங்களில் விஷயம் தெளிவாக வெளிப்படும்.`}
                    </div>
                  )
                })()}
              </li>
            )}
            {q.sub && q.sub.house !== q.main.house && (
              <li>
                {en
                  ? `Bhukti lord ${P(bhuktiLord)} also touches the ${ord(q.sub.house)} house (${HOUSE_HEADLINE[q.sub.house - 1][1]}).`
                  : `புத்தி நாதன் ${P(bhuktiLord)} – லக்னத்திலிருந்து ${q.sub.house}-ம் இடத்தையும் தொடுகிறார் (${HOUSE_HEADLINE[q.sub.house - 1][0]}).`}
              </li>
            )}
          </ol>
          {!en && <p className="kelvi-note">{ageNote(q.main.house, age)}</p>}
          <div className="matters">
            {(showAll ? HOUSE_MATTERS[q.main.house - 1].items : HOUSE_MATTERS[q.main.house - 1].items.slice(0, 12)).map((m) => <span key={m} className="tag">{m}</span>)}
            {HOUSE_MATTERS[q.main.house - 1].items.length > 12 && (
              <button type="button" className="linkish" onClick={() => setShowAll((s) => !s)}>
                {showAll ? (en ? 'Show less' : 'குறைவாக காட்டு') : `+${HOUSE_MATTERS[q.main.house - 1].items.length - 12} ${en ? 'more' : 'மேலும்'}`}
              </button>
            )}
          </div>
          <p className="page">({en ? 'p.' : 'பக்கம்'} 4–5, {HOUSE_MATTERS[q.main.house - 1].page})</p>
        </div>
      ) : (
        <p className="hint">{en ? 'Choose the dasa lord to see the question.' : 'கேள்வியைக் காண திசா நாதனைத் தேர்வு செய்யவும்.'}</p>
      )}

      <h3 className="sub-title">{en ? 'Planet grades (ரகம்) from Lagna' : 'கிரகங்களின் ரகம் (லக்னத்திலிருந்து)'}</h3>
      <div className="grade-summary">
        {[1, 2, 3].map((g, i) => (
          <div key={g} className={`grade-box g${g}`}>
            <b>{counts[i].length}</b>
            <span>{GRADE_TEXT[g][en ? 1 : 0]}</span>
            <small>{counts[i].map(P).join(', ') || '—'}</small>
          </div>
        ))}
      </div>
      <div className="scroll">
        <table className="grade-table">
          <thead><tr><th>{en ? 'Planet' : 'கிரகம்'}</th><th>{en ? 'House' : 'இடம்'}</th><th>{en ? 'Grade' : 'ரகம்'}</th><th>{en ? 'Result' : 'பலன்'}</th></tr></thead>
          <tbody>
            {planets.map((p) => {
              const g = gradeOf(p)
              return (
                <tr key={p} className={p === dasaLord ? 'current' : ''}>
                  <td>{P(p)}{p === dasaLord && <em className="badge">{en ? 'Dasa' : 'திசை'}</em>}{p === bhuktiLord && p !== dasaLord && <em className="badge alt">{en ? 'Bhukti' : 'புத்தி'}</em>}</td>
                  <td>{chart.positions[p]?.house ?? '—'}</td>
                  <td>{g ? <GradePill g={g} lang={lang} /> : '—'}</td>
                  <td>{g ? GRADE_TEXT[g][en ? 3 : 2] : '—'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <h3 className="sub-title">{en ? '12 houses – lord and occupants' : '12 பாவங்கள் – அதிபதி மற்றும் அமர்ந்த கிரகங்கள்'}</h3>
      <div className="house-grid">
        {houseSummary(chart).map((h) => (
          <div key={h.house} className={`house-card ${h.tone}${q?.main.house === h.house ? ' asked' : ''}`}>
            <div className="house-head"><span className="house-no">{h.house}</span><b>{signName(lang, h.sign)}</b><span className={`tone ${h.tone}`}>{TONE[h.tone][en ? 1 : 0]}</span></div>
            <p className="house-what">{HOUSE_HEADLINE[h.house - 1][en ? 1 : 0]}</p>
            <p>{en ? 'Lord' : 'அதிபதி'}: {P(h.lord)} ({en ? `in ${h.lordHouse}` : `${h.lordHouse}-ல்`}) {h.lordGrade && <GradePill g={h.lordGrade} lang={lang} small />}</p>
            {h.occupants.length > 0 && <p>{en ? 'In house' : 'இடத்தில்'}: {h.occupants.map((o) => <span key={o.planet} className="occ">{P(o.planet)} <GradePill g={o.grade} lang={lang} small /></span>)}</p>}
          </div>
        ))}
      </div>
      <p className="hint">
        {en
          ? 'House tone combines two rules from the book: a house gives its results through its lord and the planets in it, read with each planet\'s grade.'
          : 'பாவ நிலை: ஒவ்வொரு பாவத்தின் பலனும் அதன் அதிபதி மற்றும் அங்கு அமர்ந்த கிரகங்கள் வழியாக வெளிப்படும் என்ற விதியையும், கிரகங்களின் ரகத்தையும் இணைத்து காட்டப்படுகிறது.'}
        {' '}— {KELVI_SOURCE}
      </p>
    </section>
  )
}

function GradePill({ g, lang, small }) {
  const label = lang === 'en' ? ['1st', '2nd', '3rd'][g - 1] : ['முதல்', '2வது', '3வது'][g - 1]
  return <span className={`gpill g${g}${small ? ' sm' : ''}`}>{label}{small ? '' : lang === 'en' ? ' grade' : ' ரகம்'}</span>
}
