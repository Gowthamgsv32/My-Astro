import { Fragment, useState } from 'react'
import { currentPeriod, subPeriods } from '../lib/dasa.js'
import { fmtDate, pick, planetName, signName, t } from '../lib/i18n.js'
import { antaraPalan } from '../lib/antaraPalan.js'
import { BHUKTI_THEME, DASA_PALAN, DIGNITY_TEXT, dignity } from '../lib/palan.js'

/** Vimshottari mahadasa / bhukti tables (one collapsible panel per mahadasa) with palan. */
export default function DasaSection({ chart, lang }) {
  const dasa = chart.dasa
  const now = currentPeriod(dasa)
  const [open, setOpen] = useState(() => new Set([now?.dasa ?? dasa?.dasas[0]?.lord]))
  // Open bhukti / antaram rows (keys "D-B" and "D-B-A"); the running bhukti starts open.
  const [subOpen, setSubOpen] = useState(() => new Set(now?.bhukti ? [`${now.dasa}-${now.bhukti}`] : []))
  const flip = (k) => setSubOpen((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n })
  if (!dasa) return null

  const toggle = (lord) => setOpen((s) => {
    const next = new Set(s)
    if (next.has(lord)) next.delete(lord)
    else next.add(lord)
    return next
  })
  const nowMs = Date.now()
  const en = lang === 'en'
  const bal = dasa.balance
  const balY = Math.floor(bal.remainingYears)
  const balM = Math.floor((bal.remainingYears - balY) * 12)
  const balD = Math.floor(((bal.remainingYears - balY) * 12 - balM) * 30.4375)

  return (
    <section id="sec-dasa" className="result-block">
      <h2 className="result-title">{t(lang, 'dasaTitle')}</h2>
      <p className="dasa-balance">
        {t(lang, 'dasaBalance')}: <b>{planetName(lang, bal.lord)}</b> – {lang === 'en' ? `${balY} years ${balM} months ${balD} days` : `${balY} ஆண்டு ${balM} மாதம் ${balD} நாள்`}
      </p>
      {dasa.dasas.map((d) => {
        const isOpen = open.has(d.lord)
        const running = now?.dasa === d.lord
        const pos = chart.positions[d.lord]
        const dig = pos ? dignity(d.lord, pos.sign) : null
        return (
          <div key={d.lord} className={`dasa-panel${running ? ' running' : ''}`}>
            <button type="button" className="dasa-head" aria-expanded={isOpen} onClick={() => toggle(d.lord)}>
              <span>
                {planetName(lang, d.lord)} {lang === 'en' ? 'Mahadasa' : 'மஹா திசை'}
                <small> ({fmtDate(d.start, chart)} – {fmtDate(d.end, chart)})</small>
                {running && <em className="badge">{t(lang, 'current')}</em>}
              </span>
              <span className="chev">{isOpen ? '⌄' : '›'}</span>
            </button>
            {isOpen && (
              <div className="dasa-body">
                <table className="dasa-table">
                  <thead><tr><th>{t(lang, 'mahadasa')}</th><th>{t(lang, 'bhukti')}</th><th>{t(lang, 'start')}</th><th>{t(lang, 'end')}</th><th>{t(lang, 'palan')}</th></tr></thead>
                  <tbody>
                    {d.bhuktis.map((b) => {
                      const cur = Date.parse(b.start) <= nowMs && nowMs < Date.parse(b.end)
                      const k = `${d.lord}-${b.lord}`
                      const bOpen = subOpen.has(k)
                      return (
                        <Fragment key={b.lord}>
                          <tr className={`${cur ? 'current' : ''} bhukti-row`}>
                            <td>{planetName(lang, d.lord)}</td>
                            <td>
                              <button type="button" className="sub-toggle" aria-expanded={bOpen} onClick={() => flip(k)} title={en ? 'Antara (pratyantar) dasa' : 'அந்தரம் (பிரத்யந்தர தசை)'}>{bOpen ? '▾' : '▸'}</button>
                              {planetName(lang, b.lord)}{cur && <em className="badge">{t(lang, 'current')}</em>}
                            </td>
                            <td>{fmtDate(b.start, chart)}</td>
                            <td>{fmtDate(b.end, chart)}</td>
                            <td className="theme">{pick(lang, BHUKTI_THEME[b.lord])}</td>
                          </tr>
                          {bOpen && subPeriods(b.lord, b.start, b.end).map((a) => {
                            const aCur = Date.parse(a.start) <= nowMs && nowMs < Date.parse(a.end)
                            const ka = `${k}-${a.lord}`
                            const aOpen = subOpen.has(ka)
                            const ap = en ? null : antaraPalan(chart, b.lord, a.lord)
                            return (
                              <Fragment key={ka}>
                                <tr className={`antara-row${aCur ? ' current' : ''}`}>
                                  <td></td>
                                  <td>
                                    <button type="button" className="sub-toggle" aria-expanded={aOpen} onClick={() => flip(ka)} title={en ? 'Sookshma dasa' : 'சூட்சும தசை'}>{aOpen ? '▾' : '▸'}</button>
                                    {en ? 'Antara' : 'அந்தரம்'}: {planetName(lang, a.lord)}{aCur && <em className="badge">{t(lang, 'current')}</em>}
                                    {ap && <span className={`ap-tag tone-${ap.tone}`}>{ap.word}</span>}
                                  </td>
                                  <td>{fmtDate(a.start, chart)}</td>
                                  <td>{fmtDate(a.end, chart)}</td>
                                  <td className="theme">{ap ? ap.short : pick(lang, BHUKTI_THEME[a.lord])}</td>
                                </tr>
                                {aOpen && ap && (
                                  <tr className="antara-palan">
                                    <td></td>
                                    <td colSpan="4"><b>அந்தர பலன்:</b> {ap.theme}. <ul>{ap.parts.map((x) => <li key={x}>{x}</li>)}</ul></td>
                                  </tr>
                                )}
                                {aOpen && subPeriods(a.lord, a.start, a.end).map((x) => {
                                  const xCur = Date.parse(x.start) <= nowMs && nowMs < Date.parse(x.end)
                                  return (
                                    <tr key={`${ka}-${x.lord}`} className={`sookshma-row${xCur ? ' current' : ''}`}>
                                      <td></td>
                                      <td>{en ? 'Sookshma' : 'சூட்சுமம்'}: {planetName(lang, x.lord)}{xCur && <em className="badge">{t(lang, 'current')}</em>}</td>
                                      <td>{fmtDate(x.start, chart)}</td>
                                      <td>{fmtDate(x.end, chart)}</td>
                                      <td className="theme"></td>
                                    </tr>
                                  )
                                })}
                              </Fragment>
                            )
                          })}
                        </Fragment>
                      )
                    })}
                  </tbody>
                </table>
                <div className="palan">
                  <p><b>{t(lang, 'generalPalan')}:</b> {pick(lang, DASA_PALAN[d.lord])}</p>
                  {pos && (
                    <p>
                      <b>{t(lang, 'inChart')}:</b> {planetName(lang, d.lord)} – {signName(lang, pos.sign)}, {pos.house}{lang === 'en' ? 'th' : '-ம்'} {t(lang, 'house')}
                      {dig && <>, {pick(lang, DIGNITY_TEXT[dig])}</>}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        )
      })}
      <p className="hint">{en ? '▸ on a bhukti opens its Antara (pratyantar) dasa; ▸ on an antara opens Sookshma dasa.' : 'புத்தியின் அருகில் உள்ள ▸ அழுத்தினால் அந்தரம் (பிரத்யந்தர தசை) பலனுடன் வரும்; அந்தரத்தின் ▸ அழுத்தினால் அதன் விரிவான பலனும் சூட்சும தசையும் வரும். சாதகம் / கலவை / கவனம் = அந்த அந்தரம் புத்தி நாதனுக்கும் ஜாதகத்துக்கும் எப்படி அமைகிறது.'}</p>
      <p className="hint">{t(lang, 'palanNote')}</p>
    </section>
  )
}
