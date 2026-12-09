# My Astrology AI V1.3 – தமிழில் வழிகாட்டி

## நிறுவுதல்
1. பழைய V1.2 Website-ல் Backup JSON எடுக்கவும்.
2. ZIP Extract செய்து `package.json` உள்ள `my-astrology-ai-v1-3` Folder-ல் CMD திறக்கவும்.
3. `npm install` பின்னர் `npm run dev` இயக்கவும்.
4. CMD காட்டும் Local URL-ஐ திறக்கவும் (5173/5174/5175 எதுவாகவும் இருக்கலாம்).
5. Backup JSON-ஐ Restore செய்யலாம். ஒரே origin/port-ல் உள்ள browser storage மட்டுமே தானாகப் பகிரப்படும்.

## Birth Place
- Birth Place-ல் ஊர் + மாநிலம் + நாடு Type செய்யவும்.
- Search Place அழுத்தவும்; இணையம் இருந்தால் OpenStreetMap Nominatim இடங்கள் காட்டப்படும்.
- சரியான ஊரை தேர்வு செய்த பிறகு Automatic Calculate அழுத்தவும்.
- Latitude/Longitude UI-ல் இல்லை; தேர்ந்தெடுத்த இடத்தின் coordinates மட்டும் உள்ளே சேமிக்கப்படும்.
- இணையச் சேவை இல்லாவிட்டால் சில மாதிரி நகர மைய இடங்கள் மட்டும் கிடைக்கும்.
- UTC Offset-ஐ இன்னும் சரிபார்த்து உள்ளிட வேண்டும்; time-zone auto-detection இந்த version-ல் இல்லை.

## Advanced Rule Conditions
- Transit Rasi, Lagna Rasi, Moon Rasi, additional natal planet/rasi/house ஆகியவை Rule Entry மற்றும் PDF Review-ல் உள்ளன.
- எல்லா தேர்ந்தெடுக்கப்பட்ட நிபந்தனைகளும் பொருந்தினால்தான் Rule வரும்.
- Condition Notes என்பது மனித ஆய்வுக்கான குறிப்பு; கணினி அதை தானாகப் பொருத்திப் பார்க்காது.
- PDF OCR-ல் பிழைகள் இருக்கலாம்; ஒவ்வொரு விதியையும் அசல் PDF-ல் உறுதிப்படுத்திய பிறகே Approve செய்யவும்.
- இது local browser storage பயன்பாடு; production login/server இன்னும் இல்லை.
- Automatic Horoscope கணக்கீடு தோராயமானது; துல்லியமான ஜோதிட ephemeris அல்ல.
