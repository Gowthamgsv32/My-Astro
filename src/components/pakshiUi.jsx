// Small shared pieces of the பஞ்சபட்சி tab.
import { ACT_ICON, ACT_NAME, BIRDS, BIRD_ICON, GRADE_NAME } from '../lib/pakshi/data.js'

export const WD = ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி']
export const REL = { self: 'தானே', friend: 'நட்பு', enemy: 'பகை' }
export const pg = (p) => <span className="pp-page">பக். {p}</span>
export const Bird = ({ b, small }) => <span className={`pp-bird${small ? ' sm' : ''}`}><i>{BIRD_ICON[b]}</i>{BIRDS[b]}</span>
export const Act = ({ a }) => <span className={`pp-act a-${a}`}>{ACT_ICON[a]} {ACT_NAME[a]}</span>
export const Grade = ({ g }) => <span className={`pp-grade g-${g}`}>{GRADE_NAME[g]}</span>
export const Rel = ({ r }) => (r && r !== 'self' ? <em className={`pp-rel r-${r}`}>{REL[r]}</em> : null)
