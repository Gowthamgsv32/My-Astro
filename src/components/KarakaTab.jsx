import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { names, nakshatras, signs } from '../lib/astro.js'
import KarakaLinkSection from './KarakaLinkSection.jsx'
import {
  BHAVA_KARAKA, SRC_BHAVA, CAT_LABEL, KARAKA_CATS, KARAKA_KEY, KARAKA_PLANETS, SRC_LESSON, SRC_PK, SRC_STAR, itemsOf, loadKarakaExtra, searchKaraka, sourceOf,
} from '../lib/karakathuvam.js'

const SAMPLES = ['தந்தை', 'அரசு', 'மேலதிகாரி', 'வாகனம்', 'திருமணம்', 'வெளிநாடு', 'கண்', 'வங்கி']

/** Karakathuvam memory: search a word, or browse a planet / star. */
export default function KarakaTab({ hidden }) {
  const [extra, setExtra] = useState(null)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [planet, setPlanet] = useState('Sun')
  const [star, setStar] = useState(0)
  const [house, setHouse] = useState(1)
  const [rasi, setRasi] = useState(0)
  const q = useDeferredValue(query)

  useEffect(() => {
    if (hidden || extra) return
    let live = true
    loadKarakaExtra().then((x) => live && setExtra(x)).catch((e) => live && setError(e.message))
    return () => { live = false }
  }, [hidden, extra])

  const found = useMemo(() => searchKaraka(q, extra), [q, extra])
  const total = found.planets.length + found.bhavas.length + found.stars.length + found.lesson.length + found.pk.length

  return (
    <section id="karaka" className={`tab${hidden ? ' hidden' : ''}`}>
      {!hidden && <KarakaLinkSection asTab />}
      <article className="karaka-search">
        <h2>காரகத்துவம் – Memory</h2>
        <p className="hint">கிரக காரகத்துவங்கள் (01, 02), பாவ காரகத்துவங்கள், பரிகார நூல் காரகப் பட்டியல், 27 நட்சத்திர காரகத்துவங்கள் PDF-களில் உள்ளவை. ஒரு சொல்லைத் தேடினால் அது எந்த கிரகம் / பாவம் / நட்சத்திரத்தைக் குறிக்கும் என்று காட்டும்.</p>
        <label>சொல்லைத் தேடவும்
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="தந்தை / அரசு / வாகனம் / வெளிநாடு ..." />
        </label>
        <div className="karaka-chips">{SAMPLES.map((s) => <button key={s} type="button" onClick={() => setQuery(s)}>{s}</button>)}</div>
        {error && <p className="hint">நட்சத்திர / பாட தரவு ஏற்ற முடியவில்லை: {error}</p>}
        {q.trim() && (
          <div className="karaka-results">
            <p><b>{total}</b> பொருத்தங்கள்</p>
            {found.planets.length > 0 && (
              <>
                <h3>கிரக காரகம்</h3>
                <SummaryByPlanet rows={found.planets} />
                <ul>{found.planets.slice(0, 60).map((r, i) => <li key={i}><b>{names[r.planet]}</b> · {CAT_LABEL[r.cat]} · {r.item} <small>({sourceOf(r.planet, r.cat)})</small></li>)}</ul>
              </>
            )}
            {found.bhavas.length > 0 && (
              <>
                <h3>பாவ காரகம்</h3>
                <ul>{found.bhavas.slice(0, 40).map((r, i) => <li key={i}><b>{r.house}-ம் பாவம்</b> · {r.item} <small>({SRC_BHAVA} • பக்கம் {r.page})</small></li>)}</ul>
              </>
            )}
            {found.stars.length > 0 && (
              <>
                <h3>நட்சத்திர காரகம்</h3>
                <ul>{found.stars.slice(0, 60).map((r, i) => <li key={i}><b>{nakshatras[r.star]}</b> · {r.item} <small>({SRC_STAR} • பக்கம் {r.page})</small></li>)}</ul>
              </>
            )}
            {found.lesson.length > 0 && (
              <>
                <h3>விரிவான பாடம்</h3>
                <ul>{found.lesson.slice(0, 40).map((r, i) => <li key={i}><b>{names[r.planet]}</b> · {r.item} <small>({SRC_LESSON})</small></li>)}</ul>
              </>
            )}
            {found.pk.length > 0 && (
              <>
                <h3>பரிகார நூல் காரகப் பட்டியல்</h3>
                <ul>{found.pk.slice(0, 60).map((r, i) => <li key={i}><b>{r.kind === 'planet' ? names[r.key] : r.kind === 'star' ? nakshatras[r.key] : signs[r.key]}</b> · {r.item} <small>({SRC_PK})</small></li>)}</ul>
              </>
            )}
            {!total && <p className="muted">பொருத்தம் இல்லை. வேறு சொல்லில் தேடவும் (உதா: "அதிகாரி" என்று சிறு பகுதி மட்டும்).</p>}
          </div>
        )}
      </article>

      <article>
        <h2>கிரகம் வாரியாக</h2>
        <div className="karaka-tabs">{KARAKA_PLANETS.map((p) => <button key={p} type="button" className={planet === p ? 'selected' : ''} onClick={() => setPlanet(p)}>{names[p]}</button>)}</div>
        <div className="karaka-chips">{KARAKA_KEY[planet].map((k) => <span key={k}>{k}</span>)}</div>
        <div className="karaka-browse">
          {KARAKA_CATS.map(([cat]) => itemsOf(planet, cat).length > 0 && (
            <div key={cat} className="karaka-box">
              <h4>{CAT_LABEL[cat]} <small>{sourceOf(planet, cat)}</small></h4>
              <p>{itemsOf(planet, cat).join(', ')}</p>
            </div>
          ))}
        </div>
        {extra?.lesson[planet] && (
          <details className="karaka-lesson">
            <summary>விரிவான பாடம் – {names[planet]} ({extra.lesson[planet].items.length})</summary>
            <ul>{extra.lesson[planet].items.map((x, i) => <li key={i}>{x}</li>)}</ul>
            <small>{SRC_LESSON} • பக்கம் {extra.lesson[planet].page} முதல்</small>
          </details>
        )}
        {extra?.pk && (
          <details className="karaka-lesson pk-list">
            <summary>பரிகார நூல் பட்டியல் – {names[planet]} ({extra.pk.planets[planet].length})</summary>
            <p>{extra.pk.planets[planet].join(' • ')}</p>
            <small>{SRC_PK}</small>
          </details>
        )}
      </article>

      <article>
        <h2>பாவம் வாரியாக</h2>
        <div className="karaka-tabs">{BHAVA_KARAKA.map((_, i) => <button key={i} type="button" className={house === i + 1 ? 'selected' : ''} onClick={() => setHouse(i + 1)}>{i + 1}</button>)}</div>
        <div className="karaka-box">
          <h4>{house}-ம் பாவம் <small>{SRC_BHAVA} • பக்கம் {BHAVA_KARAKA[house - 1].page}</small></h4>
          <p>{BHAVA_KARAKA[house - 1].items.join(' • ')}</p>
        </div>
      </article>

      <article>
        <h2>நட்சத்திரம் வாரியாக</h2>
        <label>நட்சத்திரம்
          <select value={star} onChange={(e) => setStar(Number(e.target.value))}>
            {nakshatras.map((n, i) => <option key={n} value={i}>{i + 1}. {n}</option>)}
          </select>
        </label>
        {extra ? (
          <div className="karaka-box">
            <h4>{nakshatras[star]} <small>{SRC_STAR} • பக்கம் {extra.stars[star].page}</small></h4>
            <p>{extra.stars[star].items.join(' • ')}</p>
          </div>
        ) : <p className="muted">ஏற்றுகிறது…</p>}
        {extra?.pk && (
          <div className="karaka-box pk-list">
            <h4>{nakshatras[star]} <small>{SRC_PK}</small></h4>
            <p>{extra.pk.stars[star].join(' • ')}</p>
          </div>
        )}
      </article>

      <article>
        <h2>ராசி வாரியாக <small>(பரிகார நூல் பட்டியல்)</small></h2>
        <div className="karaka-tabs">{signs.map((s, i) => <button key={s} type="button" className={rasi === i ? 'selected' : ''} onClick={() => setRasi(i)}>{s}</button>)}</div>
        {extra?.pk ? (
          <div className="karaka-box pk-list">
            <h4>{signs[rasi]} <small>{SRC_PK}</small></h4>
            <p>{extra.pk.rasi[rasi].join(' • ')}</p>
          </div>
        ) : <p className="muted">ஏற்றுகிறது…</p>}
      </article>
    </section>
  )
}

function SummaryByPlanet({ rows }) {
  const count = {}
  rows.forEach((r) => { count[r.planet] = (count[r.planet] || 0) + 1 })
  return <div className="karaka-chips">{Object.entries(count).sort((a, b) => b[1] - a[1]).map(([p, n]) => <span key={p}>{names[p]} <b>{n}</b></span>)}</div>
}
