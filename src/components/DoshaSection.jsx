import { computeDoshas } from '../lib/dosha.js'
import { planetName } from '../lib/i18n.js'
import { gandantaInfo } from '../lib/gandanta.js'

const TXT = {
  title: ['தோஷங்கள்', 'Doshas'],
  chevvai: ['செவ்வாய் தோஷம்', 'Chevvai (Mars) Dosham'],
  rahuKetu: ['ராகு – கேது (சர்ப்ப) தோஷம்', 'Rahu – Ketu (Sarpa) Dosham'],
  kalaSarpa: ['கால சர்ப்ப தோஷம்', 'Kala Sarpa Dosham'],
  present: ['உண்டு', 'Present'],
  absent: ['இல்லை', 'Not present'],
  cancelled: ['உண்டு – விலக்கு உள்ளது', 'Present – with exceptions'],
  unknown: ['கணக்கிட இயலாது', 'Cannot be calculated'],
  lagna: ['லக்னத்திலிருந்து', 'from Lagna'],
  moon: ['சந்திரனிலிருந்து (ராசி)', 'from Moon (Rasi)'],
  venus: ['சுக்கிரனிலிருந்து', 'from Venus'],
  ownSign: ['செவ்வாய் ஆட்சி வீட்டில் (மேஷம் / விருச்சிகம்)', 'Mars in its own sign (Aries / Scorpio)'],
  exalted: ['செவ்வாய் உச்சம் (மகரம்)', 'Mars exalted (Capricorn)'],
  withJupiter: ['செவ்வாய் குருவுடன் சேர்க்கை', 'Mars conjunct Jupiter'],
  jupiterAspect: ['செவ்வாயை குரு பார்க்கிறார்', 'Mars aspected by Jupiter'],
  exceptionsLabel: ['விலக்கு காரணங்கள்', 'Exceptions'],
  noneFound: ['லக்னம், சந்திரன், சுக்கிரன் – மூன்றிலிருந்தும் 2, 4, 7, 8, 12-ம் இடங்களில் செவ்வாய் இல்லை.', 'Mars is not in the 2nd, 4th, 7th, 8th or 12th from Lagna, Moon or Venus.'],
  noNodes: ['லக்னத்திலிருந்து 1, 2, 7, 8-ம் இடங்களில் ராகு / கேது இல்லை.', 'Rahu / Ketu are not in the 1st, 2nd, 7th or 8th from Lagna.'],
  moonOnly: ['(சந்திரனிலிருந்து மட்டும் – லக்னத்திலிருந்து இல்லை)', '(from Moon only – not from Lagna)'],
  ksYes: ['ஏழு கிரகங்களும் ராகு – கேது அச்சின் ஒரே பக்கத்தில் உள்ளன', 'All seven planets lie on one side of the Rahu – Ketu axis'],
  rahuToKetu: ['ராகுவிலிருந்து கேது வரை', 'from Rahu to Ketu'],
  ketuToRahu: ['கேதுவிலிருந்து ராகு வரை', 'from Ketu to Rahu'],
  ksNo: ['கிரகங்கள் ராகு – கேது அச்சின் இரு பக்கங்களிலும் உள்ளன.', 'Planets are on both sides of the Rahu – Ketu axis.'],
  manual: ['Manual Entry-ல் degrees இல்லாததால் கணக்கிட இயலாது.', 'Needs exact degrees; not available for manual entry.'],
  note: [
    'தோஷ விதிகளும் விலக்குகளும் மரபுக்கு மரபு மாறுபடும். திருமணப் பொருத்தம் போன்ற முடிவுகளுக்கு முழு ஜாதகத்தையும் ஒரு ஜோதிடர் பார்க்க வேண்டும்.',
    'Dosha rules and exceptions vary between traditions. For decisions such as marriage matching, have the full chart reviewed by an astrologer.',
  ],
}

// எளிய பரிகாரம் from the "ஒரு நொடியில் திருமணப் பொருத்தம்" book (shown when the dosha is present).
const REMEDY = {
  chevvai: 'பரிகாரம்: வசதிக்குத் தகுந்தவாறு ஐம்பொன், வெள்ளி அல்லது செம்பில் சிறிய வேல் வாங்கி 21 நாள் வீட்டில் பூஜை செய்து, பின் திருச்செந்தூர் சென்று நட்சத்திரம் சொல்லி வேலைக் கொடுத்து அர்ச்சனை செய்து, வாங்கிக் கடலில் போட்டுவிட்டுக் கடலாடி வர தோஷம் விலகும்.',
  rahuKetu: 'பரிகாரம் (நாக தோஷம்): ஐம்பொன், வெள்ளி அல்லது செம்பில் நாகம் ஒன்று வாங்கி 21 நாள் கற்பூரம், பத்தி, சாம்பிராணியுடன் பூஜை செய்து, திருச்செந்தூரில் அர்ச்சனை செய்து கடலில் போட்டுக் குளித்து வர நாக தோஷம் விலகும். குழந்தைகளுக்காகத் தாய் அல்லது தந்தை சென்று செய்யலாம்; குடும்பத்துடன் சென்று தேங்காய், பழம், பூ மாலை சாற்றி வருவது உத்தமம்.',
}

