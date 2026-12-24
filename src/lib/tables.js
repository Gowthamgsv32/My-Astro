// Traditional lookup tables (Tamil + English). Attribute lists for nakshatras
// (animal, tree, bird, deity) vary between traditions; edit here to change them.

export const PLANET_EN = { Sun: 'Sun', Moon: 'Moon', Mars: 'Mars', Mercury: 'Mercury', Jupiter: 'Jupiter', Venus: 'Venus', Saturn: 'Saturn', Rahu: 'Rahu', Ketu: 'Ketu' }
export const SIGN_EN = ['Mesha (Aries)', 'Rishabha (Taurus)', 'Mithuna (Gemini)', 'Kataka (Cancer)', 'Simha (Leo)', 'Kanya (Virgo)', 'Thula (Libra)', 'Vrischika (Scorpio)', 'Dhanus (Sagittarius)', 'Makara (Capricorn)', 'Kumbha (Aquarius)', 'Meena (Pisces)']
export const SIGN_LORDS = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter']

export const NAKSHATRA_EN = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati']

// Vimshottari order, starting from Ashwini's lord.
export const DASA_ORDER = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury']
export const DASA_YEARS = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 }

const G = { deva: ['தேவ கணம்', 'Deva'], manushya: ['மனித கணம்', 'Manushya'], rakshasa: ['ராட்சச கணம்', 'Rakshasa'] }
// [deity ta, deity en, animal ta, animal en, tree ta, tree en, bird ta, bird en, gana]
const N = [
  ['அஸ்வினி குமாரர்கள்', 'Ashwini Kumaras', 'குதிரை', 'Horse', 'எட்டி மரம்', 'Strychnine tree', 'ராஜாளி', 'Eagle', G.deva],
  ['எமன்', 'Yama', 'யானை', 'Elephant', 'நெல்லி மரம்', 'Gooseberry', 'காகம்', 'Crow', G.manushya],
  ['அக்னி', 'Agni', 'ஆடு', 'Goat', 'அத்தி மரம்', 'Cluster fig', 'மயில்', 'Peacock', G.rakshasa],
  ['பிரம்மா', 'Brahma', 'நாகம்', 'Serpent', 'நாவல் மரம்', 'Jamun', 'ஆந்தை', 'Owl', G.manushya],
  ['சந்திரன்', 'Soma (Moon)', 'சாரைப் பாம்பு', 'Serpent', 'கருங்காலி மரம்', 'Ebony', 'கோழி', 'Hen', G.deva],
  ['ருத்ரன்', 'Rudra', 'நாய்', 'Dog', 'செங்கருங்காலி மரம்', 'Red sandalwood', 'அன்றில்', 'Ibis', G.manushya],
  ['அதிதி', 'Aditi', 'பூனை', 'Cat', 'மூங்கில் மரம்', 'Bamboo', 'அன்னம்', 'Swan', G.deva],
  ['பிருகஸ்பதி', 'Brihaspati', 'ஆடு', 'Goat', 'அரச மரம்', 'Peepal', 'நீர்க்காகம்', 'Cormorant', G.deva],
  ['ஆதிசேஷன்', 'Nagas', 'பூனை', 'Cat', 'புன்னை மரம்', 'Alexandrian laurel', 'கிச்சிலி', 'Kingfisher', G.rakshasa],
  ['பித்ருக்கள்', 'Pitrs (ancestors)', 'எலி', 'Rat', 'ஆல மரம்', 'Banyan', 'ஆண் கழுகு', 'Male eagle', G.rakshasa],
  ['பகன்', 'Bhaga', 'எலி', 'Rat', 'பலாச மரம்', 'Flame of the forest', 'பெண் கழுகு', 'Female eagle', G.manushya],
  ['அர்யமான்', 'Aryaman', 'பசு', 'Cow', 'அலரி மரம்', 'Oleander', 'கிளுவை', 'Teal', G.manushya],
  ['சவிதா (சூரியன்)', 'Savitr (Sun)', 'எருமை', 'Buffalo', 'ஆத்தி மரம்', 'Bauhinia', 'பருந்து', 'Kite', G.deva],
  ['விஸ்வகர்மா', 'Vishwakarma', 'புலி', 'Tiger', 'வில்வ மரம்', 'Bael', 'மரங்கொத்தி', 'Woodpecker', G.rakshasa],
  ['வாயு', 'Vayu', 'எருமை', 'Buffalo', 'மருத மரம்', 'Arjuna', 'காகம்', 'Crow', G.deva],
  ['இந்திரன், அக்னி', 'Indra & Agni', 'புலி', 'Tiger', 'விளா மரம்', 'Wood apple', 'செம்போத்து', 'Crow pheasant', G.rakshasa],
  ['மித்திரன்', 'Mitra', 'மான்', 'Deer', 'மகிழ மரம்', 'Bullet wood', 'வானம்பாடி', 'Skylark', G.deva],
  ['இந்திரன்', 'Indra', 'மான்', 'Deer', 'பிராய் மரம்', 'Sandpaper tree', 'சக்கரவாகம்', 'Ruddy shelduck', G.rakshasa],
  ['நிருதி', 'Nirriti', 'நாய்', 'Dog', 'மா மரம்', 'Mango', 'செம்போத்து', 'Crow pheasant', G.rakshasa],
  ['வருணன்', 'Varuna', 'குரங்கு', 'Monkey', 'வஞ்சி மரம்', 'Willow', 'கௌதாரி', 'Partridge', G.manushya],
  ['விஸ்வதேவர்கள்', 'Vishvedevas', 'கீரி', 'Mongoose', 'பலா மரம்', 'Jackfruit', 'வலியான்', 'Shrike', G.manushya],
  ['விஷ்ணு', 'Vishnu', 'குரங்கு', 'Monkey', 'எருக்கு', 'Crown flower', 'கோட்டான்', 'Owlet', G.deva],
  ['அஷ்ட வசுக்கள்', 'Eight Vasus', 'சிங்கம்', 'Lion', 'வன்னி மரம்', 'Shami', 'பொன்வண்டு', 'Golden beetle', G.rakshasa],
  ['வருணன்', 'Varuna', 'குதிரை', 'Horse', 'கடம்ப மரம்', 'Kadamba', 'அண்டங்காக்கை', 'Raven', G.rakshasa],
  ['அஜைகபாதன்', 'Aja Ekapada', 'சிங்கம்', 'Lion', 'தேமா மரம்', 'Mango (Thema)', 'உள்ளான்', 'Sandpiper', G.manushya],
  ['அஹிர்புத்னியன்', 'Ahir Budhnya', 'பசு', 'Cow', 'வேப்ப மரம்', 'Neem', 'கோட்டான்', 'Owlet', G.manushya],
  ['பூஷன்', 'Pushan', 'யானை', 'Elephant', 'இலுப்பை மரம்', 'Mahua', 'வல்லூறு', 'Falcon', G.deva],
]
export const NAKSHATRA_INFO = N.map(([dTa, dEn, aTa, aEn, tTa, tEn, bTa, bEn, g]) => ({
  deity: [dTa, dEn], animal: [aTa, aEn], tree: [tTa, tEn], bird: [bTa, bEn], gana: g,
}))

