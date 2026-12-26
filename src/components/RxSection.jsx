import { useEffect, useMemo, useState } from 'react'
import { SD_SOURCE } from '../lib/siddharRemedies.js'
import { combinedPalan } from '../lib/combinedPalan.js'
import { currentPeriod } from '../lib/dasa.js'
import { nakName, planetName, signName } from '../lib/i18n.js'
import { NAK_INFO, NW_SOURCE, TARA_NAMES, UTHIRAM_EXTRA, friendlyStars, loadTaraTexts } from '../lib/nakshatraWorship.js'
import { PALICH_REMEDIES, PB_SOURCE, palichForChart } from '../lib/palichRemedies.js'
import { DAY_OPTS, FREQ_OPTS, TIME_OPTS, getDoctor, setDoctor, signerName, useRx } from '../lib/rx.js'
import { SIMPLE_REMEDIES, SR_SOURCE, remediesForChart } from '../lib/simpleRemedies.js'
import { SB_REMEDIES } from '../lib/tithiRules.js'
import { padhigamFor, padhigamRx } from '../lib/padhigam.js'
import { useComingStars } from './NakshatraWorshipSection.jsx'
import { useSaturnToday } from './SimpleRemediesSection.jsx'

const P = (p) => planetName('ta', p)
const pad2 = (n) => String(n).padStart(2, '0')
const dmy = (d) => `${pad2(d.getDate())}-${pad2(d.getMonth() + 1)}-${d.getFullYear()}`
const dm = (s) => (s ? s.slice(8) + '-' + s.slice(5, 7) : '')
const REVIEW = [['', 'இல்லை'], [21, '21 நாட்களில்'], [48, '48 நாட்களில் (மண்டலம்)'], [90, '3 மாதத்தில்'], [180, '6 மாதத்தில்']]

export const fromBook = (r) => ({ id: (r.src === 'palich' ? 'p:' : 's:') + r.no, title: r.title, text: r.text, src: r.src === 'palich' ? `${PB_SOURCE} பக். ${r.page}` : r.src === 'siddhar' ? `${SD_SOURCE} – ${r.no}, பக். ${r.page}` : `${SR_SOURCE} – ${r.no}, பக். ${r.page}` })
export const fromTara = (nak, x) => ({ id: 'n:' + nak, nak, title: `${nakName('ta', nak)} நட்சத்திர நாளில் வழிபாடு`, text: x ? x[0] : '', src: x ? `${NW_SOURCE} பக். ${x[1]}` : NW_SOURCE, day: 'நட்சத்திர நாள்', freq: '3 முறை' })

