import { useId } from 'react'

const asset = (f) => `${import.meta.env.BASE_URL}${f}`

/** Agathiyar logo: the face from the user's Agathiya Maharishi picture, in a round frame. */
export function AgathiyarEmblem({ className = '' }) {
  return <img className={className} src={asset('agathiyar-logo.jpg')} alt="அகத்தியர்" width="256" height="256" decoding="async" />
}

/** The full Agathiya Maharishi picture. */
export function AgathiyarPortrait({ className = '' }) {
  return <img className={className} src={asset('agathiyar.jpg')} alt="அகத்திய மகரிஷி" width="540" height="908" decoding="async" />
}

/** Siva linga emblem: polished black granite lingam on its avudaiyar, with vibhuti, kumkum,
 *  bilva leaves and flowers. Soft lighting and a fine stone grain keep it natural. */
/** Siva (meditating), shown on the right of the home banner, opposite Agathiyar. */
export function ShivaPortrait({ className = '' }) {
  return <img className={className} src={asset('shiva.jpg')} alt="சிவபெருமான்" width="494" height="530" decoding="async" />
}

export function SivaLingaEmblem({ className = '', title = 'சிவலிங்கம்', dhara = false }) {
  const u = useId().replace(/:/g, '')
  const id = (n) => `${n}${u}`
  const url = (n) => `url(#${n}${u})`
  return (
    <svg className={className + (dhara ? ' has-dhara' : '')} viewBox={dhara ? '0 -44 160 164' : '0 0 160 120'} role="img" aria-label={dhara ? title + ' – தாரா அபிஷேகம்' : title}>
      <defs>
        <linearGradient id={id('lg')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0d0d10" /><stop offset=".28" stopColor="#3b3b44" /><stop offset=".4" stopColor="#5c5c68" />
          <stop offset=".55" stopColor="#25252c" /><stop offset="1" stopColor="#08080a" />
        </linearGradient>
        <linearGradient id={id('base')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#101013" /><stop offset=".35" stopColor="#45454f" /><stop offset=".5" stopColor="#2a2a31" /><stop offset="1" stopColor="#0b0b0d" />
        </linearGradient>
        <linearGradient id={id('top')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#55555f" /><stop offset="1" stopColor="#1a1a1f" />
        </linearGradient>
        <radialGradient id={id('glow')} cx="50%" cy="55%" r="50%">
          <stop offset="0" stopColor="#ffd98a" stopOpacity=".55" /><stop offset=".6" stopColor="#f2b544" stopOpacity=".18" /><stop offset="1" stopColor="#f2b544" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id('shine')} cx="35%" cy="25%" r="35%">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".55" /><stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id('leaf')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6fae3a" /><stop offset="1" stopColor="#2f6b1c" />
        </linearGradient>
        <filter id={id('grain')} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="7" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .09 0" result="g" />
          <feComposite in="g" in2="SourceGraphic" operator="in" result="gi" />
          <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="gi" /></feMerge>
        </filter>
        <filter id={id('soft')}><feGaussianBlur stdDeviation=".35" /></filter>
        {dhara && (
          <>
            <linearGradient id={id('cu')} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#5a2a0c" /><stop offset=".22" stopColor="#b5652a" /><stop offset=".42" stopColor="#f3c58a" />
              <stop offset=".6" stopColor="#c87638" /><stop offset="1" stopColor="#4a2008" />
            </linearGradient>
            <radialGradient id={id('drop')} cx="40%" cy="60%" r="65%">
              <stop offset="0" stopColor="#ffffff" /><stop offset=".35" stopColor="#cfefff" /><stop offset="1" stopColor="#5fb4e8" />
            </radialGradient>
          </>
        )}
      </defs>

      <ellipse cx="80" cy="66" rx="70" ry="52" fill={url('glow')} />
      <ellipse cx="78" cy="113" rx="58" ry="5" fill="#000" opacity=".45" />

      <g filter={url('grain')}>
        {/* steps of the peetam */}
        <rect x="26" y="101" width="104" height="11" rx="2.5" fill={url('base')} />
        <rect x="33" y="92" width="90" height="10" rx="2" fill={url('base')} />
        {/* avudaiyar: round pedestal with the spout (gomukhi) to the right */}
        <path d="M30 80 C30 72 52 68 78 68 C104 68 120 71 128 74 L150 76 C154 76.5 155 79 152 81.5 L132 86 C124 90 104 93 78 93 C52 93 30 89 30 80 Z" fill={url('base')} />
        <path d="M30 80 C30 72 52 68 78 68 C104 68 120 71 128 74 L150 76 C154 76.5 155 79 152 81.5 L148 82 C140 80 132 79.5 128 79 C118 76 100 75 78 75 C54 75 36 77 30 80 Z" fill={url('top')} opacity=".9" />
        <path d="M134 77.5 L150 78.2" stroke="#0a0a0c" strokeWidth="1.6" strokeLinecap="round" />
        {/* lingam (bana) */}
        <path d="M58 76 V40 C58 18 98 18 98 40 V76 C98 80 58 80 58 76 Z" fill={url('lg')} />
      </g>
      <path d="M58 76 V40 C58 18 98 18 98 40 V76 C98 80 58 80 58 76 Z" fill={url('shine')} />
      <path d="M66 30 C67 26 72 23 76 22.5" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="1.6" strokeLinecap="round" filter={url('soft')} />

      {/* vibhuti (three lines) and kumkum, slightly uneven like real ash */}
      <g filter={url('soft')}>
        <path d="M61.5 41.5 C70 40.2 86 40.2 94.5 41.5" stroke="#f4efe6" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <path d="M61 47 C70 45.8 86 45.8 95 47" stroke="#f4efe6" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <path d="M61.5 52.5 C70 51.4 86 51.4 94.5 52.5" stroke="#efe9de" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      </g>
      <ellipse cx="78" cy="46.6" rx="2.6" ry="3.1" fill="#b3121a" />
      <ellipse cx="77.4" cy="45.6" rx=".8" ry="1" fill="#ff6a5c" opacity=".7" />


      {dhara && (
        <g className="dhara" aria-hidden="true">
          {/* dhara patra: copper pot hanging on chains above the lingam */}
          <g stroke="#c98a45" strokeWidth=".9" opacity=".85">
            <path d="M64 -44 L69.5 -27" strokeDasharray="1.6 1.1" />
            <path d="M92 -44 L86.5 -27" strokeDasharray="1.6 1.1" />
            <path d="M78 -44 V-29" strokeDasharray="1.6 1.1" />
          </g>
          <path d="M68.5 -27 C63.5 -23 62.5 -15 69 -11 C73.5 -8.6 82.5 -8.6 87 -11 C93.5 -15 92.5 -23 87.5 -27 Z" fill={url('cu')} />
          <ellipse cx="78" cy="-27.2" rx="10.4" ry="2.3" fill="#7a3b12" />
          <ellipse cx="78" cy="-27.6" rx="9.2" ry="1.5" fill="#e9b072" opacity=".75" />
          <path d="M67.5 -20 C70 -18.6 86 -18.6 88.5 -20" stroke="#ffe2b0" strokeOpacity=".45" strokeWidth=".8" fill="none" />
          <path d="M68.8 -23 C68 -18 69.5 -14.5 72 -12.6" stroke="#fff" strokeOpacity=".35" strokeWidth="1.2" strokeLinecap="round" fill="none" />
          <path d="M76.4 -9.4 H79.6 L78.7 -5.6 H77.3 Z" fill="#8a4518" />
          {/* drops: form at the spout, fall, and splash on the head of the lingam */}
          {[0, 1, 2].map((i) => (
            <path key={i} className={`dh-drop dh-d${i}`} d="M78 -5.2 C79.3 -3.2 80.2 -1.8 80.2 -.6 A2.2 2.2 0 0 1 75.8 -.6 C75.8 -1.8 76.7 -3.2 78 -5.2 Z" fill={url('drop')} />
          ))}
          {[0, 1, 2].map((i) => (
            <g key={i} className={`dh-splash dh-s${i}`}>
              <ellipse cx="78" cy="24.6" rx="6" ry="1.4" fill="none" stroke="#bfe6ff" strokeWidth=".8" />
              <circle cx="72.5" cy="22.4" r=".75" fill="#d9f2ff" /><circle cx="83.5" cy="22.2" r=".75" fill="#d9f2ff" />
              <circle cx="75" cy="20.8" r=".55" fill="#d9f2ff" /><circle cx="81" cy="20.6" r=".55" fill="#d9f2ff" />
            </g>
          ))}
          {/* the wet sheen and thin streams running down the stone */}
          <path d="M60.5 38 C61 30 66 25.4 72 24.2" className="dh-wet" stroke="#bfe6ff" strokeWidth="1" fill="none" strokeLinecap="round" />
          <path d="M95.5 38 C95 30 90 25.4 84 24.2" className="dh-wet" stroke="#bfe6ff" strokeWidth="1" fill="none" strokeLinecap="round" />
          <path d="M61.2 34 V74" className="dh-run" stroke="#cfeeff" strokeWidth=".9" fill="none" strokeLinecap="round" />
          <path d="M94.8 36 V74" className="dh-run dh-run2" stroke="#cfeeff" strokeWidth=".9" fill="none" strokeLinecap="round" />
        </g>
      )}

      {/* bilva leaves (three-leaf) and flowers at the foot */}
      <g transform="translate(44 74) rotate(-18)">
        <path d="M0 0 C-4 -7 -2 -13 0 -15 C2 -13 4 -7 0 0 Z" fill={url('leaf')} />
        <path d="M0 0 C-8 -3 -12 -8 -12 -11 C-9 -11 -4 -8 0 0 Z" fill={url('leaf')} />
        <path d="M0 0 C8 -3 12 -8 12 -11 C9 -11 4 -8 0 0 Z" fill={url('leaf')} />
      </g>
      <g transform="translate(110 75) rotate(16)">
        <path d="M0 0 C-4 -7 -2 -13 0 -15 C2 -13 4 -7 0 0 Z" fill={url('leaf')} />
        <path d="M0 0 C-8 -3 -12 -8 -12 -11 C-9 -11 -4 -8 0 0 Z" fill={url('leaf')} />
        <path d="M0 0 C8 -3 12 -8 12 -11 C9 -11 4 -8 0 0 Z" fill={url('leaf')} />
      </g>
      {[[52, 79, '#f3a521'], [64, 80.5, '#e8682a'], [92, 80.5, '#f3a521'], [104, 79, '#e8682a'], [78, 81.5, '#f6c343']].map(([x, y, c]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="3.6" fill={c} />
          <circle cx={x - 1} cy={y - 1} r="1.4" fill="#fff4c8" opacity=".55" />
        </g>
      ))}
    </svg>
  )
}

/** உ (Pillaiyar suzhi), the Siva linga and "அண்ணாமலையார் துணை", stacked in the centre. */
export function Thunai({ className = '' }) {
  return (
    <div className={className}>
      <span className="suzhi" aria-label="பிள்ளையார் சுழி">உ</span>
      <SivaLingaEmblem className="thunai-linga" dhara />
      <span className="thunai-text">அண்ணாமலையார் துணை</span>
    </div>
  )
}