export const WEEKDAYS = [['ஞாயிறு', 'Sunday'], ['திங்கள்', 'Monday'], ['செவ்வாய்', 'Tuesday'], ['புதன்', 'Wednesday'], ['வியாழன்', 'Thursday'], ['வெள்ளி', 'Friday'], ['சனி', 'Saturday']]

export const TITHIS = [['பிரதமை', 'Pratipada'], ['துவிதியை', 'Dwitiya'], ['திருதியை', 'Tritiya'], ['சதுர்த்தி', 'Chaturthi'], ['பஞ்சமி', 'Panchami'], ['சஷ்டி', 'Shashti'], ['சப்தமி', 'Saptami'], ['அஷ்டமி', 'Ashtami'], ['நவமி', 'Navami'], ['தசமி', 'Dashami'], ['ஏகாதசி', 'Ekadashi'], ['துவாதசி', 'Dwadashi'], ['திரயோதசி', 'Trayodashi'], ['சதுர்த்தசி', 'Chaturdashi']]
export const FULL_MOON = ['பௌர்ணமி', 'Purnima']
export const NEW_MOON = ['அமாவாசை', 'Amavasya']
export const PAKSHA = [['சுக்ல பக்ஷம்', 'Shukla Paksha'], ['கிருஷ்ண பக்ஷம்', 'Krishna Paksha']]

export const YOGAS = [['விஷ்கம்பம்', 'Vishkambha'], ['ப்ரீதி', 'Priti'], ['ஆயுஷ்மான்', 'Ayushman'], ['சௌபாக்கியம்', 'Saubhagya'], ['சோபனம்', 'Shobhana'], ['அதிகண்டம்', 'Atiganda'], ['சுகர்மம்', 'Sukarma'], ['திருதி', 'Dhriti'], ['சூலம்', 'Shula'], ['கண்டம்', 'Ganda'], ['விருத்தி', 'Vriddhi'], ['துருவம்', 'Dhruva'], ['வியாகாதம்', 'Vyaghata'], ['ஹர்ஷணம்', 'Harshana'], ['வஜ்ரம்', 'Vajra'], ['சித்தி', 'Siddhi'], ['வியதீபாதம்', 'Vyatipata'], ['வரியான்', 'Variyan'], ['பரிகம்', 'Parigha'], ['சிவம்', 'Shiva'], ['சித்தம்', 'Siddha'], ['சாத்தியம்', 'Sadhya'], ['சுபம்', 'Shubha'], ['சுப்பிரம்', 'Shukla'], ['பிராம்யம்', 'Brahma'], ['ஐந்திரம்', 'Indra'], ['வைதிருதி', 'Vaidhriti']]

export const MOVABLE_KARANAS = [['பவம்', 'Bava'], ['பாலவம்', 'Balava'], ['கௌலவம்', 'Kaulava'], ['தைதுலம்', 'Taitila'], ['கரசை', 'Garaja'], ['வணிசை', 'Vanija'], ['பத்திரை (விஷ்டி)', 'Vishti']]
export const FIXED_KARANAS = { first: ['கிம்ஸ்துக்னம்', 'Kimstughna'], 57: ['சகுனி', 'Shakuni'], 58: ['சதுஷ்பாதம்', 'Chatushpada'], 59: ['நாகவம்', 'Naga'] }

