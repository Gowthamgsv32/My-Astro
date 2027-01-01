import { VAINASIKA_MATCH_NOTE, vainasikaOf } from '../lib/tithiSecrets.js'
import { useState } from 'react'
import { calculateChart, nakshatras, names, signs } from '../lib/astro.js'
import { computeDoshas } from '../lib/dosha.js'
import { AVERAGE, BAD, GOOD, computePorutham, rasiOf } from '../lib/porutham.js'
import { KOOTA, VASHYA_TA, YONI_TA as AK_YONI, ashtakoota } from '../lib/ashtakoota.js'
import { starsForName } from '../lib/nameStar.js'
import ManyMatch from './ManyMatch.jsx'
import { NADI_MARRIAGE_NOTE, nadiPairRules, nadiStarRules } from '../lib/nadiMarriage.js'
import { ClearableInput, DateSelects, PlaceField, TimeSelects, birthDateTime, formFieldsFrom, placeFromItem } from './fields.jsx'

const emptyPerson = {
  mode: 'birth', name: '', year: '', month: '', day: '', hour: '', minute: '', ampm: 'AM',
  placeText: '', place: null, offset: '+05:30', nakshatra: '', pada: '0',
}

const NAMES = {
  dinam: ['தின பொருத்தம்', 'Dinam'],
  ganam: ['கண பொருத்தம்', 'Ganam'],
  mahendram: ['மகேந்திர பொருத்தம்', 'Mahendram'],
  streeDeergham: ['ஸ்திரீ தீர்க்க பொருத்தம்', 'Stree Deergham'],
  yoni: ['யோனி பொருத்தம்', 'Yoni'],
  rasi: ['ராசி பொருத்தம்', 'Rasi'],
  rasiAdhipathi: ['ராசி அதிபதி பொருத்தம்', 'Rasi Adhipathi'],
  vasyam: ['வசிய பொருத்தம்', 'Vasyam'],
  rajju: ['ரஜ்ஜு பொருத்தம்', 'Rajju'],
  vedhai: ['வேதை பொருத்தம்', 'Vedhai'],
  nadi: ['நாடி பொருத்தம்', 'Nadi'],
}
const NADI_TA = { a: 'ஆதி நாடி', m: 'மத்திய நாடி', n: 'அந்திய நாடி' }
const STATUS = { [GOOD]: 'உத்தமம்', [AVERAGE]: 'மத்திமம்', [BAD]: 'இல்லை' }
const GANA_TA = { d: 'தேவ கணம்', m: 'மனித கணம்', r: 'ராட்சச கணம்' }
const YONI_TA = { horse: 'குதிரை', elephant: 'யானை', goat: 'ஆடு', serpent: 'பாம்பு', dog: 'நாய்', cat: 'பூனை', rat: 'எலி', cow: 'பசு', buffalo: 'எருமை', tiger: 'புலி', deer: 'மான்', monkey: 'குரங்கு', mongoose: 'கீரி', lion: 'சிங்கம்' }
const RAJJU_TA = { pada: 'பாத ரஜ்ஜு', kati: 'கடி (தொடை) ரஜ்ஜு', nabhi: 'நாபி (வயிறு) ரஜ்ஜு', kantha: 'கண்ட ரஜ்ஜு', siro: 'சிரசு ரஜ்ஜு' }

