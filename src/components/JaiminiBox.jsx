import { useMemo } from 'react'
import { planetName, signName } from '../lib/i18n.js'
import { PADA_NAME, arudhaPadas, charaKarakas, planetStates, specialLagnas } from '../lib/jaimini.js'

const N = (p) => planetName('ta', p)
const S = (s) => signName('ta', s)

/** ஜைமினி சர காரகர், ஆரூட பதங்கள், சிறப்பு லக்னங்கள், புஷ்கரம், அவஸ்தைகள். */
export default function JaiminiBox({ chart }) {
  const kar = useMemo(() => charaKarakas(chart), [chart])
  const pad = useMemo(() => arudhaPadas(chart), [chart])
  const sl = useMemo(() => specialLagnas(chart), [chart])
  const st = useMemo(() => planetStates(chart), [chart])
  if (!kar && !pad) return null
  const asc = chart.ascSign
  const h = (s) => ((s - asc + 12) % 12) + 1
  const ak = kar?.[0]?.planet
  const karakamsa = ak ? chart.positions[ak]?.navamsaSign : null
  const inSign = (s) => ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'].filter((p) => chart.positions[p]?.sign === s)
  const al = pad?.[0], ul = pad?.[11]
  const push = st.filter((x) => x.pushNav || x.pushBhaga)
  return (
    <div id="jg-jaimini" className="gp-box">
      <h3>ஜைமினி காரகர், ஆரூடம், சிறப்பு லக்னங்கள், அவஸ்தைகள்</h3>

      {kar && (
        <>
          <h4>சர காரகர்கள் (ராசியில் அதிக பாகை முதல்)</h4>
          <ol className="jm-kar">
            {kar.map((k, i) => (
              <li key={k.planet} className={i === 0 ? 'ak' : ''}><b>{k.role}</b> – {N(k.planet)} <small>({k.deg.toFixed(2)}°)</small>: {k.use}</li>
            ))}
          </ol>
          {Number.isInteger(karakamsa) && <p className="hint">காரகாம்சம் (ஆத்ம காரகன் நவாம்ச ராசி): <b>{S(karakamsa)}</b> – இங்கிருந்து ஆன்மிகம், தொழில் நாட்டம், இஷ்ட தெய்வம் பார்க்கப்படும். ராசியில் இந்த ராசி லக்னத்துக்கு {h(karakamsa)}-ம் இடம்.</p>}
        </>
      )}

      {pad && (
        <>
          <h4>ஆரூட பதங்கள்</h4>
          <ul className="vg-list">
            <li><b>ஆரூட லக்னம் (AL): {S(al.sign)}</b> – லக்னத்துக்கு {al.fromAsc}-ம் இடம்{inSign(al.sign).length ? ` · அங்கு ${inSign(al.sign).map(N).join(', ')}` : ''}. உலகம் ஜாதகரைப் பார்க்கும் பிம்பம், புகழ், சமூக நிலை. AL-க்கு 11-ல் கிரகம் = வருமான வழி; 12-ல் = செலவு வழி.</li>
            <li><b>உப பதம் (UL): {S(ul.sign)}</b> – லக்னத்துக்கு {ul.fromAsc}-ம் இடம்{inSign(ul.sign).length ? ` · அங்கு ${inSign(ul.sign).map(N).join(', ')}` : ''}. திருமணம், வாழ்க்கைத் துணையின் குடும்பம்; UL-க்கு 2-ம் இடம் திருமண நீடிப்பு.</li>
            {al && <li>AL-க்கு 7-ம் ராசி ({S((al.sign + 6) % 12)}) – வியாபாரம், கூட்டாளி பிம்பம்{inSign((al.sign + 6) % 12).length ? ` · அங்கு ${inSign((al.sign + 6) % 12).map(N).join(', ')}` : ''}.</li>}
          </ul>
          <details className="jg-table">
            <summary>12 பாவங்களின் ஆரூட பதங்கள்</summary>
            <div className="scroll">
              <table>
                <thead><tr><th>பாவம்</th><th>பதம்</th><th>ராசி</th><th>லக்னத்திலிருந்து</th></tr></thead>
                <tbody>{pad.map((x) => <tr key={x.house}><th>{x.house}</th><td>{PADA_NAME[x.house]}</td><td>{S(x.sign)}</td><td>{x.fromAsc}</td></tr>)}</tbody>
              </table>
            </div>
            <p className="hint">விதி: பாவத்திலிருந்து அதன் அதிபதி எத்தனையாவது இடத்தில் உள்ளாரோ, அதிபதியிலிருந்து அத்தனையாவது ராசி பதம். அது பாவத்திலேயோ 7-லோ விழுந்தால் அதற்கு 10-ம் ராசி. விருச்சிகம் / கும்பத்துக்குச் செவ்வாய் / சனியே அதிபதியாகக் கொள்ளப்பட்டது.</p>
          </details>
        </>
      )}

      {sl && (
        <>
          <h4>சிறப்பு லக்னங்கள்</h4>
          <ul className="vg-list">
            <li><b>இந்து லக்னம்: {S(sl.indu)}</b> (லக்னத்துக்கு {h(sl.indu)}-ம் இடம்){inSign(sl.indu).length ? ` · அங்கு ${inSign(sl.indu).map(N).join(', ')}` : ''} – செல்வ லக்னம்; இங்கு சுபர் இருந்தால், அல்லது பலம் / புஷ்கராம்சம் பெற்ற கிரகம் இருந்தால் அதன் தசையில் தன யோகம்.</li>
            {sl.hora != null && <li><b>ஹோரா லக்னம்: {S(sl.hora)}</b> (லக்னத்துக்கு {h(sl.hora)}-ம் இடம்) – பணம், சொத்து நிலை பார்க்க.</li>}
            {sl.ghati != null && <li><b>கடிகா லக்னம்: {S(sl.ghati)}</b> (லக்னத்துக்கு {h(sl.ghati)}-ம் இடம்) – அதிகாரம், பதவி, புகழ் பார்க்க.</li>}
          </ul>
        </>
      )}

      {st.length > 0 && (
        <>
          <h4>கிரக அவஸ்தைகள், புஷ்கரம்</h4>
          {push.length > 0
            ? <p className="good">புஷ்கர நிலை: {push.map((x) => `${N(x.planet)} (${[x.pushNav && 'புஷ்கர நவாம்சம்', x.pushBhaga && 'புஷ்கர பாகம்'].filter(Boolean).join(' + ')})`).join(', ')} – பலவீனமாக இருந்தாலும் இந்தக் கிரகம் தன் தசையில் நன்மை செய்யும்.</p>
            : <p className="hint">புஷ்கர நவாம்சம் / பாகத்தில் கிரகம் இல்லை.</p>}
          <div className="scroll">
            <table>
              <thead><tr><th>கிரகம்</th><th>பாலாதி அவஸ்தை</th><th>ஜாக்ரதாதி அவஸ்தை</th></tr></thead>
              <tbody>
                {st.map((x) => (
                  <tr key={x.planet}>
                    <th>{N(x.planet)}</th>
                    <td className={x.balIdx === 2 ? 'av-hi' : x.balIdx >= 3 ? 'av-lo' : ''}>{x.baladi}</td>
                    <td className={x.jag?.[2] === 'good' ? 'av-hi' : x.jag?.[2] === 'bad' ? 'av-lo' : ''}>{x.jag ? `${x.jag[0]} – ${x.jag[1]}` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="hint">பாலாதி: ராசியின் 6 பாகை பகுதிகள் – ஒற்றை ராசியில் பால, குமார, யுவ, விருத்த, மிருத; இரட்டை ராசியில் தலைகீழ். யுவ அவஸ்தை முழு பலன் தரும். புஷ்கர பாகம் நூல்களுக்கு இடையே சிறிது மாறுபடும் (இங்கு ±1° பொறுதி).</p>
        </>
      )}
    </div>
  )
}
