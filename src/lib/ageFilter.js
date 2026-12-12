// வயதுக்கு ஏற்ற பலன்: hide transit results that do not suit the person's age
// (a 4-year-old has no marriage, job or loan questions; a 70-year-old no school change).
// Each topic is a pattern and the age range it suits; a line is shown only when every
// topic it mentions suits the age. Lines that already speak to several ages
// ("இளையவருக்கு…, வயதானவருக்கு…") and lines about relatives are always kept.

export const AGE_STAGES = [
  { id: 'child', max: 12, label: 'குழந்தைப் பருவம்', hint: 'படிப்பு, ஆரோக்கியம், குடும்ப இடமாற்றம், பெற்றோர் பற்றிய பலன்கள்' },
  { id: 'teen', max: 17, label: 'பள்ளிப் பருவம்', hint: 'படிப்பு, தேர்வு, நண்பர்கள், ஆரோக்கியம், குடும்பம் பற்றிய பலன்கள்' },
  { id: 'young', max: 25, label: 'இளமைப் பருவம்', hint: 'மேற்படிப்பு, வேலை, காதல் / திருமணம், பயணம் பற்றிய பலன்கள்' },
  { id: 'adult', max: 59, label: 'குடும்பப் பருவம்', hint: 'தொழில், குடும்பம், குழந்தைகள், சொத்து, ஆரோக்கியம் பற்றிய பலன்கள்' },
  { id: 'senior', max: 200, label: 'மூத்தோர் பருவம்', hint: 'ஆரோக்கியம், பிள்ளைகள் / பேரன் பேத்தி, ஆன்மீகம், சொத்து பற்றிய பலன்கள்' },
]
export const ageStage = (age) => (age == null || age < 0 ? null : AGE_STAGES.find((s) => age <= s.max))

// Always kept: lines that name the ages themselves, or speak of relatives / others.
const KEEP = /வயதினருக்கு|வயதானவருக்கு|இளையவருக்கு|உறவில்|உறவினர்|சகோதர|தாய்மாமன்|மாமன்|சித்தப்பா|சித்தி|அத்தை|பெரியம்மா|தந்தை|தாயார்|தாத்தா|பாட்டி/
// …but not when the line is about the person's own spouse or becoming a parent.
const NOT_KEEP = /தந்தையாகும்|தாயாகும்|மனைவி|கணவ|மாமியார்|மாமனார்/

