// அஷ்டகூட (36 குண) பொருத்தம் – வட இந்திய முறை (Guna Milan).
// Tables (Yoni 14×14, Vashya, Graha Maitri) follow the MIT-licensed twinsky-engine, which checked them
// against AstroSage on 20 pairs; Varna, Tara, Gana, Bhakoot, Nadi follow the MIT dashaflow rules.
// Copyright (c) the twinsky-engine and dashaflow authors, MIT License. Tamil text written afresh.

const SPAN = 360 / 27
// 0 குதிரை 1 யானை 2 ஆடு 3 பாம்பு 4 நாய் 5 பூனை 6 எலி 7 பசு 8 எருமை 9 புலி 10 மான் 11 குரங்கு 12 கீரி 13 சிங்கம்
export const YONI_TA = ['குதிரை', 'யானை', 'ஆடு', 'பாம்பு', 'நாய்', 'பூனை', 'எலி', 'பசு', 'எருமை', 'புலி', 'மான்', 'குரங்கு', 'கீரி', 'சிங்கம்']
const NAK_YONI = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1]
const YONI = [
  [4, 2, 3, 2, 2, 3, 3, 2, 0, 1, 3, 2, 2, 1], [2, 4, 3, 2, 2, 3, 2, 3, 3, 1, 3, 2, 2, 0],
  [3, 3, 4, 2, 2, 3, 2, 3, 3, 1, 3, 0, 2, 1], [2, 2, 2, 4, 2, 1, 1, 2, 2, 2, 2, 1, 0, 2],
  [2, 2, 2, 2, 4, 1, 1, 2, 2, 2, 0, 2, 2, 2], [3, 3, 3, 1, 1, 4, 0, 3, 3, 2, 3, 2, 2, 2],
  [3, 2, 2, 1, 1, 0, 4, 3, 3, 2, 3, 2, 1, 2], [2, 3, 3, 2, 2, 3, 3, 4, 3, 0, 3, 2, 2, 1],
  [0, 3, 3, 2, 2, 3, 3, 3, 4, 1, 3, 2, 2, 1], [1, 1, 1, 2, 2, 2, 2, 0, 1, 4, 1, 2, 2, 3],
  [3, 3, 3, 2, 0, 3, 3, 3, 3, 1, 4, 2, 2, 1], [2, 2, 0, 1, 2, 2, 2, 2, 2, 2, 2, 4, 2, 2],
  [2, 2, 2, 0, 2, 2, 1, 2, 2, 2, 2, 2, 4, 2], [1, 0, 1, 2, 2, 2, 2, 1, 1, 3, 1, 2, 2, 4],
]
// வச்யம்: 0 நாற்கால் 1 மனிதர் 2 நீர் 3 காட்டு விலங்கு 4 பூச்சி
export const VASHYA_TA = ['நாற்கால்', 'மனிதர்', 'நீர்வாழ்', 'காட்டு விலங்கு', 'பூச்சி']
const VASHYA = [[2, 1, 1, 0, 1], [1, 2, 0.5, 0, 1], [1, 0.5, 2, 1, 1], [0, 0, 1, 2, 0], [1, 0, 1, 0, 2]]
const vashyaOf = (lon) => {
  const s = Math.floor(lon / 30), half = lon % 30 >= 15
  return [0, 0, 1, 2, 3, 1, 1, 4, half ? 0 : 1, half ? 2 : 0, 1, 2][s]
}
const LORD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter']
const NAT = { // [நட்பு, சமம்]; மற்றவை பகை
  Sun: [['Moon', 'Mars', 'Jupiter'], ['Mercury']], Moon: [['Sun', 'Mercury'], ['Mars', 'Jupiter', 'Venus', 'Saturn']],
  Mars: [['Sun', 'Moon', 'Jupiter'], ['Venus', 'Saturn']], Mercury: [['Sun', 'Venus'], ['Mars', 'Jupiter', 'Saturn']],
  Jupiter: [['Sun', 'Moon', 'Mars'], ['Saturn']], Venus: [['Mercury', 'Saturn'], ['Mars', 'Jupiter']], Saturn: [['Mercury', 'Venus'], ['Jupiter']],
}
const rel = (a, b) => (a === b || NAT[a][0].includes(b) ? 'f' : NAT[a][1].includes(b) ? 'n' : 'e')
const MAITRI = { ff: 5, fn: 4, nn: 3, ef: 1, en: 0.5, ee: 0 }
// வர்ணம்: 1 பிராமணர் (கடகம், விருச்சிகம், மீனம்) 2 க்ஷத்திரியர் 3 வைசியர் 4 சூத்திரர்
const VARNA = [2, 3, 4, 1, 2, 3, 4, 1, 2, 3, 4, 1]
const GANA = 'dmrmdmddrrmmdrdrdrrmmdrrmmd' // d தேவ m மனுஷ r ராக்ஷஸ
const NADI = 'amxxmaamxxmaamxxmaamxxmaamx' // a ஆதி m மத்ய x அந்த்ய

