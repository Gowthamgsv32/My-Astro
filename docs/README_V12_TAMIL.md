# My Astrology AI V1.2

## Windows Installation
1. ZIP extract செய்யவும்.
2. `package.json` இருக்கும் folder-ல் CMD திறக்கவும்.
3. `npm install` பின்னர் `npm run dev`.
4. Browser: http://localhost:5173/

## V1.2
- பழைய V1.1 browser localStorage key-ஐ பயன்படுத்துகிறது; அதே Chrome origin localhost:5173 என்றால் பழைய Rules/Customers/Reports கிடைக்கும்.
- PDF Knowledge-ல் search செய்து **Review / Import** அழுத்தி, விதி வகை (கிரகம் / பாவகம்), நிபந்தனை, category, தமிழ் பலனை சரிபார்த்து **Approve & Save Rule** அழுத்தவும்.
- கோச்சார ராகு ராசி தேர்வு செய்து Prediction உருவாக்கவும். 12 பாவக கணக்கு whole-sign லக்னத்தைப் பயன்படுத்துகிறது.
- பலன்கள் category வாரியாகத் தொகுக்கப்படும்; source PDF/page காட்டப்படும்.
- JSON Backup எடுத்து வைத்துக் கொள்ளவும். Cloud database இணைக்கப்படவில்லை.

## Limitations
- 1,988 OCR பகுதிகள் அனைத்தும் தேடக்கூடியவை; அனைத்தும் automatic prediction rules அல்ல. Manual review/approval அவசியம்.
- 8 தொடக்க sample rules உள்ளன. அவை PDF உரைகளின் சுருக்கமான மாதிரிகள்.
- கிரகக் கணக்கீடு approximate; தொழில்முறை துல்லிய ஜாதகமாகக் கருத வேண்டாம்.
- தசா/நட்சத்திரம்/பார்வை/கூட்டு கிரகத் தர்க்கம் இன்னும் செயல்படுத்தப்படவில்லை.
- இந்தப் பலன்கள் பாரம்பரிய ஜோதிட விளக்கங்கள்; அறிவியல் ரீதியாக உறுதிசெய்யப்பட்ட முன்னறிவிப்புகள் அல்ல.