// [pattern, min age, max age] or [pattern, [[min, max], …]]. Every matching topic must allow the age.
const TOPICS = [
  // marriage, spouse, in-laws
  [/திருமண|மனைவி|கணவ|தம்பதி|தாம்பத்திய|மாமியார்|மாமனார்|மணவாழ்க்கை|மண வாழ்க்கை|மெட்டி|வரன்|நிச்சயதார்த்த|இல்லற/, 21, 200],
  // the person's own children: having them / their affairs
  [/குழந்தை உருவா|குழந்தை உண்டா|குழந்தை பாக்கிய|குழந்தைப் பேறு|புத்திர|கர்ப்பம் தரி|வளைகாப்பு|தந்தையாகும்|தாயாகும்|இரண்டாவது குழந்தை|மூன்றாவது குழந்தை|வம்ச விருத்தி|இரட்டைக் குழந்தை/, 21, 55],
  // lines about "the children" read as about the native while still a child; hidden only for 18–22
  [/குழந்தைகள|குழந்தைகளு|குழந்தைகளி|குழந்தை பற்றிய|குழந்தைக்கு|பிள்ளைகளு|பிள்ளைகளி/, [[0, 17], [23, 200]]],
  [/மகனு|மகளு|மகன் |மகள் |மருமக/, 25, 200],
  [/பேரன்|பேத்தி/, 45, 200],
  // the person's own wedding (spouse lines stay for elders)
  [/திருமணம் அமை|திருமணம் கைகூ|திருமணத் தடை|திருமண தடை|திருமண முயற்சி|திருமணமாகாத|இரண்டாம் திருமண|ஜாதகருக்கு திருமண/, 18, 59],
  // the children's wedding, job, income – for parents of grown-up children
  [/குழந்தைகளின் திருமண|குழந்தைகளுக்கு திருமண|பிள்ளைகளின் திருமண|குழந்தைகளின் மணவாழ்|குழந்தைகளுக்கு வருமான|குழந்தைகளின் வருமான|குழந்தைகளுக்கு பதவி|குழந்தைகளின் வேலை|குழந்தைகளுக்கு வேலை/, 40, 200],
  // love
  [/காதல்/, 15, 55],
  // work, money matters, business
  [/தொழில்|உத்தியோக|உத்திரயாக|பதவி|ஊதிய|சம்பள|மேலதிகாரி|இன்டர்வியூ|interview|Interview|வேலை கிடை|வேலை மாற|வேலை பற்றி|வேலை இல்லா|வேலையாட்கள்|வேலைக்குச் செல்|பணியிட|office|Office|கூட்டாளி|வியாபார/, 18, 200],
  [/கடன்|லோன்|loan|Loan|ஜாமீன்|சீட்டு|வட்டி|Deposit|deposit|முதலீடு|Share|share|Trust|trust|வருமான வரி|தொழில் வரி|IT விசாரணை|LIC|Insurance|insurance|gratuity|பத்திரப்பதிவு|கமிஷன்|வாடகை வருமான|Accounts|வங்கியில் புதிய கணக்கு|வரவு செலவு/, 18, 200],
  [/பென்ஷன்|pension|ஓய்வு|VRS|முதுமைக்கு/, 45, 200],
  // property and vehicles as the buyer
  [/வீடு வாங்க|இடம் வாங்க|சொத்து வாங்க|(?<!மருத்துவ)மனை(?!வி)|இரண்டாவது சொத்து|வாகனம் வாங்க|வாகனம், இயந்திரம்|இருசக்கர வாகன|ஆபரணம் வாங்க|நகைக் கடன்|பட்டுப் புடவை/, 18, 200],
  // habits
  [/மதுப் பழக்கம்|மதுபான|போதை|புகை/, 16, 200],
  // studies
  [/பள்ளி|பாடத்திட்ட|ஆசிரியர் மாற|ஆசிரியர் மாறு|tuition/, 4, 24],
  [/கல்லூரி|மேற்கல்வி|மேற்படிப்பு|PhD|ஆராய்ச்சிக் கல்வி|Arrears|arrears|degree|பட்டப்படிப்பு/, 16, 45],
  [/பருவமடை/, 8, 16],
  // public life, leadership
  [/அரசியல்|தலைமைப் பொறுப்பு|தலைமை தாங்கு|சங்கம், சமுதாய|விருப்ப ஓய்வு/, 18, 200],
  // age-of-life worries
  [/ஆயுள் பற்றிய|ஆயுள் பயம்|மரணபயம்|மரண பயம்|நரைமுடி|முதுமை/, 40, 200],
  [/அழகுபடுத்து|facial|மீசை|தாடி/, 14, 200],
]

/** Does this line suit the age? (unknown age → always yes) */
export function suitsAge(text, age) {
  if (age == null || age < 0 || !text) return true
  if (KEEP.test(text) && !NOT_KEEP.test(text)) return true
  const ok = (min, max) => Array.isArray(min) ? min.some(([a, b]) => age >= a && age <= b) : age >= min && age <= max
  return TOPICS.every(([re, min, max]) => !re.test(text) || ok(min, max))
}

/** Split a list into the lines that suit the age and the number hidden. `get` reads the text of an item. */
export function byAge(list, age, get = (x) => x) {
  if (!list) return { shown: list, hidden: 0 }
  const shown = list.filter((x) => suitsAge(get(x), age))
  return { shown, hidden: list.length - shown.length }
}

