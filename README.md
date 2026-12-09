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
Everything runs in the browser, with no server needed. Charts are calculated with **Swiss Ephemeris compiled to WebAssembly** (`@swisseph/browser`):
- Lahiri ayanamsa, sidereal positions (Moshier ephemeris)
- Mean Rahu/Ketu, Placidus ascendant, whole-sign houses

This is the same method as the old Python `server.py` (V1.4). Tested on 200 random charts (1900–2100), the results were identical: no sign, house, nakshatra, pada or navamsa differences.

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
- `src/lib/rules.js`: rule matching and validation
- `src/lib/storage.js`: localStorage, backup and restore
- `public/`: knowledge blocks and reviewed transit rules (JSON)
- `schema.sql`: future Supabase design
- `docs/`: original V1.x READMEs (Tamil)

Pushes to `main` deploy to GitHub Pages automatically.

> Astrology is interpretive, not scientifically validated. Predictions are the text of your own rules, not AI-generated.

## Licence note
Swiss Ephemeris is AGPL-licensed (as was `pyswisseph`). Because the app uses it on a public website, its source code must stay publicly available.
