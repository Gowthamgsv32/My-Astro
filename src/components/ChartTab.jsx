import RemindersCard from './RemindersCard.jsx'
import UsageGuide from './UsageGuide.jsx'
import LifeClock from './LifeClock.jsx'
import QuickDock from './QuickDock.jsx'
import { goSection } from '../lib/nav.js'
import ConsultMode from './ConsultMode.jsx'
import Fold from './Fold.jsx'
const ChartPhotoBirth = lazy(() => import('./ChartPhotoBirth.jsx'))
const ShareCard = lazy(() => import('./ShareCard.jsx'))
const LifeMapCard = lazy(() => import('./LifeMapCard.jsx'))
const RectifyCard = lazy(() => import('./RectifyCard.jsx'))
const VyatipataBirth = lazy(() => import('./MahaVyatipataCard.jsx').then((m) => ({ default: m.VyatipataBirth })))
import KeyDatesCard from './KeyDatesCard.jsx'
import { Suspense, lazy, memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import BirthForm from './BirthForm.jsx'
import HoroscopeView, { modeLabel } from './HoroscopeView.jsx'
import { AgathiyarPortrait, ShivaPortrait, Thunai } from './Emblems.jsx'
import { karmaAnalysis } from '../lib/karma.js'
import SpotlightCard from './SpotlightCard.jsx'
import { CONSULT_STEPS, FOLDED, RELATED, SECTION_GROUPS, TILE_TOP, sectionsFor } from '../lib/sections.js'
import RxSection, { RxFab } from './RxSection.jsx'
import TodayPanchang from './TodayPanchang.jsx'
import ReportPrint from './ReportPrint.jsx'
import { lettersFor } from '../lib/nameStar.js'
import ManualEntry from './ManualEntry.jsx'
import PhotoImport from './PhotoImport.jsx'
import PredictionPanel from './PredictionPanel.jsx'
import { SignOptions } from './options.jsx'
import { fmtDate, nakName, planetName, signName } from '../lib/i18n.js'
import { currentPeriod } from '../lib/dasa.js'
import { RAHU_CATEGORIES } from '../lib/rahuPredict.js'
import { rahuTransit, signs } from '../lib/astro.js'

// Result sections load their code when first opened (keeps the first download small).
const SECTION_CODE = {
  AllPalanSection: () => import('./AllPalanSection.jsx'),
  GoldenSection: () => import('./GoldenSection.jsx'),
  SuyaSection: () => import('./SuyaSection.jsx'),
  HealthSection: () => import('./HealthSection.jsx'),
  NadiMarriageSection: () => import('./NadiMarriageSection.jsx'),
  CommonPointsSection: () => import('./CommonPointsSection.jsx'),
  BasicDetails: () => import('./BasicDetails.jsx'),
  DasaSection: () => import('./DasaSection.jsx'),
  CombinedPalanSection: () => import('./CombinedPalanSection.jsx'),
  BhavaSection: () => import('./BhavaSection.jsx'),
  KarakaSection: () => import('./KarakaSection.jsx'),
  KarakaPalanSection: () => import('./KarakaPalanSection.jsx'),
  KarakaLinkSection: () => import('./KarakaLinkSection.jsx'),
  GirivalamSection: () => import('./GirivalamSection.jsx'),
  NutpamSection: () => import('./NutpamSection.jsx'),
  VarshaSection: () => import('./VarshaSection.jsx'),
  AngaSection: () => import('./AngaSection.jsx'),
  KalachakraSection: () => import('./KalachakraSection.jsx'),
  NumerologySection: () => import('./NumerologySection.jsx'),
  QuickReadingSection: () => import('./QuickReadingSection.jsx'),
  ProblemSolverSection: () => import('./ProblemSolverSection.jsx'),
  KarmaSection: () => import('./KarmaSection.jsx'),
  TithiSoonyaSection: () => import('./TithiSoonyaSection.jsx'),
  GanithamSection: () => import('./GanithamSection.jsx'),
  VidhiSection: () => import('./VidhiSection.jsx'),
  KpSection: () => import('./KpSection.jsx'),
  AstroTipsSection: () => import('./AstroTipsSection.jsx'),
  SimpleRemediesSection: () => import('./SimpleRemediesSection.jsx'),
  NakshatraWorshipSection: () => import('./NakshatraWorshipSection.jsx'),
  TempleGuideSection: () => import('./TempleGuideSection.jsx'),
  KelviSection: () => import('./KelviSection.jsx'),
  QuestionBankSection: () => import('./QuestionBankSection.jsx'),
  GocharaSection: () => import('./GocharaSection.jsx'),
  PanchangaPalanSection: () => import('./PanchangaPalanSection.jsx'),
  RahuGocharaSection: () => import('./RahuGocharaSection.jsx'),
  Calendar90Section: () => import('./Calendar90Section.jsx'),
}
const lazySec = Object.fromEntries(Object.entries(SECTION_CODE).map(([k, f]) => [k, lazy(f)]))
const preloadSections = () => Promise.all(Object.values(SECTION_CODE).map((f) => f()))
const { Calendar90Section, AllPalanSection, GoldenSection, SuyaSection, HealthSection, NadiMarriageSection, CommonPointsSection, BasicDetails, DasaSection, CombinedPalanSection, BhavaSection, KarakaSection, KarakaPalanSection, KarakaLinkSection, GirivalamSection, NutpamSection, VarshaSection, AngaSection, KalachakraSection, NumerologySection, QuickReadingSection, ProblemSolverSection, KarmaSection, TithiSoonyaSection, GanithamSection, VidhiSection, KpSection, AstroTipsSection, SimpleRemediesSection, NakshatraWorshipSection, TempleGuideSection, KelviSection, QuestionBankSection, GocharaSection, PanchangaPalanSection, RahuGocharaSection } = lazySec

const TodayPanchangM = memo(TodayPanchang)

export default function ChartTab({ hidden, form, setForm, chart, setChart, prediction, busy, onGenerate, onSaveCustomer, onPredict, onSaveReport, notify, view, openSec, onOpen, onClose, onBack, onPanchang, customer, onAddNote, onSpot }) {
  const [transitSign, setTransitSign] = useState('')
  const [category, setCategory] = useState('')

  // Popup view: mark the open section so CSS shows it as a sheet over the page.
  const openRef = useRef(openSec)
  openRef.current = openSec
  useEffect(() => {
    document.querySelectorAll('.sec-stack [id^="sec-"]').forEach((el) => el.classList.toggle('is-open', el.id === openSec))
  })
  // A section whose code loads later appears after this component rendered: mark it then too.
  useEffect(() => {
    const mark = () => document.querySelectorAll('.sec-stack [id^="sec-"]').forEach((el) => el.classList.toggle('is-open', el.id === openRef.current))
    const mo = new MutationObserver((list) => { if (list.some((m) => m.addedNodes.length)) mark() })
    mo.observe(document.body, { childList: true, subtree: true })
    return () => mo.disconnect()
  }, [])
  useEffect(() => {
    if (openSec) document.querySelector('.sec-stack')?.scrollTo?.(0, 0)
  }, [openSec])
  const [todayRahu, setTodayRahu] = useState(null)
  const lang = form.lang
  // Popup view: build a section only once it is opened (a chart has ~40 sections and ~20,000
  // elements; building all of them at once made phones slow). Printing builds them all.
  const [seen, setSeen] = useState(() => new Set())
  const [printAll, setPrintAll] = useState(false)
  useEffect(() => { setSeen(new Set()) }, [chart])
  useEffect(() => { if (openSec) setSeen((x) => (x.has(openSec) ? x : new Set(x).add(openSec))) }, [openSec])
  useEffect(() => {
    const before = () => flushSync(() => setPrintAll(true))
    const after = () => setPrintAll(false)
    // The print button: load and build every section first, then open the print dialog.
    const doPrint = async () => {
      await preloadSections().catch(() => {})
      setPrintAll(true)
      for (let i = 0; i < 150; i++) {
        await new Promise((r) => setTimeout(r, 100))
        if (document.getElementById('sec-remedy') && !document.querySelector('.sec-loading')) break
      }
      window.print()
    }
    window.addEventListener('beforeprint', before)
    window.addEventListener('afterprint', after)
    window.addEventListener('astro:print', doPrint)
    return () => { window.removeEventListener('beforeprint', before); window.removeEventListener('afterprint', after); window.removeEventListener('astro:print', doPrint) }
  }, [])
  const show = (id) => view !== 'popup' || printAll || id === openSec || seen.has(id)
  // App re-creates its handlers on every render; the results below call the latest ones through
  // this ref so the (large) results tree can be memoized and is not rebuilt on each keystroke.
  const fns = useRef({})
  fns.current = { onSaveCustomer, onPredict, onSaveReport, onOpen, onClose, onBack, onPanchang, onAddNote, onSpot }
  const call = useMemo(() => {
    const f = (k) => (...a) => fns.current[k](...a)
    return { onSaveCustomer: f('onSaveCustomer'), onPredict: f('onPredict'), onSaveReport: f('onSaveReport'), onOpen: f('onOpen'), onClose: f('onClose'), onBack: f('onBack'), onPanchang: f('onPanchang'), onAddNote: f('onAddNote'), onSpot: f('onSpot') }
  }, [])
  const heroName = chart?.name || form.name
  const canBack = !!onBack

  // Fill today's transit Rahu sign once a chart is shown (the user can still change it).
  const hasChart = !!chart
  useEffect(() => {
    if (!hasChart || todayRahu != null) return
    let live = true
    rahuTransit(new Date().toISOString().slice(0, 10)).then((t) => {
      if (!live) return
      setTodayRahu(t.sign)
      setTransitSign((v) => (v === '' ? String(t.sign) : v))
    }).catch(() => {})
    return () => { live = false }
  }, [hasChart, todayRahu])

  const results = useMemo(() => chart && (
    <div id="results" className="results">
      <article className="result-card">
        <ResultHero chart={chart} name={heroName} lang={lang} onSave={call.onSaveCustomer} />
        {chart.dasa && <LifeClock chart={chart} />}
        <QuickDock open={!!openSec} />
        <UsageGuide chart={chart} />
        <ConsultMode />
        <Fold summary={<>🖼️ WhatsApp ஜாதக அட்டை <small>– வாடிக்கையாளருக்கு ஒரு படம்</small></>}><Suspense fallback={null}><ShareCard chart={chart} name={heroName} /></Suspense></Fold>
        {chart.utc && chart.dasa && <Fold id="life-map" summary={<>🗺️ வாழ்க்கை வரைபடம் <small>– பிறப்பு முதல் 90 வயது வரை ஒரே படம்</small></>}><Suspense fallback={null}><LifeMapCard chart={chart} name={heroName} /></Suspense></Fold>}
        {chart.panchang?.yoga === 16 && <Fold id="vyatipata-birth" summary={<>🔱 வியதீபாத யோகத்தில் பிறப்பு <small>– குணம், சவால், கர்மப் பின்னணி, பரிகாரம்</small></>}><Suspense fallback={null}><VyatipataBirth /></Suspense></Fold>}
        {chart.utc && Number.isFinite(chart.lat) && <Fold id="rectify" summary={<>⏰ பிறந்த நேரச் சரிபார்ப்பு <small>– வாழ்க்கை நிகழ்வுகளிலிருந்து</small></>}><Suspense fallback={null}><RectifyCard chart={chart} /></Suspense></Fold>}
        <SpotlightCard chart={chart} lang={lang} customer={customer} onSpot={call.onSpot} onOpen={(id) => (view === 'popup' ? call.onOpen(id) : document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))} />
        {chart.utc && chart.dasa && <KeyDatesCard chart={chart} />}
        {view === 'popup' && <SectionTiles chart={chart} lang={lang} onOpen={call.onOpen} />}
        <div
          className={`sec-stack${view === 'popup' ? ' pop-mode' : ''}${openSec ? ' open' : ''}`}
          onClick={(e) => { if (e.target === e.currentTarget) call.onClose() }}
          role={openSec ? 'dialog' : undefined} aria-modal={openSec ? 'true' : undefined}
        >
          {openSec && view === 'popup' && (
            <div className="pop-bar">
              {canBack && <button type="button" className="pop-back" onClick={call.onBack} aria-label="திரும்ப (முன்பு பார்த்த பகுதி)" title="முன்பு பார்த்த பகுதிக்குத் திரும்ப">←<span> திரும்ப</span></button>}
              <PopTitle chart={chart} lang={lang} cur={openSec} />
              <button type="button" className="pop-close" onClick={call.onClose} aria-label="மூடு" title="மூடு (Esc)">✕<span> மூடு</span></button>
              <i className="pop-prog" aria-hidden="true" />
            </div>
          )}
          {openSec && view === 'popup' && <PopNav chart={chart} lang={lang} cur={openSec} />}
          <Suspense fallback={<div className="sec-loading" role="status"><span className="tab-spin" /> பகுதி திறக்கிறது…</div>}>
          {show('sec-quick') && <QuickReadingSection chart={chart} name={heroName} lang={lang} />}
          {show('sec-solve') && <ProblemSolverSection chart={chart} customer={customer} onAddNote={call.onAddNote} />}
          {show('sec-all') && <AllPalanSection chart={chart} />}
          {show('sec-common') && <CommonPointsSection key={'cm-' + (chart.utc || 'manual')} chart={chart} />}
          {show('sec-golden') && <GoldenSection chart={chart} />}
          {show('sec-suya') && <SuyaSection chart={chart} />}
          {show('sec-health') && <HealthSection key={'hl-' + (chart.utc || 'manual')} chart={chart} />}
          {show('sec-nadimar') && <NadiMarriageSection key={'nm-' + (chart.utc || 'manual')} chart={chart} />}
          {show('sec-combined') && <CombinedPalanSection key={'cp-' + (chart.utc || 'manual')} chart={chart} />}
          {show('sec-rx') && <RxSection chart={chart} />}
          {show('sec-gochara') && <GocharaSection chart={chart} lang={lang} />}
          {show('sec-basic') && <BasicDetails chart={chart} lang={lang} />}
          {show('sec-qbank') && <QuestionBankSection key={'qb-' + (chart.utc || 'manual')} chart={chart} name={heroName} notify={notify} />}
          {show('sec-kelvi') && <KelviSection key={'kelvi-' + (chart.utc || 'manual')} chart={chart} lang={lang} />}
          {show('sec-rahu') && <RahuGocharaSection chart={chart} lang={lang}>
            <details className="predict-block">
              <summary>{lang === 'en' ? 'Rahu palan by category · custom rules · save as report' : 'வகை வாரியாக ராகு பலன் · உங்கள் Rules · Report சேமிக்க'}</summary>
                <div className="rules-card">
                  <h3>PDF Knowledge + உங்கள் Rules – வகை வாரியாக</h3>
                  <p className="hint">மேலே உள்ள அதே PDF விதிகள் + நீங்கள் Astrology Rules-ல் சேர்த்த உங்கள் சொந்த விதிகள் – வகை வாரியாக Rule ID, PDF பக்கத்துடன். வேறு ராகு ராசியும் தேர்வு செய்து பார்க்கலாம்; Prediction Reports-ல் சேமிக்கலாம்.</p>
                  <label>கோச்சார ராகு ராசி {todayRahu != null && <span className="muted">(இன்று: {signs[todayRahu]} – வேறு ராசியும் தேர்வு செய்யலாம்)</span>}
                    <select value={transitSign} onChange={(e) => setTransitSign(e.target.value)}><option value="">தேர்வு செய்யவும்</option><SignOptions /></select>
                  </label>
                  <label>பலன் வகை
                    <select value={category} onChange={(e) => setCategory(e.target.value)}>
                      <option value="">அனைத்து வகைகள்</option>
                      {RAHU_CATEGORIES.map((x) => <option key={x}>{x}</option>)}
                    </select>
                  </label>
                  <button className="primary" onClick={() => call.onPredict(transitSign, category)}>கோச்சார ராகு பலன் உருவாக்கு</button>
                </div>
                <PredictionPanel prediction={prediction} hasChart onSave={call.onSaveReport} />
            </details>
          </RahuGocharaSection>}
          {(show('sec-charts') || show('sec-planets')) && <HoroscopeView chart={chart} lang={lang} />}
          {show('sec-ganitham') && <GanithamSection key={'jg-' + (chart.utc || 'manual')} chart={chart} />}
          {show('sec-kp') && <KpSection chart={chart} lang={lang} />}
          {show('sec-tips') && <AstroTipsSection chart={chart} />}
          {show('sec-cal') && chart.utc && Number.isInteger(chart.positions?.Moon?.sign) && <Calendar90Section key={'cal-' + chart.utc} chart={chart} name={heroName} />}
          {show('sec-dasa') && <DasaSection key={chart.utc || 'manual'} chart={chart} lang={lang} />}
          {show('sec-varsha') && chart.utc && Number.isInteger(chart.ascSign) && <VarshaSection key={'vr-' + chart.utc} chart={chart} place={form?.place} />}
          {show('sec-karaka') && <KarakaSection chart={chart} lang={lang} />}
          {show('sec-kpalan') && <KarakaPalanSection chart={chart} lang={lang} />}
          {show('sec-klink') && Number.isInteger(chart.ascSign) && <KarakaLinkSection key={'kl-' + (chart.utc || 'manual')} chart={chart} />}
          {show('sec-bhava') && <BhavaSection chart={chart} lang={lang} />}
          {show('sec-palan') && <PanchangaPalanSection chart={chart} lang={lang} />}
          {show('sec-karma') && <KarmaSection key={'karma-' + (chart.utc || 'manual')} chart={chart} lang={lang} />}
          {show('sec-tithi') && <TithiSoonyaSection chart={chart} lang={lang} />}
          {show('sec-vidhi') && <VidhiSection key={'vv-' + (chart.utc || 'manual')} chart={chart} />}
          {show('sec-temple') && <TempleGuideSection chart={chart} />}
          {show('sec-giri') && Number.isInteger(chart.ascSign) && <GirivalamSection key={'gv-' + (chart.utc || 'manual')} chart={chart} />}
          {show('sec-nutpam') && Number.isInteger(chart.ascSign) && <NutpamSection key={'nt-' + (chart.utc || 'manual')} chart={chart} />}
          {show('sec-anga') && Number.isInteger(chart.ascSign) && chart.panchang && <AngaSection key={'an-' + (chart.utc || 'manual')} chart={chart} />}
          {show('sec-kala') && Number.isInteger(chart.ascSign) && <KalachakraSection key={'kc-' + (chart.utc || 'manual')} chart={chart} />}
          {show('sec-nakw') && <NakshatraWorshipSection chart={chart} />}
          {show('sec-num') && chart.utc && <NumerologySection key={'num-' + chart.utc} chart={chart} />}
          {show('sec-remedy') && <SimpleRemediesSection chart={chart} />}
          </Suspense>
        </div>
      </article>
      {!openSec && <RxFab chart={chart} onOpen={() => (view === 'popup' ? call.onOpen('sec-rx') : document.getElementById('sec-rx')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))} />}
    </div>
  ), [chart, heroName, lang, view, openSec, prediction, transitSign, category, todayRahu, call, customer, canBack, seen, printAll])

  return (
    <section id="chart" className={`tab${hidden ? ' hidden' : ''}`}>
      <div className="home-grid">
        <IntroPanel />
        <div className="form-column">
        <RemindersCard notify={notify} />
        <BirthForm form={form} setForm={setForm} onGenerate={onGenerate} busy={busy} notify={notify} />
        <PhotoImport setForm={setForm} onChart={setChart} notify={notify} />
        <details className="manual-details">
          <summary>✍️ Manual Planet Entry <small className="sum-more">(கிரக நிலைகளை நேரடியாக உள்ளிட)</small></summary>
          <ManualEntry onChart={setChart} notify={notify} />
        </details>
        <Fold className="manual-details cpb-wrap" id="chart-photo-birth" summary={<>📷 கட்டப் படத்திலிருந்து பிறந்த விவரம் <small className="sum-more">(தேதி / நேரம் தெரியாதவர்களுக்கு)</small></>}><Suspense fallback={null}><ChartPhotoBirth form={form} setForm={setForm} onGenerate={onGenerate} notify={notify} /></Suspense></Fold>
        <TodayPanchangM lang={lang} onMore={call.onPanchang} />
        </div>
      </div>

      {results}
    </section>
  )
}

