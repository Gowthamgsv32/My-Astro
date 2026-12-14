import { useEffect, useMemo, useState } from 'react'
import { tithiSpans } from '../lib/astro.js'
import { ATG_NAME, ATG_RAHU_KETU, ATG_TRAITS, ETS_NAME, ETS_NOTES, TEMPLE_ALT, VT_NAME, VT_RULES, VT_TABLE, etsFor, vidhiTithi, vtSource } from '../lib/vidhiTithi.js'
import { signName } from '../lib/i18n.js'
import { karmaAnalysis } from '../lib/karma.js'

const pg = (p) => <span className="page">(பக். {p})</span>

/** “விதியை வெல்லும் திதி” – palan, வாழ்வியல் + கோயில் பரிகாரம் for the birth tithi, the next worship days and the full 28-tithi table. */
export default function VidhiTithiCard({ chart }) {
  const row = vidhiTithi(chart)
  const zone = chart.timeZone || 'Asia/Kolkata'
  const [next, setNext] = useState(null)
  const target = row?.worshipIndex
  const { rk, vakra } = useMemo(() => {
    const signs = karmaAnalysis(chart)?.soonya?.signs || []
    const inS = (p) => signs.includes(chart.positions?.[p]?.sign)
    return { rk: ['Rahu', 'Ketu'].filter(inS), vakra: ['Saturn', 'Mars'].filter((p) => inS(p) && chart.positions?.[p]?.retro) }
  }, [chart])
  const ets = row ? etsFor(row.index) : []
  useEffect(() => {
    if (target == null) return undefined
    let live = true
    tithiSpans(target, new Date(), 62).then((l) => live && setNext(l)).catch(() => live && setNext([]))
    return () => { live = false }
  }, [target])
  const fmt = useMemo(() => {
    const D = new Intl.DateTimeFormat('ta-IN', { timeZone: zone, day: 'numeric', month: 'short', year: 'numeric', weekday: 'short' })
    const H = new Intl.DateTimeFormat('ta-IN', { timeZone: zone, hour: 'numeric', minute: '2-digit', hour12: true })
    return { d: (iso) => D.format(new Date(iso)), t: (iso) => H.format(new Date(iso)) }
  }, [zone])

  return (
    <div className="vt">
      <div className="vt-head">
        <span className="vt-om">🙏</span>
        <div>
          <h3>{VT_NAME} – உங்கள் திதிக்கு</h3>
          <small>திதி சூன்யம் உள்ள ராசி – நீங்கள் அதிகம் ஆசைப்படும் விஷயம். வாழ்வியல் பரிகாரமும் கோயில் வழிபாடும் செய்தால் தோல்வி வெற்றியாக மாறும் {pg(4)}</small>
        </div>
      </div>

      {!row ? (
        <p className="vt-none">பிறந்த திதி அமாவாசை / பௌர்ணமி – இந்த அட்டவணையில் இவற்றுக்குத் தனிப் பரிகாரம் இல்லை {pg(13)}.</p>
      ) : (
        <>
          <div className="vt-birth">
            <span className={row.index < 15 ? 'vt-paksha wax' : 'vt-paksha wane'}>{row.index < 15 ? '🌔 வளர்பிறை' : '🌘 தேய்பிறை'}</span>
            <b>{row.label.split(' ')[1]}</b> திதியில் பிறந்தவர்
          </div>

          {row.palan.length > 0 && (
            <div className="vt-palan">
              <h4>திதி சூன்யப் பலன் (சரிபார்க்கவும்)</h4>
              <ul>{row.palan.map(([p, l]) => <li key={l}>{l} {pg(p)}</li>)}</ul>
            </div>
          )}

          {ATG_TRAITS[row.index] !== undefined && (
            <div className="vt-palan vt-atg">
              <h4>குணநலன் / சவால்கள் – அட்டவணைத் தொகுப்பின்படி</h4>
              <p>{ATG_TRAITS[row.index] || 'இந்தத் திதிக்கு அட்டவணைத் தொகுப்பில் தனிப் பலன் குறிப்பிடப்படவில்லை.'}</p>
              <small className="vt-src">{ATG_NAME}</small>
            </div>
          )}

          {ets.map((e) => (
            <div key={e.sign} className="vt-palan vt-ets">
              <h4>சூனிய ராசி {signName('ta', e.sign)} ({e.sign + 1}-ஆம் பாவம்) – ஈசன் மைய PDF-ன்படி</h4>
              <p>{e.effects}</p>
              <p><b>வாழ்வியல் பரிகாரம்:</b> {e.life}</p>
              <small className="vt-src">{ETS_NAME}, பக். {e.page}</small>
            </div>
          ))}

          {vakra.length > 0 && <p className="vt-good">✨ திதி சூன்ய ராசியில் வக்ர {vakra.map((p) => (p === 'Saturn' ? 'சனி' : 'செவ்வாய்')).join(', ')} உள்ளது – {ETS_NOTES[0][0]} <span className="page">({ETS_NAME}, பக். 1)</span></p>}

          {rk.length > 0 && <p className="vt-good">✨ திதி சூன்ய ராசியில் {rk.map((p) => (p === 'Rahu' ? 'ராகு' : 'கேது')).join(', ')} உள்ளது – {ATG_RAHU_KETU}</p>}

          <div className="vt-pair">
            <div className="vt-box life">
              <div className="vt-ico">🤝</div>
              <h4>வாழ்வியல் பரிகாரம்</h4>
              <p>{row.life}</p>
              <small>சம்பாதிக்கத் தொடங்கிய வயதிலிருந்தே, தொடர்ந்து செய்ய வேண்டும்.</small>
            </div>
            <div className="vt-box temple">
              <div className="vt-ico">🛕</div>
              <h4>கோயில் பரிகாரம்</h4>
              <p className="vt-temple">{row.temple}</p>
              {TEMPLE_ALT[row.index] && <small className="vt-diff">{TEMPLE_ALT[row.index][0]}: {TEMPLE_ALT[row.index][1]}</small>}
              <p>செல்ல வேண்டிய நாள்: <b>{row.worshipLabel}</b> திதி</p>
              {next == null && <small className="muted">அடுத்த நாட்கள் கணக்கிடுகிறது…</small>}
              {next?.length > 0 && (
                <ul className="vt-dates">
                  {next.slice(0, 2).map((s) => (
                    <li key={s.start}><b>{fmt.d(s.start)}</b> <small>{fmt.t(s.start)} முதல் {fmt.d(s.end) === fmt.d(s.start) ? '' : fmt.d(s.end) + ' '}{fmt.t(s.end)} வரை</small></li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <p className="vt-src">{vtSource(row.page)}</p>
        </>
      )}

      <details className="vt-all">
        <summary>28 திதிகளுக்கான வாழ்வியல் & கோயில் பரிகார அட்டவணை {pg('13–16')}</summary>
        <div className="vt-scroll">
          <table className="vt-table">
            <thead><tr><th>#</th><th>திதி பெயர்</th><th>வாழ்வியல் பரிகாரம்</th><th>கோயில் பரிகாரம்</th></tr></thead>
            <tbody>
              {VT_TABLE.map((r, n) => (
                <tr key={r.index} className={`${r.index < 15 ? 'wax' : 'wane'}${row?.index === r.index ? ' me' : ''}`}>
                  <td className="vt-n">{n + 1}</td>
                  <td><b>{r.label}</b>{row?.index === r.index && <span className="vt-you">நீங்கள்</span>}</td>
                  <td data-k="வாழ்வியல்">{r.life}</td>
                  <td data-k="கோயில்"><b>{r.temple}</b><small>{r.worshipLabel} திதியில்</small>{TEMPLE_ALT[r.index] && <small className="vt-diff">{TEMPLE_ALT[r.index][0]}: {TEMPLE_ALT[r.index][1]}</small>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <details className="vt-all">
        <summary>{VT_NAME} – அடிப்படை விதிகள் ({VT_RULES.length})</summary>
        <ul>{VT_RULES.map(([t, p]) => <li key={t}>{t} {pg(p)}</li>)}<li>{ATG_RAHU_KETU} <span className="page">({ATG_NAME}, பக். 4)</span></li>{ETS_NOTES.map(([t, p]) => <li key={t}>{t} <span className="page">({ETS_NAME}, பக். {p})</span></li>)}</ul>
      </details>
    </div>
  )
}
