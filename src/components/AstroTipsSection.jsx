import { useMemo } from 'react'
import { nakName, planetName, signName } from '../lib/i18n.js'
import { DNA_NAME, MUHURTHA_WEIGHT, PLANET_FACTS, SIGN_FACTS, TIPS, TIPS_NAME, chandrashtamaStar, karmaPlanet, privateTipsFor, tipsFor } from '../lib/astroTips.js'
import { SIGN_LORDS } from '../lib/tables.js'

const PL = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu']
const NAK = 360 / 27
const EXALT = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 }
const DEBIL = { Sun: 6, Moon: 7, Mars: 3, Mercury: 11, Jupiter: 9, Venus: 5, Saturn: 0 }
const ICON = { good: '✅', mid: '•', bad: '⚠️' }

function SignFacts({ title, s }) {
  const f = SIGN_FACTS[s]
  return (
    <div className="dna-sign">
      <h4>{title}: {signName('ta', s)}</h4>
      <dl>
        <dt>உருவம்</dt><dd>{f.form}</dd><dt>பஞ்ச பூதம்</dt><dd>{f.element}</dd><dt>இயல்பு</dt><dd>{f.nature}</dd>
        <dt>தன்மை</dt><dd>{f.gender}</dd><dt>திசை</dt><dd>{f.dir}</dd><dt>இடம்</dt><dd>{f.place}</dd>
        <dt>செயல்</dt><dd>{f.act}</dd><dt>புருஷார்த்தம்</dt><dd>{f.purush}</dd><dt>உடல் கூறு</dt><dd>{f.body}</dd>
        <dt>தமிழ் மாதம்</dt><dd>{f.month}</dd><dt>அதிபதி</dt><dd>{planetName('ta', SIGN_LORDS[s])}</dd>
      </dl>
    </div>
  )
}