/** Summary at the top of the results: name, birth line, key facts and section links. */
function ResultHero({ chart, name, lang, onSave }) {
  const en = lang === 'en'
  const [report, setReport] = useState(false)
  const closeReport = useCallback(() => setReport(false), [])
  const P = chart.panchang
  const now = chart.dasa ? currentPeriod(chart.dasa) : null
  const moon = chart.positions.Moon?.sign
  const facts = [
    [en ? 'Rasi (Moon sign)' : 'ராசி', Number.isInteger(moon) ? signName(lang, moon) : '—', '', 'sec-charts'],
    [en ? 'Nakshatra' : 'நட்சத்திரம்', P ? `${nakName(lang, P.nakshatra)} • ${P.pada + 1}` : '—', '', 'sec-nakw'],
    [en ? 'Lagna' : 'லக்னம்', Number.isInteger(chart.ascSign) ? signName(lang, chart.ascSign) : '—', '', 'sec-charts'],
    [en ? 'Current Dasa / Bhukti' : 'நடப்பு தசை / புத்தி', now ? `${planetName(lang, now.dasa)} / ${planetName(lang, now.bhukti)}` : '—', '', 'sec-dasa'],
  ]
  const k = karmaAnalysis(chart)
  const S = (x) => signName(lang, x)
  const karmaFacts = k ? [
    [en ? 'Mudakku rasi' : 'முடக்கு ராசி', `${S(k.mudakku.sign)} · ${k.mudakku.house}${en ? 'th house' : 'ம் பாவம்'}`, 'bad', 'sec-karma', 'k-mudakku'],
    [en ? 'Mudakku lord' : 'முடக்கு அதிபதி', `${planetName(lang, k.mudakku.lord)}${k.mudakku.strength.pct ? ` · ${k.mudakku.strength.pct}%` : ''}`, '', 'sec-karma', 'k-mudakku'],
    [en ? 'Tithi soonya rasi' : 'திதி சூன்ய ராசி', k.soonya.signs.map(S).join(', '), 'bad', 'sec-tithi'],
    [en ? 'Yogi / Avayogi' : 'யோகி / அவயோகி', `${planetName(lang, k.yogi.yogi)} (${nakName(lang, k.yogi.nak)}) / ${planetName(lang, k.yogi.avayogi)} (${nakName(lang, k.yogi.avayogiNak)})`, '', 'sec-karma', 'k-yogi'],
    [en ? 'Vainasika star' : 'வைநாசிக நட்சத்திரம்', nakName(lang, k.yogi.vainasika), '', 'sec-temple'],
    [en ? "Sun's star" : 'சூரியன் நட்சத்திரம்', nakName(lang, k.mudakku.sunNak), '', 'sec-karma', 'k-mudakku'],
  ] : []
  const nameL = P ? lettersFor(P.nakshatra, P.pada) : null
  if (nameL?.pada) karmaFacts.push([en ? 'Name letters (pada / star)' : 'பெயர் முதல் எழுத்து', `${nameL.pada} · (${nameL.star.join(', ')})`, '', 'sec-basic'])
  return (
    <div className="result-hero">
      <div className="hero-top">
        <div>
          <p className="eyebrow">{en ? 'Horoscope' : 'ஜாதகம்'} • {modeLabel(chart)}</p>
          <h2>{name || (en ? 'Horoscope' : 'ஜாதகம்')}</h2>
          {chart.method === 'automatic' ? (
            <div className="chips">
              <span className="chip">📅 {fmtDate(chart.utc, chart)}</span>
              <span className="chip">🕘 {chart.birthTime}</span>
              <span className="chip">📍 {chart.birthPlace}</span>
              <span className="chip">UTC{chart.utcOffset}{chart.timeZone ? ` · ${chart.timeZone}` : ''}</span>
            </div>
          ) : (
            <p className="hint">Manual Entry-ல் degrees இல்லாததால் பஞ்சாங்கம், நவாம்சம், தசா புத்தி கணக்கிட முடியாது.</p>
          )}
        </div>
        <div className="hero-actions">
          <button type="button" className="report-btn" onClick={() => setReport(true)} disabled={report}>📄 {report ? (en ? 'Preparing…' : 'தயாராகிறது…') : (en ? 'PDF Report' : 'PDF அறிக்கை')}</button>
          <button type="button" className="ghost" onClick={() => window.dispatchEvent(new Event('astro:print'))}>🖨 {en ? 'Print' : 'அச்சிடு'}</button>
          {report && <ReportPrint chart={chart} name={name} onDone={closeReport} />}
          <button type="button" className="primary" onClick={onSave}>💾 Save Customer</button>
        </div>
      </div>
      <div className="facts">
        {facts.map(([k, v, tone, sec, anc]) => <FactLink key={k} k={k} v={v} tone={tone} sec={sec} anchor={anc} />)}
      </div>
      {karmaFacts.length > 0 && (
        <details className="facts-more" open={typeof window !== 'undefined' && window.innerWidth > 700}>
          <summary>{en ? `Karma summary (${karmaFacts.length})` : `கர்மா சுருக்கம் (${karmaFacts.length}) – முடக்கு, யோகி, வைநாசிகம்…`}</summary>
          <div className="facts karma-row" aria-label={en ? 'Karma summary' : 'கர்மா சுருக்கம்'}>
            {karmaFacts.map(([key, v, tone, sec, anc]) => <FactLink key={key} k={key} v={v} tone={tone} sec={sec} anchor={anc} />)}
          </div>
        </details>
      )}
    </div>
  )
}

