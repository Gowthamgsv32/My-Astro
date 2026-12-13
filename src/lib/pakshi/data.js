// பஞ்சபட்சி சாஸ்திரம் (சரசுவதி மகால் நூல்) – data only. "பக்." = the book's printed page.
// Bird index (பூர்வபட்ச எழுத்து வரிசை): 0 வல்லூறு, 1 ஆந்தை, 2 காகம், 3 கோழி, 4 மயில்.
// Activity letters: U ஊண், N நடை, A அரசு, T துயில், S சாவு. Mode: P = பூர்வபட்சம் (வளர்பிறை), A = அமரபட்சம் (தேய்பிறை); D பகல், N இரவு.

export const BIRDS = ['வல்லூறு', 'ஆந்தை', 'காகம்', 'கோழி', 'மயில்']
export const BIRD_ICON = ['🦅', '🦉', '🐦', '🐓', '🦚']
export const ACT_NAME = { U: 'ஊண்', N: 'நடை', A: 'அரசு', T: 'துயில்', S: 'சாவு' }
export const ACT_ICON = { U: '🍚', N: '🚶', A: '👑', T: '😴', S: '💀' }
export const ACT_MEANING = {
  A: 'அரசு – ஆட்சி; ஐந்து தொழில்களில் மிக வலுவானது. முக்கிய காரியம், மேலதிகாரியைச் சந்திப்பது, புதிய தொடக்கம் – மிக நல்லது.',
  U: 'ஊண் – உண்ணுதல்; வலுவானது, நல்லது. அரசுக்கு அடுத்த நல்ல நேரம்.',
  N: 'நடை – நடத்தல்; மத்திமம். சாதாரண வேலைகள், பயணம் தொடர்பானவை.',
  T: 'துயில் – உறக்கம்; வலு குறைவு. முக்கிய காரியங்களைத் தவிர்க்கவும்.',
  S: 'சாவு – மிக வலு குறைவு. புதிய காரியம் தொடங்க வேண்டாம்; ஓய்வு, வழிபாடு மட்டும்.',
}
export const GRADE_NAME = { U: 'உத்தமம்', M: 'மத்திமம்', A: 'அதமம்' }
export const PAKSHA_NAME = { P: 'பூர்வபட்சம் (வளர்பிறை)', A: 'அமரபட்சம் (தேய்பிறை)' }