/** Every remedy the app knows for this chart, grouped like a medicine cabinet. */
function useCatalog(chart, texts) {
  const sat = useSaturnToday()
  return useMemo(() => {
    const why = (r, w) => ({ ...fromBook(r), why: w })
    const suggested = [
      ...remediesForChart(chart, { saturnSign: sat }).map((r) => why(r, r.why)),
      ...palichForChart(chart, { saturnSign: sat }).map((r) => why({ ...r, src: 'palich' }, r.why)),
    ]
    const cp = combinedPalan(chart)
    const planets = (cp?.remedyFor || []).flatMap((x) => x.remedies.map((m, i) => ({ id: `k:${x.planet}:${i}`, title: `${P(x.planet)} – கிரக பரிகாரம்`, text: m.text, src: 'கிரக காரகத்துவ PDF', planet: x.planet })))
    planets.filter((x) => x.id.endsWith(':0')).forEach((x) => suggested.unshift({ ...x, why: `${P(x.planet)} பலவீனம்` }))
    const n = chart.panchang?.nakshatra
    const star = []
    if (Number.isInteger(n)) {
      const I = NAK_INFO[n]
      star.push({ id: 'n:deity', title: `அதிதேவதை வழிபாடு – ${I.deity}`, text: `${nakName('ta', n)} நட்சத்திரத்தின் அதிதேவதை ${I.deity}; தினமும் காயத்ரி / மந்திரம் சொல்லி வழிபடவும்; நவகிரகத்தில் ${P(I.lord)} வழிபாடு.`, src: `${NW_SOURCE} பக். ${I.page}`, day: 'தினமும்', freq: 'தொடர்ந்து', time: 'காலை' })
      if (I.tree) star.push({ id: 'n:tree', title: `விருட்சம் நடுதல் – ${I.tree}`, text: `கோவிலில் ${I.tree} மரக்கன்று நட்டு வளர்க்கவும்; இது தல விருட்சமாக உள்ள கோவிலில் வழிபடவும்.`, src: `${NW_SOURCE} பக். ${I.page}`, day: 'ஜென்ம நட்சத்திர நாள்', freq: '1 முறை' })
      if (I.temple || I.shrine) star.push({ id: 'n:temple', title: 'ஜென்ம நட்சத்திரக் கோவில்', text: [I.temple, I.shrine].filter(Boolean).join('; '), src: `${NW_SOURCE} பக். ${I.page}`, day: 'ஜென்ம நட்சத்திர நாள்', freq: '3 முறை' })
      if (n === 11) UTHIRAM_EXTRA.forEach((t, i) => star.push({ id: 'n:u' + i, title: 'உத்திரம் – நூலின் பரிகாரம்', text: t, src: `${NW_SOURCE} பக். 103–107` }))
      friendlyStars(n).forEach((s) => star.push({ ...fromTara(s.nak, texts?.[n]?.[1]?.[s.nak]), tara: TARA_NAMES[s.tara] }))
      suggested.push({ ...star[0], why: 'ஜென்ம நட்சத்திரம்' })
    }
    const tithi = SB_REMEDIES.map(([t, pg], i) => ({ id: 'sb:' + i, title: 'திதி சூன்ய பரிகாரம்', text: t, src: `திதி PDF பக். ${pg}`, day: i < 2 ? 'பிறந்த திதி' : undefined }))
    const books = [...SIMPLE_REMEDIES, ...PALICH_REMEDIES].map(fromBook)
    const ph = padhigamFor(chart, chart.dasa ? currentPeriod(chart.dasa) : null, Number.isInteger(sat) ? { positions: { Saturn: { sign: sat } } } : null)
    const focusHymns = ph.focus.flatMap((f) => f.hymns.map((x) => padhigamRx(x, f.why)))
    const seen = new Set(focusHymns.map((x) => x.id))
    const padhigam = [...focusHymns, ...ph.all.filter((x) => !seen.has('ph:' + x.i)).map((x) => padhigamRx(x))]
    ph.focus.slice(0, 2).forEach((f) => f.hymns[0] && suggested.push(padhigamRx(f.hymns[0], f.why)))
    return { suggested, planets, star, tithi, padhigam, books }
  }, [chart, sat, texts])
}

const TABS = [['suggested', '⚡ பரிந்துரை'], ['planets', '🪐 கிரகம்'], ['star', '✨ நட்சத்திரம்'], ['tithi', '🌙 திதி'], ['padhigam', '🎵 பதிகம்'], ['books', '📚 நூல்கள்'], ['custom', '✍️ சொந்தம்']]

