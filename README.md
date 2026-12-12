# My Astrology AI (React)

Tamil-first astrology rule-matching app, built with React + Vite. Current version: V1.5.

**Live site:** https://gowthamgsv32.github.io/My-Astro/

## Features
- Birth details form (name, gender, date/time selects, place search, language) with automatic historical time zone from the birthplace
- Basic details (அடிப்படை விவரங்கள்): Tamil date and year, nakshatra/pada, weekday (sunrise-based), tithi, yoga, karana, nakshatra lord/deity/animal/tree/gana/bird, rasi and lagna with lords
- Dosha highlights after the charts: Chevvai (from Lagna, Moon, Venus, with common exceptions), Rahu–Ketu (Sarpa) and Kala Sarpa
- Thirumana porutham: 10 poruthams (Dinam, Ganam, Mahendram, Stree Deergham, Yoni, Rasi, Rasi Adhipathi, Vasyam, Rajju, Vedhai) with reasons, plus Chevvai / Sarpa dosha comparison; enter birth details, pick a saved customer, or just nakshatra + pada
- Vimshottari dasa–bhukti (9 × 9) with dates, current period, general palan and the dasa lord's placement in the chart
- Customer's question ("எதற்காக ஜாதகம் பார்க்க வந்தார்?"): for any consultation date, the running dasa lord's affected house (Rahu 5th, Moon 6th, Mars 7th, Venus 8th, Sun 9th, Mercury 10th, Jupiter 11th, Ketu 12th from itself, Saturn its own house), what that house covers, when its lord's bhukti brings it out, and an age note; plus each planet's ரகம் (grade) from Lagna and a 12-house summary
- Past-birth karma (பூர்வ ஜென்ம கர்மா): முடக்கு ராசி from the Sun's star, its house from Lagna and its lord's strength, the planets in the lord's stars, when it works (dasa and Sun-transit months); திதி சூன்ய ராசிகள் and lords for the birth tithi; யோகி / அவயோகி / உபயோகி, the வைநாசிக star and the 88th pada; ஆரோகணம் / அவரோகணம்; remedy temples; and a tithi guide for any date (deity, suitable work, the native's tithis to avoid, medical and farming suitability)
- Transit Rahu (கோச்சார ராகு) – the customer's current plan / question: Rahu's sign, star and sign-change dates for any date; the house it transits from Lagna; the natal planets it is over or aspects (1st, 5th, 7th, 9th from it) and the house lords under it, each with what comes up, whether it will succeed (trine test) and remedies; a short summary to copy; and a 1–12 number method for people without a horoscope
- Tithi Nithya Devi parigaram: the birth tithi's devi (any of the 15 can be chosen) with photo, gayatri mantra, the two tithis to worship her and the next dates; send it to the customer on WhatsApp (picture + mantra card, optional number, never stored), download the card as an image, or copy the mantra
- Panchanga palan from the book "பஞ்ச அங்கங்கள் ஓர் ஆய்வு" (ஜோதிடவாணி, 2018): birth-star palan (nature, pada, career, health, family, remedies; women's traits for female charts), birth tithi, yoga (auspicious or not), karana, ruthu and the Monday siddha/amirtha/marana yoga, each with its page number
- Results in Tamil or English
- South Indian D1 (Rasi) and D9 (Navamsa) charts, nakshatra/pada, Moon sign and Lagna
- Read a horoscope photo (ஜாதக Photo மூலம்): upload or take a photo of a printed / computer horoscope or birth certificate; it is read in the browser (Tamil + English OCR, nothing is uploaded) to find name, gender, date, time, place, lagna, rasi and star, and the planets in a South Indian Rasi chart (drag over the chart for best results). Check the values, then fill the birth form or use the chart directly
- காரகத்துவம் memory: planet karakas (relations, people, places, body, disease, food, jobs, names) and the 27-star karakas, the 12 bhava karakas, taken from the கிரக காரகத்துவங்கள், பாவ காரகத்துவங்கள் and 27 நட்சத்திர காரகத்துவங்கள் PDFs (OCR, with PDF and page). The result screen shows what each planet and the current dasa/bhukti lords signify for the chart; a பாவ காரகத்துவம் section shows the 12 houses of the chart with their sign, lord, planets, karakas and the result of where each house lord sits (PDF rules plus the general rule); a காரகத்துவம் tab lets you search a word (e.g. அரசு) and browse by planet or star; transit-Rahu palan adds the karakas of planets with or around Rahu
- Sidebar layout (drawer on mobile) with the Agathiyar logo and அண்ணாமலையார் துணை; each result section opens as a popup from the sidebar or the section tiles, or choose முழு பக்கம் to see all sections on one page
- ஒருங்கிணைந்த பலன்: each planet read through its planet, house and star karakas (with house strength, dignity and star lord), summarised as what is running now, main problems, good points and remedies, with a copy-for-customer button
- கோச்சார ராகு – more PDF rules: about 725 further lines from the five transit-Rahu PDFs (planet over Rahu, house / house lord), each with file and page, plus chart-conditional rules (trine / conjunction checks) shown only when the chart meets them
- ஒருங்கிணைந்த பலன் + கோச்சார ராகு: today's transit Rahu (house, planets it touches, conditional and PDF rules, Rahu remedies) inside the combined reading, the summary and the customer copy
- திதி சூன்யம் & பாதகாதிபதி (V1.26), from the tithi PDFs: the பாதக ஸ்தானம் / பாதகாதிபதி for the lagna, each திதி சூன்யாதிபதி checked for பாதகாதிபதி / விரயாதிபதி links and for the exceptions that cancel the சூன்யம் (malefic company, 3/6/8/12, exempt signs, debilitation, enemy sign, retrograde, combustion, dig bala, 5th lord), the houses affected, the birth tithi (lord, nature, suitable work, caution rasis, deity, weekday combinations), the tithi gods, நித்யா தேவி worship benefits, and the யோகி / அவயோகி, கரணநாதர், வைநாசிக (by the birth star, from V1.27) and ராகு–கேது temples; a summary box and badges in the combined palan, and today's tithi caution in the tithi guide
- எளிய பரிகாரங்கள் (V1.28), from வாழ்க்கைக்குத் தேவையான 100 எளிய பரிகாரங்கள்: 89 distinct remedies with PDF number and page, by need (debt, marriage, children, job, health, evil eye, doshas, property, study …) with a search; the ones that suit the chart (Chevvai / Rahu–Ketu / Kala Sarpa dosha, ஏழரை / அஷ்டமச் சனி from today's transit Saturn, the running dasa / bhukti lords) are shown first and added to the combined palan remedy box and customer copy
- ஜென்ம நட்சத்திர வழிபாடு & பளிச் பரிகாரங்கள் (V1.29): from 27 நட்சத்திர வழிபாடு பரிகாரம் – each birth star's deity, tree, symbol, the temple suited to the birth sign and the book's special shrine, then the worship for the 15 friendly tara-star days (சம்பத்து, ஷேம, சாதக, மைத்ர, பரம மைத்ர) with the next date of each star and today's tara; from பளிச் பரிகாரங்கள்! – 40 remedies (P1–P40) added to the remedies list with a book filter and an எதிரி / வழக்கு category, plus chart rules (பித்ரு தோஷம் from Sun / Moon with Rahu / Ketu, Sun–Mars and Moon–Ketu conjunctions, debilitated Venus, Rahu / Ketu in the 12th, dasa lord grain and flower)
- பரிகார சீட்டு (V1.30): choose remedies like a doctor writes tablets – a cabinet of suggested, planet, birth-star, tithi and book remedies (search, one-tap add, custom lines, "+ சீட்டு" buttons in the remedy and star sections, a floating ℞ badge), then a prescription pad with the astrologer's name, the native's star / sign / lagna / dasa, a dose for each line (which day, how many times, what time, the next star date), notes, a review date and signature; print / PDF only the slip, share on WhatsApp or copy; saved per chart
- Ultra Pro Max theme (V1.31): living aurora background, star-dust night sidebar with gold edge, glass cards with gradient hairline edges, gradient section titles, shimmering result hero, scroll reveal and a reading-progress bar, shine buttons, glowing focus rings, refined tables and scrollbars (visual layer only; respects reduced motion and print)
- Live கோச்சாரம் on the Rasi chart (V1.32): today's transit positions of the nine grahas, refreshed every minute, written outside the D1 grid beside each sign in green italic (வ = retrograde, hover for degree), with a legend showing the time and a show / hide switch
- V1.33: இன்றைய கோச்சார பலன் – the nine grahas' live transit counted from the janma rasi with classical favourable houses, a 9-point score, ஏழரை / அஷ்டம / கண்டகச் சனி and குரு பலம் alerts, each planet's next sign change, and the சந்திராஷ்டமம் windows for the next two months; இன்றைய பஞ்சாங்கம் card on the home page (Tamil date, tithi / star / yoga / karana with end times, sunrise, sunset, ராகு காலம், எமகண்டம், குளிகை, live, Chennai or your location); installable app (PWA) that also opens offline
- V1.34: பஞ்சாங்கம் & முகூர்த்தம் tab – today's ஓரை table (sunrise–sunset proportional or 1-hour mode, current and next சுப ஓரை, all 24 horas) and a முகூர்த்த நாள் தேடல் for marriage, கிரகப்பிரவேசம், business, vehicle and general events over 30–180 days (tithi, star, weekday, yoga, Tamil month rules, ராகு / எமகண்டம், the person's தாரா பலம் and சந்திராஷ்டமம், star rating); 📄 PDF அறிக்கை – a full A4 horoscope report (charts, planets, dasa, palan, gochara, remedies) printed or saved as PDF; dark mode toggle (sidebar and top bar, remembered, prints stay light). Files: `src/lib/hora.js`, `src/components/HoraTable.jsx`, `src/lib/muhurtham.js`, `src/components/MuhurthamFinder.jsx`, `src/components/PanchangTab.jsx`, `src/components/ReportPrint.jsx`, `src/lib/theme.js`, `src/styles-dark.css` (generated by `scripts/gen-dark-css.py`) and `src/styles-dark-extra.css`
- V1.35: ஓரை அட்டவணை – each hora coloured by its weekday as அதிகார / சுப / அன்று ஆகாத / ஆகாத ஓரை, and each hora opens into its 5 அந்தரம் (sub-periods) with the ones to avoid marked; new கௌரி நல்ல நேரம் card (day and night in 8 parts – உத்தியோகம், அமிர்தம், ரோகம், லாபம், தனம், சுகம், சோரம், விஷம் – with the current slot, the next good one and what each suits). Files: `src/lib/hora.js` (HORA_KIND, antaras, gowri), `src/components/HoraTable.jsx`, `src/components/GowriTable.jsx`
- V1.36: ஓரை and கௌரி times use one method only – counted from the actual sunrise in fixed 1-hour (ஓரை) and 1½-hour (கௌரி) steps, as in the ஓரை அட்டவணை – so the times no longer change between two modes; the முகூர்த்தம் finder uses the same hora times
- V1.37: ராசி கட்டம் (D1) colour highlights – முடக்கு ராசி and திதி சூன்ய ராசி boxes shaded, and planets marked as pills in their own colours: அவயோகி, முடக்கு அதிபதி, திதி சூன்ய அதிபதி, யோகி, planets in the வைநாசிக நட்சத்திரம் and in the முடக்கு நட்சத்திரம் (a planet with several roles gets extra coloured dots); a colour key with this chart's values under the chart, and a show / hide button. Files: `src/lib/chartMarks.js`, `src/components/SouthIndianChart.jsx`, `src/components/HoroscopeView.jsx`
- V1.38: பெயர் நட்சத்திரம் – in திருமணப் பொருத்தம் a third input mode "பெயர் எழுத்து": the first letter of the name (in Tamil) gives the நட்சத்திரம் பாதம் and ராசி from the name-letter table (several padas when one Tamil letter stands for more than one sound – pick one); the result screen shows the name letters for the birth pada. Porutham now follows the "ஒரு நொடியில் திருமணப் பொருத்தம்" tables: 11 poruthams with நாடி added, same star fails தினம், ராசி good for the same rasi or 7th–12th, ராசி அதிபதி fails only when the bride's lord is an enemy of the groom's, வசியம் read from the bride's rasi (துலாம் and விருச்சிகம் now include கன்னி); checked against 957 cells of the book's tables (5 differ, all apparent misprints). செவ்வாய் / நாக தோஷ பரிகாரம் from the same book shown in the தோஷம் cards. Files: `src/lib/nameStar.js`, `src/lib/porutham.js`, `src/components/PoruthamTab.jsx`, `src/components/DoshaSection.jsx`
- V1.39: பரிந்துரை சீட்டு signature – the line under ஜோதிடர் – கையொப்பம் now shows the astrologer name "பத்மநாபன் G" by default (a name typed in the ஜோதிடர் பெயர் field on the pad takes its place); the same name ends the WhatsApp / copy text and the PDF report signature. Files: `src/lib/rx.js`, `src/components/RxSection.jsx`, `src/components/ReportPrint.jsx`
- V1.40: குழந்தை பெயர் எழுத்து – a new tab: birth date, time and place (or the ஜாதகம் tab details / a saved customer) give the child's நட்சத்திரம், பாதம், ராசி and the letters a name should start with, from the same பெயர் எழுத்து table: the பாத எழுத்து with its long / like-sounding forms (ரே → ரெ, ரே, ரை) as first choice and the other padas of the star as second choice; a warning when the birth time is within 30 minutes of a பாதம் change; a checker that marks typed candidate names as பாத எழுத்து / same star / not matching; copy and WhatsApp. Files: `src/components/BabyNameTab.jsx`, `src/lib/nameStar.js` (letterForms, nameFits)
- V1.41: கோவில் வழிகாட்டி & வாழ்வியல் பரிகாரம் – a new result section that gathers, for the chart, every temple from the "திதி யோக கரண திருக்கோவில்" PDF in one numbered list: birth tithi deity and temple (pages 12–13, with the place), yogi and avayogi sthalam of the nama yoga, karana-nathar temple, vainasika temple, the new மாந்தி தோஷ நிவர்த்திக் கோவில் for the star Mandhi stands in (pages 7–9), the tithi soonya lord's star temple, Rahu / Ketu temples when the lagna is mudakku, and the birth-star shrine – each with why, deity, what to do, PDF page, a map search, "+ சீட்டு" and add-all / WhatsApp. மாந்தி is now calculated (lagna at the start of Saturn's eighth of the day / night). The Panchangam tab shows today's tithi / yoga / karana temples. Files: `src/components/TempleGuideSection.jsx`, `src/lib/tithiRules.js` (TITHI_TEMPLES, MANDHI_TEMPLES), `src/lib/astro.js`, `src/lib/panchang.js`
- V1.42: பிறந்த தேதியிலிருந்து நட்சத்திரம் – a card in the Panchangam tab that works the "பிறந்த தேதியைக் கொண்டு ராசி, நட்சத்திரம் அறிதல்" hand method step by step (year mod 19 × 11 + month number + date, mod 30 = tithi; the Sun's star + tithi, less one per 10 tithis = star), adds a refinement with the Sun's degree (Moon ≈ Sun + tithi × 12° − 6°), and shows the exact Swiss Ephemeris tithi / star / rasi beside them. Checked on dates 1940–2035: tithi within ±1 about 98%; star within ±1 about 75% by the PDF method, about 98% with the refinement. The uploaded "திதி – கரணம்" PDF is the same file already used for the tithi rules. Files: `src/lib/dobStar.js`, `src/components/DobStarCard.jsx`, `src/lib/astro.js` (panchangOnDate: sunNak, sunDeg, moonSign)
- V1.43: திதி கோவில்கள் மூலவர் பெயர்களுடன் – the tithi temple list now follows the "திதி கோவில்கள்" PDF (temple with its மூலவர் / அம்பாள், and only the location notes printed in the PDFs); where it and the "திதி யோக கரண திருக்கோவில்" PDF give different deities both are shown, and the கர்மா remedy line uses the same list. Added the 12 திதி தேவதை தியான ஸ்லோகங்கள் from the "திதி" PDF pages 7–8 (birth-tithi card and today's Panchangam temples) and its page-6 note on the soonya rasi of அமாவாசை / பௌர்ணமி. Audit of all 8 tithi / karana / yoga PDFs: everything else was already used. Files: `src/lib/tithiRules.js`, `src/components/TempleGuideSection.jsx`, `src/components/TithiSoonyaSection.jsx`, `src/components/KarmaSection.jsx`
- Manual planet entry (collapsed by default)
- Your own astrology rules (natal and transit-Rahu), plus advanced conditions including current dasa/bhukti lord
- PDF knowledge bank (1,988 extracted blocks) with review and approve into rules
- Prediction reports, customers, print/PDF, JSON backup and restore
- Data is saved in the browser's localStorage (same key as V1.x, so old data and backups still work)

## Chart calculation
Everything runs in the browser, with no server needed. Charts are calculated with **Swiss Ephemeris compiled to WebAssembly** (`@swisseph/browser`):
- Ayanamsa choice in the form: Lahiri (default, Prokerala) or திருக்கணிதம் (Drik) = Lahiri − 7′12″, matching Tamil Thirukanitham software (remembered on the device)
- Mean Rahu/Ketu, Placidus ascendant, whole-sign houses

Positions use the Indian-ephemeris convention: apparent (true) tropical longitude minus the mean Lahiri ayanamsa. Vimshottari dasa uses the sidereal year (365.25636 days). On a reference chart (11 Oct 1999, 09:30, Dharmapuri), the Tamil date, panchang, rasi, lagna and all dasa–bhukti dates matched a Prokerala report exactly.

Nakshatra attribute tables (deity, animal, tree, bird) differ between traditions. They are in `src/lib/tables.js` and easy to edit.

## Run locally
Double-click `START.bat` (needs Node.js), or:
```bash
npm install
npm run dev
```

## Project layout
- `src/App.jsx`: app state, tabs, saving
- `src/components/`: UI (chart tab, birth form, South Indian chart, rules, knowledge, review modal, lists)
- `src/lib/astro.js`: chart calculation (Swiss Ephemeris WebAssembly)
- `src/lib/panchang.js`, `src/lib/dasa.js`, `src/lib/palan.js`: panchang, dasa–bhukti and palan
- `src/lib/kelvi.js`: customer's-question rules, planet grades and house significations
- `src/lib/panchangaPalan.js`: rules from the Panch Angam book, matched to the chart's panchang
- `src/lib/karma.js`: முடக்கு, திதி சூன்யம், யோகி and tithi-guide rules from the பூர்வ ஜென்ம கர்மா notes
- `src/lib/simpleRemedies.js`, `src/components/SimpleRemediesSection.jsx`: the 100 simple remedies
- `src/lib/nakshatraWorship.js`, `src/lib/nakshatraTara.data.js` (lazy-loaded), `src/components/NakshatraWorshipSection.jsx`: star worship; `src/lib/palichRemedies.js`: பளிச் பரிகாரங்கள்
- `src/lib/rx.js`, `src/components/RxSection.jsx`: பரிகார சீட்டு (remedy prescription pad)
- `src/lib/gochara.js`, `src/components/GocharaSection.jsx`: கோச்சார பலன்; `src/components/TodayPanchang.jsx`: today's panchangam; `src/lib/when.js`: time formatting; `public/manifest.webmanifest`, `public/sw.js`, `src/components/InstallButton.jsx`: installable app
- `src/lib/tithiRules.js`, `src/components/TithiSoonyaSection.jsx`: திதி சூன்யம் + பாதகாதிபதி rules, birth tithi and temple tables
- `src/lib/rahuGochara.js`: transit-Rahu rules from the கோச்சார ராகு lessons (houses, house lords, natal planets, positions from Rahu)
- `src/lib/nithya.js`, `public/nithya/`: the 15 Nithya Devis, their mantras and photos
- `src/lib/photoRead.js`, `src/components/PhotoImport.jsx`: horoscope photo reading (OCR engine and language data are copied into `public/ocr` by `scripts/copy-ocr.mjs` before dev/build)
- `src/lib/tables.js`: Tamil/English lookup tables
- `src/lib/time.js`: time zones (historical offsets, DST)
- `src/lib/rules.js`: rule matching and validation
- `src/lib/storage.js`: localStorage, backup and restore
- `public/`: knowledge blocks and reviewed transit rules (JSON)
- `schema.sql`: future Supabase design
- `docs/`: original V1.x READMEs (Tamil)

Pushes to `main` deploy to GitHub Pages automatically.

> Astrology is interpretive, not scientifically validated. Predictions are the text of your own rules, not AI-generated.

## Licence note
Swiss Ephemeris is AGPL-licensed (as was `pyswisseph`). Because the app uses it on a public website, its source code must stay publicly available.
