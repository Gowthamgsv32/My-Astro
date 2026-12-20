import { currentPeriod } from '../lib/dasa.js'
import { nakName, pick, planetName, signName } from '../lib/i18n.js'
import { karmaAnalysis } from '../lib/karma.js'
import { NAK_INFO, NW_SOURCE } from '../lib/nakshatraWorship.js'
import { YOGAS } from '../lib/tables.js'
import { KARANA_INFO, MANDHI_PAGE, YOGA_TEMPLES, MANDHI_TEMPLES, TR_FILES, karanaInfoIndex, soonyaBadhaka, tithiDhyana, tithiTemple } from '../lib/tithiRules.js'
import { MK_SOURCE, mudakkuTemples } from '../lib/mudakkuTemples.js'
import { RxAdd } from './RxSection.jsx'
import { useRx } from '../lib/rx.js'

// கோவில் வழிகாட்டி: every temple the tithi PDFs give for this chart in one list – why, which deity,
// where, what to do there – with a map search and the "+ சீட்டு" button.

const TITHI = ['பிரதமை', 'துவிதியை', 'திருதியை', 'சதுர்த்தி', 'பஞ்சமி', 'சஷ்டி', 'சப்தமி', 'அஷ்டமி', 'நவமி', 'தசமி', 'ஏகாதசி', 'துவாதசி', 'திரயோதசி', 'சதுர்த்தசி']
const tithiName = (t) => (t === 14 ? 'பௌர்ணமி' : t === 29 ? 'அமாவாசை' : `${t < 15 ? 'வளர்பிறை' : 'தேய்பிறை'} ${TITHI[t % 15]}`)
const mapUrl = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`
const TEMPLE_PDF = TR_FILES.temple
const KARMA_PDF = 'திதி யோகம் கரணம் பூர்வ ஜென்ம கர்மா'

/** The chart's temples: [{ id, kind, why, deity, temple, place, todo, src }]. */
export function templesFor(chart) {
  const P = chart?.panchang
  if (!P) return []
  const k = karmaAnalysis(chart)
  const sb = Number.isInteger(chart.ascSign) ? soonyaBadhaka(chart) : null
  const Pn = (p) => planetName('ta', p)
  const out = []
  const push = (x) => out.push(x)

  const [deity, temple, place] = tithiTemple(P.tithi)
  push({
    id: 'tg:tithi', kind: 'திதி', why: `பிறந்த திதி – ${tithiName(P.tithi)}`, deity, temple, place,
    todo: `திதி தேவதை ${deity}. மாதந்தோறும் பிறந்த திதி நாளில் வழிபடவும்${sb?.birth?.worship ? ` (வழிபாடு: ${sb.birth.worship})` : ''}; ஆண்டுக்கு ஒரு முறையாவது இக்கோவில் சென்று அர்ச்சனை செய்யவும்.`,
    src: `${TR_FILES.koil} பக். ${P.tithi < 15 ? 1 : 2}; ${TEMPLE_PDF} பக். ${P.tithi < 15 ? 12 : 13}`, day: 'பிறந்த திதி', freq: '1 முறை',
  })

  const yp = sb?.temples?.yoga?.pair
  if (yp && k) {
    const yname = pick('ta', YOGAS[P.yoga])
    push({
      id: 'tg:yogi', kind: 'யோகி', why: `நாம யோகம் ${yname} – யோகி ஸ்தலம் (யோகி: ${Pn(k.yogi.yogi)})`, deity: Pn(k.yogi.yogi), temple: yp[0], place: '',
      todo: `யோகம் பெருக, காரிய வெற்றிக்கு: யோகி ${Pn(k.yogi.yogi)} நட்சத்திர நாளில் (${nakName('ta', k.yogi.nak)}) இக்கோவில் சென்று வழிபடவும்.`,
      src: `${TEMPLE_PDF} பக். ${sb.temples.yoga.page}`, day: 'நட்சத்திர நாள்', freq: '1 முறை',
    })
    push({
      id: 'tg:avayogi', kind: 'அவயோகி', why: `நாம யோகம் ${yname} – அவயோகி ஸ்தலம் (அவயோகி: ${Pn(k.yogi.avayogi)})`, deity: Pn(k.yogi.avayogi), temple: yp[1], place: '',
      todo: `அவயோகி ${Pn(k.yogi.avayogi)} தசை / புத்தி நடக்கும் போதும், தடைகள் அதிகமாகும் போதும் இக்கோவில் சென்று வழிபட தீமை குறையும்.`,
      src: `${TEMPLE_PDF} பக். ${sb.temples.yoga.page}`, freq: '1 முறை',
    })
  } else if (sb?.temples?.yoga) {
    push({ id: 'tg:yogi', kind: 'யோகி', why: `நாம யோகம் ${pick('ta', YOGAS[P.yoga])}`, deity: '', temple: '', place: '', todo: 'இந்த யோகத்திற்கு PDF அட்டவணையில் கோவில் கொடுக்கப்படவில்லை.', src: `${TEMPLE_PDF} பக். 1–3`, none: true })
  }

  const kr = KARANA_INFO[karanaInfoIndex(P.karana)]
  push({
    id: 'tg:karana', kind: 'கரணம்', why: `பிறந்த கரணம் – ${kr[0]} (மிருகம்: ${kr[2]}, காலம்: ${kr[1]})`, deity: '', temple: kr[3], place: '',
    todo: `கரணநாதர் கோவில் – பிறந்த கரணம் வரும் நாளில் வழிபடவும். ${kr[4]}`,
    src: `${TEMPLE_PDF} பக். 11`, freq: '1 முறை', generic: true,
  })

  const nak = P.nakshatra
  if (k) {
    const v = sb?.temples?.vainasika
    push({
      id: 'tg:vainasika', kind: 'வைநாசிகம்', why: `ஜென்ம நட்சத்திரம் ${nakName('ta', nak)} – வைநாசிக தோஷம் (22-வது நட்சத்திரம் ${nakName('ta', k.yogi.vainasika)})`, deity: '', temple: v?.temple || '', place: '',
      todo: `வைநாசிக நட்சத்திர (${nakName('ta', k.yogi.vainasika)}) நாட்களில் முக்கிய காரியம் தவிர்க்கவும்; ஒரு முறை இக்கோவில் சென்று வழிபட தோஷம் குறையும்.`,
      src: `${TEMPLE_PDF} பக். ${v?.page ?? '4–6'}`, freq: '1 முறை',
    })
  }

  const m = chart.mandhi
  if (m) {
    const mn = Math.floor(m.longitude / (360 / 27)) % 27
    push({
      id: 'tg:mandhi', kind: 'மாந்தி', why: `மாந்தி ${signName('ta', m.sign)} ராசி, ${m.house}-ம் இடம், ${nakName('ta', mn)} நட்சத்திரத்தில்`, deity: '', temple: MANDHI_TEMPLES[mn], place: '',
      todo: `மாந்தி நின்ற நட்சத்திரத்திற்கான தோஷ நிவர்த்திக் கோவில் – ${nakName('ta', mn)} நட்சத்திர நாளில் சென்று வழிபடவும்.`,
      src: `${TEMPLE_PDF} பக். ${MANDHI_PAGE(mn)}`, day: 'நட்சத்திர நாள்', freq: '1 முறை', mandhi: { ...m, nak: mn },
    })
  }

  if (k?.remedy?.starTemple) {
    push({
      id: 'tg:soonya', kind: 'சூன்யாதிபதி', why: `திதி சூன்யாதிபதி ${Pn(k.soonya.primaryLord)} நிற்கும் ${nakName('ta', k.soonya.lordStar)} நட்சத்திரம்`, deity: Pn(k.soonya.primaryLord), temple: k.remedy.starTemple, place: '',
      todo: `திதி சூன்யம் குறைய – ${k.remedy.when} நாட்களில் இக்கோவில் சென்று வழிபடவும்.`,
      src: `${KARMA_PDF} பக். 22`, freq: '1 முறை',
    })
  }

  const mk = k ? mudakkuTemples(chart, k.mudakku) : null
  if (mk) {
    const sn = signName('ta', mk.sign)
    const nm = (x) => (x.alt ? `${x.t} / ${x.alt}` : x.t)
    const note = (x) => (x.tbl ? ` அட்டவணைக் குறிப்பு: ${x.tbl}.` : '')
    push({ id: 'tg:mudakku', kind: 'முடக்கு', why: `முடக்கு ராசி ${sn} – ${mk.house}-ம் பாவம்`, deity: '', temple: nm(mk.temple), place: '', todo: 'முடக்கு நீங்க இக்கோவில் சென்று வழிபடவும்.' + note(mk.temple), src: MK_SOURCE, freq: '1 முறை' })
    if (mk.rahu) push({ id: 'tg:mk-rahu', kind: 'ராகு', why: `முடக்கு ராசி ${sn}-ல் ராகு`, deity: 'ராகு', temple: nm(mk.rahu), place: '', todo: 'ராகு காலத்தில் வழிபடவும்.' + note(mk.rahu), src: MK_SOURCE, time: 'ராகு காலம்', freq: '1 முறை' })
    if (mk.ketu) push({ id: 'tg:mk-ketu', kind: 'கேது', why: `முடக்கு ராசி ${sn}-ல் கேது`, deity: 'கேது', temple: nm(mk.ketu), place: '', todo: 'விநாயகர் வழிபாடு.' + note(mk.ketu), src: MK_SOURCE, freq: '1 முறை' })
  }

  const rk = sb?.temples?.rahuKetu
  if (rk) {
    push({ id: 'tg:rahu', kind: 'ராகு', why: 'லக்னமே முடக்கு ராசியாகி ராகு / கேது நிற்பதால் – ராகுவுக்கு', deity: 'ராகு', temple: rk.Rahu, place: '', todo: 'ராகு காலத்தில் வழிபடவும்.', src: `${TEMPLE_PDF} பக். 16`, time: 'ராகு காலம்', freq: '1 முறை' })
    push({ id: 'tg:ketu', kind: 'கேது', why: 'லக்னமே முடக்கு ராசியாகி ராகு / கேது நிற்பதால் – கேதுவுக்கு', deity: 'கேது', temple: rk.Ketu, place: '', todo: 'விநாயகர் / அம்பாள் வழிபாடு.', src: `${TEMPLE_PDF} பக். 16`, freq: '1 முறை' })
  }

  // மாநாட்டு உரை – extra remedy temples.
  const CONF = 'ஜோதிட மாநாட்டு உரை'
  const nakOf = (p) => (chart.positions?.[p] ? Math.floor(chart.positions[p].longitude / (360 / 27)) % 27 : -1)
  const dbl = ['Rahu', 'Ketu'].filter((p) => [6, 15, 24].includes(nakOf(p)))
  if (P.yoga === 16 || nak === 23 || dbl.length) {
    push({
      id: 'tg:tcg', kind: 'யோகாதிபதி', why: [P.yoga === 16 && 'வியதிபாத யோகத்தில் பிறப்பு', nak === 23 && 'சதய நட்சத்திரம்', dbl.length && `இரட்டிப்பு முடக்கு (${dbl.map(Pn).join(', ')})`].filter(Boolean).join('; '),
      deity: 'அர்த்தநாரீஸ்வரர் (வியதிபாத யோகாதிபதி)', temple: 'அருள்மிகு அர்த்தநாரீஸ்வரர் மலைக்கோவில்', place: 'திருச்செங்கோடு',
      todo: 'வியதிபாத யோகம், சதய நட்சத்திரக்காரர்களுக்குச் சிறந்த பரிகாரத் தலம்; கோவிலில் உள்ள முக்கூட்டு விநாயகர் வழிபாடு கேது தோஷம் நீக்கும்.', src: CONF, freq: '1 முறை',
    })
  }
  const per = chart.dasa ? currentPeriod(chart.dasa) : null
  if (per && (per.dasa === 'Ketu' || per.bhukti === 'Ketu') || dbl.includes('Ketu')) {
    push({
      id: 'tg:ketuv', kind: 'கேது', why: per?.dasa === 'Ketu' || per?.bhukti === 'Ketu' ? 'நடப்பு கேது தசா / புக்தி' : 'கேது இரட்டிப்பு முடக்கில்', deity: 'விநாயகர் (தூமகேது)',
      temple: 'இரட்டை / முக்கூட்டு விநாயகர், அல்லது 4 அடிக்கு மேல் உயரமான விநாயகர்', place: '', generic: true,
      todo: 'கேதுவின் எதிர்மறை ஆற்றல் நீங்க இந்த விநாயகர் வழிபாடு (உதா: புளியகுளம் / முக்குறுணி விநாயகர்).', src: CONF, freq: '9 வாரம்',
    })
  }
  push({
    id: 'tg:velappar', kind: 'காரிய வெற்றி', why: 'தடைபட்ட காரியம் வெற்றி பெற (பொது பரிகாரம்)', deity: 'முருகன் + கருப்பராயன் (குருவுக்குரிய தலம்)',
    temple: 'மாவூற்று வேலப்பர் கோவில்', place: 'ஆண்டிப்பட்டி, தேனி',
    todo: 'ஒரே கருவறையில் இரு முருகன், மாமரத்தடியில் வற்றாத ஊற்று. முருகனுக்கும் கீழே உள்ள கருப்பராயனுக்கும் மாலை சாத்தி வழிபட்டால் 18–24 நாட்களில் காரிய வெற்றி என்பது நம்பிக்கை. இதேபோல் காவல் தெய்வத்துடன் முருகன்: கொளஞ்சியப்பர் (விருத்தாசலம் அருகே).',
    src: CONF, freq: '1 முறை',
  })

  const I = NAK_INFO[nak]
  if (I && (I.temple || I.shrine)) {
    push({
      id: 'tg:star', kind: 'நட்சத்திரம்', why: `ஜென்ம நட்சத்திரம் ${nakName('ta', nak)} – அதிதேவதை ${I.deity}`, deity: I.deity, temple: [I.shrine, I.temple].filter(Boolean).join('; '), place: '',
      todo: `ஜென்ம நட்சத்திர நாளில் வழிபடவும்${I.tree ? `; விருட்சம் ${I.tree} – கோவிலில் மரக்கன்று நட்டு வளர்க்கலாம்` : ''}.`,
      src: `${NW_SOURCE} பக். ${I.page}`, day: 'ஜென்ம நட்சத்திர நாள்', freq: '3 முறை', generic: !I.shrine,
    })
  }
  return out
}

export default function TempleGuideSection({ chart }) {
  const rx = useRx(chart)
  const list = templesFor(chart)
  if (!list.length) return null
  const rxItem = (t) => ({ id: t.id, title: `${t.kind} – ${t.temple}`, text: `${t.why}. ${t.todo}`, src: t.src, ...(t.day ? { day: t.day } : {}), ...(t.freq ? { freq: t.freq } : {}), ...(t.time ? { time: t.time } : {}) })
  const real = list.filter((t) => !t.none && t.temple)
  const addAll = () => real.forEach((t) => rx.add(rxItem(t)))
  const shareText = () => ['🛕 கோவில் வழிகாட்டி', ...real.map((t, i) => `${i + 1}. ${t.temple}${t.place ? `, ${t.place}` : ''} – ${t.why}`)].join('\n')

  return (
    <section id="sec-temple" className="result-block temple-guide">
      <h2 className="result-title">கோவில் வழிகாட்டி & வாழ்வியல் பரிகாரம்</h2>
      <p className="hint">இந்த ஜாதகத்தின் திதி, யோகம், கரணம், நட்சத்திரம், மாந்தி ஆகியவற்றுக்கு “திதி யோக கரண திருக்கோவில்” PDF-ல் உள்ள கோவில்கள் – ஏன், எந்தத் தெய்வம், என்ன செய்ய வேண்டும் என்ற விவரத்துடன். 📍 அழுத்தினால் வரைபடத்தில் தேடும்.</p>
      <ol className="tg-list">
        {list.map((t) => (
          <li key={t.id} className={`tg-item${t.none ? ' none' : ''}`}>
            <div className="tg-head">
              <span className="tg-kind">{t.kind}</span>
              <span className="tg-why">{t.why}</span>
            </div>
            {t.temple && (
              <div className="tg-temple">
                <b>{t.temple}</b>{t.place && <span className="tg-place"> · {t.place}</span>}
                {!t.generic && <a className="tg-map" href={mapUrl(`${t.temple} ${t.place}`)} target="_blank" rel="noreferrer" aria-label={`${t.temple} வரைபடம்`}>📍</a>}
              </div>
            )}
            {t.deity && <div className="tg-deity">தெய்வம் / கிரகம்: {t.deity}</div>}
            <p className="tg-todo">{t.todo}</p>
            <div className="tg-foot"><span className="page">{t.src}</span>{!t.none && t.temple && <RxAdd chart={chart} item={rxItem(t)} />}</div>
          </li>
        ))}
      </ol>
      <div className="actions">
        <button type="button" onClick={addAll}>+ எல்லா கோவில்களையும் சீட்டில் சேர்</button>
        <button type="button" className="rx-wa" onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(shareText())}`, '_blank', 'noopener')}>WhatsApp</button>
      </div>
      <p className="hint">மாந்தி: பகல் பிறப்பில் பகலை, இரவுப் பிறப்பில் இரவை 8 பாகமாகப் பிரித்து, சனியின் பாகம் தொடங்கும் நேர லக்னம். கோவில் பெயர்கள் PDF-ல் உள்ளபடி; செல்லும் முன் கோவில் நேரத்தை உறுதி செய்யவும்.</p>
    </section>
  )
}

