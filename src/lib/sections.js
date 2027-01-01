// Result sections of a horoscope: [id, [Tamil, English], shown-for-chart, icon path, short note].
export const SECTIONS = [
  ['sec-quick', ['முதல் பார்வை பலன்', 'Quick Reading'], () => true, 'M13 2L4 14h7l-1 8 9-12h-7z', 'வாடிக்கையாளரிடம் முதலில் சொல்ல'],
  ['sec-solve', ['பிரச்சனை → தீர்வு', 'Problem → Solution'], (c) => Number.isInteger(c.ascSign), 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z', 'காரணம், நல்ல காலம், 3 அடுக்கு தீர்வு'],
  ['sec-all', ['முழு பலன் – ஒரே இடத்தில்', 'All Palan'], (c) => Number.isInteger(c.ascSign) && !!c.panchang, 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', 'கோச்சாரம், முடக்கு, திதி சூன்யம், திருமணம், உறவுகள் – எல்லாம் சேர்ந்து'],
  ['sec-common', ['பொதுப் புள்ளிகள்', 'Common Points'], (c) => Number.isInteger(c.ascSign), 'M4 6h16M4 12h10M4 18h6M18 14l2 2 4-4', 'எல்லாப் பலனிலும் திரும்ப வரும் தலைப்பு, எத்தனை முறை, எங்கே'],
  ['sec-golden', ['நெத்தியடி பலன்கள்', 'Golden Points'], (c) => Number.isInteger(c.ascSign), 'M12 2l3 6 6 1-4.5 4.4 1 6.6L12 17l-5.5 3 1-6.6L3 9l6-1z', 'கிரக நிலைக்கு நேரடி பலன், வருட கிரக கோச்சாரம்'],
  ['sec-suya', ['சுய பலன் & பரிகாரம்', 'Self Palan & Remedies'], (c) => Number.isInteger(c.ascSign), 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5', 'தசா புத்தி, கிரக பாவ, கோசார, லக்ன பலன் + பிரச்சனை வாரியான பரிகாரம்'],
  ['sec-health', ['ஆரோக்கியம்', 'Health'], (c) => Number.isInteger(c.ascSign), 'M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10zM12 8v6M9 11h6', 'நோய் எதிர்ப்பு, உடல் பாகம், நோய் காலம், மருந்து நேரம்'],
  ['sec-nadimar', ['திருமண நாடி விதிகள்', 'Marriage Nadi Rules'], (c) => Number.isInteger(c.ascSign), 'M8 14a4 4 0 1 0 0 .01M16 14a4 4 0 1 0 0 .01M12 3l2 3h-4z', 'திருமண யோகம் / தோஷம், குரு கோச்சார காலம், வரன் திசை'],
  ['sec-combined', ['ஒருங்கிணைந்த பலன்', 'Combined Palan'], (c) => Number.isInteger(c.ascSign), 'M12 3l2.4 5 5.6.6-4.2 3.8 1.2 5.5L12 15.2 6.9 17.9l1.2-5.5L3.9 8.6 9.6 8z', 'கிரகம் + பாவம் + நட்சத்திரம் → பலன், பரிகாரம்'],
  ['sec-rx', ['பரிகார சீட்டு', 'Remedy Rx'], () => true, 'M6 3h7a4 4 0 0 1 0 8H6zM6 3v18M10 11l8 10M18 13l-6 8', 'மருந்துச் சீட்டு போல பரிகாரம் எழுது'],
  ['sec-gochara', ['கோச்சார பலன்', 'Transit Palan'], (c) => Number.isInteger(c.positions?.Moon?.sign), 'M12 3v2m0 14v2M5 12H3m18 0h-2M6.3 6.3l1.4 1.4m8.6 8.6 1.4 1.4M6.3 17.7l1.4-1.4m8.6-8.6 1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'இன்றைய கிரக சஞ்சாரம், சனி, குரு, சந்திராஷ்டமம், அஷ்டவர்க்க கோச்சாரம் (3 ஆண்டு)'],
  ['sec-basic', ['விவரங்கள்', 'Details'], (c) => c.panchang, 'M12 8v4l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'பஞ்சாங்கம், தமிழ் தேதி'],
  ['sec-qbank', ['கேள்வி வங்கி', 'Question Bank'], (c) => Number.isInteger(c.ascSign) && !!c.positions?.Sun, 'M4 5h16v11H8l-4 4zM12 8.5a1.6 1.6 0 1 1 1.2 2.6c-.4.2-.7.5-.7 1M12.5 14h.01', 'வாடிக்கையாளர் கேட்கும் 360+ கேள்விகள் – பாவம், காரகன், பலம், எப்போது'],
  ['sec-kelvi', ['கேள்வி', 'Question'], () => true, 'M9 9a3 3 0 1 1 4 2.8c-.6.3-1 .9-1 1.6V15M12 18h.01', 'வாடிக்கையாளர் வந்த காரணம்'],
  ['sec-rahu', ['கோச்சார ராகு', 'Transit Rahu'], (c) => Number.isInteger(c.ascSign), 'M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0m6-3l6 6m0-6l-6 6', 'இன்றைய ராகு நிலை'],
  ['sec-charts', ['கட்டங்கள்', 'Charts'], () => true, 'M4 4h16v16H4zM4 10h16M4 14h16M10 4v16M14 4v16', 'ராசி, நவாம்ச கட்டம்'],
  ['sec-dosha', ['தோஷம்', 'Doshas'], () => true, 'M12 3l8 4v5c0 5-3.4 8.5-8 9-4.6-.5-8-4-8-9V7z', 'செவ்வாய், ராகு-கேது தோஷம்'],
  ['sec-planets', ['கிரகங்கள்', 'Planets'], () => true, 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM2 12c3-4 17-4 20 0', 'கிரக நிலை அட்டவணை'],
  ['sec-ganitham', ['ஜாதகக் கணிதம்', 'Vargas & Ashtakavarga'], (c) => Number.isInteger(c.ascSign) && !!c.ascDetails, 'M4 4h16v16H4zM4 12h16M12 4v16M7 7h2M15 15h2', 'வர்க்கக் கட்டம் D2–D30, அஷ்டவர்க்கம், யோகங்கள், ஷட்பலம், யோகினி / அஷ்டோத்தரி தசை, சர காரகர், ஆரூடம், இந்து லக்னம், அவஸ்தை, நாழிகை'],
  ['sec-kp', ['உப நட்சத்திராதிபதி', 'KP Sub lords'], (c) => !!c.utc, 'M12 2l9 5v10l-9 5-9-5V7zM12 7v10M7 9.5l10 5M17 9.5l-10 5', 'கே.பி. நட்சத்திர / உப / உப உப அதிபதி'],
  ['sec-tips', ['டிப்ஸ் & அடிப்படை', 'Tips & Basics'], (c) => Number.isInteger(c.ascSign), 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z', '100 டிப்ஸ் ஜாதகத்தில், ராசி / கிரக அடிப்படை, பெயர் ஜோதிடம் / பிரசன்னம்'],
  ['sec-cal', ['90 நாள் நாள்காட்டி', '90-day Calendar'], (c) => Number.isInteger(c.positions?.Moon?.sign) && !!c.utc, 'M4 5h16v15H4zM4 10h16M9 3v4M15 3v4M8 14h2M12 14h2M16 14h0M8 17h2M12 17h2', 'நல்ல நாள், சந்திராஷ்டமம், புத்தி மாற்றம், கிரகப் பெயர்ச்சி – நாள் வாரியாக'],
  ['sec-dasa', ['தசா புத்தி', 'Dasa'], (c) => c.dasa, 'M4 19V5m0 14h16M8 15l3-4 3 2 5-6', '9 × 9 தசா புத்தி பலன்'],
  ['sec-varsha', ['வருஷ பலன்', 'Annual Chart'], (c) => !!c.utc && Number.isInteger(c.ascSign), 'M4 5h16v15H4zM4 9h16M8 3v4M16 3v4M8 13h3v3H8z', 'இந்த வயது வருடம்: முந்தா, ஆண்டு அதிபதி'],
  ['sec-karaka', ['காரகத்துவம்', 'Karakas'], () => true, 'M12 2l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 14.3 7.2 16.9l.9-5.4L4.2 7.7l5.4-.8z', 'கிரகம் எதைக் குறிக்கும்'],
  ['sec-klink', ['காரகத்துவ இணைப்பு', 'Karaka Link'], (c) => Number.isInteger(c.ascSign), 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7', 'கிரகம் + பாவம் + ராசி + நட்சத்திரம் → உறவு, தொழில், குணம், உடல்'],
  ['sec-kpalan', ['காரகத்துவ பலன்', 'Karaka Palan'], (c) => Number.isInteger(c.ascSign), 'M12 2l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 14.3 7.2 16.9l.9-5.4L4.2 7.7l5.4-.8zM5 20h14', 'கிரகம் + பாவம் + நட்சத்திரம் இணைந்த பலன்'],
  ['sec-bhava', ['பாவ காரகத்துவம்', 'Bhava Karakas'], (c) => Number.isInteger(c.ascSign), 'M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18', '12 பாவங்கள் எதைக் குறிக்கும்'],
  ['sec-palan', ['பலன்', 'Palan'], (c) => c.panchang, 'M5 4h14v16H5zM9 8h6M9 12h6M9 16h4', 'பஞ்சாங்க பலன்'],
  ['sec-karma', ['கர்மா', 'Karma'], (c) => c.panchang, 'M12 3v3m0 12v3M3 12h3m12 0h3M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'யோகி, அவயோகி, பரிகாரம்'],
  ['sec-tithi', ['திதி சூன்யம் & பாதகம்', 'Tithi Soonya & Badhaka'], (c) => c.panchang && Number.isInteger(c.ascSign), 'M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9zM3 21l18-18', 'பாதகாதிபதி, விதிவிலக்கு, கோவில்கள்'],
  ['sec-vidhi', ['விதி விளக்கம்', 'Vidhi Vilakkam'], (c) => Number.isInteger(c.ascSign), 'M4 4h16v16H4zM8 8h8M8 12h8M8 16h5', 'வேதை, பகை புக்தி, நித்ய தசை, வார சூன்யம்'],
  ['sec-temple', ['கோவில் வழிகாட்டி', 'Temple Guide'], (c) => c.panchang, 'M3 21h18M5 21V10l7-6 7 6v11M9 21v-5h6v5M12 4V2', 'திதி, யோக, கரண, மாந்தி கோவில்கள் + பரிகாரம்'],
  ['sec-giri', ['கிரிவல வழிகாட்டி', 'Girivalam'], (c) => Number.isInteger(c.ascSign), 'M3 20l6-10 4 6 3-4 5 8zM9 10l1.5-2.5', 'யார் செல்லலாம், எந்த நட்சத்திர நாள், ரிவர்ஸ் கிரிவலம், கிழமை பலன்'],
  ['sec-nutpam', ['ஜாதக நுட்பங்கள்', 'Chart Insights'], (c) => Number.isInteger(c.ascSign), 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5M8 11h6M11 8v6', '7-ம் பாவம், உடன்பிறப்பு, தோஷம், ஹோமம், மாந்தி, கோச்சாரப் பரிகாரம்'],
  ['sec-anga', ['பஞ்சாங்க அங்கம் & உபகிரகம்', 'Panchanga Angas & Upagrahas'], (c) => Number.isInteger(c.ascSign) && !!c.panchang, 'M12 3c2 3 3 5 3 7a3 3 0 0 1-6 0c0-2 1-4 3-7zM5 21h14M8 17h8', 'அங்க வலிமை வழிபாடு, கிழமை வாரம், உபகிரகம், நவாம்சச் சூட்சுமம்'],
  ['sec-kala', ['காலச்சக்கர ரகசிய விதிகள்', 'Kalachakra Rules'], (c) => Number.isInteger(c.ascSign), 'M12 3a9 9 0 1 0 0 18V3zM12 3a9 9 0 0 1 0 18', 'பூமி, வீடு, கல்வி, திருமணம், ஆண் வாரிசு; சூரிய / சந்திர வட்டம்'],
  ['sec-num', ['எண் கணிதம்', 'Numerology'], (c) => !!c.utc, 'M4 9h16M4 15h16M10 3L8 21M16 3l-2 18', 'பிறவி, விதி, பெயர் எண்; 🎟 லாட்டரி ஆலோசனை, அதிர்ஷ்ட எண் / ஓரை, பொருத்தம்'],
  ['sec-nakw', ['நட்சத்திர வழிபாடு', 'Star Worship'], (c) => c.panchang, 'M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8l-6.2 4.5 2.4-7.4L2 9.4h7.6z', 'நட்சத்திரக் குணம் (பாதம் வாரியாக), வாழ்நாள் வழிகாட்டி (குடும்பம், தொழில், நல்ல நாள், தலங்கள்), தாராபல வழிபாடு, பைரவர்'],
  ['sec-remedy', ['எளிய பரிகாரங்கள்', 'Simple Remedies'], () => true, 'M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z', '100 எளிய + பளிச் பரிகாரங்கள்'],
]

/**
 * பலன் சொல்லும் வழிமுறை – the result page in consultation order.
 * [title, section ids, what to look at, what to say]
 */
export const CONSULT_STEPS = [
  ['ஜாதகம் சரிபார்', ['sec-charts', 'sec-basic', 'sec-planets', 'sec-ganitham'],
    'கட்டம், லக்னம், நட்சத்திரம் சரியா? பிறந்த நேரம் உறுதியில்லை என்றால் லக்னம் மாறுகிறதா என்று பாருங்கள்.',
    'முதலில் கடந்த கால நிகழ்வு ஒன்றிரண்டு (படிப்பு, திருமண வருடம், பெரிய மாற்றம்) கேட்டு, தசா புக்தியுடன் ஒத்துப் போகிறதா என்று உறுதி செய்யுங்கள்.'],
  ['ஜாதகர் யார் – குணம்', ['sec-quick', 'sec-common', 'sec-palan', 'sec-golden', 'sec-num'],
    'லக்னம், ராசி, நட்சத்திரம், பிறந்த திதி / கிழமை சொல்லும் குணம்; பல இடங்களில் திரும்ப வரும் பொதுப் புள்ளிகள்.',
    '3–4 குணங்களைச் சொல்லுங்கள் ("நீங்கள் … மாதிரி இருப்பீர்கள்"). பொருந்தினால் நம்பிக்கை வரும்; பொருந்தாததை விட்டுவிடுங்கள்.'],
  ['கிரக பலம், யோகம், தோஷம்', ['sec-klink', 'sec-kala', 'sec-combined', 'sec-dosha', 'sec-karaka', 'sec-kpalan', 'sec-bhava', 'sec-kp'],
    'எந்த கிரகம் வலு, எது பலவீனம்; எந்த பாவம் நல்லது; யோகம் / தோஷம்.',
    'பலமான இடங்களை முதலில் சொல்லுங்கள், பிறகு கவனிக்க வேண்டியவை. "தோஷம்" என்று பயமுறுத்தாமல், "இந்த விஷயத்தில் கவனம்" என்று சொல்லுங்கள்.'],
  ['இப்போது என்ன காலம்', ['sec-dasa', 'sec-cal', 'sec-varsha', 'sec-gochara', 'sec-rahu', 'sec-all', 'sec-vidhi'],
    'நடப்பு தசா – புக்தி யாருடையது, அந்த கிரகம் ஜாதகத்தில் எப்படி; கோச்சார சனி, குரு, ராகு.',
    '"இப்போது … தசை, … புக்தி நடக்கிறது; இது … வரை" – நல்ல காலம் எப்போது தொடங்கும் என்ற தேதியோடு சொல்லுங்கள்.'],
  ['வந்த கேள்விக்குப் பதில்', ['sec-qbank', 'sec-kelvi', 'sec-solve', 'sec-nadimar', 'sec-health', 'sec-suya'],
    'வாடிக்கையாளர் கேட்ட விஷயம் (திருமணம், வேலை, பணம், உடல்நலம்) – அதற்கான பாவம், தசா, கோச்சாரம்.',
    'கேள்விக்கு நேரடியான பதில்: "ஆம் / தாமதம் / இந்தக் காலத்தில்" + காரணம் ஒரு வரியில்.'],
  ['காரணம் (கர்மா) & பரிகாரம்', ['sec-karma', 'sec-tithi', 'sec-rx', 'sec-remedy', 'sec-temple', 'sec-giri', 'sec-nutpam', 'sec-anga', 'sec-nakw'],
    'பிரச்சனைக்கான கர்மக் காரணம், திதி சூன்யம்; அதற்கேற்ற எளிய பரிகாரம், கோவில், நட்சத்திர வழிபாடு.',
    '2–3 எளிய பரிகாரங்கள் மட்டும் (செலவில்லாதவை முதலில்). "பரிகார சீட்டு" கொடுத்து, வாடிக்கையாளர் பதிவேட்டில் குறித்து வையுங்கள்.'],
  ['கற்க / குறிப்புகள்', ['sec-tips'], 'ஜோதிட அடிப்படை, டிப்ஸ் – நீங்கள் கற்க.', ''],
]

/**
 * Detailed source sections whose lines are already merged into பொதுப் புள்ளிகள் (sec-common).
 * On the tile page they sit in a closed "உள் மடிப்பு" fold inside their step.
 */
export const FOLDED = new Set(['sec-palan', 'sec-golden', 'sec-combined', 'sec-kpalan', 'sec-karaka', 'sec-bhava'])

/** Tile groups for the result page (every section belongs to one), numbered in consultation order. */
export const SECTION_GROUPS = CONSULT_STEPS.map(([t, ids], i) => [i < 6 ? `படி ${i + 1} · ${t}` : `📚 ${t}`, ids])

export const sectionsFor = (chart) => (chart ? SECTIONS.filter(([, , show]) => show(chart)) : [])

/** Sections that are usually read together – shown as jump chips at the top of a popup. */
export const RELATED = {
  'sec-kala': ['sec-klink', 'sec-dosha', 'sec-karaka', 'sec-nutpam'],
  'sec-quick': ['sec-solve', 'sec-all', 'sec-dasa', 'sec-gochara', 'sec-rx'],
  'sec-solve': ['sec-kelvi', 'sec-suya', 'sec-remedy', 'sec-rx', 'sec-temple'],
  'sec-all': ['sec-common', 'sec-golden', 'sec-gochara', 'sec-tithi', 'sec-nadimar'],
  'sec-common': ['sec-all', 'sec-golden', 'sec-combined'],
  'sec-golden': ['sec-common', 'sec-combined', 'sec-tips', 'sec-kpalan'],
  'sec-suya': ['sec-dasa', 'sec-remedy', 'sec-rx', 'sec-temple', 'sec-solve'],
  'sec-health': ['sec-vidhi', 'sec-dasa', 'sec-gochara', 'sec-remedy', 'sec-rx'],
  'sec-nadimar': ['sec-dosha', 'sec-gochara', 'sec-dasa', 'sec-suya', 'sec-charts'],
  'sec-combined': ['sec-kpalan', 'sec-bhava', 'sec-golden', 'sec-planets'],
  'sec-rx': ['sec-remedy', 'sec-temple', 'sec-nakw', 'sec-suya'],
  'sec-gochara': ['sec-cal', 'sec-rahu', 'sec-dasa', 'sec-all', 'sec-vidhi'],
  'sec-cal': ['sec-dasa', 'sec-gochara', 'sec-rahu', 'sec-quick'],
  'sec-basic': ['sec-palan', 'sec-karma', 'sec-nakw', 'sec-tithi'],
  'sec-qbank': ['sec-kelvi', 'sec-solve', 'sec-dasa', 'sec-bhava'],
  'sec-kelvi': ['sec-qbank', 'sec-solve', 'sec-rahu', 'sec-gochara', 'sec-rx'],
  'sec-rahu': ['sec-gochara', 'sec-kelvi', 'sec-dosha', 'sec-dasa'],
  'sec-charts': ['sec-ganitham', 'sec-planets', 'sec-dosha', 'sec-kp', 'sec-bhava'],
  'sec-ganitham': ['sec-charts', 'sec-planets', 'sec-gochara', 'sec-golden', 'sec-dasa'],
  'sec-dosha': ['sec-nadimar', 'sec-charts', 'sec-remedy', 'sec-temple'],
  'sec-planets': ['sec-charts', 'sec-ganitham', 'sec-kp', 'sec-karaka', 'sec-combined'],
  'sec-kp': ['sec-planets', 'sec-charts', 'sec-dasa'],
  'sec-tips': ['sec-golden', 'sec-karaka', 'sec-bhava', 'sec-remedy'],
  'sec-varsha': ['sec-dasa', 'sec-gochara', 'sec-num', 'sec-nutpam'],
  'sec-dasa': ['sec-varsha', 'sec-gochara', 'sec-vidhi', 'sec-suya', 'sec-karma', 'sec-health'],
  'sec-karaka': ['sec-kpalan', 'sec-bhava', 'sec-planets', 'sec-tips'],
  'sec-klink': ['sec-kpalan', 'sec-karaka', 'sec-bhava', 'sec-kp', 'sec-common'],
  'sec-kpalan': ['sec-klink', 'sec-karaka', 'sec-combined', 'sec-bhava'],
  'sec-bhava': ['sec-karaka', 'sec-kpalan', 'sec-charts'],
  'sec-palan': ['sec-basic', 'sec-karma', 'sec-nakw', 'sec-temple'],
  'sec-karma': ['sec-tithi', 'sec-temple', 'sec-palan', 'sec-rx'],
  'sec-tithi': ['sec-karma', 'sec-vidhi', 'sec-temple', 'sec-all'],
  'sec-vidhi': ['sec-dasa', 'sec-health', 'sec-tithi', 'sec-gochara'],
  'sec-temple': ['sec-nakw', 'sec-remedy', 'sec-rx', 'sec-karma'],
  'sec-giri': ['sec-temple', 'sec-rx', 'sec-remedy', 'sec-nakw'],
  'sec-nutpam': ['sec-karma', 'sec-tithi', 'sec-rx', 'sec-health', 'sec-anga'],
  'sec-anga': ['sec-karma', 'sec-tithi', 'sec-nutpam', 'sec-temple'],
  'sec-num': ['sec-palan', 'sec-quick', 'sec-nakw', 'sec-health'],
  'sec-nakw': ['sec-temple', 'sec-palan', 'sec-remedy'],
  'sec-remedy': ['sec-rx', 'sec-temple', 'sec-suya', 'sec-nakw'],
}

/** On the tile page each consultation step shows only these two; the rest sit in a "மேலும்" fold. */
export const TILE_TOP = [
  ['sec-charts', 'sec-basic'],
  ['sec-common', 'sec-quick', 'sec-num'],
  ['sec-klink', 'sec-kala'],
  ['sec-dasa', 'sec-gochara'],
  ['sec-solve', 'sec-kelvi'],
  ['sec-karma', 'sec-rx'],
]
