# My Astrology AI V1.1 — கோச்சார ராகு Knowledge Integration

## இயக்குவது
Node.js 20+ தேவை. `npm install` பின் `npm run dev`.

## புதிய வசதிகள்
- 5 PDF-களிலிருந்து எடுத்த 1,988 text blocks PDF Knowledge tab-ல் searchable.
- Source-page references உடன் 8 manually reviewed sample transit rules.
- ஜாதகம் Automatic/Manual முறையில் உருவாக்கி, கோச்சார ராகு ராசியைத் தேர்ந்தெடுத்து Prediction உருவாக்கலாம்.
- கோச்சார ராகு, ஜனன கிரகம் உள்ள **அதே ராசியில்** இருந்தால் மட்டுமே sample rule பொருந்தும்.
- மற்ற 1,980 blocks review செய்யப்படாததால் அவை தானாக prediction ஆகாது.

## முக்கிய எச்சரிக்கை
PDF text extraction-ல் தமிழ் எழுத்துச் சிதைவுகள் உள்ளன. Source text review அவசியம். 8 விதிகளின் உரைகள் சுருக்கப்பட்டுள்ளன; ஜோதிடக் கூற்றுகளே தவிர நிரூபிக்கப்பட்ட உண்மைகள் அல்ல. கோச்சார ராகு ராசி பயனரால் வழங்கப்படுகிறது. Automatic chart தோராயமானது; production-use ephemeris validation தேவை. Data localStorage-ல் மட்டுமே சேமிக்கப்படும். Supabase integration இன்னும் இல்லை.
