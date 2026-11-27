# MindSense

A calm, local-first space for emotional check-ins, private journaling, and daily self-care—built with React, Vite, and Express.

Most wellness and mood-tracking apps lock basic reflection behind subscriptions, push noisy notifications, or send your most personal thoughts to remote cloud servers. MindSense takes a quieter approach: everything runs on your own machine, and your check-ins, journal entries, and daily plans stay right where they belong—on your local disk.

---

## Why MindSense Exists

- **Private by default:** Start immediately in Guest Mode or create an isolated local account. There are no analytics trackers, ad scripts, or third-party data sharing.
- **On-device emotion analysis:** Mood check-ins are evaluated locally using a rule-based affective lexicon with negation and intensity handling. Nothing you write is ever sent to external AI APIs.
- **Calm, low-friction design:** Built to feel steady and approachable after long hours at a screen, with dark and light themes, optional synthesized audio cues, and a full **Reduce Motion** toggle.

---

## Core Features

- **Mood Check-Ins (Text & Voice):** Write a quick reflection or record a voice note using browser speech recognition. MindSense estimates emotional tone across 7 states (`happy`, `calm`, `neutral`, `sad`, `stressed`, `angry`, `anxious`), explains which words shaped the result, and suggests practical next steps.
- **Overview & Longitudinal Trends:** View your latest check-in, 7-day and 30-day mood trajectories, and emotion distributions—with pattern insights unlocking once you have at least 3 check-ins.
- **Daily Plan:** Organize daily intentions, habits, and recovery breaks with optional reminder times and zero streak guilt.
- **Well-Being Tools:** Includes an interactive **Breathing Pacer** (4-7-8 Relaxation and Box Breathing), a 5-minute **Screen Break Timer**, an **End-of-Day Reflection** flow, and an **Evening Wind-Down** checklist.
- **Private Journal:** Capture longer thoughts with mood context and tags (`Work`, `Rest`, `Gratitude`, `Focus`, etc.), then search or filter by keyword, tag, mood, or date.
- **Readiness Pulse:** A quick 60-second check across energy, sleep quality, workload, and focus.
- **Activity Training:** A lightweight bodyweight routine planner (push-ups, squats, plank, walking, mobility) that adapts targets gently based on how your last session felt.
- **Full Data Control:** Export everything you've saved as JSON or erase your personal records in one click from **Settings** or **Privacy & Data**.

---

## Tech Stack

- **Frontend:** React 19, Vite 8, Vanilla CSS (custom design tokens, dark/light themes), Lucide icons
- **Backend:** Node.js (20+), Express 5, Helmet, CORS, Zod, JWT (`jsonwebtoken`), `bcrypt`, `express-rate-limit`
- **Storage:** Local JSON store (`server/data/mindsense.json`) with atomic temp-file writes
- **Tooling:** `oxlint`, `concurrently`

---

## Getting Started Locally

### Prerequisites

- **Node.js** `>= 20.0.0`
- **npm** `>= 9.0.0`

### 1. Clone and install

```bash
git clone https://github.com/anandapadmanabhan0807-web/mindsense-wellbeing.git
cd mindsense-wellbeing
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and set a strong `JWT_SECRET` (at least 32 characters—the server will refuse to start without one):

```bash
cp .env.example .env
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Paste the generated string into `JWT_SECRET=` inside `.env`.

### 3. Start the app

```bash
npm run dev
```

This runs both the backend and frontend together:
- **App (Frontend):** [http://localhost:3000](http://localhost:3000)
- **API Health Check:** [http://localhost:5001/api/health](http://localhost:5001/api/health)

> **Windows PowerShell tip:** If PowerShell blocks `npm` scripts, use `npm.cmd run dev` instead (or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once).

---

## Try It Without Signing Up

- **Guest Mode:** Click **Get Started** or **Continue as Guest** to jump straight in with a short-lived local session.
- **Personal Account:** Click **Sign In → Create an account** to keep your own isolated check-in history, journal, and daily plan locally.

---

## Useful Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts both the Express API (`:5001`) and Vite dev server (`:3000`) |
| `npm run client` | Starts only the Vite frontend |
| `npm run server` | Starts only the Express API server |
| `npm run build` | Builds the production frontend bundle into `dist/` |
| `npm run lint` | Runs `oxlint` across the codebase |

---

## Project Structure

```text
mindsense-wellbeing/
├── server/
│   ├── data/mindsense.json        # Local JSON database (gitignored)
│   ├── services/
│   │   ├── emotionAnalyzer.js     # Rule-based affective NLP engine
│   │   └── suggestionsEngine.js   # Context-aware self-care suggestions
│   ├── db.js                      # Atomic JSON persistence & user isolation
│   └── index.js                   # Express API, auth, CSRF & rate limiting
├── src/
│   ├── api/client.js              # API client with CSRF & offline fallback
│   ├── components/                # Navbar, Sidebar, Charts, BreathingWidget, Modals
│   ├── pages/                     # Landing, Dashboard, CheckIn, Journal, Training, etc.
│   ├── services/                  # Web Audio synthesizer & client NLP fallback
│   ├── utils/                     # Origin-aware motion & Web Vitals helpers
│   ├── App.jsx                    # Shell, lazy route loading & modal state
│   └── index.css                  # Design tokens, themes & motion primitives
├── .env.example                   # Environment variable template
├── SECURITY.md                    # Security architecture & vulnerability reporting
├── package.json
└── vite.config.js
```

---

## Safety & Crisis Support

MindSense is a personal self-reflection and habit-tracking tool. It is **not** medical software, therapy, or a clinical diagnostic system.

If you or someone close to you is going through a difficult moment or crisis, please reach out to a trusted person or a confidential 24/7 support line:

- **India:** Tele-MANAS — `14416` (24/7 toll-free)
- **United States & Canada:** Call or text `988` (Suicide & Crisis Lifeline)
- **United Kingdom:** Call `111` or text `SHOUT` to `85258`
- **International:** [findahelpline.com](https://findahelpline.com/)

---

## Contributing & License

Contributions, bug reports, and thoughtful UX suggestions are always welcome—see [CONTRIBUTING.md](CONTRIBUTING.md) to get started.

Licensed under the [MIT License](LICENSE).
