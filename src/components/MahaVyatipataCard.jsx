import { useEffect, useState } from 'react'
import { names, nakshatras } from '../lib/astro.js'
import { MV_ABOUT, MV_BIRTH, MV_NOTE, MV_REMEDIES, nextMahaVyatipata, tithiName } from '../lib/mahaVyatipata.js'
import { TAMIL_MONTHS } from '../lib/tables.js'

// 🔱 மகா வியதீபாதம் – the next Margazhi Vyatipata with its times, and what to do on it.
const Z = 'Asia/Kolkata'
const DAY = new Intl.DateTimeFormat('ta-IN', { timeZone: Z, day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' })
const SHORT = new Intl.DateTimeFormat('ta-IN', { timeZone: Z, day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true })
const TIME = new Intl.DateTimeFormat('ta-IN', { timeZone: Z, hour: 'numeric', minute: '2-digit', hour12: true })

export function VyatipataBirth() {
  return (
    <div className="mv-birth">
      <p><b>குணநலன்கள்:</b> {MV_BIRTH.good}</p>
      <p><b>வாழ்க்கைச் சவால்கள்:</b></p><ul>{MV_BIRTH.tests.map((t) => <li key={t}>{t}</li>)}</ul>
      <p><b>கர்மப் பின்னணி:</b></p><ul>{MV_BIRTH.karma.map((t) => <li key={t}>{t}</li>)}</ul>
      <p><b>பரிகாரம்:</b> மார்கழி மகா வியதீபாத நாளில் கீழ்க்கண்டவற்றைச் செய்யலாம் (பஞ்சாங்கம் டேப்பில் தேதி, நேரம் உள்ளது):</p>
      <ul>{MV_REMEDIES.map(([h, t]) => <li key={h}><b>{h}:</b> {t}</li>)}</ul>
      <p className="muted">{MV_NOTE}</p>
    </div>
  )
}

export default function MahaVyatipataCard() {
  const [list, setList] = useState(null)
  useEffect(() => { let live = true; nextMahaVyatipata(new Date(Date.now() - 2 * 864e5)).then((l) => live && setList(l)).catch(() => live && setList([])); return () => { live = false } }, [])
  return (
    <section className="birth-card mv" id="maha-vyatipata" aria-label="மகா வியதீபாதம்">
      <h2 className="birth-title"><span aria-hidden="true">🔱</span> மகா வியதீபாதம் <small>மார்கழி · முன்னோர் வழிபாடு</small></h2>
      {!list ? <p className="muted">கணக்கிடுகிறது…</p> : list.length === 0 ? <p className="muted">அடுத்த ஓராண்டில் இல்லை.</p> : list.map((e) => (
        <div key={e.start} className={`mv-day${Date.parse(e.end) < Date.now() ? ' past' : ''}`}>
          <b className="mv-date">{DAY.format(new Date(`${e.day}T06:30:00Z`))}{e.tamilMonth != null && e.tamilDay ? ` · ${TAMIL_MONTHS[e.tamilMonth][0]} ${e.tamilDay}` : ''}</b>
          <p>⏱ வியதீபாத யோகம்: <b>{SHORT.format(new Date(e.start))}</b> முதல் <b>{SHORT.format(new Date(e.end))}</b> வரை</p>
          <p>🌙 காலை {tithiName(e.tithi)}{e.tithiEnd && ` ${TIME.format(new Date(e.tithiEnd))} வரை, பிறகு ${tithiName((e.tithi + 1) % 30)}`} · {nakshatras[e.star]} நட்சத்திரம்{e.starEnd && ` (${TIME.format(new Date(e.starEnd))} வரை)`}</p>
          <p>✨ யோகி: {names[e.yogi]} ({e.yogiStar}) · அவயோகி: {names[e.avayogi]} (அவயோக நட்சத்திரம் {e.avayogiStar})</p>
        </div>
      ))}
      {list?.some((e, i) => i > 0 && Date.parse(e.start) - Date.parse(list[i - 1].start) < 40 * 864e5) && <p className="hint">இந்த மார்கழியில் வியதீபாத யோகம் இரண்டு முறை வருகிறது – உங்கள் பஞ்சாங்க வழக்கப்படி நாளைத் தேர்வு செய்யுங்கள்.</p>}
      <ul className="mv-about">{MV_ABOUT.map((t) => <li key={t}>{t}</li>)}</ul>
      <details className="mv-more"><summary>🛕 பரிகாரங்கள் & வழிபாடு</summary><ul>{MV_REMEDIES.map(([h, t]) => <li key={h}><b>{h}:</b> {t}</li>)}</ul></details>
      <details className="mv-more"><summary>👤 வியதீபாத யோகத்தில் பிறந்தவர்கள்</summary><VyatipataBirth /></details>
      <p className="muted">{MV_NOTE}</p>
    </section>
  )
}
