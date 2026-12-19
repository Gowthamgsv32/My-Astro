import BirthTraitsCard from './BirthTraitsCard.jsx'
import { karanaLabel, tithiLabel } from './BasicDetails.jsx'
import { nakName, pick } from '../lib/i18n.js'
import { PALAN_CATEGORIES, PALAN_SOURCE, panchangaMatches } from '../lib/panchangaPalan.js'
import { nakshatras } from '../lib/astro.js'
import { TAMIL_MONTHS, YOGAS } from '../lib/tables.js'

const TXT = {
  title: ['பஞ்சாங்க பலன்', 'Panchanga Palan'],
  star: ['நட்சத்திர பலன்', 'Birth-star palan'],
  pada: ['பாதம்', 'pada'],
  tithi: ['பிறந்த திதி', 'Birth tithi'],
  yoga: ['பிறந்த யோகம்', 'Birth yoga'],
  karana: ['பிறந்த கரணம்', 'Birth karana'],
  ruthu: ['பிறந்த ருது', 'Birth ruthu'],
  dayYoga: ['கிழமை – நட்சத்திர யோகம்', 'Weekday – star yoga'],
  good: ['சுப யோகம்', 'Auspicious'],
  bad: ['அசுப யோகம்', 'Inauspicious'],
  day: ['அன்றைய நாள்', 'The day'],
  page: ['பக்கம்', 'p.'],
  enNote: ['', 'The rules are shown in Tamil, as written in the source PDF.'],
  note: [
    'இவை நூலில் உள்ள பொதுவான பலன்கள். ஜாதகத்தில் கிரக நிலைகளுக்கு ஏற்ப மாறுபடும் – முழு ஜாதகத்தையும் சேர்த்துப் பார்க்கவும்.',
    'These are general results from the book. They change with the planetary positions in the chart, so read them together with the full horoscope.',
  ],
}

const ORDER = ['women', 'nature', 'pada', 'career', 'family', 'health', 'remedy', 'note']

export default function PanchangaPalanSection({ chart, lang }) {
  const m = panchangaMatches(chart)
  if (!m) return null
  const L = (k) => TXT[k][lang === 'en' ? 1 : 0]
  const groups = ORDER.map((cat) => [cat, m.nak.filter((x) => x.cat === cat)]).filter(([, xs]) => xs.length)
  const month = chart.panchang.tamilMonth

  return (
    <section id="sec-palan" className="result-block palan-section">
      <h2 className="result-title">{L('title')}</h2>
      {lang === 'en' && <p className="hint">{L('enNote')}</p>}

      <div className="palan-card">
        <h3>{L('star')}: {nakName(lang, m.nakshatra)} {lang === 'en' ? `${L('pada')} ${m.pada}` : `${m.pada}-ம் ${L('pada')}`}</h3>
        {groups.map(([cat, xs]) => (
          <div key={cat} className="palan-group">
            <h4>{pick(lang, PALAN_CATEGORIES[cat])}{xs.some((x) => x.pada) && cat !== 'pada' ? ` (${nakshatras[m.nakshatra]} ${m.pada})` : ''}</h4>
            <ul>
              {xs.map((x, i) => <li key={i}>{x.text} <span className="page">({L('page')} {x.page})</span></li>)}
            </ul>
          </div>
        ))}
      </div>

      <div className="palan-grid">
        <div className="palan-card">
          <h3>{L('tithi')}: {tithiLabel(lang, m.tithi.index)}</h3>
          {m.tithi.birth && <p>{m.tithi.birth} <span className="page">({L('page')} 49–50)</span></p>}
          <p className="muted">{m.tithi.deity} <span className="page">({L('page')} 48–49)</span></p>
        </div>
        <div className={`palan-card ${m.yoga.good ? 'good' : 'bad'}`}>
          <h3>{L('yoga')}: {pick(lang, YOGAS[m.yoga.index])} <span className={`pill ${m.yoga.good ? 'uttamam' : 'none'}`}>{L(m.yoga.good ? 'good' : 'bad')}</span></h3>
          <p>{m.yoga.text} <span className="page">({L('page')} 56–61)</span></p>
        </div>
        <div className="palan-card">
          <h3>{L('karana')}: {karanaLabel(lang, m.karana.index)} ({m.karana.animal})</h3>
          <p>{m.karana.text} <span className="page">({L('page')} 53–54)</span></p>
        </div>
        <div className="palan-card">
          <h3>{L('ruthu')}: {m.ruthu[0]} ({pick(lang, TAMIL_MONTHS[month - (month % 2)])}, {pick(lang, TAMIL_MONTHS[month - (month % 2) + 1])})</h3>
          <p>{m.ruthu[1]} <span className="page">({L('page')} 62–63)</span></p>
        </div>
        {m.dayYoga && (
          <div className={`palan-card ${m.dayYoga[1] ? 'good' : 'bad'}`}>
            <h3>{L('dayYoga')}: {m.dayYoga[0]}</h3>
            <p>{m.dayYoga[1] ? 'சித்த / அமிர்த யோகத்தில் நல்ல காரியங்கள் எல்லாம் செய்யலாம்.' : 'மரண யோகத்தில் எல்லா நற்காரியங்களும் விலக்கப்பட வேண்டும்.'} <span className="page">({L('page')} 62)</span></p>
          </div>
        )}
      </div>
      {lang !== 'en' && <BirthTraitsCard chart={chart} />}
      <p className="hint">{L('note')} — {PALAN_SOURCE}</p>
    </section>
  )
}
