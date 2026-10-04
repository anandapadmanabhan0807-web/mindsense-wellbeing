# MindSense

A lightweight, privacy-first mental well-being and daily reflection web app built with React and Node.js.

Most wellness apps today push paid subscriptions, ads, or send your personal thoughts to third-party cloud servers. MindSense is designed to run locally on your own machine — your check-ins, journal notes, and habit logs stay isolated and stored on your local disk.

---

## Features

- **Daily Mood Check-Ins**: Log how you're feeling using text or voice recording. The built-in sentiment engine analyzes your tone across 7 emotional states (`happy`, `calm`, `neutral`, `sad`, `stressed`, `angry`, `anxious`) and gives gentle, context-aware suggestions.
- **Local & Private NLP**: The emotion analyzer runs directly within the project using an open lexicon and token-matching engine. No text is ever sent to OpenAI, Google, or any external analytics API.
- **Somatic & Breathing Tools**: Interactive visual breathing widget supporting both **Box Breathing (4-4-4-4)** and **4-7-8 Deep Relaxation**, alongside a 5-minute screen-break timer and sleep wind-down checklist.
- **My Day Routine Planner**: Set up customizable daily intentions, habit reminders, and mindful tasks with one-tap completion.
- **Progressive Bodyweight Training**: Set your baseline capacity (push-ups, squats, plank, walking) and track gradual, adaptive progression that adjusts based on your actual workout feedback.
- **Private Journal**: Write reflections with customizable tags, mood associations, and quick thought prompts. Filter entries by keyword, tag, or date.
- **Mood History & Insights**: View your emotional trajectory over 7 and 30 days with interactive SVG charts. Shows behavioral patterns once you log at least 3 check-ins.
- **Self-Reflection Quiz & Mental Breaks**: A 5-question daily pulse check and casual mini-games (Mindful Memory Match & Serenity Tap) to give your mind a quiet 2-minute reset.
- **Dark & Light Modes**: Clean dark-navy theme by default, with an optional crisp light mode, sound cues, and a reduced-motion toggle.

---

## Tech Stack

- **Frontend**: React 19, Vite 8, Vanilla CSS, Lucide React icons
- **Backend**: Node.js (>=20), Express 5, CORS
- **Storage**: Local file-backed JSON store (`server/data/mindsense.json`)
- **Sound**: Synthesized on-the-fly via Web Audio API (no external audio files or autoplay)

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v20 or higher
- `npm` v9 or higher

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/anandapadmanabhan0807-web/mindsense-wellbeing.git
   cd mindsense-wellbeing
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start both the backend and frontend:
   ```bash
   npm run dev
   ```

Once running, open your browser to:
- **Frontend**: [http://localhost:3000](http://localhost:3000)
- **Backend API**: [http://localhost:5001/api/health](http://localhost:5001/api/health)

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts both the Express backend (`:5001`) and Vite dev server (`:3000`) concurrently |
| `npm run client` | Starts only the Vite frontend dev server |
| `npm run server` | Starts only the Express API backend server |
| `npm run build` | Builds the production bundle in `dist/` |
| `npm run lint` | Runs `oxlint` across all project files |
| `npm run preview`| Locally previews the production build |

---

## How the Emotion Analyzer Works

Rather than relying on opaque third-party AI APIs that could expose private journal text, MindSense uses an inspectable, rule-based affective NLP engine:

1. **Tokenization & Negation**: Splits user text into word stems while capturing negation pairs (e.g. `"not happy"`, `"never felt better"`).
2. **Lexicon Matching**: Evaluates word tokens against curated emotional valence dictionaries.
3. **Contextual Modifiers**: Applies intensity multipliers (e.g. `"extremely"`, `"somewhat"`) and inverts sentiment when negations are detected.
4. **Softmax Scoring**: Normalizes raw emotional scores into calibrated percentages summing to 100%.
5. **Client-Side Fallback**: If the Express backend is ever unreachable, the frontend automatically falls back to an embedded browser-based analyzer so you never lose the ability to reflect.

---

## Demo Accounts

You can test the application without creating a new account:

- **Guest Mode**: Click **"Continue as Guest"** on the login screen for instant access.
- **Preloaded Demo Account**:
  - **Email**: `alex@example.com`
  - **Password**: `password123`

---

## Project Structure

```text
├── server/
│   ├── data/
│   │   └── mindsense.json         # Local JSON database
│   ├── services/
│   │   ├── emotionAnalyzer.js     # Rule-based NLP classifier & softmax math
│   │   └── suggestionsEngine.js   # Contextual self-care recommendations
│   ├── db.js                      # Atomic file write wrapper & query methods
│   └── index.js                   # Express REST server & route definitions
├── src/
│   ├── api/
│   │   └── client.js              # Fetch client with offline fallback handling
│   ├── components/                # Reusable UI widgets, charts, and modals
│   ├── pages/                     # Main views (Dashboard, CheckIn, Journal, etc.)
│   ├── services/                  # Sound synthesizer & browser-side NLP fallback
│   ├── App.jsx                    # Root view switcher & authentication state
│   ├── index.css                  # CSS custom properties, themes, and layouts
│   └── main.jsx                   # React DOM entry point
├── package.json
├── vite.config.js
└── README.md
```

---

## Privacy & Data Ownership

- **Zero Tracking**: No Google Analytics, no telemetry cookies, no tracking pixels, and no third-party scripts.
- **Local Storage**: All your reflections and habit data stay on your machine in `server/data/mindsense.json`.
- **Export & Purge**: You can download all your data as a JSON file anytime under **Settings** → **Data Management**, or permanently wipe all personal records with one click.

---

## Important Notice

MindSense is an independent, open-source tool created strictly for personal reflection, daily habit tracking, and relaxation. It is **not** medical software, a crisis intervention service, or a replacement for professional therapy or psychiatric diagnosis.

If you or someone you know is in acute distress, please reach out to professional support:

- **India**: Tele-MANAS — `14416` (24/7 toll-free)
- **US & Canada**: Call or text `988` (Suicide & Crisis Lifeline)
- **UK**: Call `111` or text `SHOUT` to `85258`
- **International**: [findahelpline.com](https://findahelpline.com/) or [Befrienders Worldwide](https://www.befrienders.org/)

---

## License

This project is open source and available under the [MIT License](LICENSE).