/** பரிகார சீட்டு: pick remedies like tablets, set the dose, print / share the prescription. */
export default function RxSection({ chart }) {
  const [texts, setTexts] = useState(null)
  useEffect(() => { let live = true; loadTaraTexts().then((t) => live && setTexts(t)).catch(() => {}); return () => { live = false } }, [])
  const cat = useCatalog(chart, texts)
  const rx = useRx(chart)
  const days = useComingStars(chart)
  const [tab, setTab] = useState('suggested')
  const [q, setQ] = useState('')
  const [custom, setCustom] = useState({ title: '', text: '' })
  const [doc, setDoc] = useState(getDoctor)
  const [review, setReview] = useState(48)
  const [done, setDone] = useState('')
  useEffect(() => setDoctor(doc), [doc])

  const items = tab === 'custom' ? [] : cat[tab].filter((x) => !q || (x.title + x.text).includes(q.trim()))
  const now = chart.dasa ? currentPeriod(chart.dasa) : null
  const pn = chart.panchang
  const moon = chart.positions?.Moon?.sign
  const today = new Date()
  const reviewDate = review ? dmy(new Date(today.getFullYear(), today.getMonth(), today.getDate() + Number(review))) : ''
  const nextOf = (nak) => days?.find(([, s]) => s === nak)?.[0]
  const patient = [
    ['ஜாதகர்', chart.name || '—'],
    ['நட்சத்திரம்', pn ? `${nakName('ta', pn.nakshatra)} ${pn.pada + 1}` : '—'],
    ['ராசி', Number.isInteger(moon) ? signName('ta', moon) : '—'],
    ['லக்னம்', Number.isInteger(chart.ascSign) ? signName('ta', chart.ascSign) : '—'],
    ['தசை / புத்தி', now ? `${P(now.dasa)} / ${P(now.bhukti)}` : '—'],
  ]

  const text = () => {
    const L = [`℞ பரிகார சீட்டு – ${dmy(today)}`, patient.map(([k, v]) => `${k}: ${v}`).join(' | '), '']
    rx.list.forEach((x, i) => {
      L.push(`${i + 1}. ${x.title}`)
      L.push(`   🗓 ${x.day}${x.nak != null && nextOf(x.nak) ? ` (அடுத்து ${dm(nextOf(x.nak))})` : ''} · ⏳ ${x.freq}${x.time ? ` · ⏰ ${x.time}` : ''}`)
      if (x.text) L.push(`   ${x.text}`)
      if (x.link) L.push(`   📖 பதிகம் படிக்க: ${x.link}`)
      if (x.note) L.push(`   📝 ${x.note}`)
    })
    if (reviewDate) L.push('', `மீண்டும் பார்க்க: ${reviewDate}`)
    L.push('', `— ${signerName(doc)}${doc.phone ? ' · ' + doc.phone : ''}`)
    return L.join('\n')
  }
  const flash = (m) => { setDone(m); setTimeout(() => setDone(''), 2000) }
  const copy = async () => { try { await navigator.clipboard.writeText(text()); flash('நகல் எடுக்கப்பட்டது ✓') } catch { flash('நகல் எடுக்க முடியவில்லை') } }
  const share = () => window.open('https://wa.me/?text=' + encodeURIComponent(text()), '_blank', 'noopener')
  const print = () => {
    const pad = document.querySelector('#sec-rx .rx-pad')
    if (!pad) return
    document.getElementById('rx-print')?.remove()
    const box = document.createElement('div')
    box.id = 'rx-print'
    box.appendChild(pad.cloneNode(true))
    document.body.appendChild(box)
    document.body.classList.add('print-rx')
    const off = () => { document.body.classList.remove('print-rx'); box.remove(); window.removeEventListener('afterprint', off) }
    window.addEventListener('afterprint', off)
    window.print()
    setTimeout(off, 1500)
  }
  const addAll = () => cat.suggested.forEach((x) => rx.add(x))
  const addCustom = (e) => {
    e.preventDefault()
    if (!custom.title.trim()) return
    rx.add({ id: 'c:' + Date.now(), title: custom.title.trim(), text: custom.text.trim(), src: 'ஜோதிடர் பரிந்துரை' })
    setCustom({ title: '', text: '' })
  }

  return (
    <section id="sec-rx" className="result-block rx">
      <div className="rx-hero">
        <div className="rx-sym" aria-hidden="true">℞</div>
        <div>
          <h2 className="result-title">பரிகார சீட்டு</h2>
          <p>மருத்துவர் மருந்து எழுதுவது போல – பரிகாரத்தைத் தேர்ந்தெடுத்து, எப்போது, எத்தனை நாள், எந்த நேரம் என்று குறித்து, அச்சிட / WhatsApp-ல் அனுப்பலாம்.</p>
        </div>
        <span className="rx-count">{rx.list.length}<small>பரிகாரம்</small></span>
      </div>

      <div className="rx-grid">
        <div className="rx-cabinet">
          <div className="rx-tabs" role="tablist">
            {TABS.map(([k, l]) => <button type="button" role="tab" aria-selected={tab === k} key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}{k !== 'custom' && <i>{cat[k].length}</i>}</button>)}
          </div>
          {tab === 'custom' ? (
            <form className="rx-custom" onSubmit={addCustom}>
              <label>பரிகாரம்<input value={custom.title} onChange={(e) => setCustom({ ...custom, title: e.target.value })} placeholder="எ.கா. குலதெய்வ வழிபாடு" /></label>
              <label>விவரம்<textarea rows="3" value={custom.text} onChange={(e) => setCustom({ ...custom, text: e.target.value })} placeholder="எப்படிச் செய்ய வேண்டும்…" /></label>
              <button className="rx-primary" type="submit">+ சீட்டில் சேர்</button>
            </form>
          ) : (
            <>
              <div className="rx-tools">
                <input type="search" className="rx-search" placeholder="🔍 தேடுக – கடன், திருமணம், சனி…" value={q} onChange={(e) => setQ(e.target.value)} />
                {tab === 'suggested' && <button type="button" className="rx-primary" onClick={addAll}>⚡ எல்லாம் சேர்</button>}
              </div>
              <ul className="rx-items">
                {items.map((x) => {
                  const on = rx.list.some((y) => y.id === x.id)
                  return (
                    <li key={x.id} className={on ? 'on' : ''}>
                      <div className="rx-item-body">
                        <b>{x.title}</b>
                        <div className="rx-tags">
                          {x.why && <span className="rx-tag why">{x.why}</span>}
                          {x.tara && <span className="rx-tag">{x.tara}</span>}
                          {x.nak != null && nextOf(x.nak) && <span className="rx-tag date">அடுத்து {dm(nextOf(x.nak))}</span>}
                        </div>
                        {x.text && <p>{x.text.length > 220 ? x.text.slice(0, 220) + '…' : x.text}</p>}
                        <small>{x.src}</small>
                      </div>
                      <button type="button" className={'rx-add' + (on ? ' on' : '')} onClick={() => rx.toggle(x)} aria-label={on ? 'நீக்கு' : 'சேர்'}>{on ? '✓' : '+'}</button>
                    </li>
                  )
                })}
                {!items.length && <li className="muted">பொருந்தும் பரிகாரம் இல்லை.</li>}
              </ul>
            </>
          )}
        </div>

        <div className="rx-pad">
          <div className="rx-pad-head">
            <div>
              <input className="rx-doc" value={doc.name || ''} onChange={(e) => setDoc({ ...doc, name: e.target.value })} placeholder="ஜோதிடர் பெயர்" aria-label="ஜோதிடர் பெயர்" />
              <input className="rx-doc small" value={doc.phone || ''} onChange={(e) => setDoc({ ...doc, phone: e.target.value })} placeholder="தொலைபேசி / முகவரி" aria-label="தொலைபேசி" />
              <span className="rx-print-only rx-doc-print">{doc.name}{doc.phone ? ` · ${doc.phone}` : ''}</span>
            </div>
            <div className="rx-date"><span>தேதி</span><b>{dmy(today)}</b></div>
          </div>
          <dl className="rx-patient">{patient.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <div className="rx-big">℞</div>

          {!rx.list.length && <div className="rx-empty"><b>சீட்டு காலியாக உள்ளது</b><span>இடப்புறம் உள்ள பரிகாரங்களில் “+” அழுத்தவும், அல்லது “⚡ எல்லாம் சேர்”.</span></div>}
          <ol className="rx-lines">
            {rx.list.map((x, i) => (
              <li key={x.id}>
                <div className="rx-line-head">
                  <span className="rx-no">{i + 1}</span>
                  <b>{x.title}</b>
                  <span className="rx-ctrl">
                    <button type="button" onClick={() => rx.move(x.id, -1)} disabled={!i} aria-label="மேலே">↑</button>
                    <button type="button" onClick={() => rx.move(x.id, 1)} disabled={i === rx.list.length - 1} aria-label="கீழே">↓</button>
                    <button type="button" className="del" onClick={() => rx.remove(x.id)} aria-label="நீக்கு">✕</button>
                  </span>
                </div>
                <div className="rx-dose">
                  <Dose icon="🗓" label="எப்போது" value={x.day} opts={DAY_OPTS} onChange={(v) => rx.update(x.id, { day: v })} extra={x.nak != null && nextOf(x.nak) ? `அடுத்து ${dm(nextOf(x.nak))}` : ''} />
                  <Dose icon="⏳" label="எத்தனை" value={x.freq} opts={FREQ_OPTS} onChange={(v) => rx.update(x.id, { freq: v })} />
                  <Dose icon="⏰" label="நேரம்" value={x.time} opts={TIME_OPTS} onChange={(v) => rx.update(x.id, { time: v })} />
                </div>
                {x.text && <p className="rx-text">{x.text}</p>}
                {x.link && <a className="rx-link" href={x.link} target="_blank" rel="noopener noreferrer">📖 பதிகம் படிக்க</a>}
                <input className="rx-note" value={x.note || ''} onChange={(e) => rx.update(x.id, { note: e.target.value })} placeholder="📝 குறிப்பு (எ.கா. மனைவியுடன் சேர்ந்து செய்யவும்)" />
                {x.note && <p className="rx-print-only">📝 {x.note}</p>}
                <small className="rx-src">{x.src}</small>
              </li>
            ))}
          </ol>

          <div className="rx-foot">
            <label>மீண்டும் பார்க்க
              <select value={review} onChange={(e) => setReview(e.target.value)}>{REVIEW.map(([v, l]) => <option key={l} value={v}>{l}</option>)}</select>
            </label>
            {reviewDate && <span className="rx-review">📅 {reviewDate}</span>}
            <span className="rx-sign"><b>{signerName(doc)}</b><small>ஜோதிடர் – கையொப்பம்</small></span>
          </div>
          <p className="rx-disclaim">நம்பிக்கை சார்ந்த பரிகாரங்கள்; உடல் நலத்திற்கு மருத்துவ ஆலோசனையையும் பெறவும்.</p>

          <div className="rx-actions">
            <button type="button" className="rx-primary" onClick={print} disabled={!rx.list.length}>🖨 அச்சிடு / PDF</button>
            <button type="button" className="rx-wa" onClick={share} disabled={!rx.list.length}>WhatsApp</button>
            <button type="button" onClick={copy} disabled={!rx.list.length}>📋 நகல்</button>
            <button type="button" className="rx-clear" onClick={() => rx.list.length && window.confirm('சீட்டை அழிக்கவா?') && rx.clear()} disabled={!rx.list.length}>அழி</button>
            {done && <span className="rx-done">{done}</span>}
          </div>
        </div>
      </div>
    </section>
  )
}