function explain(x, girl, boy) {
  const i = x.info
  switch (x.id) {
    case 'dinam': return i.sameStar ? 'இருவருக்கும் ஒரே நட்சத்திரம் – தின பொருத்தம் இல்லை' : `பெண் நட்சத்திரத்திலிருந்து ஆண் நட்சத்திரம் ${i.n}-வது (9-ஆல் வகுத்த மீதி 2, 4, 6, 8, 0 எனில் பொருத்தம்)`
    case 'ganam': return `பெண்: ${GANA_TA[i.girl]} • ஆண்: ${GANA_TA[i.boy]}`
    case 'mahendram': return `எண்ணிக்கை ${i.n} (4, 7, 10, 13, 16, 19, 22, 25 எனில் பொருத்தம்)`
    case 'streeDeergham': return `எண்ணிக்கை ${i.n} (13-க்கு மேல் உத்தமம், 7-க்கு மேல் மத்திமம்)`
    case 'yoni': return `பெண்: ${YONI_TA[i.girl]} • ஆண்: ${YONI_TA[i.boy]}${x.status === BAD ? ' – பகை யோனி' : ''}`
    case 'rasi': return `பெண் ராசியிலிருந்து ஆண் ராசி ${i.r}-வது (${signs[girl.rasi]} → ${signs[boy.rasi]}) – ஒரே ராசி அல்லது 7 முதல் 12 வரை பொருத்தம்; 2 முதல் 6 வரை இல்லை`
    case 'rasiAdhipathi': return `பெண்: ${names[i.girl]} • ஆண்: ${names[i.boy]}${i.girl === i.boy ? ' (ஒரே அதிபதி)' : i.enemy ? ` – ${names[i.girl]}க்கு ${names[i.boy]} பகை` : ''}`
    case 'vasyam': return `${signs[girl.rasi]} ராசிக்கு வசியம்: ${x.info.list.map((v) => signs[v]).join(', ')} • ஆண் ராசி: ${signs[boy.rasi]}`
    case 'nadi': return `பெண்: ${NADI_TA[i.girl]} • ஆண்: ${NADI_TA[i.boy]}${x.status === BAD ? ' – ஒரே நாடி' : ''}`
    case 'rajju': return `பெண்: ${RAJJU_TA[i.girl]} • ஆண்: ${RAJJU_TA[i.boy]}${x.status === BAD ? ' – ஒரே ரஜ்ஜு' : ''}`
    case 'vedhai': return x.status === BAD ? `${nakshatras[girl.nakshatra]} – ${nakshatras[boy.nakshatra]} வேதை நட்சத்திரங்கள்` : 'வேதை இல்லை'
    default: return ''
  }
}

function PersonCard({ title, person, setPerson, customers, notify, prefix }) {
  const set = (k) => (e) => setPerson((p) => ({ ...p, [k]: e.target.value }))
  const nak = person.nakshatra === '' ? null : +person.nakshatra

  const loadCustomer = (id) => {
    const c = customers.find((x) => x.id === id)
    if (!c) return
    const place = c.lat != null && c.lon != null ? placeFromItem({ name: c.birthPlace, lat: c.lat, lon: c.lon, tz: c.tz }) : null
    setPerson((p) => ({ ...p, mode: 'birth', name: c.name || '', ...formFieldsFrom(c.dob, c.time), placeText: c.birthPlace || '', place, offset: c.offset || '+05:30' }))
  }

  return (
    <div className="birth-card person-card">
      <h2 className="birth-title">{title}</h2>
      {customers.length > 0 && (
        <label className="field-label">Saved Customer
          <select value="" onChange={(e) => loadCustomer(e.target.value)} aria-label={`${prefix}Customer`}>
            <option value="">தேர்வு செய்யவும்</option>
            {customers.map((c) => <option key={c.id} value={c.id}>{c.name} {c.dob ? `(${c.dob})` : ''}</option>)}
          </select>
        </label>
      )}
      <label className="field-label">பெயர்</label>
      <ClearableInput value={person.name} onChange={set('name')} onClear={() => setPerson((p) => ({ ...p, name: '' }))} placeholder="பெயர்" aria-label={`${prefix}Name`} />

      <div className="radios mode-switch" role="radiogroup">
        <label><input type="radio" name={`${prefix}mode`} value="birth" checked={person.mode === 'birth'} onChange={set('mode')} /> பிறப்பு விவரம்</label>
        <label><input type="radio" name={`${prefix}mode`} value="star" checked={person.mode === 'star'} onChange={set('mode')} /> நட்சத்திரம் மட்டும்</label>
        <label><input type="radio" name={`${prefix}mode`} value="name" checked={person.mode === 'name'} onChange={set('mode')} /> பெயர் எழுத்து</label>
      </div>

      {person.mode === 'name' ? <NameStarPick person={person} setPerson={setPerson} prefix={prefix} /> : person.mode === 'birth' ? (
        <>
          <span className="field-label">பிறந்த தேதி</span>
          <DateSelects form={person} setForm={setPerson} idPrefix={prefix} />
          <span className="field-label">பிறந்த நேரம்</span>
          <TimeSelects form={person} setForm={setPerson} idPrefix={prefix} />
          <span className="field-label">பிறந்த இடம்</span>
          <PlaceField id={`${prefix}place`} form={person} setForm={setPerson} notify={notify} />
        </>
      ) : (
        <>
          <span className="field-label">நட்சத்திரம்</span>
          <div className="triple two">
            <select aria-label={`${prefix}Nakshatra`} value={person.nakshatra} onChange={set('nakshatra')}>
              <option value="">நட்சத்திரம்</option>
              {nakshatras.map((n, i) => <option key={i} value={i}>{n}</option>)}
            </select>
            <select aria-label={`${prefix}Pada`} value={person.pada} onChange={set('pada')}>
              {[0, 1, 2, 3].map((p) => <option key={p} value={p}>பாதம் {p + 1}</option>)}
            </select>
          </div>
          {nak != null && <p className="hint">ராசி: {signs[rasiOf(nak, +person.pada)]}</p>}
          <p className="hint">பிறப்பு விவரம் இல்லாததால் தோஷ ஒப்பீடு செய்யப்படாது.</p>
        </>
      )}
    </div>
  )
}

