import { useEffect, useState } from 'react'
import { nakshatras } from '../lib/astro.js'
import { currentPeriod } from '../lib/dasa.js'
import { planetName, signName } from '../lib/i18n.js'
import {
  bhavaTop,
  CAT_LABEL, KARAKA_CATS, KARAKA_KEY, KARAKA_PLANETS, SRC_BHAVA, SRC_LESSON, SRC_PLANET, SRC_STAR,
  itemsOf, loadKarakaExtra, safe, sourceOf, topOf,
} from '../lib/karakathuvam.js'

export { BHAVA } from '../lib/bhavaLords.js'
import { BHAVA } from '../lib/bhavaLords.js'
import HoraSecretsCard from './HoraSecretsCard.jsx'
import RasiKarakaCard from './RasiKarakaCard.jsx'
import { KP_BODY, KP_NATURE, NADI_KARAKA, NADI_SRC } from '../lib/nadiKaraka.js'

const starIndex = (pos) => (pos ? nakshatras.indexOf(pos.nakshatra) : -1)

/** What each planet signifies (karakathuvam), joined with its house and star, plus the running dasa/bhukti lords. */
export default function KarakaSection({ chart, lang }) {
  const [extra, setExtra] = useState(null)
  useEffect(() => {
    let live = true
    loadKarakaExtra().then((x) => live && setExtra(x)).catch(() => {})
    return () => { live = false }
  }, [])

  const P = (p) => planetName(lang, p)
  const pos = chart.positions
  const now = chart.dasa ? currentPeriod(chart.dasa) : null
  const lords = now ? [...new Set([now.dasa, now.bhukti])] : []
  const starItems = (p, n) => {
    const i = starIndex(pos[p])
    return i >= 0 && extra ? safe(extra.stars[i].items).slice(0, n) : []
  }

  return (
    <section id="sec-karaka" className="result-block karaka">
      <h2 className="result-title">காரகத்துவம் – எந்த கிரகம் எதைக் குறிக்கும்?</h2>

      {lords.length > 0 && (
        <div className="karaka-now">
          <h3>நடப்பு தசை {P(now.dasa)} / புத்தி {P(now.bhukti)} – இந்தக் காலத்தில் இவை சம்பந்தமான நிகழ்வுகள் முன்னிலை பெறும்</h3>
          <div className="karaka-now-grid">
            {lords.map((p) => (
              <div key={p} className="karaka-now-card">
                <h4>{P(p)} <span>{p === now.dasa ? 'தசா நாதன்' : 'புத்தி நாதன்'}</span></h4>
                <div className="karaka-chips">{KARAKA_KEY[p].map((k) => <span key={k}>{k}</span>)}</div>
                <ul>
                  <li><b>உறவுகள்:</b> {topOf(p, 'relation', 6).join(', ')}</li>
                  <li><b>தொழில்:</b> {topOf(p, 'job', 6).join(', ')}</li>
                  {topOf(p, 'disease', 4).length > 0 && <li><b>உடல்நலத்தில் கவனம்:</b> {topOf(p, 'disease', 4).join(', ')}</li>}
                  {pos[p] && <li><b>ஜாதகத்தில்:</b> {signName(lang, pos[p].sign)} ராசி, {pos[p].house}-ம் பாவம் ({BHAVA[pos[p].house]}) – இந்த பாவ விஷயங்களோடு சேர்ந்து பலன் தரும்.</li>}
                  {starItems(p, 8).length > 0 && <li><b>{pos[p].nakshatra} நட்சத்திர காரகம்:</b> {starItems(p, 8).join(', ')}</li>}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      <HoraSecretsCard chart={chart} lang={lang} />

      <div className="karaka-grid">
        {KARAKA_PLANETS.map((p) => {
          const at = pos[p]
          return (
            <div key={p} className="karaka-card">
              <h4>{P(p)}{at && <small> · {signName(lang, at.sign)} · {at.house}-ம் பாவம்{at.nakshatra ? ` · ${at.nakshatra}` : ''}</small>}</h4>
              <div className="karaka-chips">{KARAKA_KEY[p].map((k) => <span key={k}>{k}</span>)}</div>
              {at && <p className="karaka-house"><b>{at.house}-ம் பாவம்:</b> {BHAVA[at.house]}<br /><small>பாவ காரகம்: {bhavaTop(at.house, 8).join(', ')}</small></p>}
              {starItems(p, 10).length > 0 && <p className="karaka-star"><b>{at.nakshatra}:</b> {starItems(p, 10).join(', ')}</p>}
              <details>
                <summary>முழு காரகத்துவம்</summary>
                {KARAKA_CATS.map(([cat]) => itemsOf(p, cat).length > 0 && (
                  <p key={cat} className="karaka-list"><b>{CAT_LABEL[cat]}:</b> {itemsOf(p, cat).join(', ')} <small>({sourceOf(p, cat)})</small></p>
                ))}
                {NADI_KARAKA[p] && <p className="karaka-list"><b>நாடி காரகத்துவம்:</b> {NADI_KARAKA[p]}</p>}
                {KP_BODY[p] && <p className="karaka-list"><b>உடல் பாகங்கள்:</b> {KP_BODY[p]} · <b>குணம்:</b> {KP_NATURE[p]} <small>({NADI_SRC})</small></p>}
                {extra?.lesson[p] && (
                  <p className="karaka-list"><b>விரிவான பாடம்:</b> {extra.lesson[p].items.join(' • ')} <small>({SRC_LESSON} • பக்கம் {extra.lesson[p].page} முதல்)</small></p>
                )}
              </details>
            </div>
          )
        })}
      </div>
      <RasiKarakaCard chart={chart} lang={lang} extra={extra} />
      <p className="muted">ஆதாரம்: {SRC_PLANET}, {SRC_LESSON}, {SRC_BHAVA}, {SRC_STAR}. PDF-ஐ OCR மூலம் படித்ததால் சில சொற்களில் சிறு பிழை இருக்கலாம்.</p>
    </section>
  )
}