/** A hero fact; with a section it is a button that opens that section (and anchor). */
function FactLink({ k, v, tone, sec, anchor }) {
  const cls = `fact${tone ? ' ' + tone : ''}`
  if (!sec) return <div className={cls}><span>{k}</span><strong>{v}</strong></div>
  return (
    <button type="button" className={`${cls} fact-go`} onClick={() => goSection(sec, anchor)} title="விவரம் பார்க்க">
      <span>{k} <i aria-hidden="true">›</i></span><strong>{v}</strong>
    </button>
  )
}

/** Reading order of the popup sections (grouped as the tiles), and the group of each. */
function secOrder(chart) {
  const all = sectionsFor(chart)
  const byId = Object.fromEntries(all.map((x) => [x[0], x]))
  const group = {}
  const order = []
  for (const [g, ids] of SECTION_GROUPS) for (const id of ids) if (byId[id] && !group[id]) { group[id] = g; order.push(id) }
  for (const [id] of all) if (!order.includes(id)) { group[id] = 'மற்றவை'; order.push(id) }
  return { byId, order, group }
}

/** Popup title: section icon, name, and "group · n / total". */
function PopTitle({ chart, lang, cur }) {
  const { byId, order, group } = secOrder(chart)
  const x = byId[cur]
  if (!x) return <b />
  return (
    <span className="pop-title">
      <span className="pop-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={x[3]} /></svg></span>
      <span className="pop-tt"><b>{x[1][lang === 'en' ? 1 : 0]}</b><small>{group[cur]} · {order.indexOf(cur) + 1} / {order.length}</small></span>
    </span>
  )
}