/** இன்றைய வழிபாட்டு ஸ்தலங்கள்: the temples for today's திதி, யோகம், கரணம் (Panchangam tab). */
export function TodayTemples({ p }) {
  if (!p) return null
  const [deity, temple, place] = tithiTemple(p.tithi)
  const yp = YOGA_TEMPLES[p.yoga]
  const kr = KARANA_INFO[karanaInfoIndex(p.karana)]
  const dh = tithiDhyana(p.tithi)
  const rows = [
    ['திதி', `${tithiName(p.tithi)} – ${deity}`, temple, place],
    yp && ['யோகம்', `${pick('ta', YOGAS[p.yoga])} – யோகி ஸ்தலம்`, yp[0], ''],
    ['கரணம்', `${kr[0]} – கரணநாதர் (${kr[2]})`, kr[3], '', true],
  ].filter(Boolean)
  return (
    <section className="today-temples">
      <h3>🛕 இன்றைய வழிபாட்டு ஸ்தலங்கள்</h3>
      <ul>
        {rows.map(([k, why, t, pl, generic]) => (
          <li key={k}><span>{k}</span><div><small>{why}</small><b>{t}{pl ? <em> · {pl}</em> : null}</b></div>{generic ? <span /> : <a href={mapUrl(`${t} ${pl}`)} target="_blank" rel="noreferrer" aria-label={`${t} வரைபடம்`}>📍</a>}</li>
        ))}
      </ul>
      {dh && <div className="today-dhyana"><small>இன்றைய திதி தேவதை <b>{dh[0]}</b> – தியான ஸ்லோகம் (திதி PDF பக். 7–8)</small><div className="dhyana">{dh[1].split(' / ').map((l) => <span key={l}>{l}</span>)}</div></div>}
      <p className="hint">இன்றைய திதி / யோகம் / கரணத்தின் தேவதை ஸ்தலங்கள் – “திதி கோவில்கள்”, “திதி யோக கரண திருக்கோவில்” PDF-கள்.</p>
    </section>
  )
}
