import { useState } from 'react'
import { currentPeriod } from '../lib/dasa.js'
import { fmtDate, pick, planetName, signName, t } from '../lib/i18n.js'
import { BHUKTI_THEME, DASA_PALAN, DIGNITY_TEXT, dignity } from '../lib/palan.js'

/** Vimshottari mahadasa / bhukti tables (one collapsible panel per mahadasa) with palan. */
export default function DasaSection({ chart, lang }) {
  const dasa = chart.dasa
  const now = currentPeriod(dasa)
  const [open, setOpen] = useState(() => new Set([now?.dasa ?? dasa?.dasas[0]?.lord]))
  if (!dasa) return null

  const toggle = (lord) => setOpen((s) => {
    const next = new Set(s)
    if (next.has(lord)) next.delete(lord)
    else next.add(lord)
    return next
  })
  const nowMs = Date.now()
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
                      return (
                        <tr key={b.lord} className={cur ? 'current' : ''}>
                          <td>{planetName(lang, d.lord)}</td>
                          <td>{planetName(lang, b.lord)}{cur && <em className="badge">{t(lang, 'current')}</em>}</td>
                          <td>{fmtDate(b.start, chart)}</td>
                          <td>{fmtDate(b.end, chart)}</td>
                          <td className="theme">{pick(lang, BHUKTI_THEME[b.lord])}</td>
                        </tr>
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
      <p className="hint">{t(lang, 'palanNote')}</p>
    </section>
  )
}
