# Contributing to MindSense

Thank you for your interest in contributing to **MindSense**! We welcome community contributions that help enhance user well-being, accessibility, transparency, and computational empathy.

---

## Code of Conduct

By participating in this project, you agree to abide by our code of conduct: maintain an inclusive, respectful, kind, and supportive environment for everyone.

---

## Getting Started

1. **Fork the repository** on GitHub.
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/<your-username>/mindsense-wellbeing.git
   cd mindsense-wellbeing
   ```
3. **Install dependencies**:
   ```bash
   npm install
   ```
4. **Create a descriptive feature branch**:
   ```bash
   git checkout -b feature/your-feature-name
   ```

---

## Development Workflow

- **Start full dev environment (Backend + Frontend)**:
  ```bash
  npm run dev
  ```
- **Lint verification**:
  ```bash
  npm run lint
  ```
- **Production bundle build**:
  ```bash
  npm run build
  ```

---

## Contribution Guidelines

1. **Accessibility First**: MindSense is designed to be gentle, intuitive, and accessible. Avoid sudden high-contrast flashing, aggressive notifications, or dark patterns.
2. **Maintain Privacy by Design**: Never send raw user check-ins or reflections to unauthenticated third-party services or telemetry trackers.
3. **Transparent Logic**: Any algorithmic features, mood estimation heuristics, or recommendations should be explainable and accompanied by helpful rationale.
4. **Code Quality**:
   - Ensure clean formatting and zero lint errors (`npm run lint`).
   - Ensure `npm run build` succeeds without bundle or chunk errors.

---

## Submitting a Pull Request

1. Push your commits to your branch on GitHub:
   ```bash
   git push origin feature/your-feature-name
   ```
2. Open a Pull Request against the `main` branch.
3. Complete the pull request checklist detailing the changes, motivation, and visual evidence (screenshots/recordings for UI changes).
