import { useEffect, useMemo, useState } from 'react'
import { nakshatras, signs } from '../lib/astro.js'
import { loadKarakaExtra, KARAKA_PLANETS } from '../lib/karakathuvam.js'
import { KL_SOURCES, PN, chartCombos, chartThemes, karakaLink, starLordOf } from '../lib/karakaLink.js'

const HOUSES = Array.from({ length: 12 }, (_, i) => i + 1)

/**
 * காரகத்துவ இணைப்பு: planet + house + rasi + star (and its lord) karakas joined, read as relation,
 * work, nature, body and places. With a chart it starts from the chart's planets; any part can be
 * changed to try another combination. Without a chart (karaka tab) it is a free combiner.
 */
export default function KarakaLinkSection({ chart, asTab }) {
  const [extra, setExtra] = useState(null)
  useEffect(() => {
    let live = true
    loadKarakaExtra().then((x) => live && setExtra(x)).catch(() => {})
    return () => { live = false }
  }, [])
  const combos = useMemo(() => chartCombos(chart), [chart])
  const [pick, setPick] = useState(combos[0]?.planet || 'Sun')
  const base = combos.find((c) => c.planet === pick)
  const [own, setOwn] = useState(null)
  useEffect(() => setOwn(null), [pick, chart])
  const combo = own || base || { planet: pick, house: 1, sign: 0, star: 0 }
  const set = (k, v) => setOwn({ ...combo, [k]: v, ...(k === 'star' || k === 'sign' || k === 'house' ? { lordHouse: k === 'star' ? undefined : combo.lordHouse } : {}) })
  const link = useMemo(() => karakaLink(combo, extra), [combo, extra])
  const all = useMemo(() => combos.map((c) => [c.planet, karakaLink(c, extra)]), [combos, extra])
  const common = useMemo(() => chartThemes(all).filter((t) => t.planets.length >= 2).slice(0, 8), [all])
  const Wrap = asTab ? 'article' : 'section'

  return (
    <Wrap id={asTab ? 'karaka-link-free' : 'sec-klink'} className={asTab ? 'karaka-search kl' : 'result-block kl'}>
      <h2 className={asTab ? '' : 'result-title'}>🔗 காரகத்துவ இணைப்பு – கிரகம் + பாவம் + ராசி + நட்சத்திரம்</h2>
      <p className="hint">
        ஒரு கிரகத்தின் காரகத்துவம், அது நிற்கும் பாவம், ராசி, நட்சத்திரம் (அதன் சாரநாதன்) – நான்கின் காரகத்துவங்களையும் இணைத்து, உறவு முறையாக, தொழில் முறையாக, குணம், உடல், இடம் / பொருள் என்று
        பல விதமாகப் பலன். உதா: சூரியன் (தந்தை, அரசு) 10-ம் பாவத்தில் (தொழில்) → தந்தை வழித் தொழில் தொடர்பு, அரசு / நிர்வாகத் தொழில். கீழே எதையும் மாற்றி வேறு இணைப்பையும் பார்க்கலாம்.
      </p>

      {combos.length > 0 && (
        <div className="kl-planets" role="group" aria-label="கிரகம்">
          {combos.map((c) => (
            <button key={c.planet} type="button" className={pick === c.planet ? 'on' : ''} onClick={() => setPick(c.planet)}>
              <b>{PN[c.planet]}</b><small>{c.house} · {signs[c.sign]} · {nakshatras[c.star]}</small>
            </button>
          ))}
        </div>
      )}

      {common.length > 0 && (
        <div className="kl-common">
          <b>இந்த ஜாதகத்தில் பல கிரகங்களில் உறுதியாக (3+ இடங்களில்) வரும் கருப்பொருள்:</b>
          <ul>{common.map((t) => <li key={t.label}>{t.label} <span>[{t.planets.map((p) => PN[p]).join(', ')}]</span></li>)}</ul>
        </div>
      )}

      <div className="kl-pickers">
        <label>கிரகம்
          <select value={combo.planet} onChange={(e) => (combos.length ? setPick(e.target.value) : set('planet', e.target.value))}>
            {KARAKA_PLANETS.map((p) => <option key={p} value={p}>{PN[p]}</option>)}
          </select>
        </label>
        <label>பாவம்
          <select value={combo.house} onChange={(e) => set('house', Number(e.target.value))}>{HOUSES.map((h) => <option key={h} value={h}>{h}-ம் பாவம்</option>)}</select>
        </label>
        <label>ராசி
          <select value={combo.sign} onChange={(e) => set('sign', Number(e.target.value))}>{signs.map((s, i) => <option key={s} value={i}>{s}</option>)}</select>
        </label>
        <label>நட்சத்திரம்
          <select value={combo.star} onChange={(e) => set('star', Number(e.target.value))}>{nakshatras.map((s, i) => <option key={s} value={i}>{s} ({PN[starLordOf(i)]})</option>)}</select>
        </label>
        {own && base && <button type="button" className="kl-reset" onClick={() => setOwn(null)}>↺ ஜாதகப்படி</button>}
      </div>

      <div className="kl-formula">
        {link.boxes.map((b, i) => (
          <div key={b.k} className={`kl-box kl-${b.k}`}>
            {i > 0 && <span className="kl-plus" aria-hidden="true">+</span>}
            <b>{b.title}</b>
            <ul>{b.items.filter(Boolean).map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        ))}
      </div>

      <div className="kl-summary"><b>🧩 இணைந்த பலன்:</b> {link.summary}</div>

      {link.themes.length > 0 && (
        <div className="kl-themes">
          <b>🔗 பல இடங்களில் ஒத்து வருபவை (உறுதியானவை):</b>
          <ul>
            {link.themes.map((t) => (
              <li key={t.label}><b>{t.label}</b> <span className="cm-n">[{t.sources.length} இடம்: {t.sources.join(' + ')}]</span><small>{t.words.join(', ')}</small></li>
            ))}
          </ul>
        </div>
      )}

      <div className="kl-dims">
        {link.dims.map((d) => d.lines.length > 0 && (
          <div key={d.id} className={`kl-dim kl-d-${d.id}`}>
            <h4>{d.icon} {d.title}</h4>
            <ul>{d.lines.map((l) => <li key={l}>{l}</li>)}</ul>
          </div>
        ))}
      </div>

      {all.length > 0 && (
        <details className="kl-all">
          <summary>எல்லா கிரகங்களும் – ஒரு வரிச் சுருக்கம் ({all.length})</summary>
          <ul>{all.map(([p, l]) => <li key={p}><b>{l.head}:</b> {l.summary.split(' → ')[1]}</li>)}</ul>
        </details>
      )}
      {!extra && <p className="muted">நட்சத்திர / ராசி காரகத் தரவு ஏற்றப்படுகிறது…</p>}
      <small className="muted">ஆதாரம்: {KL_SOURCES.join('; ')}. இவை காரகத்துவ இணைப்பு வழிகாட்டுதல் மட்டுமே; தசா புக்தி, பார்வை, பலம் பார்த்து உறுதி செய்யவும்.</small>
    </Wrap>
  )
}