/** பெயர் நட்சத்திரம்: the padas that the first letter of the name points to; one is chosen. */
function NameStarPick({ person, setPerson, prefix }) {
  const { syl, exact, near } = starsForName(person.name)
  const list = exact.length ? exact : near
  const chosen = (p) => (person.nakshatra !== '' && +person.nakshatra === p.nak && +person.pada === p.pada) || (list.length === 1 && !list.some((q) => person.nakshatra !== '' && +person.nakshatra === q.nak && +person.pada === q.pada))
  const pick = (p) => setPerson((x) => ({ ...x, nakshatra: String(p.nak), pada: String(p.pada) }))
  return (
    <div className="name-star">
      {!person.name.trim() ? <p className="hint">மேலே பெயரைத் தமிழில் எழுதவும் – முதல் எழுத்தை வைத்து நட்சத்திரம் காட்டப்படும்.</p>
        : !syl ? <p className="hint">பெயரின் முதல் எழுத்து தமிழில் இருக்க வேண்டும் (உதா: வள்ளி, தாமோதரன்).</p>
          : !list.length ? <p className="hint">இந்த எழுத்துக்கு அட்டவணையில் நட்சத்திரம் இல்லை.</p>
            : (
              <>
                <span className="field-label">பெயர் நட்சத்திரம் {list.length > 1 ? '– ஒன்றைத் தேர்வு செய்யவும்' : ''}</span>
                <div className="ns-chips" role="radiogroup" aria-label={`${prefix}Name star`}>
                  {list.map((p) => (
                    <button key={`${p.nak}-${p.pada}`} type="button" role="radio" aria-checked={chosen(p)} className={chosen(p) ? 'on' : ''} onClick={() => pick(p)}>
                      <b>{nakshatras[p.nak]} {p.pada + 1}</b><small>“{p.letter}” · {signs[rasiOf(p.nak, p.pada)]}</small>
                    </button>
                  ))}
                </div>
                {!exact.length && <p className="hint">சரியான ஒலி அட்டவணையில் இல்லை; அதே மெய்யெழுத்து உள்ள பாதங்கள் காட்டப்படுகின்றன.</p>}
              </>
            )}
      <p className="hint">பிறப்பு விவரம் தெரியாதபோது பெயரின் முதல் எழுத்தை வைத்து நட்சத்திரம் எடுத்து பொருத்தம் பார்க்கும் முறை.</p>
    </div>
  )
}

/** Resolve a person to { name, nakshatra, rasi, chart? }. */
async function resolve(person, label) {
  if (person.mode === 'name') {
    // the chosen pada must belong to the current name; a single match is taken as is
    const { exact, near } = starsForName(person.name)
    const list = exact.length ? exact : near
    const hit = list.find((p) => person.nakshatra !== '' && p.nak === +person.nakshatra && p.pada === +person.pada) || (list.length === 1 ? list[0] : null)
    if (!hit) throw Error(`${label}: ${list.length ? 'பெயர் நட்சத்திரத்தைத் தேர்வு செய்யவும்.' : 'பெயரைத் தமிழில் எழுதவும்.'}`)
    return { name: person.name, nakshatra: hit.nak, pada: hit.pada, rasi: rasiOf(hit.nak, hit.pada), chart: null, byName: hit.letter }
  }
  if (person.mode === 'star') {
    if (person.nakshatra === '') throw Error(`${label}: நட்சத்திரத்தைத் தேர்வு செய்யவும்.`)
    const nakshatra = +person.nakshatra
    return { name: person.name, nakshatra, pada: +person.pada, rasi: rasiOf(nakshatra, +person.pada), chart: null }
  }
  const bt = birthDateTime(person)
  if (!bt) throw Error(`${label}: பிறந்த தேதி, நேரத்தை முழுமையாகத் தேர்வு செய்யவும்.`)
  if (!person.place) throw Error(`${label}: பிறந்த இடத்தைத் தேடி தேர்வு செய்யவும்.`)
  const chart = await calculateChart({ ...bt, tz: person.place.tz, offset: person.offset, lat: person.place.lat, lon: person.place.lon })
  return { name: person.name, nakshatra: chart.panchang.nakshatra, pada: chart.panchang.pada, rasi: chart.positions.Moon.sign, chart }
}

