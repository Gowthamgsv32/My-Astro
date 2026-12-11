import { useEffect, useState } from 'react'
import { nakshatras } from '../lib/astro.js'
import { currentPeriod } from '../lib/dasa.js'
import { planetName, signName } from '../lib/i18n.js'
import {
  bhavaTop,
  CAT_LABEL, KARAKA_CATS, KARAKA_KEY, KARAKA_PLANETS, SRC_BHAVA, SRC_LESSON, SRC_PLANET, SRC_STAR,
  itemsOf, loadKarakaExtra, safe, sourceOf, topOf,
} from '../lib/karakathuvam.js'

// Short meaning of each house, used to join a planet's karakas with the house it stands in.
export const BHAVA = [
  null, 'உடல், தோற்றம், சுயம்', 'பணம், குடும்பம், வாக்கு', 'இளைய சகோதரம், தைரியம், ஆவணம்', 'தாய், வீடு, வாகனம், படிப்பு',
  'குழந்தை, பூர்வ புண்ணியம், குலதெய்வம்', 'கடன், நோய், எதிரி, வேலை', 'கணவன் / மனைவி, கூட்டாளி', 'ஆயுள், மறைமுக விஷயங்கள், விபத்து',
  'தந்தை, பாக்கியம், ஆன்மீகம்', 'தொழில், பதவி, கர்மம்', 'லாபம், மூத்த சகோதரம், நண்பர்கள்', 'செலவு, வெளிநாடு, தூக்கம்',
]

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
      <h2 className="result-title">காரகத்துவ பலன் – எந்த கிரகம் எதைக் குறிக்கும்?</h2>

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
                {extra?.lesson[p] && (
                  <p className="karaka-list"><b>விரிவான பாடம்:</b> {extra.lesson[p].items.join(' • ')} <small>({SRC_LESSON} • பக்கம் {extra.lesson[p].page} முதல்)</small></p>
                )}
              </details>
            </div>
          )
        })}
      </div>
      <p className="muted">ஆதாரம்: {SRC_PLANET}, {SRC_LESSON}, {SRC_BHAVA}, {SRC_STAR}. PDF-ஐ OCR மூலம் படித்ததால் சில சொற்களில் சிறு பிழை இருக்கலாம்.</p>
    </section>
  )
}