/** Each bird's own order of activities through the five jaamams (பக். 12). */
export const SEQ = { PD: 'UNATS', PN: 'UASNT', AD: 'USTAN', AN: 'UTNSA' }
/** Step from one bird to the next (in பூர்வ index) along a jaamam row (பக். 15, 23, 31; verified with the vakya tables). */
export const STEP = { PD: 1, PN: -1, AD: -2, AN: -1 }
/** அதிகாரப் பட்சி – the bird that eats (ஊண்) in the first jaamam, by weekday 0 = ஞாயிறு (பக். 11, 23, 29–30). */
export const RULER = { PD: [0, 1, 0, 1, 2, 3, 4], PN: [2, 3, 2, 3, 4, 0, 1], AD: [3, 4, 3, 2, 1, 0, 4], AN: [0, 3, 0, 1, 2, 4, 3] }
/** சூக்கும அந்தரம்: minutes of each sub-activity in a 2 h 24 min (6 நாழிகை) jaamam (பக். 59, 132). */
export const DUR = {
  PD: { U: 30, N: 36, A: 48, T: 18, S: 12 },
  PN: { U: 30, A: 24, S: 36, N: 30, T: 24 },
  AD: { U: 48, N: 36, A: 18, T: 12, S: 30 },
  AN: { U: 42, N: 42, A: 18, T: 18, S: 24 },
}
/** படுபட்சி – the bird that is "dead" for the whole day and night of each weekday (பக். 13, 30–31). */
export const PADU = { P: [1, 2, 3, 4, 0, 1, 0], A: [2, 1, 0, 4, 3, 4, 3] }
/** நட்சத்திரப் பட்சி: star groups 0–4, 5–10, 11–15, 16–20, 21–26 (பக். 43–44, 130–131). The bird of the birth paksha is kept for life. */
export const STAR_GROUP_BIRD = { P: [0, 1, 2, 3, 4], A: [4, 3, 2, 1, 0] }
export const starGroup = (n) => (n <= 4 ? 0 : n <= 10 ? 1 : n <= 15 ? 2 : n <= 20 ? 3 : 4)
/** அட்சரப் பட்சி – by the vowel of the name's first letter: அ, இ, உ, எ, ஒ groups (பக். 9–10, 69). */
export const VOWEL_BIRD = { P: [0, 1, 2, 3, 4], A: [3, 0, 1, 4, 2] }
/** நட்பு (friends); the other two are பகை (பக். 61–63, 137–138). */
export const FRIENDS = {
  P: [[4, 1], [0, 2], [1, 3], [4, 2], [0, 3]],
  A: [[4, 2], [2, 3], [0, 1], [4, 1], [0, 3]],
}
/** திசைப் பட்சி (பக். 64, 136). */
export const DIRECTION = {
  P: ['கிழக்கு', 'தெற்கு', 'மேற்கு, வடமேற்கு', 'வடக்கு, வடகிழக்கு', 'நடு (மேல் / கீழ்)'],
  A: ['கிழக்கு', 'வடக்கு', 'தெற்கு', 'நடு', 'மேற்கு'],
}
/** திதிப் பட்சி – tithi 1–15 of the paksha: (n−1) % 5 → bird (பக். 60, 135). */
export const TITHI_BIRD = { P: [0, 1, 2, 3, 4], A: [4, 3, 2, 1, 0] }
/** ராசிப் பட்சி, by sign 0 = மேஷம் (பக். 61, 136). */
export const RASI_BIRD = { P: [0, 3, 1, 1, 0, 1, 3, 0, 2, 4, 4, 2], A: [3, 0, 1, 4, 2, 2, 0, 3, 1, 2, 1, 0] }
/** உடல் பட்சி – the parts of the body each bird stands for; care for that part when its bird is low (பக். 68, 142). */
export const BODY = {
  P: ['கழுத்து, இடுப்புப் பகுதி, பாதத்தின் மேற்புறம்', 'வாய், அடிவயிறு, கணுக்கால்', 'மூக்கு, வயிறு', 'நெற்றி, மார்பு', 'தலைமுடி, தோள், இடுப்பின் கீழ்ப் பகுதி'],
  A: ['தலை முதல் கழுத்து வரை', 'தோள், இரு கைகள்', 'மார்பு, இடை', 'முதுகு', 'இடுப்புக்குக் கீழ் – தொடை, முழங்கால், கால்'],
}
/** நிறம் (பூர்வபட்சக் கண்ணாடி, பக். 71). */
export const COLOUR = ['மஞ்சள்', 'வெள்ளை', 'சிவப்பு', 'பச்சை', 'கருமை']
/** பட்சியின் பலம் (பக். 65–67, 140–141): base strength of the bird in its அரசு; each lower activity −0.1. */
export const BIRD_POWER = { P: [0.875, 0.75, 1, 0.625, 0.5625], A: [0.875, 0.625, 1, 0.75, 0.5625] }
/** Activity rank for strength: சாவு 0 < துயில் 1 < நடை 2 < ஊண் 3 < அரசு 4 (பக். 65, 133). */
export const ACT_RANK = { S: 0, T: 1, N: 2, U: 3, A: 4 }

/**
 * சூக்குமத் தொழில் கண்ணாடி – the book's உத்தமம் (U) / மத்திமம் (M) / அதமம் (A) for every sub-period:
 * [mode][bird][weekday group] = five jaamams, each five sub-periods in the book's row order.
 * Groups – பூர்வம்: ஞா-செவ், தி-புத, வியா, வெள், சனி; அமரம்: ஞா-செவ், தி-சனி, புத, வியா, வெள்.
 * (பக். 73–122 பூர்வம், 145–194 அமரம். பக். 121 is a misprint in the book – a copy of the காகம் table – so its
 * grades are taken from the same activity pattern in the other tables.)
 */