// Headlines worded for the age (Tamil only). Index = house from Lagna; keys = planets.
const YOUNG_HOUSE = [null,
  'தன்னைப் பற்றி – இடமாற்றம், பயணம், ஆரோக்கியம்', 'குடும்பம், பேச்சு, கண் / பல், அடிப்படைக் கல்வி', 'இளைய சகோதரம், நண்பர்கள், இசை / விளையாட்டு, தைரியம்',
  'வீடு மாற்றம், தாயார், படிப்பு', 'படிப்பு, அறிவு, குலதெய்வம், விளையாட்டு / கலை ஆர்வம்', 'ஆரோக்கியம், உணவுப் பழக்கம், போட்டி / எதிரி',
  'நண்பர்கள், வெளியூர் / வெளிநாட்டுத் தொடர்பு, பிரிந்தவர் சேர்வது', 'ஆரோக்கியம், விபத்து கவனம், தேவையற்ற பயம்', 'தந்தை, ஆன்மீகப் பயணம், உயர்கல்வி எண்ணம்',
  'தந்தையின் தொழில் மாற்றம், பொறுப்பு, குடும்பத்தில் ஒரு காரியம்', 'நண்பர்கள், விருப்பங்கள் நிறைவேறுதல், தேர்வில் வெற்றி', 'வெளியூர் / வெளிநாடு, செலவு, தூக்கம், மருத்துவம்']
const YOUNG_PLANET = {
  Sun: 'தந்தை, கண், தலை / வயிறு ஆரோக்கியம், குலதெய்வம்', Moon: 'இடமாற்றம், தாயார், உணவுப் பழக்கம், ஜலதோஷம்',
  Mars: 'சகோதரம், விளையாட்டு / உடற்பயிற்சி, சிறு காயம் கவனம், பல்', Mercury: 'படிப்பு, பள்ளி மாற்றம், புத்தகங்கள், நண்பர்கள், phone',
  Jupiter: 'படிப்பு, ஆசிரியர், ஆன்மீகம், வயிறு ஆரோக்கியம்', Venus: 'கலை / நடனம், அழகிய பொருட்கள், கண் / பல், குடும்ப மகிழ்ச்சி',
  Saturn: 'பொறுமை, கால் வலி, தனிமை விருப்பம், தானம்', Rahu: 'இடமாற்றம், தேவையற்ற பயம், அரிப்பு / வயிறு, புதிய மொழி',
  Ketu: 'ஆன்மீகம், விரதம், பல் / முடி, தலைசுற்றல்',
}
const SENIOR_PLANET = {
  Sun: 'கண், தலை / இருதய ஆரோக்கியம், அரசு காரியம், கௌரவம்', Mercury: 'பத்திரம், வங்கி, phone, உடன்பிறந்தோர் / நண்பர்கள்',
  Mars: 'பிள்ளைகளின் திருமணம், சொத்து, சகோதரம் – விபத்து கவனம்', Jupiter: 'பிள்ளைகள் / பேரன் பேத்தி, ஆன்மீகம், நகை / deposit',
  Venus: 'குடும்ப சுபகாரியம், வருமானம், வாழ்க்கைத் துணையின் ஆரோக்கியம்', Saturn: 'ஆரோக்கியம், கால் வலி, தானம், கடமைகளை முடித்தல்',
}
const SENIOR_HOUSE = { 3: 'உடன்பிறந்தோர், ஆவணம் / பத்திரம், காது-மூக்கு-தொண்டை, மனத் தைரியம்', 6: 'ஆரோக்கியம், உணவுப் பழக்கம், கடன், வழக்கு', 9: 'ஆன்மீகப் பயணம், குருமார்கள் ஆசி, பூர்வ புண்ணியம்', 5: 'பிள்ளைகள், பேரன் பேத்தி, குலதெய்வம், பூர்வீகம்', 7: 'வாழ்க்கைத் துணை, பிள்ளைகளின் திருமணம், வெளிநாடு', 10: 'பிள்ளைகளின் தொழில், பொறுப்புகள், குடும்பத்தில் ஒரு கர்மம்' }

/** [ta, en] headline for a house or a planet, worded for the age. */
export function headlineFor(base, age, { house, planet }) {
  if (age == null || age < 0) return base
  let ta = null
  if (age <= 17) ta = house ? YOUNG_HOUSE[house] : YOUNG_PLANET[planet]
  else if (age >= 60) ta = house ? SENIOR_HOUSE[house] : SENIOR_PLANET[planet]
  return ta ? [ta, base[1]] : base
}
