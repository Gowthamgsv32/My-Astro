# My Astrology AI V1.0

Tamil-first, local-first astrology rule-matching website. Automatic approximate sidereal chart + manual entry.

## Run on Windows
1. Install Node.js 20+.
2. Open terminal in this folder.
3. Run `npm install`.
4. Run `npm run dev` and open the URL displayed (usually http://localhost:5173).
5. For production bundle, run `npm run build`; deploy the `dist` directory to static hosting.

## Features
- Approximate geocentric Sun, Moon, Mars, Mercury, Jupiter, Venus and Saturn longitudes using astronomy-engine.
- Approximate Lahiri sidereal conversion, mean Rahu/Ketu and whole-sign ascendant houses.
- Manual sign entry for ascendant and all nine grahas.
- Rule creation by planet, house, sign and category, with Tamil prediction text.
- Deterministic rule matching; no AI model/API needed or claimed.
- Customer history, reports, browser print-to-PDF, JSON backup/restore.

## Important limitations
- The approximate ayanamsa, lunar nodes, ascendant and planetary calculations are NOT validated against professional Panchangam/Swiss Ephemeris. Never present these as certified precise birth charts.
- No birth-place geocoding: enter correct latitude, longitude and timezone offset yourself. No DST auto-detection.
- The manual mode stores sign placements only, not exact degrees. It cannot compute nakshatra, dasa or divisional charts.
- One rule is a single planet's conjunction of optional house/sign conditions. Cross-planet and complex logical expressions are planned for V1.1.
- Predictions are exactly the text entered by the astrologer; there is no generative AI or inference of new facts.
- Data is saved only in this browser's localStorage. It is not synchronized between devices and can be lost when browser data is cleared. Export JSON backups regularly.
- The `schema.sql` is an optional secure Supabase design for a future version; this app does not yet connect to Supabase, provide accounts or cloud storage.
- Astrology is a traditional interpretive practice, not a scientifically established predictive method. Avoid treating outputs as a substitute for medical, financial or legal advice.

## Suggested workflow
1. Open Astrology Rules and add rules with conditions and text.
2. Open Jathagam, enter name and birth details, calculate or manually enter placements.
3. Click Prediction, review matched rules and save the report.
4. Use Print / Save PDF or Backup JSON.

## Technical files
- `src/astro.js`: chart calculations.
- `src/main.js`: app UI, rule matching, local storage, reports.
- `src/style.css`: responsive design and print layout.
- `schema.sql`: future Supabase tables and RLS policies.