export const KOOTA = [
  ['varna', 'வர்ணம்', 1, 'குணம், மனப் பக்குவம்'], ['vashya', 'வச்யம்', 2, 'ஒருவரை ஒருவர் ஈர்க்கும் / அடங்கும் தன்மை'],
  ['tara', 'தாரை', 3, 'ஆரோக்கியம், நல்வாழ்வு'], ['yoni', 'யோனி', 4, 'இல்லற இணக்கம்'],
  ['maitri', 'கிரக மைத்ரி', 5, 'மன ஒற்றுமை, நட்பு'], ['gana', 'கணம்', 6, 'சுபாவ ஒற்றுமை'],
  ['bhakoot', 'பகூட் (ராசி)', 7, 'குடும்ப வளம், செல்வம்'], ['nadi', 'நாடி', 8, 'உடல் நலம், சந்ததி'],
]

/** boy / girl: { nakshatra 0–26, pada 0–3, rasi 0–11, moon? (sidereal longitude) } */
export function ashtakoota(boy, girl) {
  const lon = (p) => p.moon ?? p.nakshatra * SPAN + (p.pada + 0.5) * (SPAN / 4)
  const bl = lon(boy), gl = lon(girl)
  const bs = Math.floor(bl / 30), gs = Math.floor(gl / 30), bn = boy.nakshatra, gn = girl.nakshatra
  const ga = GANA[bn], gg = GANA[gn]
  const gana = ga === gg ? 6 : ga === 'd' && gg === 'm' ? 6 : ga === 'm' && gg === 'd' ? 5 : ga === 'r' && gg === 'd' ? 1 : 0
  const tf = (x) => ([2, 4, 6].includes(((x % 9) + 9) % 9) ? 0 : 1.5)
  const d = ((gs - bs + 12) % 12) + 1
  const s = {
    varna: VARNA[bs] <= VARNA[gs] ? 1 : 0,
    vashya: VASHYA[vashyaOf(gl)][vashyaOf(bl)],
    tara: tf(gn - bn) + tf(bn - gn),
    yoni: YONI[NAK_YONI[gn]][NAK_YONI[bn]],
    maitri: MAITRI[[rel(LORD[bs], LORD[gs]), rel(LORD[gs], LORD[bs])].sort().join('')],
    gana,
    bhakoot: [1, 7, 3, 11, 4, 10].includes(d) ? 7 : 0,
    nadi: NADI[bn] !== NADI[gn] ? 8 : 0,
  }
  const total = Object.values(s).reduce((a, b) => a + b, 0)
  const verdict = total >= 28 ? ['good', 'மிக நல்ல பொருத்தம்'] : total >= 18 ? ['average', 'ஏற்கத்தக்க பொருத்தம் (18-க்கு மேல்)'] : ['bad', 'பொருத்தம் குறைவு (18-க்குக் கீழ்)']
  const notes = []
  if (!s.nadi) notes.push('நாடி தோஷம் (இருவரும் ஒரே நாடி) – வட இந்திய முறையில் முக்கியமாகக் கருதப்படுகிறது; ஒரே நட்சத்திரம் வெவ்வேறு பாதம் / ஒரே ராசி அதிபதி என்றால் சிலர் விலக்கு தருவர்.')
  if (!s.bhakoot) notes.push(`பகூட் தோஷம் (ராசி ${Math.min(d, 14 - d)}/${Math.max(d, 14 - d) % 12 || 12}) – இரு ராசி அதிபதிகளும் ஒன்றாகவோ நண்பர்களாகவோ இருந்தால் தோஷம் குறையும்.`)
  if (!gana) notes.push('கண தோஷம் – குணத்தில் வேறுபாடு; கிரக மைத்ரி நன்றாக இருந்தால் குறையும்.')
  return { s, total, verdict, notes, yoni: [NAK_YONI[bn], NAK_YONI[gn]], vashya: [vashyaOf(bl), vashyaOf(gl)] }
}
