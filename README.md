<div align="center">

# MindSense

### Intelligent Emotional Self-Awareness & Mental Well-Being Platform

An open, privacy-first web application designed for mindful self-reflection, affective emotional analysis, somatic regulation, and consistent wellness habits. Built with zero tracking, zero ads, and local data isolation.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Code Style: oxlint](https://img.shields.io/badge/Linter-oxlint-F97316?style=for-the-badge)](https://oxc.rs/)

[Key Features](#key-features) • [Tech Stack](#tech-stack) • [NLP Pipeline](#nlp-pipeline) • [Quick Start](#quick-start) • [API Reference](#api-reference) • [Privacy & Safety](#privacy-safety)

</div>

---

> [!IMPORTANT]
> **Safety & Medical Disclaimer:** MindSense is created exclusively for personal reflection, emotional self-awareness, and relaxation practice. It is **not** medical software, a crisis hotline, psychological counseling, or a diagnostic tool for psychiatric conditions. If you or someone you know is experiencing acute distress, please refer to the [Crisis Resources](#crisis-support) section below.

---

## 🌟 Overview

Modern wellness applications frequently suffer from aggressive monetization, public feeds, intrusive tracking, and opaque black-box AI algorithms.

**MindSense** approaches mental well-being from a different angle:
- **Low Cognitive Overhead:** Curated dark-navy design system engineered to soothe tired eyes, reduce sensory stimulation, and provide an instant sense of calm.
- **Explainable Emotion NLP:** Transparent linguistic sentiment engine that shows the tokens, negations, and normalized probability distributions behind each assessment.
- **Local Data Autonomy:** All records remain securely stored on your local machine using an isolated JSON database with atomic file writes. Your thoughts are never sold, processed for ads, or used to train third-party AI models.
- **Offline Resilience:** The client application includes an embedded browser NLP fallback engine that continues to provide real-time analysis even if your network or server drops.

---

<a id="key-features"></a>
## 🚀 Key Features

```
                                      ┌───────────────────────────────┐
                                      │       MindSense Platform      │
                                      └──────────────┬────────────────┘
             ┌─────────────────────────┬─────────────┴─────────────┬─────────────────────────┐
             ▼                         ▼                           ▼                         ▼
   ┌───────────────────┐     ┌───────────────────┐       ┌───────────────────┐     ┌───────────────────┐
   │ Daily Check-Ins   │     │  Somatic Calming  │       │ Behavioral Habit  │     │ Games & Quizzes   │
   │ • Voice & Text    │     │ • Box Breathing   │       │ • My Day Planner  │     │ • Focus Reaction  │
   │ • Explainable NLP │     │ • 5-4-3-2-1 Sense │       │ • Active Training │     │ • Memory Recall   │
   │ • Confidence Dist │     │ • Sleep Hygiene   │       │ • XP & Milestones │     │ • Self-Compassion │
   └───────────────────┘     └───────────────────┘       └───────────────────┘     └───────────────────┘
```

### 1. Dual-Modal Check-Ins (Text & Voice)
- **Natural Voice Recording:** Capture your thoughts through voice notes with instantaneous live playback and client-side transcription.
- **7 Affective Emotion States:** Quantifies valence across `happy`, `calm`, `neutral`, `sad`, `stressed`, `angry`, and `anxious`.
- **Explainable Sentiment Cards:** Highlights positive/negative keyword anchors, contextual intensifiers, and soft-max confidence percentages.

### 2. Nervous System & Somatic Regulation
- **Interactive Breathing Visualizer:** Fluid pacing widget supporting both **4-7-8 Deep Relaxation** and **4-4-4-4 Box Breathing** rhythms.
- **5-4-3-2-1 Sensory Grounding Guide:** Step-by-step walkthrough for de-escalating anxiety spikes by re-orienting to physical senses.
- **Evening Wind-Down Checklist:** Frictionless, low-effort checklist to disconnect from blue light and prepare the nervous system for sleep.

### 3. Habit Formation & Physical Training
- **My Day Daily Routine:** Track customizable wellness habits, hydrate reminders, and evening wind-downs with one-tap completion.
- **Progressive Bodyweight Training:** Built-in workout planner customized to your current capacity (push-ups, bodyweight squats, forearm planks, mobility sessions) with adaptive fatigue feedback.
- **Gamification & Level Progression:** Earn experience points (XP), build healthy streaks, and unlock achievements for consistent mindful habits.

### 4. Private Journal & Behavioral Insights
- **Distraction-Free Journal:** Filter reflections by tags, dates, and mood indicators.
- **Dynamic Trend Visualization:** Interactive mood trajectory charts spanning 7, 14, and 30-day horizons.
- **Emotion Distribution:** Pinpoint recurring emotional triggers and identify stability patterns over time.

---

<a id="nlp-pipeline"></a>
## 🔬 Transparent NLP Pipeline

Unlike closed commercial APIs, MindSense’s affective engine is completely inspectable:

```
[Raw User Input]
       │
       ▼
 [Tokenization & Cleaning] ──> Preserves negation phrases ("not happy", "never felt worse")
       │
       ▼
 [Lexicon Matching]       ──> Cross-references an affective dictionary across 7 emotional vectors
       │
       ▼
 [Contextual Modifiers]   ──> Applies intensity multipliers ("deeply", "extremely") & inversion flips
       │
       ▼
 [Softmax Normalization]  ──> Converts raw scores into calibrated probabilities summing to 100%
       │
       ▼
 [Plain-English Output]   ──> Generates readable justification explaining detected sentiment
```

---

<a id="tech-stack"></a>
## 🛠 Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 8, Vanilla CSS Design System, Lucide Icons |
| **Backend** | Node.js (>=20), Express 5, CORS |
| **Data Storage** | Atomic file-backed JSON engine (`server/data/mindsense.json`) |
| **Tooling & Quality** | oxlint, concurrently |

---

<a id="quick-start"></a>
## ⚡ Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) (Version **20.x** or higher recommended)
- `npm` (Version **9.x** or higher)

### 1. Clone the Repository
```bash
git clone https://github.com/anandapadmanabhan0807-web/mindsense-wellbeing.git
cd mindsense-wellbeing
```
*(If you forked the repository, replace `anandapadmanabhan0807-web` with your GitHub username)*

### 2. Install Dependencies
```bash
npm install
```

### 3. Run the Development Server
```bash
npm run dev
```
This concurrently boots:
- The **Express REST API** on [http://localhost:5001](http://localhost:5001)
- The **Vite React Client** on [http://localhost:3000](http://localhost:3000)

### 4. Build for Production
To generate a production-ready, minified bundle with optimized chunking:
```bash
npm run build
```

---

## 🔑 Demo & Test Credentials

You can test the application without registration using either of the following:

- **Instant Guest:** Click **Continue as Guest** on the authentication dialog.
- **Preloaded Demo Account:** Click **Fill Demo Account** or input:
  - **Email:** `alex@example.com`
  - **Password:** `password123`

---

<a id="api-reference"></a>
## 📚 API Reference

The backend provides a RESTful interface consumed by the frontend client:

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register new account |
| `POST` | `/api/auth/login` | Login with email and password |
| `GET` | `/api/auth/me` | Fetch active authenticated session |
| `POST` | `/api/auth/guest` | Generate temporary guest session |
| `POST` | `/api/analyze` | Run NLP affective emotion classifier |
| `GET` | `/api/checkins` | Retrieve historical check-ins |
| `POST` | `/api/checkins` | Save daily check-in with emotion scores |
| `DELETE`| `/api/checkins/:id` | Delete specific check-in record |
| `GET` | `/api/journals` | Fetch private journal entries |
| `POST` | `/api/journals` | Create a new journal entry |
| `DELETE`| `/api/journals/:id` | Erase journal entry |
| `GET` | `/api/activities` | Get daily checklist items |
| `PATCH`| `/api/activities/:id`| Toggle activity completion |
| `GET` | `/api/gamification` | Get XP level, streak, and unlocked badges |
| `GET` | `/api/insights` | Retrieve aggregate behavioral patterns |
| `DELETE`| `/api/user/data` | Permanent one-click erasure of all user records |

---

## 📂 Project Structure

```
├── .github/
│   ├── workflows/ci.yml         # GitHub Actions automated lint & build
│   ├── ISSUE_TEMPLATE/          # Bug report & feature templates
│   └── pull_request_template.md # Standard PR checklist
├── public/                      # Static assets & web manifest icons
├── server/
│   ├── data/                    # Local persistent store (mindsense.json)
│   ├── services/
│   │   ├── emotionAnalyzer.js   # NLP affective classifier & softmax math
│   │   └── suggestionsEngine.js # Contextual recommendations mapper
│   ├── db.js                    # Database interface & atomic write engine
│   └── index.js                 # Express server & API routes
├── src/
│   ├── api/
│   │   └── client.js            # HTTP client with offline fallback support
│   ├── components/              # Modular UI components (charts, modals, widgets)
│   ├── pages/                   # Application views (Dashboard, CheckIn, Journal, etc.)
│   ├── services/                # Sound effects engine & client-side NLP
│   ├── App.jsx                  # Main router and user state management
│   ├── index.css                # CSS variables, dark theme tokens & keyframes
│   └── main.jsx                 # Application entry point
├── CONTRIBUTING.md              # Contributor guidelines
├── LICENSE                      # MIT Open-Source License
├── package.json                 # Project scripts & dependencies
├── README.md                    # Project documentation
├── SECURITY.md                  # Security & vulnerability reporting policy
└── vite.config.js               # Vite bundler & vendor chunking configuration
```

---

<a id="privacy-safety"></a>
## 🔒 Privacy & Safety

- **Zero Cloud Tracking:** MindSense does not load Google Analytics, Meta Pixels, or telemetry SDKs.
- **One-Click Data Purge:** Under **Settings** → **Data Management**, you can export all your data in JSON format or trigger a permanent purge from the database.
- **Encrypted Local Storage:** User sessions are maintained locally without transmitting unauthorized cookies to external domains.

---

<a id="crisis-support"></a>
## 🆘 Crisis Support & Helplines

If you are experiencing overwhelming distress, thoughts of self-harm, or severe anxiety, please connect with a trained professional:

- **India:** Tele-MANAS — `14416` (Toll-Free, 24/7)
- **United States & Canada:** Call or Text `988` (Suicide & Crisis Lifeline)
- **United Kingdom:** Call `111` or text `SHOUT` to `85258`
- **Australia:** Call `13 11 14` (Lifeline)
- **International:** Find local resources via [Befrienders Worldwide](https://www.befrienders.org/) or [findahelpline.com](https://findahelpline.com/)

---

## 📄 License

This repository is licensed under the [MIT License](LICENSE).
