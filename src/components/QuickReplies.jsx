import { useState } from 'react'

// ⚡ விரைவு பதில்கள்: ready messages for AstroTalk / Astrolocal chats (greeting, asking for birth
// details, "checking your chart", closing, asking for a review) in Tamil and English – tap to copy,
// {name} becomes the client's name. Your own messages can be added; all kept on this device.
const KEY = 'astro.snippets.v1'
const BASE = [
  ['👋 வணக்கம்', 'வணக்கம் {name} 🙏 உங்கள் ஜாதகத்தைப் பார்த்து பதில் சொல்கிறேன். உங்கள் பிறந்த தேதி, நேரம் (AM/PM), பிறந்த ஊர் தெரிவியுங்கள்.', 'Namaste {name} 🙏 Please share your date of birth, exact time of birth (AM/PM) and place of birth so I can study your chart.'],
  ['⏳ பார்க்கிறேன்', 'நன்றி {name}. உங்கள் ஜாதகத்தைக் கணித்துக் கவனமாகப் பார்க்கிறேன் – ஒரு நிமிடம் தாருங்கள் 🙏', 'Thank you {name}. I am calculating and studying your chart carefully – please give me a minute 🙏'],
  ['❓ கேள்வி', '{name}, உங்கள் முக்கியமான கேள்வி என்ன? (திருமணம், வேலை, தொழில், ஆரோக்கியம், பணம்…) தெளிவாகச் சொன்னால் துல்லியமாகப் பதில் தர முடியும்.', '{name}, what is your main question? (marriage, job, business, health, money…) A clear question helps me give an accurate answer.'],
  ['🕐 நேரம் சரியா?', '{name}, பிறந்த நேரம் சரியானதா? (மருத்துவமனைச் சான்று / ஜாதகக் குறிப்பிலிருந்தா?) சில நிமிட வித்தியாசம் பலனை மாற்றும்.', '{name}, is the birth time exact (from a hospital record or horoscope)? A few minutes can change the reading.'],
  ['🙏 பரிகாரம்', 'சொன்ன பரிகாரங்களை நம்பிக்கையுடன் தொடர்ந்து செய்யுங்கள் {name}. பலன் படிப்படியாகத் தெரியும் 🙏', 'Please follow the remedies with faith and regularity, {name}. Results will show step by step 🙏'],
  ['✅ முடிவு', 'இவ்வளவுதான் {name}. நம்பிக்கையுடன் இருங்கள் – இறையருள் துணை நிற்கும் 🙏 மேலும் சந்தேகம் இருந்தால் எப்போது வேண்டுமானாலும் கேளுங்கள்.', 'That is all for now, {name}. Stay positive – God bless you 🙏 Feel free to reach out anytime with more questions.'],
  ['⭐ Review', 'என் பதில் உங்களுக்கு உதவியாக இருந்தால், ஒரு நல்ல rating / review கொடுத்தால் மகிழ்ச்சி {name} 🙏', 'If my guidance helped you, a kind rating and review would mean a lot, {name} 🙏'],
]
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } }

export default function QuickReplies({ name, notify }) {
  const [lang, setLang] = useState(() => localStorage.getItem('astro.snippets.lang') || 'ta')
  const [mine, setMine] = useState(load)
  const [draft, setDraft] = useState('')
  const first = (name || '').trim().split(/\s+/)[0] || ''
  const fill = (t) => t.replace(/\s?\{name\}/g, first ? ` ${first}` : '').replace(/^\s+/, '')
  const copy = (t) => navigator.clipboard?.writeText(fill(t)).then(() => notify?.('📋 நகலெடுக்கப்பட்டது – chat-ல் paste செய்யுங்கள்')).catch(() => {})
  const save = (v) => { setMine(v); try { localStorage.setItem(KEY, JSON.stringify(v)) } catch { /* full */ } }
  const setL = (l) => { setLang(l); localStorage.setItem('astro.snippets.lang', l) }
  return (
    <details className="qr birth-card consult-card">
      <summary><span aria-hidden="true">⚡</span> விரைவு பதில்கள் <small>– தொட்டால் copy</small></summary>
      <div className="qr-lang" role="group" aria-label="மொழி"><button type="button" className={lang === 'ta' ? 'on' : ''} onClick={() => setL('ta')}>தமிழ்</button><button type="button" className={lang === 'en' ? 'on' : ''} onClick={() => setL('en')}>English</button></div>
      <div className="qr-list">
        {BASE.map(([label, ta, en]) => <button key={label} type="button" onClick={() => copy(lang === 'ta' ? ta : en)} title={fill(lang === 'ta' ? ta : en)}><b>{label}</b><small>{fill(lang === 'ta' ? ta : en)}</small></button>)}
        {mine.map((t, i) => (
          <span key={t + i} className="qr-mine">
            <button type="button" onClick={() => copy(t)}><b>📝 என் பதில் {i + 1}</b><small>{fill(t)}</small></button>
            <button type="button" className="x" aria-label="நீக்கு" onClick={() => confirm('இந்தப் பதிலை நீக்கவா?') && save(mine.filter((_, j) => j !== i))}>×</button>
          </span>
        ))}
      </div>
      <div className="qr-add">
        <textarea rows={2} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="உங்கள் சொந்தப் பதிலைச் சேர்க்க – பெயர் வர வேண்டிய இடத்தில் {name} என்று எழுதுங்கள்" />
        <button type="button" disabled={!draft.trim()} onClick={() => { save([...mine, draft.trim()]); setDraft('') }}>+ சேர்</button>
      </div>
    </details>
  )
}