/** Shortcuts at the top of an open popup: previous / next section, related sections, jump to any.
 *  Keys (when not typing): [ / ] or Alt+← / Alt+→ move between sections; / opens the jump list. */
function PopNav({ chart, lang, cur }) {
  const en = lang === 'en'
  const { byId, order } = secOrder(chart)
  const i = order.indexOf(cur)
  const prev = i > 0 ? order[i - 1] : null
  const next = i >= 0 && i < order.length - 1 ? order[i + 1] : null
  const rel = (RELATED[cur] || []).filter((id) => byId[id] && id !== cur)
  const [menu, setMenu] = useState(false)
  const [q, setQ] = useState('')
  const name = (id) => byId[id]?.[1][en ? 1 : 0]
  const go = (id) => { setMenu(false); setQ(''); goSection(id) }
  const keys = useRef({})
  keys.current = { prev, next }
  useEffect(() => {
    const onKey = (e) => {
      const t = e.target
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return
      const { prev: p, next: n } = keys.current
      if ((e.key === '[' || (e.altKey && e.key === 'ArrowLeft')) && p) { e.preventDefault(); goSection(p) }
      else if ((e.key === ']' || (e.altKey && e.key === 'ArrowRight')) && n) { e.preventDefault(); goSection(n) }
      else if (e.key === '/') { e.preventDefault(); setMenu(true) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  useEffect(() => { setMenu(false); setQ('') }, [cur])
  // Reading progress in the title bar, "back to top" after scrolling, and swipe left / right to change section.
  useEffect(() => {
    const box = document.querySelector('.sec-stack.open')
    if (!box) return
    const prog = box.querySelector('.pop-prog'), dock = box.querySelector('.pop-dock')
    const onScroll = () => {
      const max = box.scrollHeight - box.clientHeight
      if (prog) prog.style.transform = `scaleX(${max > 0 ? Math.min(1, box.scrollTop / max) : 0})`
      dock?.classList.toggle('scrolled', box.scrollTop > 500)
    }
    let t0 = null
    const scrollsX = (el) => { for (; el && el !== box; el = el.parentElement) if (el.scrollWidth > el.clientWidth + 4 && /(auto|scroll)/.test(getComputedStyle(el).overflowX)) return true; return false }
    const onStart = (e) => { t0 = e.touches.length === 1 && !scrollsX(e.target) ? { x: e.touches[0].clientX, y: e.touches[0].clientY, at: Date.now() } : null }
    const onEnd = (e) => {
      if (!t0) return
      const dx = e.changedTouches[0].clientX - t0.x, dy = e.changedTouches[0].clientY - t0.y
      const { prev: p, next: n } = keys.current
      if (Date.now() - t0.at < 700 && Math.abs(dx) > 80 && Math.abs(dx) > 2.2 * Math.abs(dy)) {
        if (dx < 0 && n) goSection(n)
        else if (dx > 0 && p) goSection(p)
      }
      t0 = null
    }
    onScroll()
    box.addEventListener('scroll', onScroll, { passive: true })
    box.addEventListener('touchstart', onStart, { passive: true })
    box.addEventListener('touchend', onEnd, { passive: true })
    return () => { box.removeEventListener('scroll', onScroll); box.removeEventListener('touchstart', onStart); box.removeEventListener('touchend', onEnd) }
  }, [cur])
  const term = q.trim().toLowerCase()
  const groups = SECTION_GROUPS.map(([g, ids]) => [g, ids.filter((id) => byId[id] && (!term || `${byId[id][1][0]} ${byId[id][1][1]} ${byId[id][4]}`.toLowerCase().includes(term)))]).filter(([, ids]) => ids.length)
  return (
    <div className="pop-nav" role="navigation" aria-label={en ? 'Section shortcuts' : 'பகுதி ஷார்ட்கட்'}>
      <div className="pop-dock">
        <button type="button" className="pn-step" disabled={!prev} onClick={() => prev && goSection(prev)} title={prev ? `${name(prev)}  ( [ )` : ''} aria-label={prev ? `முந்தைய: ${name(prev)}` : 'முந்தைய'}><em>‹</em><span><small>முந்தைய</small>{prev ? name(prev) : '—'}</span></button>
        <button type="button" className={`pn-jump${menu ? ' on' : ''}`} onClick={() => setMenu(!menu)} aria-expanded={menu} title="எல்லாப் பகுதிகளும்  ( / )" aria-label="எல்லாப் பகுதிகளும்">☰<small>{en ? 'All' : 'எல்லாம்'}</small></button>
        <button type="button" className="pn-step next" disabled={!next} onClick={() => next && goSection(next)} title={next ? `${name(next)}  ( ] )` : ''} aria-label={next ? `அடுத்து: ${name(next)}` : 'அடுத்து'}><span><small>அடுத்து</small>{next ? name(next) : '—'}</span><em>›</em></button>
        <button type="button" className="pn-top" onClick={() => document.querySelector('.sec-stack.open')?.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="மேலே செல்">↑</button>
      </div>
      {rel.length > 0 && (
        <div className="pn-rel">
          <small>{en ? 'Related:' : 'தொடர்புடையவை:'}</small>
          {rel.map((id) => <button key={id} type="button" className="pn-chip" onClick={() => go(id)}>{name(id)}</button>)}
        </div>
      )}
      {menu && (
        <div className="pn-menu" role="dialog" aria-label="பகுதிக்குத் தாவு">
          <input type="search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { const f = groups[0]?.[1][0]; if (f) go(f) } else if (e.key === 'Escape') { e.stopPropagation(); setMenu(false) } }} placeholder={en ? 'Type to filter…' : 'தேடுங்கள்… (Enter = முதல் பொருத்தம்)'} aria-label="பகுதியைத் தேடு" />
          {groups.map(([g, ids]) => (
            <div key={g} className="pn-grp">
              <b>{g}</b>
              <div>{ids.map((id) => <button key={id} type="button" className={`pn-chip${id === cur ? ' cur' : ''}`} onClick={() => go(id)}>{name(id)}</button>)}</div>
            </div>
          ))}
          {!groups.length && <p className="muted">பொருந்தும் பகுதி இல்லை.</p>}
        </div>
      )}
    </div>
  )
}

/** Tiles for the result sections; each opens its section in a popup. */
function SectionTiles({ chart, lang, onOpen }) {
  const en = lang === 'en'
  const [q, setQ] = useState('')
  const all = sectionsFor(chart)
  const byId = Object.fromEntries(all.map((x) => [x[0], x]))
  const placed = new Set(SECTION_GROUPS.flatMap(([, ids]) => ids))
  const groups = [...SECTION_GROUPS.map(([g, ids]) => [g, ids.map((id) => byId[id]).filter(Boolean)]), ['மற்றவை', all.filter(([id]) => !placed.has(id))]]
  const term = q.trim().toLowerCase()
  const hit = ([, label, , , note]) => !term || `${label[0]} ${label[1]} ${note}`.toLowerCase().includes(term)
  const tile = ([id, label, , icon, note]) => (
    <button key={id} type="button" className={`sec-tile${id === 'sec-common' || id === 'sec-all' || id === 'sec-klink' ? ' featured' : ''}`} onClick={() => onOpen(id)}>
      <span className="sec-tile-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon} /></svg></span>
      <span><b>{label[en ? 1 : 0]}</b><small>{note}</small></span>
    </button>
  )
  return (
    <div className="sec-tiles-wrap">
      <label className="sec-search">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.3-4.3" /></svg>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={en ? 'Find a section…' : 'பகுதியைத் தேடுங்கள்… (உதா: ராகு, முடக்கு, பரிகாரம்)'} aria-label="பகுதியைத் தேடு" />
      </label>
      {!term && !en && (
        <div className="consult-guide">
          <h3>🧭 பலன் சொல்லும் முறை – இந்த வரிசையில் போங்கள்</h3>
          <ol className="cg-steps">
            {CONSULT_STEPS.slice(0, 6).map(([t], i) => (
              <li key={t}><a href={`#step-${i + 1}`} onClick={(e) => { e.preventDefault(); document.getElementById(`step-${i + 1}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}><b>{i + 1}</b> {t}</a></li>
            ))}
          </ol>
          <p className="muted">ஒவ்வொரு படியிலும் முதல் பகுதியைத் திறந்தால் போதும்; மற்றவை தேவைப்பட்டால் மட்டும். 🔒 குறியிட்டவை ஜோதிடருக்கு மட்டும்.</p>
        </div>
      )}
      {groups.map(([g, list], gi) => {
        const shown = list.filter(hit)
        if (!shown.length) return null
        const step = CONSULT_STEPS[gi]
        return (
          <div key={g} id={`step-${gi + 1}`} className={`sec-group${step && gi < 6 ? ' cg-group' : ''}`}>
            <h3 className="sec-group-title">{g}</h3>
            {step && !term && !en && step[2] && (
              <div className="cg-hint">
                <p><b>பாருங்கள்:</b> {step[2]}</p>
                {step[3] && <p><b>சொல்லுங்கள்:</b> {step[3]}</p>}
              </div>
            )}
            {(() => {
              const top = TILE_TOP[gi]
              const main = term || !top ? shown : shown.filter(([id]) => top.includes(id))
              const rest = shown.filter((x) => !main.includes(x))
              const plain = rest.filter(([id]) => !FOLDED.has(id))
              const src = rest.filter(([id]) => FOLDED.has(id))
              return (
                <>
                  {main.length > 0 && <div className="sec-tiles">{main.map(tile)}</div>}
                  {rest.length > 0 && (
                    <details className="sec-fold sec-more">
                      <summary>➕ {en ? `${rest.length} more` : `மேலும் ${rest.length} பகுதிகள்`}<small>{rest.map(([, label]) => label[en ? 1 : 0]).join(' • ')}</small></summary>
                      {plain.length > 0 && <div className="sec-tiles">{plain.map(tile)}</div>}
                      {src.length > 0 && <p className="sec-src-note">📂 {en ? 'Detailed sources (already merged in Common Points)' : 'விரிவான மூல பலன்கள் – இவற்றின் வரிகள் "பொதுப் புள்ளிகள்"-இல் ஏற்கனவே சுருக்கப்பட்டுள்ளன'}</p>}
                      {src.length > 0 && <div className="sec-tiles">{src.map(tile)}</div>}
                    </details>
                  )}
                </>
              )
            })()}
          </div>
        )
      })}
      {term && !all.some(hit) && <p className="muted">"{q}" – பொருந்தும் பகுதி இல்லை.</p>}
    </div>
  )
}

const FEATURES = [
  ['M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z', 'Swiss Ephemeris துல்லியம்', 'லஹிரி / திருக்கணிதம் அயனாம்சம்'],
  ['M4 19V5m0 14h16M8 15l3-4 3 2 5-6', '9 × 9 தசா புத்தி பலன்', 'நடப்பு தசை, புத்தி உடனே'],
  ['M12 21s-7-4.4-9.3-9A5.3 5.3 0 0 1 12 6a5.3 5.3 0 0 1 9.3 6c-2.3 4.6-9.3 9-9.3 9z', 'தோஷம் & திருமணப் பொருத்தம்', '11 பொருத்தம், பெயர் நட்சத்திரம், தோஷ ஒப்பீடு'],
  ['M12 3v3m0 12v3M3 12h3m12 0h3M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'கர்மா, யோகி – அவயோகி', 'முடக்கு, திதி சூன்யம், பரிகாரம்'],
  ['M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0m6-3l6 6m0-6l-6 6', 'கோச்சார ராகு & கேள்வி', 'வாடிக்கையாளர் வந்த காரணம்'],
  ['M12 3l8 4v5c0 5-3.4 8.5-8 9-4.6-.5-8-4-8-9V7z', '100% உங்கள் browser-ல்', 'தரவு எங்கும் அனுப்பப்படாது'],
]

/** Introduction beside the birth form (desktop): zodiac wheel and what the app gives. */
function IntroPanel() {
  return (
    <aside className="intro-panel" aria-label="அம்சங்கள்">
      <div className="deity-pair">
        <figure className="sage-frame">
          <AgathiyarPortrait className="sage-photo" />
        </figure>
        <figure className="sage-frame shiva-frame">
          <ShivaPortrait className="sage-photo" />
        </figure>
      </div>
      <Thunai className="thunai" />
      <p className="intro-eyebrow">தமிழ் ஜோதிட கணிப்பு</p>
      <h2 className="intro-title">துல்லியமான ஜாதகம், <span>ஒரே இடத்தில்</span></h2>
      <ul className="feature-list">
        {FEATURES.map(([d, title, sub]) => (
          <li key={title}>
            <span className="feature-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg></span>
            <span><b>{title}</b><small>{sub}</small></span>
          </li>
        ))}
      </ul>
    </aside>
  )
}