function doshaCompare(boyChart, girlChart) {
  const [bd, gd] = [computeDoshas(boyChart), computeDoshas(girlChart)]
  const row = (id, label) => {
    const b = bd.find((d) => d.id === id), g = gd.find((d) => d.id === id)
    const has = (d) => (d.present ? (d.exceptions?.length ? 'உண்டு (விலக்கு உள்ளது)' : 'உண்டு') : 'இல்லை')
    const bp = b.present && !b.exceptions?.length, gp = g.present && !g.exceptions?.length
    let verdict
    if (bp && gp) verdict = 'இருவருக்கும் உண்டு – சம தோஷம்'
    else if (bp !== gp) verdict = 'ஒருவருக்கு மட்டும் உண்டு – ஜோதிடரிடம் ஆலோசிக்கவும்'
    else if (b.present || g.present) verdict = 'உள்ள தோஷத்திற்கு விலக்கு இருப்பதால் பொதுவாக பாதிப்பு இல்லை'
    else verdict = 'இருவருக்கும் இல்லை'
    return { label, boy: has(b), girl: has(g), ok: bp === gp, verdict }
  }
  return [row('chevvai', 'செவ்வாய் தோஷம்'), row('rahuKetu', 'ராகு – கேது (சர்ப்ப) தோஷம்')]
}

const RANK = { bad: 0, note: 1, good: 2 }
const TONE = { bad: 'none', note: 'madhyamam', good: 'uttamam' }

