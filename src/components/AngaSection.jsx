import { useMemo } from 'react'
import { nakshatras, signs } from '../lib/astro.js'
import { AN_SOURCE, TA, UPA_SON, angaNutpam } from '../lib/angaNutpam.js'
import { RxAdd } from './RxSection.jsx'

const Lock = () => <span className="nt-lock">🔒 ஜோதிடருக்கு மட்டும்</span>
const G = { strong: ['வலு', 'good'], mid: ['மிதம்', 'mid'], weak: ['பலவீனம்', 'bad'] }

/** பஞ்சாங்க அங்க வலிமை, தமிழ் மாத வாரம், உபகிரக மகன்கள், கால வேளை உபகிரகங்கள், சிறப்பு நுட்பங்கள், நவாம்சச் சூட்சுமம். */
export default function AngaSection({ chart }) {
  const a = useMemo(() => angaNutpam(chart), [chart])
  if (!a) return null
  const rx = (id, title, text) => <RxAdd chart={chart} item={{ id: `an:${id}`, title, text, src: AN_SOURCE }} />
  return (
    <section id="sec-anga" className="result-block nutpam">
      <h2 className="result-title">🪔 பஞ்சாங்க அங்கம் & உபகிரக நுட்பம்</h2>
      <p className="hint">பஞ்சாங்க 5 அங்கங்களில் எது வலு → எந்த வழிபாடு; பிறந்த கிழமையின் தமிழ் மாத வாரம்; உபகிரகங்கள்; புதன்–ராகு, முக்கூட்டு, புனர்பூ, ராகு திசை, நவாம்சச் சூட்சுமம்.</p>

      <details className="nt-card" open>
        <summary><b>பஞ்சாங்க அங்க வலிமை</b> – முதன்மை: {a.top.anga}</summary>
        <table className="sm-table">
          <thead><tr><th>அங்கம்</th><th>அதிபதி</th><th>நிலை</th><th>விதி</th></tr></thead>
          <tbody>{a.angas.map((x) => (
            <tr key={x.anga}><td>{x.anga}</td><td>{TA[x.lord]}{x.helper && x.helper !== x.lord ? ` + ${TA[x.helper]}` : ''}</td><td><span className={`nt-${G[x.grade][1]}`}>{G[x.grade][0]}</span></td><td><small>{x.how}</small></td></tr>
          ))}</tbody>
        </table>
        <ul className="nt-list">
          <li className="nt-good">வழிபாட்டு முன்னுரிமை: <b>{a.top.anga}</b> வழிபாடு (அந்த அங்கமே ஜாதகத்தில் வலு).</li>
          {a.venusStrong && <li className="nt-good">சுக்கிரன் ஆட்சி / உச்சம் – திதி சூன்யம் இந்த ஜாதகத்தில் பெரிதாக வேலை செய்யாது.</li>}
          {a.karanaOnly && <li className="nt-mid">மற்ற 4 அங்கங்கள் பலவீனம், சனி வலு – கரணப்படி (கரண நாள் / கரண வழிபாடு) செயல்படுத்துவது நல்லது.</li>}
        </ul>
        {rx('anga', `${a.top.anga} வழிபாடு`, `பஞ்சாங்க அங்கங்களில் ${a.top.anga} வலு – அதற்கேற்ற வழிபாட்டை முதன்மையாக்கவும்.`)}
      </details>

      <details className="nt-card">
        <summary><b>பிறந்த கிழமை – தமிழ் மாத வாரம்</b> – {a.week.weekday}, {a.week.nth ?? '?'}-ஆவது வாரம்{a.week.isLast ? ' (கடைசி வாரம்)' : ''}{a.week.hit ? ' ⚠️' : ''}</summary>
        <p>"ஞாயிறு பிறந்தால் கஷ்டம்" என்பது பொதுவாகத் தவறு. தமிழ் மாதத்தில் கிழமை நாதன் நீசமடையும் வாரமே பாதிப்பு: {a.week.weekday}க்கிழமை → <b>{a.week.bad}</b> ({a.week.why}).</p>
        <p className={a.week.hit ? 'nt-bad' : 'nt-good'}>{a.week.hit ? 'இந்த ஜாதகர் அந்த வாரத்திலேயே பிறந்துள்ளார் – கிழமை நாதனுக்கான வழிபாடு (அந்தக் கிழமையில்) பரிந்துரைக்கலாம்.' : 'பாதிப்பு வாரத்தில் பிறக்கவில்லை – கிழமை தோஷம் இல்லை.'}</p>
        <p className="muted">வாரம் = தமிழ் மாதத் தேதி ÷ 7 (மாதம் 1-ம் தேதி முதல்). மாத இறுதி வாரம் சூரியனின் ராசி மீதித் தூரத்தால் கணிக்கப்படுகிறது – எல்லை நாட்களில் பஞ்சாங்கத்தோடு சரிபார்க்கவும்.</p>
      </details>

      <details className="nt-card">
        <summary><b>கால வேளை உபகிரகங்கள் & கிரகங்களின் உபகிரக "மகன்கள்"</b></summary>
        {a.kv.length > 0 ? (
          <ul className="nt-list">{a.kv.map((x) => <li key={x.id}><b>{x.name}</b>: {signs[x.sign]} · {nakshatras[x.nak]} · {x.house}-ம் பாவம் – <small>{x.note}</small></li>)}</ul>
        ) : <p className="hint">பிறந்த நேர சூரிய உதயம் / அஸ்தமனம் தேவை.</p>}
        <p className="muted">கணக்கு: மாந்தியைப் போலவே, பகல் (அல்லது இரவு) 8 பகுதிகளில் அந்தக் கிரகத்தின் பகுதி தொடங்கும் நேர லக்னம்.</p>
        <table className="sm-table">
          <thead><tr><th>கிரகம்</th><th>உபகிரகம்</th><th>காரகத்துவம்</th></tr></thead>
          <tbody>{UPA_SON.map(([p, n, t]) => <tr key={p}><td>{TA[p]}</td><td>{n}</td><td><small>{t}</small></td></tr>)}</tbody>
        </table>
        <p className="muted">தூமன், மிருத்யு, காலன், அர்த்த பிரகணன் – பொதுவாக 60% தீமை, 40% நன்மை தரும் தன்மை. பரிவேடன்: வளர்பிறையில் சுபம், தேய்பிறையில் பாதிப்பு.</p>
      </details>

      <details className="nt-card" open={a.notes.length > 0}>
        <summary><b>சிறப்பு நுட்பங்கள்</b> – {a.notes.length}</summary>
        <ul className="nt-list">
          {a.notes.map((x) => <li key={x.t} className={`nt-${x.tone}${x.astro ? ' astro-only' : ''}`}>{x.t}{x.astro && <> <Lock /></>}</li>)}
          {!a.notes.length && <li>இந்த ஜாதகத்துக்குப் பொருந்தும் சிறப்பு நுட்பம் இல்லை.</li>}
        </ul>
      </details>

      <details className="nt-card">
        <summary><b>{a.keyHouse}-ம் பாவம் (கர்ம / ஜீவன ஸ்தானம்) & நவாம்சச் சூட்சுமம்</b>{a.keyWeak ? ' ⚠️' : ''}</summary>
        <p>{chart.gender === 'female' ? 'பெண்ணுக்கு 9-ம் பாவம்' : 'ஆணுக்கு 10-ம் பாவம்'} அதிபதி {TA[a.kl]} – {a.keyWeak ? 'பலவீனம் (நீசம் / அஸ்தங்கம் / 6-8-12): வாழ்க்கை முழுவதும் உழைப்பு அதிகம்; இந்தப் பாவத்துக்கு முதலில் பரிகாரம்.' : 'பலவீனம் இல்லை – மற்ற பாவங்களும் நிம்மதியாக இயங்கும்.'}</p>
        <h4>தொழில் சாயல் (10-ல் உள்ள கிரகம் நவாம்சத்தில் எங்கே)</h4>
        <ul className="nt-list">{a.career.map((c) => <li key={c.p}>{TA[c.p]} → நவாம்சம் {Number.isInteger(c.navSign) ? signs[c.navSign] : '—'} (அதிபதி {TA[c.navLord] || '—'}), நட்சத்திர அதிபதி {TA[c.star]} – இந்தக் கிரகங்களின் காரகத்துவச் சாயலில் தொழில் அமையும். (குருவும் ராகுவும் சம்பந்தப்பட்டால் ஜோதிடம்.)</li>)}</ul>
        <h4>பாவ அதிபதி நவாம்சத்தில் – 3 / 6 / 8 / 12 சோதனை</h4>
        <ul className="nt-list">{a.navCheck.map((n) => <li key={n.h} className={n.hits.length ? 'nt-bad' : 'nt-good'}>{n.h}-ம் பாவம் ({TA[n.lord]}): {n.hits.length ? n.hits.join('; ') + ' – அந்த விஷயத்தைத் தொடங்கும் முன் உரிய பரிகாரம்.' : 'தடை இல்லை'}</li>)}</ul>
        <p className="muted">ராசி ஒரு பாவம் இருப்பதைக் காட்டும்; அது என்ன வேலை செய்யும், எப்படிச் செய்யும் என்பதை நவாம்சமே தீர்மானிக்கும்.</p>
      </details>
      <p className="muted">ஆதாரம்: {AN_SOURCE}. பஞ்சபூதத் தத்துவமான நாள், நட்சத்திரம், திதி, யோகம், கரணம் இன்றி கிரகங்கள் தனித்து இயங்காது; பலன் சொல்லும்போது ஜனன திதியின் கட்டுப்பாட்டையும் நினைவில் கொள்ளவும்.</p>
    </section>
  )
}
