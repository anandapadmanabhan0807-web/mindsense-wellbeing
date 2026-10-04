# MindSense

A simple, private mental well-being and daily reflection app built with React, Vite, and Express.

I built this project because most wellness and mood-tracking apps nowadays require paid subscriptions, bombard you with notifications, or send your personal thoughts to remote cloud servers. MindSense runs completely on your own machine — your check-ins, journal reflections, and daily habits stay stored on your local disk.

---

## Why I Built This

- **Privacy first**: No accounts required (there's a 1-click guest mode), no Google Analytics, no tracking cookies, and no telemetry.
- **Local emotion analysis**: The text sentiment engine runs directly in the repo using rule-based word matching. Your reflections never get sent to third-party AI APIs like OpenAI or Google.
- **Low-friction**: A calm, distraction-free dark interface designed to help you decompress after long screen hours.

---

## What's Inside

- **Daily Check-Ins**: Log how your day went via text or voice note. The analyzer estimates emotional tone (`happy`, `calm`, `neutral`, `sad`, `stressed`, `angry`, `anxious`) and gives gentle, context-aware suggestions.
- **Breathing & Wind-Down**: Interactive breathing circle supporting **4-7-8 Relaxation** and **Box Breathing (4-4-4-4)**, plus an evening screen wind-down checklist.
- **My Day Planner**: Add and tick off daily mindful intentions, water reminders, or walks without annoying streak pressure.
- **Adaptive Training**: A lightweight bodyweight exercise planner (push-ups, squats, plank, walking) that adjusts targets based on whether your last session felt easy, comfortable, or tough.
- **Private Journal**: Write freeform thoughts with tags and mood tags. Filter entries by keyword, tag, or date whenever you want to look back.
- **Trends & Insights**: Visual mood charts over 7 and 30 days to help you spot patterns across your week.
- **Mental Break Mini-Games**: Casual 2-minute reset games (a memory tile match and a gentle reaction tap game) to clear your head during work breaks.
- **Customizable**: Dark and light modes, subtle sound effects (synthesized with the Web Audio API so there are no sound files to load), and a toggle to turn off all motion effects.

---

## Tech Stack

- **Frontend**: React 19, Vite, Vanilla CSS, Lucide React icons
- **Backend**: Node.js, Express, CORS
- **Database**: Local JSON file (`server/data/mindsense.json`) with atomic file writes
- **Linter**: oxlint

---

## Running It Locally

### What you need:
- Node.js (version 20 or newer recommended)
- npm

### Steps:

1. Clone the repo:
   ```bash
   git clone https://github.com/anandapadmanabhan0807-web/mindsense-wellbeing.git
   cd mindsense-wellbeing
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

This starts both servers together:
- Frontend: [http://localhost:3000](http://localhost:3000)
- Backend API: [http://localhost:5001/api/health](http://localhost:5001/api/health)

> **Windows PowerShell note:** If you get an error saying `npm.ps1 cannot be loaded because running scripts is disabled`, run `npm.cmd run dev` or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` in PowerShell once.

---

## Project Structure

```text
mindsense-wellbeing/
├── server/
│   ├── data/mindsense.json       # Where your local data lives
│   ├── services/
│   │   ├── emotionAnalyzer.js    # Rule-based sentiment analyzer
│   │   └── suggestionsEngine.js  # Contextual self-care tips
│   ├── db.js                     # Local JSON read/write logic
│   └── index.js                  # Express API routes
├── src/
│   ├── api/client.js             # Frontend API client with offline fallback
│   ├── components/               # Charts, breathing widget, modals, navbars
│   ├── pages/                    # Dashboard, CheckIn, Journal, Training, etc.
│   ├── services/                 # Sound synthesizer & browser NLP fallback
│   ├── App.jsx                   # Main layout and routing
│   └── index.css                 # Colors, dark theme tokens, responsive styles
├── package.json
└── vite.config.js
```

---

## Useful Commands

- `npm run dev` — Starts both backend and frontend concurrently
- `npm run client` — Starts only the Vite frontend dev server
- `npm run server` — Starts only the Express API backend
- `npm run build` — Compiles the production build into `dist/`
- `npm run lint` — Runs oxlint for code verification

---

## Quick Demo Credentials

You can test the app without signing up:
- **Instant Guest**: Click **"Continue as Guest"** on the login screen.
- **Preloaded Demo Account**:
  - Email: `alex@example.com`
  - Password: `password123`

You can also export all your data as a JSON file or wipe everything with one click under **Settings** → **Data Management**.

---

## A Quick Note on Safety

MindSense is a personal hobby project built for self-reflection and habit tracking. It is **not** medical software, therapy, or a psychiatric diagnostic tool. 

If you or someone you know is having a difficult time or experiencing a crisis, please talk to someone who can help:

- **India**: Tele-MANAS — `14416` (24/7 toll-free)
- **United States & Canada**: Call or text `988`
- **United Kingdom**: Call `111` or text `SHOUT` to `85258`
- **International**: [findahelpline.com](https://findahelpline.com/)

---

## Contributing

Suggestions and pull requests are very welcome! If you find a bug or have an idea, feel free to open an issue.

## License

[MIT](LICENSE) — feel free to use, modify, and build on this however you like.