export const GROUP = { P: [0, 1, 0, 1, 2, 3, 4], A: [0, 1, 0, 2, 3, 4, 1] }
export const GRADES = {
  PD: [
    ['MMMAA MUAAM UAAAM AAAAU AMAAA', 'AMAMA UMMAA MUAAM UAAMM AAAAM', 'AAMAM AMAAA UMMAA MUAAM UAAMA', 'UAAMM AAAAM AMAAM UMUAA MMAAM', 'MMAAM UAAMM AAAAM AMAMA UMMAA'], // வல்லூறு: book p.73,75,77,79,81
    ['MUAAM UAAMM AAAAM AMAMA UAMAA', 'UMMAA MUAAM UAAMA AAAAM AMAMA', 'AAAMA UAMAA AUAAM UAAAM AAAAU', 'AAAAM AAAMA UMMAA MMAAM UAAMM', 'UAAMM AAAAM AAAMA UMUAA MMAAM'], // ஆந்தை: book p.83,85,87,89,91
    ['UAAMM AAMAA AMAMM UAMAA AUAAM', 'MUAAM UAAMM AAMAM AMAMA UMMAA', 'UMMAA MUAAM UAAMM AAAAM AMAMA', 'AAAMA UAMAA MUAAM UAAMM AAAAM', 'AAAAM AAAMA UMMAA MMAAM UAAMM'], // காகம்: book p.93,95,97,99,101
    ['AAAAM AAAMA UMMAA MUAAM UAAMM', 'UAAMM AAAAM AAAMA UMMAA MMAAM', 'MMAAM UAAMA AAAAM AAAMA UMMAA', 'UMMAA MMAAM UAAMM AAAAM AAAMA', 'AAAMA UMMAA MMAAM UAAMM AAAAM'], // கோழி: book p.103,105,107,109,111
    ['AMAMA UMMAA MUAAM UAAMA AAMMU', 'AAAAM AMAMA UMMAA MUAAM UAAMA', 'UAAMM AAAAM AAAMA UMMAA MUAAM', 'MUAAM UAAMM AAAAM AAAMA UMMAA', 'UMMAA MUAAM UAAMM AAAAM AMAMA'], // மயில்: book p.113,115,117,119,121
  ],
  PN: [
    ['AAAAM MAAMA AAMAA UUAAA UAAAU', 'MAAMA AAMAA UUAAA UAAAU AAAAM', 'AAMAA UUAAA UAAAU AAAAM MAAMA', 'UUAAA UAAAU AAAAM MAAMA AAMAA', 'UAAAU AAAAM MAAMA AAMAA UUAAA'], // வல்லூறு: book p.74,76,78,80,82
    ['UAAAU AAAAM MAAMA AAMAA UUAAA', 'AAAAM MAAMA AAMAA UUAAA UAAAU', 'MAAMA AAMAA UUAAA UAAAU AAAAM', 'AAMAA UUAAA UAAAU AAAAM MAAMA', 'UUAAA UAAAU AAAAM MAAMA AAMAA'], // ஆந்தை: book p.84,86,88,90,92
    ['UUAAA UAAAU AAAAM MAAMA AAMAA', 'UAAAU AAAAM MAAMA AAMAA UUAAA', 'AAAAM MAAMA AAMAA UUAAA UAAAU', 'MAAMA AAMAA UUAAA UAAAU AAAAM', 'AAMAA UUAAA UAAAU AAAAM MAAMA'], // காகம்: book p.94,96,98,100,102
    ['AAMAA UUAAA UAAAU AAAAM MAAMA', 'UUAAA UAAAU AAAAM MAAMA AAMAM', 'UAAAU AAAAM MAAMA AAMAA UUAAA', 'AAAAM MAAMA AAMAA UUAAA UAAAU', 'MAAMA AAMAA UUAAA UAAAU AAAAM'], // கோழி: book p.104,106,108,110,112
    ['MAAMA AAMAA UUAAU UAAAU AAAAM', 'AAMAA UUAAA UAAAU AAAAM MAAMA', 'UUAAA UAAAU AAAAM MAAMA AAMAA', 'UAAAU AAAAM MAAMA AAMAA UUAAA', 'AAAAU MAAMA AAMAA UUAAA UAAAU'], // மயில்: book p.114,116,118,120,122
  ],
  AD: [
    ['MMAAM UAAUM AAMAM AMAAA UAAAA', 'AMAAA UAMAA MAAAM UAAUM AAMAA', 'AAMAA AMAAA UAMAA MAAAM UAAUM', 'UAAAA MAAAM UAAUM AAMAA AMAAA', 'UAAUA AAMAA AMAAA UAAAA MAAAA'], // வல்லூறு: book p.185,187,189,191,193
    ['AAMAA AMAAA UMUAA MMAAA UAAUM', 'MAAAM UAAUM AAMAA AMAAA UAUAA', 'UAUAA MAAAM UAAUA AAAAA AMAAA', 'UAAUA AAMAA AMAAM UAUAA MAAAM', 'AMAAA UAUAA MAAAM UAAUA AAMAA'], // ஆந்தை: book p.155,157,159,161,163
    ['UAMAA MMAAM UAAUA AAMAA AMAAA', 'AAMAA AMAAA UMMAA MMAAM UAAUA', 'UAAUA AAMAA AMAAA UMMAA MMAAA', 'AMAAA UMMAA MMAAM UAAUA AAMAA', 'MMAAM UAAUM AAMAA AMAAA UMMAA'], // காகம்: book p.175,177,179,181,183
    ['UAAMA AAMAA AMAAA UMMAA MMAAM', 'UMUAA MMAAA UAAUM AAMAA AMAAA', 'AMAAA UMUAA MMAAM UAAMA AAMAA', 'MMAAA UAAMA AAMAA AMAAA UMUAA', 'AAMAA AMAAA UMUAA MMAAM UAAMA'], // கோழி: book p.145,147,149,151,153
    ['AMAAA UAUAA MMAAM UAAMA AAMAA', 'UAAUA AAMAA AMAAA UAUAA MAAAM', 'MAAAM UAAUA AAMAA AMAAA UMUAA', 'AAMAA AMAAA UAUMA MAAAM UAAUA', 'UAUAA MAAAM UAAUA AAMAA AMAAA'], // மயில்: book p.165,167,169,171,173
  ],
  AN: [
    ['UAAAM AAAMA MAMMA AMAAA UUAMA', 'AMAAA UUAMA UAAAM AAAMA MAMMA', 'AAAMA MAMAA AMAAA UUAMA UAAAM', 'MAMAA AMAAA UUAAA UAAAM AAAMA', 'UUAMA UAAAM AAAMA MAMMA AMAAA'], // வல்லூறு: book p.186,188,190,192,194
    ['UMAMA UAAAU AAAMA MAMMA AMAAA', 'MAMAA AMAAA UUAAA UAAAU AAAMA', 'UAAAU AAAMM MAMAA AMAAA UUAAA', 'AAAMA MAAAA AMAAA UUAAA UAAAU', 'AMAAA UMAAA UAAAU AAAAA MAMAA'], // ஆந்தை: book p.156,158,160,162,164
    ['AMAAA UUAMA UAMAM AAAMA MAMAA', 'AAAMA MAMAA AMAAA UUAAA UAMAM', 'UUAAA UAMAM AAAMA MAMAA AMAAA', 'UAAAM AAAMA MAMAA AMAAA UUAAA', 'MAMAA AMAAA UUAAA UAAAM AAAMA'], // காகம்: book p.176,178,180,182,184
    ['MAMMA AMAAA UMAAA UAMAU AAAMA', 'UAAAU AAAMA MAMMA AMAAA UMAAA', 'AMAAA UMAAA UAAAU AAAMA MAMAA', 'UAAAA UAAAU AAAMA MAMAA AMAAA', 'AAAMA MAMAA AMAAA UMAAA UAMAU'], // கோழி: book p.146,148,150,152,154
    ['AAAMA MAMMA AMAAA UUAMA UAAAU', 'UUAAA UAAAU AAAMM MAMAA AMMAA', 'MAAAA AMAAA UUAAA UAAAU AMAAA', 'AMAAA UUAAA UAAAU AAAMA MAMAA', 'UAAAU AAAMA MAMAA AMAAA UUAAA'], // மயில்: book p.166,168,170,172,174
  ],
}

