import { goSection } from '../lib/nav.js'

// 🧭 எதை எப்படிப் பயன்படுத்துவது: the customer's question → the 2–3 sections to open, in order,
// plus a short everyday consultation path. Keeps the many sections usable without remembering them.
const SEC = {
  'sec-quick': 'முதல் பார்வை', 'sec-dasa': 'தசா புத்தி', 'sec-qbank': 'கேள்வி வங்கி', 'sec-nadimar': 'திருமண நாடி', 'sec-bhava': 'பாவ காரகத்துவம்',
  'sec-nakw': 'நட்சத்திர வழிகாட்டி', 'sec-solve': 'பிரச்சனை → தீர்வு', 'sec-health': 'ஆரோக்கியம்', 'sec-cal': '90 நாள் நாள்காட்டி', 'sec-remedy': 'எளிய பரிகாரம்',
  'sec-rx': 'பரிகார சீட்டு', 'sec-gochara': 'கோச்சாரம்', 'sec-varsha': 'வருஷ பலன்', 'sec-dosha': 'தோஷம்', 'sec-temple': 'கோவில் வழிகாட்டி', 'sec-karma': 'கர்மா',
  'sec-num': 'எண் கணிதம்', 'sec-all': 'முழு பலன்', 'sec-suya': 'சுய பலன்',
}
export const GUIDE = [
  ['🆕', 'புதிய வாடிக்கையாளர் – முதல் 10 நிமிடம்', ['sec-quick', 'sec-dasa'], 'குணம் 3–4 சொல்லி, கடந்த கால நிகழ்வுடன் தசையை ஒப்பிட்டு நம்பிக்கை பெறுங்கள்'],
  ['💍', 'திருமணம் எப்போது / எப்படிப்பட்ட துணை', ['sec-qbank', 'sec-nadimar', 'sec-dasa'], 'கேள்வி வங்கியில் "திருமணம்" தேடுங்கள்; பொருத்தம் என்றால் மேலே "பொருத்தம்" tab'],
  ['💼', 'வேலை / தொழில்', ['sec-qbank', 'sec-bhava', 'sec-nakw'], 'கேள்வி வங்கியில் "வேலை" அல்லது "தொழில்"; நட்சத்திரத்துக்கு ஏற்ற துறைகள் நட்சத்திர வழிகாட்டியில்'],
  ['💰', 'பணம், கடன், நஷ்டம்', ['sec-qbank', 'sec-solve', 'sec-dasa'], '"கடன்" / "பணம்" தேடி, நல்ல காலம் எப்போது என்று தேதியுடன் சொல்லுங்கள்'],
  ['🩺', 'உடல்நலம்', ['sec-health', 'sec-dasa'], 'பயமுறுத்தாமல் "கவனம் தேவை" என்று சொல்லி, மருத்துவரை அணுகச் சொல்லுங்கள்'],
  ['📆', 'இந்த வருடம் / இந்த மாதம் எப்படி', ['sec-cal', 'sec-gochara', 'sec-varsha'], '90 நாள் நாள்காட்டியில் நல்ல / கவன நாட்கள் தேதியுடன் உள்ளன'],
  ['⚠️', 'பிரச்சனை – ஏன் இப்படி நடக்கிறது?', ['sec-solve', 'sec-karma', 'sec-dosha'], 'காரணம் ஒரு வரி, தீர்வு ஒரு வரி'],
  ['🙏', 'பரிகாரம், கோவில்', ['sec-remedy', 'sec-temple', 'sec-rx'], 'கடைசியில் பரிகார சீட்டை WhatsApp-ல் அனுப்புங்கள்'],
  ['🔢', 'பெயர், அதிர்ஷ்ட எண்', ['sec-num'], 'குழந்தைப் பெயர் / பெயர் → நட்சத்திரம்: மேலே "பெயர்" tab'],
]

export default function UsageGuide({ chart }) {
  const can = !!chart
  return (
    <details className="ug" open={!localStorage.getItem('astro.ug.seen')} onToggle={(e) => { if (!e.currentTarget.open) localStorage.setItem('astro.ug.seen', '1') }}>
      <summary>🧭 எதை எப்படிப் பயன்படுத்துவது? <small>வாடிக்கையாளர் கேட்டது → எதைத் திறப்பது</small></summary>
      <ol className="ug-flow">
        <li><b>தினசரி வழி:</b> பிறப்பு விவரம் → ஜாதகம் → <b>முதல் பார்வை</b> → <b>தசா புத்தி</b> → கேள்விக்கு <b>கேள்வி வங்கி</b> → <b>பரிகார சீட்டு</b>.</li>
        <li>எந்தப் பகுதி எங்கே என்று தெரியவில்லை என்றால் மேலே 🔍 தேடலில் பெயரை type செய்யுங்கள்.</li>
        <li>மற்ற பகுதிகள் ஆழமாகப் படிக்க மட்டும் – எல்லாவற்றையும் ஒவ்வொரு முறையும் திறக்க வேண்டியதில்லை.</li>
      </ol>
      <div className="ug-grid">
        {GUIDE.map(([ic, q, secs, tip]) => (
          <div key={q} className="ug-item">
            <b>{ic} {q}</b>
            <div className="ug-steps">{secs.map((s, i) => can
              ? <button key={s} type="button" onClick={() => goSection(s)}>{i + 1}. {SEC[s]}</button>
              : <span key={s}>{i + 1}. {SEC[s]}</span>)}</div>
            <small>{tip}</small>
          </div>
        ))}
      </div>
    </details>
  )
}