/** ஜோதிடம் 100 டிப்ஸ் (checked on the chart) + DNA அடிப்படைத் தகவல்கள் for the chart. */
export default function AstroTipsSection({ chart }) {
  const tips = useMemo(() => tipsFor(chart), [chart])
  const ptips = useMemo(() => privateTipsFor(chart), [chart])
  if (!chart?.positions || !Number.isInteger(chart.ascSign)) return null
  const P = (p) => planetName('ta', p)
  const pos = chart.positions
  const real = chart.method !== 'manual'
  const birth = chart.panchang?.nakshatra ?? (real ? Math.floor(pos.Moon.longitude / NAK) % 27 : null)
  const rel = (p) => {
    const L = SIGN_LORDS[pos[p].sign]
    if (EXALT[p] === pos[p].sign) return ['உச்சம்', 'good']
    if (DEBIL[p] === pos[p].sign) return ['நீசம்', 'bad']
    if (L === p) return ['ஆட்சி', 'good']
    const f = PLANET_FACTS[p]
    return f.friends.includes(L) ? ['நட்பு வீடு', 'good'] : f.enemies.includes(L) ? ['பகை வீடு', 'bad'] : ['சம வீடு', 'mid']
  }

  return (
    <section id="sec-tips" className="result-block tips">
      <h2 className="result-title">ஜோதிட டிப்ஸ் & அடிப்படை</h2>

      <div className="palan-card">
        <h3>💡 இந்த ஜாதகத்தில் பொருந்தும் டிப்ஸ் <span className="page">({TIPS_NAME})</span></h3>
        <ul className="ts2-checks tips-list">
          {tips.map((t, i) => <li key={i} className={t.tone}>{ICON[t.tone]} {t.text} <span className="page">(டிப் {t.n})</span></li>)}
        </ul>
        <p className="hint">"சரிபார்க்கவும்" என்பவை ஜாதகரிடம் கேட்டு உறுதி செய்யக்கூடியவை – சரியாக வந்தால் நம்பிக்கை கூடும்.</p>
        {ptips.length > 0 && (
          <details className="astro-only">
            <summary>🔒 அந்தரங்க டிப்ஸ் – ஜோதிடருக்கு மட்டும் ({ptips.length})</summary>
            <ul className="ts2-checks tips-list">{ptips.map((t, i) => <li key={i} className="mid">{t.text} <span className="page">(டிப் {t.n})</span></li>)}</ul>
            <small className="muted">ஜாதகரிடம் நேரடியாகச் சொல்ல வேண்டாம்; உறுதியான முடிவாகக் கொள்ள வேண்டாம். அச்சில் வராது.</small>
          </details>
        )}
      </div>

      <div className="palan-card">
        <h3>🧬 ஜாதக அடிப்படைத் தகவல்கள் <span className="page">({DNA_NAME})</span></h3>
        <div className="dna-signs">
          <SignFacts title="லக்னம்" s={chart.ascSign} />
          {Number.isInteger(pos.Moon?.sign) && <SignFacts title="ராசி" s={pos.Moon.sign} />}
        </div>
        {Number.isInteger(birth) && (
          <ul className="dna-star">
            <li>ஜென்ம நட்சத்திரம் <b>{nakName('ta', birth)}</b> – கர்மபதிவு கொண்ட கிரகம்: <b>{P(karmaPlanet(birth))}</b> (இந்தக் கிரகத்தின் வழியே பூர்வ கர்ம பலன் வரும்)</li>
            <li>சந்திராஷ்டம நட்சத்திரம்: <b>{nakName('ta', chandrashtamaStar(birth))}</b> – அந்த நட்சத்திர நாட்களில் புதிய முயற்சி, பயணம், வாக்குவாதம் தவிர்க்கவும்.</li>
          </ul>
        )}
        <div className="table-scroll">
          <table className="karma-table dna-table">
            <thead><tr><th>கிரகம்</th><th>நிற்கும் வீடு</th><th>நிறம்</th><th>பாலினம்</th><th>பார்வை</th><th>திக்கு</th><th>அதிதேவதை</th><th>எண் · கிழமை</th><th>பிறந்த நட்சத்திரம்</th></tr></thead>
            <tbody>
              {PL.map((p) => {
                const f = PLANET_FACTS[p]
                const [r, tone] = rel(p)
                const own = real && Number.isFinite(pos[p].longitude) && nakName('ta', Math.floor(pos[p].longitude / NAK) % 27) === f.star
                return (
                  <tr key={p}>
                    <td><b>{P(p)}</b></td>
                    <td>{signName('ta', pos[p].sign)} <small className={`tara-${tone}`}>{r}</small></td>
                    <td>{f.color}</td><td>{f.gender}</td><td>{f.aspect}</td><td>{f.dir}</td><td>{f.deity}</td>
                    <td>{f.num} · {f.day}</td>
                    <td>{f.star}{own && <span className="pill uttamam">அதிலேயே உள்ளார்</span>}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <details>
          <summary>நட்பு / பகை / சமம் அட்டவணை</summary>
          <table className="karma-table dna-table">
            <thead><tr><th>கிரகம்</th><th>நட்பு</th><th>பகை</th><th>சமம்</th></tr></thead>
            <tbody>{PL.map((p) => <tr key={p}><td><b>{P(p)}</b></td><td>{PLANET_FACTS[p].friends.map(P).join(', ')}</td><td>{PLANET_FACTS[p].enemies.map(P).join(', ')}</td><td>{PLANET_FACTS[p].neutral.map(P).join(', ')}</td></tr>)}</tbody>
          </table>
        </details>
        <details>
          <summary>முகூர்த்த பலம் (பங்கு குணம்)</summary>
          <p>{MUHURTHA_WEIGHT.map(([k, v]) => `${k} ${v}`).join(' · ')} – இவை எல்லாம் நல்லவையாக, கிரகங்களும் நல்ல இடங்களில் இருக்கும் சுப முகூர்த்தம் 16,000 பங்கு குணம்.</p>
        </details>
      </div>

      <details id="tips-ethics" className="palan-card sb-rules astro-only">
        <summary>🔒 ஜோதிடர் நெறி & மாநாட்டுக் குறிப்புகள் – ஜோதிடருக்கு மட்டும்</summary>
        <ul>
          <li><b>பலன் சொல்லும் முன்:</b> இஷ்ட தெய்வத்திடம் சரணடைந்து, “சொல்ல வேண்டியதை நீயே சொல்” என்று அமர்ந்தால் வாக்கு தெளிவாக வரும்.</li>
          <li><b>நோக்கம்:</b> KP, ALP, திதி–யோக–கரணம், எண்கணிதம் – எந்த முறையானாலும் நம்பி வருபவரைக் காப்பதே ஒரே நோக்கம்.</li>
          <li><b>தனித்துவம்:</b> பிறரைப் போல ஆக நினைக்காமல் உங்கள் சொந்த அடையாளத்தில் நில்லுங்கள்.</li>
          <li><b>நம்பிக்கை:</b> மருத்துவர் போல, தெளிவாகவும் தன்னம்பிக்கையோடும் பலன் சொல்லி ஜாதகரை வழிநடத்துங்கள்.</li>
          <li><b>சுய ஜாதகம்:</b> பிறருக்குச் சொல்லும் முன், உங்கள் ஜாதகத்தில் உங்களுக்கு எது தகுதி, எது இல்லை என்று தெளிவாக அறிந்துகொள்ளுங்கள்.</li>
          <li><b>தொடர் பயிற்சி:</b> இருட்டிலும் கை வாய்க்குச் செல்வது போல, இடைவிடாத பயிற்சியே திறமை. உங்கள் அனுபவங்களை எழுதிப் பதிவு செய்யுங்கள் (இந்த ஆப்பின் குறிப்புகளும் அதற்கே).</li>
          <li><b>குரு–கேது சேர்க்கைக் காலம்:</b> குரு அல்லது கேது நட்சத்திர நாளில் / வியாழக்கிழமை பூம்பாறை முருகனைத் தரிசித்தால் ஜோதிடருக்கு வாக்குப் பலிதம் கூடும் என்பது நம்பிக்கை.</li>
          <li><b>ராகு:</b> பேராசை, பிரம்மாண்டம், குறுக்குவழி, மீடியா, சினிமா, சமூக ஊடகம். <b>கேது:</b> ஞானம், கல்வி, பற்றற்ற தன்மை – பழக்கம் / வேலையைத் திடீரென விடச் செய்வது (10-ம் இடத் தொடர்பு).</li>
          <li><b>வாழ்வியல்:</b> “வேண்டும் வேண்டும்” என்று ஓடுவது துன்பம் தரும்; பற்றற்று விடுவதை இயற்கை தானே தரும் – ஆலோசனையில் சொல்லக்கூடிய எளிய உண்மை.</li>
          <li><b>தீர்வு மட்டுமே தேவை:</b> பசித்தவனுக்குச் சோறு வேண்டும், சமையல் குறிப்பு அல்ல – குழப்பமான விதிகளை விளக்காமல் “பிரச்சனை என்ன, எந்தக் கோவில் / பரிகாரம்” என்று நம்பிக்கை தாருங்கள்.</li>
          <li><b>யானைப் பாகனின் கை:</b> நிராயுதபாணியாக வருபவருக்கு “நீ ஜெயிப்பாய்” என்ற மன வலிமையே பெரிய உதவி.</li>
          <li><b>நல்ல / கெட்ட கிரகம் இல்லை:</b> பாதகாதிபதி, மாரகாதிபதி என்று பயமுறுத்த வேண்டாம்; இந்த ஜாதகருக்கு யோகம் செய்யும் கிரகமே நல்ல கிரகம்.</li>
          <li><b>முழுமையாகக் கற்க:</b> அபிமன்யு, கர்ணன் போல அரைகுறை அறிவு ஆபத்து; பல முறைகளை ஒன்றாகக் கலக்காமல், ஒரு குருவைப் பிடித்து ஒரு முறையை முழுமையாகக் கற்கவும்.</li>
          <li><b>கர்மா மறுபிறவியில்:</b> புதிய போனில் கணக்கு போட்டதும் பழைய தரவு வருவது போல, கர்மாக்கள் மறுபிறவியில் தொடரும் – பூர்வ ஜென்ம விளக்கத்துக்கு ஒரு எளிய உவமை.</li>
          <li><b>தர்ப்பணத் தலம்:</b> திருவல்லம் (கேரளா) பரசுராமர் கோவில் – திதி (தர்ப்பணம்) கொடுக்கும் முறை தோன்றிய தலம் என்பது ஐதீகம்.</li>
        </ul>
        <p className="page">(ஜோதிட மாநாட்டு / கருத்தரங்க உரைகள் – சுருக்கம்)</p>
      </details>

      <details id="tips-name" className="palan-card sb-rules astro-only">
        <summary>🔒 பெயர் ஜோதிடம் & உடனடிப் பிரசன்னம் – ஜோதிடருக்கு மட்டும்</summary>
        <ul>
          <li><b>பெயர் → கிரகம்:</b> பெயரின் பொருளையோ ஒலியையோ கிரகமாக மாற்றுங்கள் (உதா: அருணன் = சூரியன், ஜலம் / நீர் = சந்திரன்). இரண்டு பாகப் பெயர் = இரண்டு கிரகச் சேர்க்கை.</li>
          <li><b>கிரகச் சேர்க்கை → காலபுருஷ வீடு:</b> அந்த இரண்டு கிரகங்களின் வீடுகள், உச்சம் / நீசம், பார்வையைக் காலபுருஷ ராசியில் (மேஷம் = 1) இணைத்துத் துறையைச் சொல்லுங்கள். உதா: சனி + புதன் → மகரம் (10-ம் இடம்) – அங்கே குரு நீசம், அதன் பார்வை கன்னியில் (புதன் உச்சம்) → கற்பித்தல் / ஆசிரியர் துறை.</li>
          <li><b>கடகம் = அரசுத் துறை;</b> அதன் திரிகோண வீடான விருச்சிகம் → உணவுத் துறை, வேதியியல் / ஆய்வகம்.</li>
          <li><b>சனி + சந்திரன்:</b> ஐடி, மீடியா, கலைத்துறை. கூடவே <b>3-ம் இடம்</b> = சின்னத்திரை (டிவி, யூடியூப்); <b>5-ம் இடம்</b> = பெரியதிரை (சினிமா). 3 → 5 தொடர்பு = சின்னத்திரையிலிருந்து சினிமாவுக்கு.</li>
          <li><b>அதே சேர்க்கையை விரிவாக்கல்:</b> ஒரு கிரகச் சேர்க்கை கண்டதும் அதையே வாகனம், நிறுவனம், வங்கி போன்ற பெயர்களுக்கும் ஒலி / பொருள் வழியாக நீட்டிச் சொல்லலாம் – ஜாதகர் சரிபார்த்தால் நம்பிக்கை கூடும்.</li>
          <li><b>இடப்பெயர் கணிப்பு:</b> செவ்வாய் = வீடு, வசிப்பிடம், நிலம்; செவ்வாய் + சனி = பேட்டை / கோட்டை; சிம்மத்துக்கு 2-ம் இடம் (கன்னி) = வயல் நிலம்; மீனம் = மீன் கொடி (பாண்டிய நாடு – மதுரைப் பகுதி). அன்றைய கோச்சாரத்தில் அந்தக் கிரகங்கள் ஒன்றையொன்று பார்க்கிறதா என்று பார்த்து உறுதி செய்யுங்கள்.</li>
          <li><b>எதிர் வீடு சரிபார்ப்பு:</b> மேஷம் ↔ துலாம், விருச்சிகம் ↔ ரிஷபம் (செவ்வாய் ↔ சுக்கிரன்); மிதுனம் = முனை / கார்னர் வீடு. ஒரு வீட்டின் எதிர் வீட்டு அதிபதியை வைத்துப் பக்கத்து வீட்டார், உடன் இருப்பவர்களைச் சொல்லிப் பார்க்கலாம்.</li>
          <li><b>பெயர் → நட்சத்திரம்:</b> பெயர் நினைவுபடுத்தும் தெய்வம் / பொருளை நட்சத்திரத்துடன் இணைக்கலாம் (உதா: ரோகிணி = சந்திரன் உச்சம், சுக்கிரன் வீடு → கலை, ஊடகம்).</li>
        </ul>
        <small className="muted">இவை உடனடிப் பிரசன்னத்தில் "சரிபார்க்கும்" உத்திகள் – ஜாதகத்துக்குப் பதிலாக அல்ல; தொடர் பயிற்சியில் மட்டுமே துல்லியம் வரும். பெயர் / இடம் தவறாக வந்தால் விட்டுவிடுங்கள். அச்சில் வராது.</small>
        <p className="page">(உரையாடல் பதிவிலிருந்து சுருக்கம்)</p>
      </details>

      <details className="palan-card sb-rules">
        <summary>{TIPS_NAME} – எல்லா டிப்ஸ் (தலைப்பு வாரியாக)</summary>
        {TIPS.map(([group, list]) => (
          <div key={group} className="tips-group">
            <h4>{group}</h4>
            <ul>{list.map(([n, t]) => <li key={n}><span className="tip-no">{n}</span> {t}</li>)}</ul>
          </div>
        ))}
      </details>
    </section>
  )
}