export const TAMIL_MONTHS = [['சித்திரை', 'Chithirai'], ['வைகாசி', 'Vaikasi'], ['ஆனி', 'Aani'], ['ஆடி', 'Aadi'], ['ஆவணி', 'Aavani'], ['புரட்டாசி', 'Purattasi'], ['ஐப்பசி', 'Aippasi'], ['கார்த்திகை', 'Karthigai'], ['மார்கழி', 'Margazhi'], ['தை', 'Thai'], ['மாசி', 'Maasi'], ['பங்குனி', 'Panguni']]

// 60-year cycle; index 0 (Prabhava) began in April 1987.
export const TAMIL_YEARS = [['பிரபவ', 'Prabhava'], ['விபவ', 'Vibhava'], ['சுக்ல', 'Shukla'], ['பிரமோதூத', 'Pramodoota'], ['பிரஜோத்பத்தி', 'Prajothpatti'], ['ஆங்கீரச', 'Aangirasa'], ['ஸ்ரீமுக', 'Srimukha'], ['பவ', 'Bhava'], ['யுவ', 'Yuva'], ['தாது', 'Dhaatu'], ['ஈஸ்வர', 'Eeswara'], ['வெகுதான்ய', 'Vehudhanya'], ['பிரமாதி', 'Pramathi'], ['விக்கிரம', 'Vikrama'], ['விஷு', 'Vishu'], ['சித்திரபானு', 'Chitrabhanu'], ['சுபானு', 'Subhanu'], ['தாரண', 'Dharana'], ['பார்த்திப', 'Parthiba'], ['விய', 'Viya'], ['சர்வசித்து', 'Sarvajith'], ['சர்வதாரி', 'Sarvadhari'], ['விரோதி', 'Virodhi'], ['விக்ருதி', 'Vikruthi'], ['கர', 'Kara'], ['நந்தன', 'Nandhana'], ['விஜய', 'Vijaya'], ['ஜய', 'Jaya'], ['மன்மத', 'Manmatha'], ['துன்முகி', 'Dhunmuki'], ['ஹேவிளம்பி', 'Hevilambi'], ['விளம்பி', 'Vilambi'], ['விகாரி', 'Vikari'], ['சார்வரி', 'Sarvari'], ['பிலவ', 'Plava'], ['சுபகிருது', 'Subakrith'], ['சோபகிருது', 'Sobakrith'], ['குரோதி', 'Krodhi'], ['விசுவாவசு', 'Visuvaasu'], ['பராபவ', 'Parabhava'], ['பிலவங்க', 'Plavanga'], ['கீலக', 'Keelaka'], ['சௌமிய', 'Saumya'], ['சாதாரண', 'Sadharana'], ['விரோதிகிருது', 'Virodhikrithu'], ['பரிதாபி', 'Paridhabi'], ['பிரமாதீச', 'Pramadhisa'], ['ஆனந்த', 'Aanandha'], ['ராட்சச', 'Rakshasa'], ['நள', 'Nala'], ['பிங்கள', 'Pingala'], ['காளயுக்தி', 'Kalayukthi'], ['சித்தார்த்தி', 'Siddharthi'], ['ரௌத்திரி', 'Raudhri'], ['துன்மதி', 'Dhunmathi'], ['துந்துபி', 'Dhundubhi'], ['ருத்ரோத்காரி', 'Rudhrodhgari'], ['ரக்தாட்சி', 'Raktakshi'], ['குரோதன', 'Krodhana'], ['அட்சய', 'Akshaya']]

export const PADA_WORDS = [['முதலாவது', 'first'], ['இரண்டாவது', 'second'], ['மூன்றாவது', 'third'], ['நான்காவது', 'fourth']]

// Dignity (for dasa lord strength notes). Rahu/Ketu are left out (traditions differ).
export const EXALTATION = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 }
export const OWN_SIGNS = { Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5], Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10] }

/** அதிதேவதை of each நாம யோகம் (0 விஷ்கம்பம் … 26 வைதிருதி), from the யோகி – அவயோகி chart the user shared. */
export const YOGA_DEITY = ['யமன்', 'விஷ்ணு', 'அரக்கன் (படத்தில் உள்ளபடி)', 'தாதா (பிரம்மா)', 'பிருகஸ்பதி', 'சந்திரன்', 'இந்திரன்', 'ஜலதேவதை', 'சர்ப்பம் (நாகம்)', 'அக்னி', 'சூரியன்', 'பூமி', 'வாயு', 'பகன்', 'வருணன்', 'கணேசன்', 'ருத்ரன்', 'குபேரன்', 'விஸ்வகர்மா', 'மித்ரன்', 'கார்த்திகேயன் (முருகன்)', 'சாவித்திரி', 'லட்சுமி', 'பார்வதி', 'அஸ்வினி குமாரர்கள்', 'பித்ருக்கள்', 'அதிதி']
