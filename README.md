# My Astrology AI (React)

Tamil-first astrology rule-matching app, built with React + Vite. This is the React version of V1.4.1.

**Live site:** https://gowthamgsv32.github.io/My-Astro/

## Features
- Birth details, place search (OpenStreetMap), and automatic Lahiri sidereal chart
- South Indian D1 (Rasi) and D9 (Navamsa) charts, nakshatra/pada, Moon sign and Lagna
- Manual planet entry
- Your own astrology rules (natal and transit-Rahu), plus advanced conditions
- PDF knowledge bank (1,988 extracted blocks) with review and approve into rules
- Prediction reports, customers, print/PDF, JSON backup and restore
- Data is saved in the browser's localStorage (same key as V1.x, so old data and backups still work)

## Chart calculation
1. **Swiss Ephemeris (precise):** if `server.py` is running at `http://127.0.0.1:8765`, it is used.
2. **Browser fallback (approximate):** if the backend can't be reached (for example on the live site), the chart is calculated in the browser with `astronomy-engine`. In tests it matched Swiss Ephemeris within about 0.01°. The page shows which engine was used.

## Run locally (Windows)
Double-click `START_V14.bat` (needs Python 3 and Node.js). It starts both the backend and the app.

Or by hand:
```bash
py -m pip install -r requirements.txt
py server.py
npm install
npm run dev
```

## Project layout
- `src/App.jsx`: app state, tabs, saving
- `src/components/`: UI (chart tab, birth form, South Indian chart, rules, knowledge, review modal, lists)
- `src/lib/astro.js`: chart calculation (backend and browser fallback)
- `src/lib/rules.js`: rule matching and validation
- `src/lib/storage.js`: localStorage, backup and restore
- `public/`: knowledge blocks and reviewed transit rules (JSON)
- `server.py`: Swiss Ephemeris Lahiri backend
- `schema.sql`: future Supabase design
- `docs/`: original V1.x READMEs (Tamil)

Pushes to `main` deploy to GitHub Pages automatically.

> Astrology is interpretive, not scientifically validated. Predictions are the text of your own rules, not AI-generated.
