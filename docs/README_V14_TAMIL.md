# My Astrology AI V1.4 — Lahiri / Chitrapaksha

1. V1.3-இல் Backup JSON எடுக்கவும்.
2. Windows-ல் Python 3.10+ மற்றும் Node.js நிறுவப்பட்டிருக்க வேண்டும்.
3. இந்த folder-இல் `START_V14.bat` double click செய்யவும். இது `pyswisseph` install செய்து Python backend (127.0.0.1:8765), Vite frontend இரண்டையும் தொடங்கும்.
4. CMD காட்டும் Local URL (localhost:5173 அல்லது வேறு port) திறக்கவும்.
5. Place Search செய்து ஊரைத் தேர்வு செய்யவும்; தேதி, நேரம், UTC offset உள்ளிட்டு Automatic Calculate அழுத்தவும்.
6. Existing V1.3 localStorage backup-ஐ Restore JSON மூலம் மீட்டெடுக்கலாம்.

**Important**: Swiss Ephemeris API Lahiri sidereal mode, mean lunar node, Placidus ascendant and whole-sign houses for rule matching. Swiss `.se1` ephemeris data files are not bundled; the library can fall back to Moshier calculations, which is explicitly displayed. For production/precision work, install official Swiss ephemeris data and validate charts against trusted references. Historical time zone/DST is NOT automatically inferred: enter the correct historical UTC offset. Birthplace geocoding provides approximate place coordinates. Astrology predictions are interpretive, not scientifically validated.
