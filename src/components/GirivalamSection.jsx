import { useMemo } from 'react'
import { nakshatras, signs } from '../lib/astro.js'
import { currentPeriod } from '../lib/dasa.js'
import { GV_DAYS, GV_KARAKA, GV_LINGAMS, GV_SOURCE, girivalamFor } from '../lib/girivalam.js'
import { useComingStars } from './NakshatraWorshipSection.jsx'
import { RxAdd } from './RxSection.jsx'
import { useLiveTransit } from './SouthIndianChart.jsx'

const dm = (s) => (s ? `${s.slice(8)}-${s.slice(5, 7)}` : '')
const WD = ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி']

/** கிரிவல வழிகாட்டி: should this person do Girivalam, why, when (star / weekday), how (reverse / mental). */
export default function GirivalamSection({ chart }) {
  const transit = useLiveTransit(true)
  const per = chart.dasa ? currentPeriod(chart.dasa) : null
  const g = useMemo(() => girivalamFor(chart, per, transit), [chart, per, transit])
  const days = useComingStars(chart)
  if (!g) return null
  const T = g.taName
  const next = (star) => (days || []).filter(([, s]) => s === star).map(([d]) => d)
  const dates27 = g.star27 != null ? next(g.star27) : []
  const dates12 = g.star12 != null ? next(g.star12) : []
  const verdict = g.must.length ? 'must' : g.go.length ? 'go' : 'gen'
  const rxItem = {
    id: 'gv:main', title: 'கிரிவலம் (தியாகப் பரிகாரம்)',
    text: `${g.star12 != null ? `${nakshatras[g.star12]} நட்சத்திர நாளில் (12-ம் அதிபதி ${T[g.lord12]} நின்ற நட்சத்திரம்)` : ''}${g.star27 != null ? `, அல்லது ${nakshatras[g.star27]} நட்சத்திர நாளில்` : ''} அருகிலுள்ள மலைக்கோவிலை / திருவண்ணாமலையைச் சுற்றி வரவும்.${g.reverse.length ? ' வக்கிர / ராகு-கேது சேர்க்கை கிரகத்துக்கு எதிர்த்திசையில் (ரிவர்ஸ்) கிரிவலம்.' : ''} இயலாவிட்டால் மானசீகக் கிரிவலம்.`,
    src: GV_SOURCE, day: 'நட்சத்திர நாள்', freq: '3 முறை', time: 'அதிகாலை',
  }

  return (
    <section id="sec-giri" className="result-block giri">
      <h2 className="result-title">⛰️ கிரிவல வழிகாட்டி – இந்த ஜாதகத்துக்கு</h2>
      <p className="hint">கிரிவலம் = எந்த ஒரு கோவில் மலையையும் (திருவண்ணாமலை, திருச்செங்கோடு, வெள்ளியங்கிரி, பழனி, திருப்பரங்குன்றம்…) சுற்றி வருவது. கால் வலிக்க நடந்து செய்வதால் இது ஒரு தியாகப் பரிகாரம் – வலு குறைந்த கிரகம் / பாவத்துக்குப் புண்ணியம் சேர்க்கும். பொதுவாக அல்லாமல் சுய ஜாதகத்துடன் ஒப்பிட்டுப் பார்க்க வேண்டும்.</p>

      <div className={`giri-verdict v-${verdict}`}>
        <b>{verdict === 'must' ? '✅ கோச்சாரப்படி கட்டாயம் செல்ல வேண்டியவர்' : verdict === 'go' ? '✅ கிரிவலம் இவருக்கு நல்ல பரிகாரம்' : '• தனி அவசியம் இல்லை – பொதுப் புண்ணியத்துக்குச் செல்லலாம்'}</b>
        {[...g.must, ...g.go].length > 0 && <ul>{[...g.must, ...g.go].map((x) => <li key={x}>{x}</li>)}</ul>}
        {g.caution.length > 0 && <ul className="giri-caution">{g.caution.map((x) => <li key={x}>⚠️ {x}</li>)}</ul>}
        <RxAdd chart={chart} item={rxItem} />
      </div>

      <div className="giri-grid">
        <div className="giri-box">
          <h4>🗓 எந்த நட்சத்திர நாளில்?</h4>
          {g.star12 != null && <p><b>துல்லியமாக:</b> 12-ம் அதிபதி {T[g.lord12]} நின்ற <b>{nakshatras[g.star12]}</b>{dates12.length > 0 && <> – அடுத்து {dates12.map(dm).join(', ')}</>}</p>}
          {g.star27 != null && <p><b>பொதுவாக:</b> ஜென்ம நட்சத்திரத்துக்கு 27-வது <b>{nakshatras[g.star27]}</b>{dates27.length > 0 && <> – அடுத்து {dates27.map(dm).join(', ')}</>}</p>}
          {!days && <p className="muted">வரும் 30 நாள் நட்சத்திரங்கள் கணக்கிடப்படுகிறது…</p>}
        </div>
        <div className="giri-box">
          <h4>♈ {signs[chart.ascSign]} லக்னத்துக்கு கிரிவலப் பலன்</h4>
          <p>மீனம் (கிரிவல ராசி) இயங்குவதால்: <b>{g.lagna[0]}</b>.</p>
          <p>சூரியன், சனி ஆதிபத்தியம் – <b>{g.lagna[1].join(', ')}</b>-ம் பாவ விஷயங்களும் இயங்கும்.</p>
          {g.fire && <p>🔥 நெருப்புத் தத்துவ லக்னம் / ராசி / கிருத்திகை – திருவண்ணாமலை (அக்னி ஸ்தலம்) இவருக்குக் கூடுதல் சிறப்பு.</p>}
        </div>
        {g.reverse.length > 0 && (
          <div className="giri-box">
            <h4>↩️ ரிவர்ஸ் (எதிர்த்திசை) கிரிவலம்</h4>
            <p className="muted">வக்கிர கிரகம் / ராகு–கேது சேர்க்கை பெற்ற கிரகம் உள்ளதால் – முடிக்கும் இடத்திலிருந்து தொடங்கி எதிர்த்திசையில்:</p>
            <ul>{g.reverse.map((r) => <li key={r.p}><b>{T[r.p]}</b> ({r.why}) – {r.day} கிழமை, {r.hill}</li>)}</ul>
          </div>
        )}
      </div>

      <details className="giri-more">
        <summary>கிழமை வாரியான பலன் · வாஸ்து லிங்கங்கள் · மானசீகக் கிரிவலம் · ஏன் கிரிவலம்</summary>
        <table className="giri-days"><tbody>{GV_DAYS.map(([d, t], i) => <tr key={d} className={chart.panchang?.weekday === i ? 'me' : ''}><th>{d}</th><td>{t}</td></tr>)}</tbody></table>
        <p><b>வாஸ்து தோஷம் தீர:</b> எந்த லக்னத்துக்கும் 4-ம் பாவத்துக்கு (வீடு, வாஸ்து, கல்வி) 12-ம் பாவம் 9-வது (பாக்கியம்) ஆக வருவதால், கிரிவலம் வீடு / கல்வி பாக்கியத்தை இயக்கும். திருவண்ணாமலையில் பிரச்சனை உள்ள மூலைக்குரிய லிங்கத்தை வழிபடவும்:</p>
        <ul className="giri-lingam">{GV_LINGAMS.map(([d, l]) => <li key={d}>{d} → <b>{l}</b></li>)}</ul>
        <p><b>மானசீகக் கிரிவலம்:</b> நேரில் செல்ல இயலாதவர் பூசலார் நாயனார் போல மனதில் தியானிக்கலாம்; அல்லது மட்டைத் தேங்காயைச் சிவனாகப் பாவித்துக் கலசம் வைத்துச் சுற்றி வரலாம் – “நினைத்தாலே முக்தி தரும் தலம்”.</p>
        <table className="giri-days"><tbody>{GV_KARAKA.map(([k, v, w]) => <tr key={k}><th>{k}</th><td><b>{v}</b> – {w}</td></tr>)}</tbody></table>
        <p className="muted">பிறந்த கிழமை: {WD[chart.panchang?.weekday] || '—'} (அட்டவணையில் குறிக்கப்பட்டுள்ளது).</p>
      </details>
      <small className="muted">ஆதாரம்: {GV_SOURCE}. உடல் நிலைக்கேற்ப நடக்கவும்; நீண்ட நடைக்கு முன் மருத்துவ ஆலோசனை நல்லது.</small>
    </section>
  )
}
