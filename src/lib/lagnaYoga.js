// லக்னவாரியாக யோககாரகர், யோகமில்லாதவர், நல்ல பலன் தருபவர், ராஜயோகச் சேர்க்கை
// (பதிவேற்றிய "கிரகங்களின் அமர்வு பலன்கள்" PDF, மீண்டும் எழுதப்பட்டது; மாரக அதிபதி வேண்டுமென்றே விடப்பட்டது).
// raja: [planets, where] – where 'kt' = இருவரும் சேர்ந்து கேந்திர / திரிகோணத்தில், 'conj' = சேர்க்கை மட்டும், 'lagna' = லக்னத்தில், 'kt1' = தனியாக கேந்திர / திரிகோணத்தில்
export const LY_SOURCE = 'கிரகங்களின் அமர்வு பலன்கள் (பதிவேற்றிய PDF)'
export const LAGNA_YOGA = [
  { yk: ['Jupiter', 'Sun'], ny: ['Mercury', 'Venus', 'Saturn'], note: 'குரு 12-ம் அதிபதியும் என்பதால் பாவிகளுடன் சேர்ந்தால் தீய பலன்; ஆனால் சனியுடன் (9, 11 அதிபதிகள் இணைவு) சேர்ந்தால் விதிவிலக்கு.' },
  { yk: ['Sun', 'Saturn'], ny: ['Jupiter', 'Moon'], good: ['Mercury'], raja: [['Sun', 'Saturn'], 'kt'] },
  { yk: ['Venus'], ny: ['Sun', 'Mars', 'Jupiter'], good: ['Saturn', 'Jupiter'], raja: [['Saturn', 'Jupiter'], 'kt'] },
  { yk: ['Jupiter', 'Mars', 'Moon'], ny: ['Venus', 'Mercury'], good: ['Jupiter', 'Mars', 'Moon'], raja: [['Mars'], 'kt1'] },
  { yk: ['Sun', 'Jupiter', 'Mars'], ny: ['Mercury', 'Venus', 'Saturn'], note: 'சந்திரன் சேர்க்கையைப் பொறுத்து நல்ல பலன் தருவார்.', raja: [['Mars'], 'lagna'] },
  { yk: ['Venus'], ny: ['Mars', 'Moon', 'Jupiter'] },
  { yk: ['Saturn', 'Mercury'], ny: ['Sun', 'Mars', 'Jupiter'], good: ['Venus'], raja: [['Mercury', 'Moon'], 'kt'] },
  { yk: ['Jupiter', 'Moon'], ny: ['Mercury', 'Venus'], raja: [['Sun', 'Moon'], 'kt'] },
  { yk: ['Mercury', 'Mars', 'Sun'], ny: ['Venus'], raja: [['Mercury', 'Sun'], 'kt'] },
  { yk: ['Mercury', 'Venus'], ny: ['Moon', 'Jupiter', 'Mars'], raja: [['Saturn', 'Venus'], 'conj'] },
  { yk: ['Venus'], ny: ['Moon', 'Jupiter', 'Mars'], raja: [['Saturn', 'Venus'], 'conj'] },
  { yk: ['Mars', 'Jupiter'], ny: ['Saturn', 'Venus', 'Sun', 'Mercury'], raja: [['Jupiter', 'Mars'], 'conj'] },
]
const KT = [1, 4, 5, 7, 9, 10]

/** This chart's lagna entry plus whether its raja-yoga combination is formed. */
export function lagnaYoga(chart) {
  const asc = chart?.ascSign
  if (!Number.isInteger(asc) || !chart.positions) return null
  const e = LAGNA_YOGA[asc]
  const sign = (p) => chart.positions[p]?.sign
  const house = (p) => ((sign(p) - asc + 12) % 12) + 1
  let formed = null
  if (e.raja) {
    const [ps, where] = e.raja
    const together = ps.every((p) => sign(p) === sign(ps[0]))
    formed = where === 'conj' ? together
      : where === 'kt' ? together && KT.includes(house(ps[0]))
        : where === 'lagna' ? house(ps[0]) === 1
          : KT.includes(house(ps[0]))
  }
  return { ...e, formed, house }
}
