import { EXALTATION, OWN_SIGNS } from './tables.js'

// General (traditional) significations of each dasa / bhukti lord. These are broad
// tendencies shown for reference, not chart-specific predictions.
export const DASA_PALAN = {
  Sun: [
    'அரசு, அதிகாரம், தந்தை, புகழ், தலைமைப் பொறுப்பு தொடர்பான விஷயங்கள் முக்கியத்துவம் பெறும். தன்னம்பிக்கை உயரும். உஷ்ணம், கண், இதயம் தொடர்பான உடல்நலத்தில் கவனம் தேவை.',
    'Matters of government, authority, father, reputation and leadership come forward. Self-confidence rises. Take care of heat-related, eye and heart health.',
  ],
  Moon: [
    'மனம், தாய், பயணம், உணர்வுகள், பொதுமக்கள் தொடர்பு முக்கியம் பெறும். மன அமைதியும் குடும்ப சுகமும் கூடும். மனக் குழப்பம், சளி தொடர்பான உடல்நலத்தில் கவனம்.',
    'Mind, mother, travel, emotions and public dealings are highlighted. Peace of mind and family comfort can grow. Watch for mental unrest and cold-related health.',
  ],
  Mars: [
    'தைரியம், நிலம், வீடு, சகோதரர்கள், போட்டி, தொழில்நுட்பம் தொடர்பான விஷயங்கள் முன்னிலை பெறும். முயற்சியால் வெற்றி கிட்டும். கோபம், விபத்து, காயம் ஆகியவற்றில் எச்சரிக்கை.',
    'Courage, land and property, siblings, competition and technical work come forward. Effort brings success. Be careful with anger, accidents and injuries.',
  ],
  Rahu: [
    'திடீர் மாற்றங்கள், வெளிநாடு / வெளியூர் தொடர்பு, புதிய தொழில்நுட்பம், எதிர்பாராத லாபம் அல்லது குழப்பம். பொறுமையும் தெளிவான முடிவும் அவசியம்.',
    'Sudden changes, foreign or distant connections, new technology, unexpected gains or confusion. Patience and clear decisions are important.',
  ],
  Jupiter: [
    'கல்வி, ஞானம், குழந்தைகள், திருமணம், நிதி வளர்ச்சி, ஆன்மிகம் தொடர்பான நல்ல வாய்ப்புகள். பெரியோர், குருமார்களின் ஆதரவு கிடைக்கும்.',
    'Good opportunities in education, wisdom, children, marriage, financial growth and spirituality. Support from elders and teachers.',
  ],
  Saturn: [
    'உழைப்பு, பொறுப்பு, நீண்டகால முயற்சி, ஒழுக்கம் முக்கியம் பெறும். தாமதங்கள் இருந்தாலும் நிலையான பலன்கள் கிடைக்கும். மூட்டு, நரம்பு தொடர்பான உடல்நலத்தில் கவனம்.',
    'Hard work, responsibility, long-term effort and discipline are emphasised. Results may be delayed but are lasting. Take care of joints and nerves.',
  ],
  Mercury: [
    'கல்வி, வணிகம், பேச்சு, எழுத்து, கணக்கு, நண்பர்கள் தொடர்பான விஷயங்கள் சிறக்கும். அறிவுத்திறனும் வியாபார வாய்ப்புகளும் கூடும்.',
    'Education, trade, speech, writing, accounts and friendships do well. Intelligence and business opportunities increase.',
  ],
  Ketu: [
    'ஆன்மிகம், பற்றின்மை, ஆராய்ச்சி, திடீர் விலகல்கள் தொடர்பான காலம். உள்நோக்கிய சிந்தனை கூடும். தெளிவற்ற முடிவுகளைத் தவிர்க்கவும்.',
    'A period of spirituality, detachment, research and sudden separations. Inner reflection grows. Avoid unclear decisions.',
  ],
  Venus: [
    'திருமணம், அன்பு, கலை, வாகனம், வீட்டு வசதி, ஆடம்பரம் தொடர்பான நல்ல காலம். குடும்ப மகிழ்ச்சியும் பொருள் வசதியும் கூடும். செலவுக் கட்டுப்பாடு தேவை.',
    'A good time for marriage, love, arts, vehicles, home comforts and luxury. Family happiness and material comfort increase. Control spending.',
  ],
}

// Short theme of each lord, used for bhukti rows.
export const BHUKTI_THEME = {
  Sun: ['அதிகாரம், தந்தை, அரசு தொடர்பு', 'authority, father, government'],
  Moon: ['மனம், தாய், பயணம்', 'mind, mother, travel'],
  Mars: ['தைரியம், நிலம், சகோதரர்', 'courage, property, siblings'],
  Rahu: ['திடீர் மாற்றம், வெளிநாடு', 'sudden change, foreign links'],
  Jupiter: ['கல்வி, குழந்தைகள், நிதி வளர்ச்சி', 'education, children, growth'],
  Saturn: ['உழைப்பு, பொறுப்பு, தாமதம்', 'hard work, responsibility, delays'],
  Mercury: ['கல்வி, வணிகம், பேச்சு', 'learning, trade, communication'],
  Ketu: ['ஆன்மிகம், பற்றின்மை', 'spirituality, detachment'],
  Venus: ['திருமணம், கலை, வசதி', 'marriage, arts, comforts'],
}

/** 'exalted' | 'debilitated' | 'own' | null for a planet in a sign. */
export function dignity(planet, sign) {
  if (EXALTATION[planet] === sign) return 'exalted'
  if (EXALTATION[planet] != null && (EXALTATION[planet] + 6) % 12 === sign) return 'debilitated'
  if (OWN_SIGNS[planet]?.includes(sign)) return 'own'
  return null
}

export const DIGNITY_TEXT = {
  exalted: ['உச்சம் – பலன்கள் வலுவாக அமையும்', 'exalted – results tend to be strong'],
  own: ['ஆட்சி – பலன்கள் நிலையாக அமையும்', 'own sign – results tend to be steady'],
  debilitated: ['நீசம் – பலன்கள் குறைவாக / தாமதமாக அமையலாம்', 'debilitated – results may be weaker or delayed'],
}
