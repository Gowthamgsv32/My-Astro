import { useEffect, useMemo, useState } from 'react'
import { gocharaReport } from '../lib/gochara.js'
import { nakName, signName } from '../lib/i18n.js'
import { karakaPalan } from '../lib/karakaPalan.js'
import { loadKarakaExtra } from '../lib/karakathuvam.js'
import { PN, quickReading, quickReadingText, ym } from '../lib/quickReading.js'
import { useLiveTransit } from './SouthIndianChart.jsx'
import { STAR_CHARACTER, padaTraits } from '../lib/starCharacter.js'
import { goSection } from '../lib/nav.js'

const CV_KEY = 'astro.customerView'

/** Customer view: hides sources, PDF names and working notes so the screen can be shown to the customer. */
export function useCustomerView() {
  const [on, setOn] = useState(() => { try { return localStorage.getItem(CV_KEY) === '1' } catch { return false } })
  useEffect(() => {
    document.body.classList.toggle('customer-view', on)
    try { localStorage.setItem(CV_KEY, on ? '1' : '0') } catch { /* private mode */ }
  }, [on])
  return [on, setOn]
}

/** முதல் பார்வை பலன்: the one-screen consultation summary at the top of the results. */
export default function QuickReadingSection({ chart, name, lang }) {
  const [extra, setExtra] = useState(null)
  const [checked, setChecked] = useState({})
  const [copied, setCopied] = useState(false)
  const [cview, setCview] = useCustomerView()
  const tr = useLiveTransit(true)
  useEffect(() => {
    let live = true
    loadKarakaExtra().then((x) => live && setExtra(x)).catch(() => {})
    return () => { live = false }
  }, [])
  useEffect(() => setChecked({}), [chart])

  const kp = useMemo(() => karakaPalan(chart, extra), [chart, extra])
  // the live transit ticks every minute; only the sign positions matter here
  const signsKey = tr ? Object.values(tr.positions).map((p) => p.sign).join(',') : ''
  const q = useMemo(() => {
    const age = chart.utc ? Math.floor((Date.now() - Date.parse(chart.utc)) / 31557600000) : undefined
    return quickReading(chart, { kp, gochara: tr ? gocharaReport(chart, tr, { age }) : null })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chart, kp, signsKey])
  if (!q) return null

  const P = chart.panchang
  const meta = {
    name,
    lagna: Number.isInteger(chart.ascSign) ? signName(lang, chart.ascSign) : '',
    rasi: Number.isInteger(chart.positions.Moon?.sign) ? signName(lang, chart.positions.Moon.sign) : '',
    star: P ? `${nakName(lang, P.nakshatra)} ${P.pada + 1}-ம் பாதம்` : '',
  }
  const text = quickReadingText(q, meta)
  const copy = () => navigator.clipboard?.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000) }).catch(() => {})
  const yes = Object.values(checked).filter((v) => v === 'y').length
  const mark = (k, v) => setChecked((c) => ({ ...c, [k]: c[k] === v ? undefined : v }))

  return (
    <section id="sec-quick" className="result-block quick">
      <div className="quick-head">
        <h2 className="result-title">முதல் பார்வை பலன்</h2>
        <div className="quick-actions">
          <button type="button" className={`cview-btn${cview ? ' on' : ''}`} onClick={() => setCview(!cview)} aria-pressed={cview}>
            {cview ? '👁 வாடிக்கையாளர் பார்வை: ON' : '👁 வாடிக்கையாளர் பார்வை'}
          </button>
          <button type="button" onClick={copy}>{copied ? '✓ நகலெடுக்கப்பட்டது' : '📋 Copy'}</button>
          <a className="button wa" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer">WhatsApp</a>
        </div>
      </div>
      <p className="hint">ஒரே பார்வையில் – வாடிக்கையாளரிடம் முதலில் சொல்ல வேண்டியவை. விரிவான பலன்கள் கீழே உள்ள பகுதிகளில்.</p>

      <div className="quick-grid">
        {Number.isInteger(chart.panchang?.nakshatra) && (() => {
          const n = chart.panchang.nakshatra
          const pd = chart.positions?.Moon?.pada ?? chart.panchang.pada
          return (
            <div className="q-card q-star">
              <h3>⭐ {nakName('ta', n)}{pd ? ` ${pd}-ம் பாதம்` : ''} – நட்சத்திரக் குணம்</h3>
              <ul>{[...STAR_CHARACTER[n].core.slice(0, 2), ...(pd ? padaTraits(n, pd) : [])].map((t) => <li key={t}>{t}</li>)}</ul>
              <button type="button" className="linkish" onClick={() => goSection('sec-nakw', 'nak-az')}>முழு விவரம் (தெய்வம், தொழில், மற்ற பாதங்கள்) →</button>
            </div>
          )
        })()}
        {q.nature.length > 0 && (
          <div className="q-card q-nature">
            <h3>👤 குணம்</h3>
            <ul>{q.nature.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        )}
        {q.family.length > 0 && (
          <div className="q-card q-family">
            <h3>👨‍👩‍👧 உறவுகள்</h3>
            <ul>{q.family.map((x) => <li key={x.planet}><b>{PN[x.planet]} ({x.house}-ல்):</b> {x.text}</li>)}</ul>
          </div>
        )}
        {q.now.length > 0 && (
          <div className="q-card q-now">
            <h3>⏳ இப்போது நடப்பது</h3>
            <ul>{q.now.map((x) => <li key={x.text} className={`tone-${x.tone}`}>{x.text}</li>)}</ul>
          </div>
        )}
        {q.past.length > 0 && (
          <div className="q-card q-past">
            <h3>🔎 கடந்த காலம் – சரிபார்ப்பு {yes > 0 && <span className="q-score">{yes}/{q.past.length} சரி</span>}</h3>
            <p className="q-tip">இந்த ஆண்டுகளில் நடந்ததைக் கேட்டு உறுதி செய்யவும் – நம்பிக்கை கூடும்.</p>
            <ul>
              {q.past.map((x) => {
                const k = `${x.from}-${x.dasa}-${x.lord}`
                return (
                  <li key={k}>
                    <b>{x.from}–{x.to}:</b> {x.text}
                    <span className="q-mark">
                      <button type="button" className={checked[k] === 'y' ? 'on yes' : ''} onClick={() => mark(k, 'y')} aria-label="ஆம்">✓ ஆம்</button>
                      <button type="button" className={checked[k] === 'n' ? 'on no' : ''} onClick={() => mark(k, 'n')} aria-label="இல்லை">✗ இல்லை</button>
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>
        )}
        {(q.next.length > 0 || q.soon.length > 0) && (
          <div className="q-card q-next">
            <h3>🔮 அடுத்து வருவது</h3>
            {q.soon.length > 0 && (
              <>
                <h4 className="q-sub">அடுத்த மாதங்கள் (அந்தரம்)</h4>
                <ul>{q.soon.map((x) => <li key={x.from} className={`tone-${x.tone}`}><b>{ym(x.from)} – {ym(x.to)}:</b> {x.text}</li>)}</ul>
              </>
            )}
            {q.next.length > 0 && <h4 className="q-sub">அடுத்த புத்திகள்</h4>}
            <ul>{q.next.map((x) => <li key={x.when + x.lord}>{x.text}</li>)}</ul>
          </div>
        )}
        {(q.worship || q.luck) && (
          <div className="q-card q-luck">
            <h3>🙏 வழிபாடு & 🍀 அதிர்ஷ்டம்</h3>
            {q.worship && <p><b>{PN[q.worship.lord]} தசைக்கு:</b> {q.worship.text}</p>}
            {q.luck && (
              <div className="luck-row">
                <span><small>எண்</small><b>{q.luck.num}</b></span>
                <span><small>நிறம்</small><b>{q.luck.colour}</b></span>
                <span><small>கிழமை</small><b>{q.luck.day}</b></span>
                <span><small>கல்</small><b>{q.luck.gem}</b></span>
              </div>
            )}
            {q.luck && <p className="q-tip">லக்னாதிபதி {PN[q.luck.lord]} அடிப்படையில். கல் அணியும் முன் முழு ஜாதகம் பார்த்து முடிவு செய்யவும்.</p>}
          </div>
        )}
      </div>
    </section>
  )
}