function Dose({ icon, label, value, opts, onChange, extra }) {
  const list = value && !opts.includes(value) ? [value, ...opts] : opts
  return (
    <label className="rx-chip">
      <span>{icon} {label}</span>
      <select value={value || ''} onChange={(e) => onChange(e.target.value)}>{list.map((o) => <option key={o} value={o}>{o || '—'}</option>)}</select>
      <b className="rx-print-only">{value || '—'}</b>
      {extra && <em>{extra}</em>}
    </label>
  )
}

/** "+ சீட்டு" button for any remedy elsewhere in the app. */
export function RxAdd({ chart, item }) {
  const rx = useRx(chart)
  const on = rx.list.some((x) => x.id === item.id)
  return <button type="button" className={'rx-mini' + (on ? ' on' : '')} onClick={(e) => { e.preventDefault(); e.stopPropagation(); rx.toggle(item) }}>{on ? '✓ சீட்டில்' : '+ சீட்டு'}</button>
}

/** Floating badge with the pad count. */
export function RxFab({ chart, onOpen }) {
  const rx = useRx(chart)
  return (
    <button type="button" className={'rx-fab' + (rx.list.length ? ' has' : '')} onClick={onOpen} aria-label="பரிகார சீட்டு">
      <span>℞</span>{rx.list.length > 0 && <i>{rx.list.length}</i>}
    </button>
  )
}
