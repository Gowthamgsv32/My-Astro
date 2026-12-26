import { useEffect, useState } from 'react'
import { rahuTransit } from '../lib/astro.js'
import { nakName, pick, planetName, signName } from '../lib/i18n.js'
import {
  DASA_NOTES, GOCHARA_TIPS, HOUSE_EVENTS, MARS8_PAGE, MARS_8TH, HOUSE_HEADLINE, LORD_NOTES, PLANET_EVENTS, POSITION_EVENTS, POSITION_LABEL,
  RAHU_SOURCE, SUCCESS_TEXT, prasnaHouse, rahuGochara,
} from '../lib/rahuGochara.js'
import { conditionalRules, extraRules } from '../lib/rahuExtra.js'
import { currentPeriod } from '../lib/dasa.js'
import RahuKetuDialogue from './RahuKetuDialogue.jsx'
import RahuMoreCards from './RahuMoreCards.jsx'
import RahuVmkCard from './RahuVmkCard.jsx'
import { ageStage, byAge, headlineFor, suitsAge } from '../lib/ageFilter.js'

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const dmy = (iso) => (iso ? iso.split('-').reverse().join('-') : '')

/** கோச்சார ராகு – what the customer is planning / asking about now. */
export default function RahuGocharaSection({ chart, lang, children }) {
  const en = lang === 'en'
  const [date, setDate] = useState(today)
  const [transit, setTransit] = useState(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [number, setNumber] = useState('')
  const [allAges, setAllAges] = useState(false)

  useEffect(() => {
    let live = true
    if (!date) return undefined
    rahuTransit(date)
      .then((t) => { if (live) { setTransit(t); setError('') } })
      .catch((e) => { if (live) setError(e.message || String(e)) })
    return () => { live = false }
  }, [date])

  if (!Number.isInteger(chart.ascSign)) return null
  const at = new Date(date + 'T12:00:00')
  const age = chart.utc ? Math.floor((at - new Date(chart.utc)) / (365.2425 * 86400000)) : null
  const g = transit ? rahuGochara(chart, transit, { age }) : null
  const stage = ageStage(age)
  const A = allAges ? null : age // age used to pick the results shown
  const H = (text, key) => pick(lang, headlineFor(text, A, key))
  const notes = g ? g.notes.filter((t) => suitsAge(t, A)) : []
  const marsSign = chart.positions?.Mars?.sign
  const mars8 = Number.isInteger(marsSign) ? ((marsSign - chart.ascSign + 12 + 7) % 12) + 1 : null
  const period = chart.dasa ? currentPeriod(chart.dasa, at) : null
  const dasaNotes = period && DASA_NOTES[period.dasa] ? byAge(DASA_NOTES[period.dasa], A).shown : []
  const P = (p) => planetName(lang, p)
  const S = (s) => signName(lang, s)
  const ord = (n) => (en ? `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}` : `${n}-ம்`)

  const summaryLine = (x) => {
    if (x.kind === 'house') return `${en ? `Rahu in the ${ord(x.house)} house` : `ராகு ${x.house}-ம் இடத்தில்`} – ${H(x.text, { house: x.house })}`
    if (x.kind === 'planet') return `${en ? `Rahu over natal ${P(x.planet)}` : `ஜனன ${P(x.planet)} மேல் ராகு`} – ${H(x.text, { planet: x.planet })}`
    if (x.kind === 'lord') return `${en ? `Rahu over the ${ord(x.house)} lord` : `${x.house}-ம் அதிபதி மேல் ராகு`} – ${H(x.text, { house: x.house })}`
    return `${P(x.planet)} ${en ? `(${ord(x.offset + 1)} from Rahu)` : `(ராகுவுக்கு ${x.offset + 1}-ம் இடம்)`} – ${H(x.text, { planet: x.planet })}`
  }

  const copySummary = async () => {
    if (!g) return
    const lines = [
      `கோச்சார ராகு – ${dmy(date)}`,
      `ராகு: ${signName('ta', g.transit.sign)} (${nakName('ta', g.transit.nakshatra)}), கேது: ${signName('ta', g.transit.ketuSign)}`,
      '',
      'இப்போதைய கேள்வி / திட்டம்:',
      ...g.summary.map((x, i) => `${i + 1}. ${summaryLine({ ...x, text: x.text })}`),
      ...(notes.length ? ['', 'குறிப்பு:', ...notes.map((n) => `• ${n}`)] : []),
    ]
    try {
      await navigator.clipboard.writeText(lines.join('\n'))
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch { /* clipboard blocked */ }
  }

  const n = Number(number)
  const prasna = transit && n >= 1 && n <= 12 ? prasnaHouse(n, transit.sign) : null

  return (
    <section id="sec-rahu" className="result-block rahu-gochara">
      <h2 className="result-title">{en ? 'Transit Rahu – what they are planning now' : 'கோச்சார ராகு – இப்போதைய திட்டம் / கேள்வி'}</h2>

      <div className="kelvi-controls">
        <label>{en ? 'Date' : 'தேதி'}
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        {age != null && age >= 0 && <div className="kelvi-age"><span>{en ? 'Age' : 'வயது'}</span><b>{age}</b></div>}
      </div>

      {stage && (
        <div className={`age-band${allAges ? ' off' : ''}`}>
          <span>👤 {age} வயது – <b>{stage.label}</b></span>
          <small>{allAges ? 'எல்லா வயதுக்குமான பலன்களும் காட்டப்படுகின்றன.' : `வயதுக்கு ஏற்ற பலன்கள் மட்டும்: ${stage.hint}.`}</small>
          <label><input type="checkbox" checked={allAges} onChange={(e) => setAllAges(e.target.checked)} /> எல்லா பலன்களும் காட்டு</label>
        </div>
      )}

      {error && <p className="error-text">{error}</p>}
      {!g && !error && <p className="muted">{en ? 'Calculating…' : 'கணக்கிடுகிறது…'}</p>}

      {g && (
        <>
          <div className="karma-facts rahu-facts">
            <div className="karma-fact"><span>{en ? 'Transit Rahu' : 'கோச்சார ராகு'}</span><b>{S(g.transit.sign)}</b><small>{nakName(lang, g.transit.nakshatra)} · {g.transit.degree.toFixed(1)}°</small></div>
            <div className="karma-fact"><span>{en ? 'Transit Ketu' : 'கோச்சார கேது'}</span><b>{S(g.transit.ketuSign)}</b></div>
            <div className="karma-fact"><span>{en ? 'House from Lagna' : 'லக்னத்திலிருந்து'}</span><b>{ord(g.house)} {en ? 'house' : 'இடம்'}</b></div>
            <div className="karma-fact"><span>{en ? 'In this sign' : 'இந்த ராசியில்'}</span><b>{dmy(g.transit.entered)} → {dmy(g.transit.leaves)}</b></div>
          </div>

          <div className="kelvi-answer rahu-summary">
            <p className="eyebrow">{en ? 'What they are asking / planning now' : 'இப்போது இவர் கேட்கும் கேள்வி / திட்டம்'}</p>
            <ol className="kelvi-steps">
              {g.summary.map((x, i) => <li key={i}>{summaryLine(x)}</li>)}
            </ol>
            {notes.length > 0 && (
              <ul className="rahu-notes">
                {notes.map((t) => <li key={t}>{t}</li>)}
              </ul>
            )}
            <button type="button" className="secondary" onClick={copySummary}>{copied ? (en ? 'Copied ✓' : 'Copy ஆனது ✓') : (en ? 'Copy summary' : 'சுருக்கம் Copy')}</button>
          </div>

          <div className="rahu-cards">
            <RahuCard title={`${en ? `Rahu in the ${ord(g.house)} house` : `ராகு ${g.house}-ம் இடத்தில்`} (${S(g.transit.sign)})`} sub={H(HOUSE_HEADLINE[g.house], { house: g.house })} items={HOUSE_EVENTS[g.house]} more={extraRules('H' + g.house, chart, { age })} age={A} lang={lang} open />

            {g.planets.map((x) => {
              const ev = PLANET_EVENTS[x.planet]
              const posItems = POSITION_EVENTS[x.planet]?.[x.offset] || []
              const items = x.offset === 0 ? ev.items : posItems
              const lords = x.rules.filter((h) => !(x.offset === 0 && h === g.house))
              return (
                <RahuCard
                  key={x.planet}
                  title={`${en ? 'Natal' : 'ஜனன'} ${P(x.planet)} – ${pick(lang, POSITION_LABEL[x.offset])}`}
                  sub={`${S(chart.positions[x.planet].sign)}${x.gap != null ? ` · ${en ? 'gap' : 'இடைவெளி'} ${x.gap.toFixed(1)}°` : ''}${lords.length ? ` · ${lords.map((h) => `${h}`).join(', ')}${en ? ' lord' : '-ம் அதிபதி'}` : ''}`}
                  items={items}
                  extra={x.offset === 0 && posItems.length ? posItems : null}
                  success={x.success}
                  remedy={x.offset === 0 ? ev.remedy : null}
                  note={x.offset === 0 ? ev.note : null}
                  lordNotes={x.offset === 0 ? x.rules.filter((h) => LORD_NOTES[h]).map((h) => `${h}-ம் அதிபதி: ${LORD_NOTES[h]}`) : []}
                  more={x.offset === 0 ? extraRules(x.planet, chart, { age }) : []}
                  conds={x.offset === 0 ? conditionalRules(chart, x.planet) : []}
                  age={A}
                  lang={lang}
                  open={x.offset === 0}
                />
              )
            })}

            {g.lordHouses.map((h) => (
              <RahuCard key={'lord' + h} title={`${en ? `Rahu over the ${ord(h)} lord` : `${h}-ம் அதிபதி மேல் ராகு`}`} sub={H(HOUSE_HEADLINE[h], { house: h })} items={HOUSE_EVENTS[h]} more={extraRules('H' + h, chart, { age })} age={A} lang={lang} />
            ))}
          </div>

          {(mars8 || dasaNotes.length > 0) && (
            <div className="rahu-cards">
              {dasaNotes.length > 0 && <RahuCard title={`நடப்பு ${P(period.dasa)} திசை – கவனிக்க வேண்டியவை`} sub="கோச்சார ராகு பாடம் • பக்கம் 50" items={dasaNotes} age={A} lang={lang} />}
              {mars8 && <RahuCard title={`ஜனன செவ்வாயின் 8-ம் பார்வை – ${mars8}-ம் பாவம்`} sub={`அந்த பாவத்தின் மறைந்த விஷயம் / கடந்தகால அனுபவம் • பக்கம் ${MARS8_PAGE}`} items={MARS_8TH[mars8]} age={A} lang={lang} />}
            </div>
          )}

          <RahuVmkCard chart={chart} date={date} />
          {chart.utc && <RahuMoreCards chart={chart} date={date} />}

          <div className="rahu-prasna">
            <h3>{en ? 'No horoscope? Ask a number 1–12' : 'ஜாதகம் இல்லையா? 1 முதல் 12-க்குள் ஒரு எண் கேளுங்கள்'}</h3>
            <label>{en ? 'Number' : 'எண்'}
              <input type="number" min="1" max="12" inputMode="numeric" value={number} onChange={(e) => setNumber(e.target.value)} />
            </label>
            {prasna && (
              <div className="prasna-answer">
                <p>{en ? 'Lagna' : 'லக்னம்'}: <b>{S(prasna.asc)}</b> · {en ? `Rahu in the ${ord(prasna.house)} house` : `ராகு ${prasna.house}-ம் இடத்தில்`} – <b>{pick(lang, HOUSE_HEADLINE[prasna.house])}</b></p>
                <ul>{HOUSE_EVENTS[prasna.house].slice(0, 8).map((t) => <li key={t}>{t}</li>)}</ul>
                {prasna.notes.map((t) => <p key={t} className="muted">{t}</p>)}
              </div>
            )}
          </div>

          <details className="rahu-tips">
            <summary>{en ? 'How it is read' : 'எப்படி பார்ப்பது (குறிப்புகள்)'}</summary>
            <ul>
              <li>கோச்சார ராகு தான் நின்ற வீட்டுக்கு 1, 5, 7, 9 ஸ்தானங்களையும் அங்குள்ள ஜனன கிரகங்களையும் இயக்கும்.</li>
              {GOCHARA_TIPS.map((t) => <li key={t}>{t}</li>)}
            </ul>
            <p className="muted">{en ? 'Source' : 'ஆதாரம்'}: {RAHU_SOURCE}</p>
          </details>
          <RahuKetuDialogue chart={chart} transit={transit} />
        </>
      )}
      {children}
    </section>
  )
}

function RahuCard({ title, sub, items: allItems, extra: allExtra, success, remedy, note, lordNotes: allLord = [], more: allMore = [], conds: allConds = [], age = null, lang = 'ta', open = false }) {
  const en = lang === 'en'
  const f = (list, get) => byAge(list, age, get)
  const I = f(allItems), X = f(allExtra), L = f(allLord), M = f(allMore, (l) => l.text), C = f(allConds, (c) => c.text)
  const items = I.shown, extra = X.shown?.length ? X.shown : null, lordNotes = L.shown, more = M.shown, conds = C.shown
  const hidden = I.hidden + X.hidden + L.hidden + M.hidden + C.hidden
  return (
    <details className="rahu-card" open={open}>
      <summary><b>{title}</b>{sub && <small>{sub}</small>}</summary>
      {success && (
        <p className={`rahu-success ${success.kind}`}>
          {en ? 'Will it succeed?' : 'வெற்றி பெறுமா?'} <b>{pick(lang, SUCCESS_TEXT[success.kind])}</b>
          {success.planets.length > 0 && <small> ({en ? 'trine' : 'திரிகோணத்தில்'}: {success.planets.map((p) => planetName(lang, p)).join(', ')})</small>}
        </p>
      )}
      <ul>{items.map((t) => <li key={t}>{t}</li>)}</ul>
      {extra && (
        <>
          <h4>{en ? 'Also, by its place from Rahu' : 'ராகு நின்ற இடத்தின்படி கூடுதலாக'}</h4>
          <ul>{extra.map((t) => <li key={t}>{t}</li>)}</ul>
        </>
      )}
      {lordNotes.length > 0 && <ul className="rahu-notes">{lordNotes.map((t) => <li key={t}>{t}</li>)}</ul>}
      {conds.length > 0 && (
        <div className="rahu-conds">
          <h4>{en ? 'Applies to this chart' : 'இந்த ஜாதகத்துக்குப் பொருந்தும் நிபந்தனை விதிகள்'}</h4>
          <ul>{conds.map((c) => <li key={c.text}>{c.text} <small>({c.why}; {c.source})</small></li>)}</ul>
        </div>
      )}
      {note && suitsAge(note, age) && <p className="muted">{note}</p>}
      {hidden > 0 && <p className="age-hidden">வயதுக்குப் பொருந்தாத {hidden} பலன்கள் மறைக்கப்பட்டுள்ளன.</p>}
      {more.length > 0 && (
        <details className="rahu-more">
          <summary>{en ? `${more.length} more rules from the PDFs` : `PDF-லிருந்து மேலும் ${more.length} விதிகள்`}</summary>
          <ul>{more.map((l) => <li key={l.text}>{l.text} <small>{l.source}</small></li>)}</ul>
        </details>
      )}
      {remedy && (
        <div className="rahu-remedy">
          <h4>{en ? 'Remedy' : 'பரிகாரம்'}</h4>
          <ul>{remedy.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
      )}
    </details>
  )
}