/** பஞ்ச அம்ச நாடி விதிகள்: star rules always, chart rules when both birth details are given. */
/** வட இந்திய 36 குண (அஷ்டகூட) பொருத்தம் – ஒப்பீட்டுக்கு. */
function AshtakootaBlock({ result }) {
  const m = (p) => ({ nakshatra: p.nakshatra, pada: p.pada, rasi: p.rasi, moon: p.chart?.positions?.Moon?.longitude })
  const a = ashtakoota(m(result.boy), m(result.girl))
  return (
    <details className="ashtakoota" open>
      <summary><h2 className="result-title">36 குண பொருத்தம் (அஷ்டகூட – வட இந்திய முறை)</h2></summary>
      <div className={`porutham-score ${a.verdict[0]}`}><strong>{a.total} / 36</strong><span>{a.verdict[1]}</span></div>
      <table className="porutham-table">
        <thead><tr><th>கூடம்</th><th>மதிப்பெண்</th><th>எதைக் காட்டும்</th></tr></thead>
        <tbody>
          {KOOTA.map(([id, name, max, use]) => (
            <tr key={id} className={a.s[id] === max ? GOOD : a.s[id] === 0 ? BAD : AVERAGE}>
              <td><b>{name}</b></td><td>{a.s[id]} / {max}</td>
              <td>{use}{id === 'yoni' && ` – ${AK_YONI[a.yoni[0]]} · ${AK_YONI[a.yoni[1]]}`}{id === 'vashya' && ` – ${VASHYA_TA[a.vashya[0]]} · ${VASHYA_TA[a.vashya[1]]}`}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {a.notes.length > 0 && <ul className="nt-list">{a.notes.map((x) => <li key={x} className="nt-warn">{x}</li>)}</ul>}
      <p className="hint">AstroTalk போன்ற தளங்களில் வட இந்திய வாடிக்கையாளர்கள் கேட்கும் முறை. 18-க்கு மேல் ஏற்கத்தக்கது, 28-க்கு மேல் சிறப்பு. தமிழ் 10 பொருத்தத்துடன் சேர்த்துப் பாருங்கள் (ஆண் · பெண் வரிசை).</p>
    </details>
  )
}

function NadiBlock({ result }) {
  const star = result.nadiStar || [], pair = result.nadiPair
  const list = (l) => [...l].sort((a, b) => RANK[a.tone] - RANK[b.tone])
  const count = (l, t) => l.filter((x) => x.tone === t).length
  const all = [...star, ...(pair || [])]
  return (
    <div id="porutham-nadi" className="nadi-pair">
      <h2 className="result-title">நாடி பொருத்த விதிகள்</h2>
      <p className="nm-sum">ஆகாது [{count(all, 'bad')}] · கவனம் [{count(all, 'note')}] · சாதகம் [{count(all, 'good')}]</p>
      <h3>நட்சத்திர விதிகள்</h3>
      <ul className="vg-list">{list(star).map((x) => <li key={x.text} className={x.tone}>{x.text}</li>)}</ul>
      {pair ? (
        <>
          <h3>கிரக மேல் கிரகம் (பெண் கிரகம் நின்ற ராசியில் ஆண் கிரகம்) [{pair.filter((x) => x.group === 'overlay').length}]</h3>
          <table className="porutham-table">
            <tbody>{list(pair.filter((x) => x.group === 'overlay')).map((x) => <tr key={x.text} className={TONE[x.tone]}><td>{x.text}</td></tr>)}</tbody>
          </table>
          <h3>குறுக்கு விதிகள் [{pair.filter((x) => x.group === 'cross').length}]</h3>
          <ul className="vg-list">{list(pair.filter((x) => x.group === 'cross')).map((x) => <li key={x.text} className={x.tone}>{x.text}</li>)}</ul>
          {!pair.length && <p>இந்த நூலின் கிரக விதிகள் எதுவும் பொருந்தவில்லை.</p>}
        </>
      ) : <p className="hint">இருவருக்கும் பிறப்பு விவரம் கொடுத்தால் கிரக மேல் கிரகம், 7 / 10-ம் அதிபதி குறுக்கு விதிகளும் காட்டப்படும்.</p>}
      <p className="hint">{NADI_MARRIAGE_NOTE}</p>
    </div>
  )
}

export default function PoruthamTab({ hidden, customers, notify }) {
  const [boy, setBoy] = useState(emptyPerson)
  const [girl, setGirl] = useState(emptyPerson)
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)

  const run = async () => {
    setBusy(true)
    try {
      const [b, g] = [await resolve(boy, 'மணமகன்'), await resolve(girl, 'மணமகள்')]
      const p = computePorutham(g, b)
      setResult({ boy: b, girl: g, ...p, doshas: b.chart && g.chart ? doshaCompare(b.chart, g.chart) : null, nadiStar: nadiStarRules(g, b), nadiPair: b.chart && g.chart ? nadiPairRules(g.chart, b.chart) : null })
      setTimeout(() => document.getElementById('porutham-result')?.scrollIntoView({ behavior: 'smooth' }), 50)
    } catch (e) {
      notify(e.message, true)
    } finally {
      setBusy(false)
    }
  }

  const printResult = () => {
    document.body.classList.add('print-porutham')
    window.print()
    document.body.classList.remove('print-porutham')
  }

  let verdict = null
  if (result) {
    if (!result.essentialOk) verdict = ['bad', 'ரஜ்ஜு / வேதை பொருத்தம் இல்லை – பொதுவாக இந்தப் பொருத்தம் பரிந்துரைக்கப்படுவதில்லை.']
    else if (result.matched >= 8) verdict = ['good', 'நல்ல பொருத்தம் உள்ளது.']
    else if (result.matched >= 6) verdict = ['average', 'மத்திமமான பொருத்தம்.']
    else verdict = ['bad', 'பொருத்தம் குறைவு.']
  }
  const who = (p, fallback) => p.name || fallback

  return (
    <section id="porutham" className={`tab${hidden ? ' hidden' : ''}`}>
      <div className="porutham-inputs">
        <PersonCard title="♂ மணமகன் (ஆண்)" person={boy} setPerson={setBoy} customers={customers} notify={notify} prefix="Groom " />
        <PersonCard title="♀ மணமகள் (பெண்)" person={girl} setPerson={setGirl} customers={customers} notify={notify} prefix="Bride " />
      </div>
      <div className="generate-row">
        <button type="button" className="generate" onClick={run} disabled={busy}>{busy ? 'கணக்கிடுகிறது…' : 'பொருத்தம் பார்க்கவும்'}</button>
      </div>
      <ManyMatch customers={customers} />

      {result && (
        <article id="porutham-result" className="result-card">
          <h2 className="result-title">திருமணப் பொருத்தம்</h2>
          <table className="details-table pair-table">
            <thead><tr><th></th><th>மணமகன்: {who(result.boy, '—')}</th><th>மணமகள்: {who(result.girl, '—')}</th></tr></thead>
            <tbody>
              <tr><th>நட்சத்திரம்</th><td>{nakshatras[result.boy.nakshatra]} {result.boy.pada + 1}-ம் பாதம்{result.boy.byName && <small className="by-name"> (பெயர் எழுத்து “{result.boy.byName}”)</small>}</td><td>{nakshatras[result.girl.nakshatra]} {result.girl.pada + 1}-ம் பாதம்{result.girl.byName && <small className="by-name"> (பெயர் எழுத்து “{result.girl.byName}”)</small>}</td></tr>
              <tr><th>ராசி</th><td>{signs[result.boy.rasi]}</td><td>{signs[result.girl.rasi]}</td></tr>
              {result.boy.chart && result.girl.chart && <tr><th>லக்கினம்</th><td>{signs[result.boy.chart.ascSign]}</td><td>{signs[result.girl.chart.ascSign]}</td></tr>}
            </tbody>
          </table>

          <div className={`porutham-score ${verdict[0]}`}>
            <strong>{result.matched} / {result.results.length}</strong>
            <span>பொருத்தங்கள் • {verdict[1]}</span>
          </div>

          <table className="porutham-table">
            <thead><tr><th>பொருத்தம்</th><th>நிலை</th><th>விவரம்</th></tr></thead>
            <tbody>
              {result.results.map((x) => (
                <tr key={x.id} className={x.status}>
                  <td><b>{NAMES[x.id][0]}</b> <small>({NAMES[x.id][1]})</small>{x.essential && <em className="badge essential">அவசியம்</em>}</td>
                  <td><span className={`pill ${x.status}`}>{x.status === BAD ? '✗' : '✓'} {STATUS[x.status]}</span></td>
                  <td>{explain(x, result.girl, result.boy)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {(vainasikaOf(result.girl.nakshatra) === result.boy.nakshatra || vainasikaOf(result.boy.nakshatra) === result.girl.nakshatra) && (
            <p className="porutham-vainasika">⚠️ வைநாசிக எச்சரிக்கை: {vainasikaOf(result.girl.nakshatra) === result.boy.nakshatra ? `மணமகன் நட்சத்திரம் ${nakshatras[result.boy.nakshatra]} – மணமகள் நட்சத்திரத்துக்கு 22-வது` : `மணமகள் நட்சத்திரம் ${nakshatras[result.girl.nakshatra]} – மணமகன் நட்சத்திரத்துக்கு 22-வது`}. {VAINASIKA_MATCH_NOTE}</p>
          )}
          <NadiBlock result={result} />
          <AshtakootaBlock result={result} />

          {result.doshas ? (
            <>
              <h2 className="result-title">தோஷ ஒப்பீடு</h2>
              <table className="porutham-table">
                <thead><tr><th>தோஷம்</th><th>மணமகன்</th><th>மணமகள்</th><th>முடிவு</th></tr></thead>
                <tbody>
                  {result.doshas.map((d) => (
                    <tr key={d.label} className={d.ok ? GOOD : AVERAGE}>
                      <td><b>{d.label}</b></td><td>{d.boy}</td><td>{d.girl}</td><td>{d.verdict}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          ) : <p className="hint">இருவருக்கும் பிறப்பு விவரம் கொடுத்தால் செவ்வாய் / சர்ப்ப தோஷ ஒப்பீடும் காட்டப்படும்.</p>}

          <p className="hint">பெண் நட்சத்திரத்திலிருந்து ஆண் நட்சத்திரம் வரை எண்ணப்படுகிறது. பொருத்த விதிகள் மரபுக்கு மரபு சிறிது மாறுபடும்; இறுதி முடிவுக்கு இருவரின் முழு ஜாதகத்தையும் ஒரு ஜோதிடர் பார்க்க வேண்டும்.</p>
          <div className="actions"><button type="button" onClick={printResult}>Print / Save PDF</button></div>
        </article>
      )}
    </section>
  )
}