const ord = (lang, n) => (lang === 'en' ? `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}` : `${n}-ம் இடம்`)

export default function DoshaSection({ chart, lang }) {
  const L = (k) => TXT[k][lang === 'en' ? 1 : 0]
  const doshas = computeDoshas(chart)
  if (!doshas.length) return null

  const status = (d) => {
    if (d.present === null) return ['unknown', L('unknown')]
    if (!d.present) return ['absent', L('absent')]
    if (d.exceptions.length) return ['cancelled', L('cancelled')]
    return ['present', L('present')]
  }

  const details = (d) => {
    if (d.id === 'chevvai') {
      if (!d.present) return [L('noneFound')]
      const lines = d.hits.map((h) => `${planetName(lang, 'Mars')} – ${L(h.ref)} ${ord(lang, h.house)}`)
      if (d.exceptions.length) lines.push(`${L('exceptionsLabel')}: ${d.exceptions.map(L).join('; ')}`)
      return lines
    }
    if (d.id === 'rahuKetu') {
      if (!d.hits.length) return [L('noNodes')]
      const lines = d.hits.map((h) => `${planetName(lang, h.node)} – ${L(h.ref)} ${ord(lang, h.house)}`)
      if (!d.present) lines.push(L('moonOnly'))
      return lines
    }
    if (d.present === null) return [L('manual')]
    return d.present ? [`${L('ksYes')} (${L(d.hits[0].direction)})`] : [L('ksNo')]
  }

  return (
    <section id="sec-dosha" className="result-block">
      <h2 className="result-title">{L('title')}</h2>
      <div className="dosha-grid">
        {doshas.map((d) => {
          const [cls, label] = status(d)
          return (
            <div key={d.id} className={`dosha-card ${cls}`}>
              <div className="dosha-head">
                <b>{L(d.id)}</b>
                <span className="dosha-status">{label}</span>
              </div>
              {details(d).map((line, i) => <p key={i}>{line}</p>)}
              {lang !== 'en' && REMEDY[d.id] && (d.present || (d.id === 'rahuKetu' && d.hits.length > 0)) && <p className="dosha-remedy">🪔 {REMEDY[d.id]}</p>}
            </div>
          )
        })}
      </div>
      {lang !== 'en' && <GandantaCard chart={chart} />}
      <p className="hint">{L('note')}</p>
    </section>
  )
}

/** கண்டாந்தம் – Moon / lagna at a water-fire junction (shown only when present). */
function GandantaCard({ chart }) {
  const g = gandantaInfo(chart)
  if (!g) return null
  const line = (label, x) => x && (
    <p>{label}: <b>{x.name}</b> சந்திப்பு – {x.side === 'end' ? `${x.sign} முடிவுக்கு ${x.arcMin}′ முன்` : `${x.sign} தொடக்கத்திலிருந்து ${x.arcMin}′`}{' '}
      {x.tight ? <b className="bad">– சரியான கண்டாந்த நேரம் ({x.side === 'end' ? '5' : '3'} நாழிகைக்குள்)</b> : '– கண்டாந்த பாதம் (நேரக் கணக்கில் வெளியே)'}
      {' · '}{x.kind}{x.abhukta ? ' · அபுக்த மூலம்' : ''}</p>
  )
  return (
    <div id="gandanta" className="dosha-card present gandanta-card">
      <div className="dosha-head"><b>கண்டாந்த தோஷம்</b><span className="dosha-status">{g.moon?.tight || g.lagna?.tight ? 'உள்ளது' : 'பாத அளவில்'}</span></div>
      {line('ராசி (சந்திரன்)', g.moon)}
      {line('லக்னம்', g.lagna)}
      {g.dayKind && <p>{g.dayKind}</p>}
      {g.moolaLoka && <p>மூல நிவாசம் (பிறந்த தமிழ் மாதப்படி): <b>{g.moolaLoka} லோகம்</b>{g.moolaLoka === 'ம்ருத்யு' ? ' – கெடுதல் அதிகம், பரிகாரம் அவசியம்' : ' – கெடுதல் குறைவு'}</p>}
      <p className="muted">லக்ன கண்டாந்தம் அறிவு / முடிவெடுக்கும் திறனையும், ராசி கண்டாந்தம் உடல் நலம் / ஆயுளையும் பாதிக்கும் என்பது நூல் கருத்து; போராடி முன்னேறும் வாழ்க்கை. வளர்பிறை, சுபர் பார்வை இருந்தால் குறையும்.</p>
      {g.remedy.map((r) => <p key={r} className="dosha-remedy">🪔 {r}</p>)}
      {(g.moon?.name === 'கேட்டை–மூலம்' && g.moon.abhukta) && (
        <details className="astro-only"><summary>🔒 ஜோதிடருக்கு மட்டும்</summary>
          <p>அபுக்த மூலம் (கேட்டை கடை 2 + மூலம் முதல் 2 நாழிகை) – பழைய வழக்கப்படி சாந்தி முடியும் வரை (27 நாள்) தந்தை குழந்தை முகம் பார்ப்பதைத் தவிர்ப்பர். வாடிக்கையாளரிடம் அச்சமூட்டாமல் சாந்தி பரிகாரமாக மட்டும் சொல்லவும்.</p>
        </details>
      )}
    </div>
  )
}
