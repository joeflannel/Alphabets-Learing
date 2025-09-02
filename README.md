# Alphabet Mind — Alphabets Trainer (React + Vite)

Learn Greek, Cyrillic, Arabic, and Georgian letters through quick click practice with progressive mastery.

Features
- Practice mode with keyboard shortcuts (1–4) and IPA
- Review mode for mastered letters
- Deck view showing XP, level, and progress per letter
- Daily XP decay and batch unlocks as you level up

Auto-setup (one step)
- Windows: double-click `start.bat`, or run in PowerShell: `./setup.ps1`
- macOS/Linux: run in terminal: `bash ./setup.sh`

Tip: The provided `setup.ps1` (Windows) and `setup.sh` (macOS/Linux) will attempt to install Node.js LTS automatically if missing, then install dependencies, build, and start the app.

Quick start
- Windows PowerShell:
  1. cd .\clicker\
  2. npm install
  3. npm run dev
  4. Open the URL shown (default http://localhost:5173)
- macOS/Linux:
  1. cd clicker
  2. npm install
  3. npm run dev
  4. Open the URL shown

Download and run (no dev tools needed)
1) Download this repository as ZIP and extract it
2) Open a terminal in the extracted clicker folder
3) Install Node.js LTS (if you don’t have it): https://nodejs.org
4) Run:
   - npm install
   - npm run build
   - npm run serve:dist
5) Open http://localhost:4173

Build Android APK
1) Install Android Studio + SDKs
2) In this folder:
   - npm install
   - npm run android:build
3) Android Studio opens; use Build > Build Bundle(s)/APK(s) > Build APK(s)
4) Find the unsigned APK in app/build/outputs/apk/debug or create a signed release APK via Build > Generate Signed Bundle/APK

Scripts
- dev: start the Vite dev server with HMR
- build: type‑check and build production assets
- preview: preview the production build via Vite
- serve:dist: serve the built app on a local static server

Project structure
- src/screens — pages (SelectAlphabet, Practice, Review, Deck, Speed)
- src/state — persistence and progression logic
- src/utils — phonetic utilities (IPA)
- public/images — themed card images per alphabet

Requirements
- Node.js 18+ (LTS recommended)
- npm 9+

Troubleshooting
- If npm run dev says package.json not found, cd into the clicker directory first.
- If Tailwind CSS complains, ensure @tailwindcss/postcss is installed and restart the dev server.