/** Book rules shown with the tables (page in the book). */
export const PP_RULES = [
  [71, 'உத்தமம் – மிக நல்லது; மத்திமம் – சாதாரணம்; அதமம் – பயன்படாது, தீய விளைவு தரும்.'],
  [71, 'அரசு ஜாமத்தில் வரும் உத்தம சூக்குமம், ஊண் ஜாமத்தில் வரும் உத்தம சூக்குமத்தைவிட நல்லது.'],
  [71, 'எப்போதும் அரசில் அரசு, ஊணில் அரசு, அரசில் ஊண், ஊணில் ஊண் – இவையே உத்தமம்.'],
  [71, 'பகைப் பட்சியின் அரசு / ஊண் சூக்குமம் மத்திம பலனே தரும். நடை – மத்திமம்.'],
  [72, 'நடை, துயில், சாவு ஜாமங்களில் வரும் உத்தம நேரங்கள், அரசு / ஊண் ஜாமங்களின் உத்தம நேரங்களைவிடத் தாழ்ந்தவையே.'],
  [44, 'நட்சத்திரப் பட்சியே எல்லாவற்றிற்கும்; பிறந்த பட்சத்தின் பட்சி வாழ்நாள் முழுவதும் மாறாது.'],
  [69, 'நட்சத்திரம் தெரியாதவருக்குப் பெயரின் முதல் எழுத்தின் உயிர் ஒலியால் பட்சி காணலாம்.'],
  [45, 'தன் பட்சி அரசு / ஊணில் இருக்கும்போது, எதிராளி பட்சி தாழ்ந்த தொழிலில் இருந்தால் காரியம் வெற்றி.'],
  [13, 'அதிகாரப் பட்சி (முதல் ஜாமத்தில் ஊண் செய்யும் பட்சி) அன்று எந்தத் தொழில் செய்தாலும் வலுவானது; அதனுடன் அரசு சேர்ந்தால் உச்ச வலு.'],
  [13, 'படுபட்சி – அந்தக் கிழமை முழுவதும் (60 நாழிகை) அந்தப் பட்சிக்கு மரண நாள்; முக்கிய காரியங்களைத் தவிர்க்கவும்.'],
  [64, 'அரசு / ஊணில் உள்ள தன் பட்சியின் திசை நோக்கிச் செல்லலாம், அமரலாம்.'],
  [45, 'இவை பிறருக்குத் தீங்கு இல்லாத நல்ல காரியங்களுக்கு மட்டுமே பயன்படுத்த வேண்டும்.'],
]
/** இருவருக்கும் ஒரே பட்சியானால் யார் வெல்வார் (பக். 63 பூர்வம், 138–139 அமரம்). */
export const SAME_BIRD = {
  P: { U: 'வயதில் மூத்தவர் வெல்வார்', N: 'வயதில் இளையவர் வெல்வார்', A: 'தோற்றப் பொலிவு உள்ளவர் வெல்வார்', T: 'உயரமானவர் வெல்வார்', S: 'இருவருக்கும் வெற்றி இல்லை' },
  A: { U: 'வயதில் மூத்தவர் வெல்வார்', N: 'உயரமானவர் வெல்வார்', A: 'வயதில் இளையவர் வெல்வார்', T: 'குள்ளமானவர் வெல்வார்', S: 'வெற்றி தோல்வி இல்லை (சமம்)' },
}
