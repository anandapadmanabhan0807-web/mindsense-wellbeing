# Security Policy

MindSense handles personal reflections, mood logs, and private journal entries. Even though it is designed to run locally, we treat security and privacy with the same care expected of production software.

---

## Supported Versions

Security fixes are applied to the active release branch:

| Version | Supported |
| --- | --- |
| `1.0.x` | Yes |

---

## Built-In Security Controls

MindSense ships with the following safeguards out of the box:

- **Authentication & Passwords:** Passwords are hashed with `bcrypt` (cost factor 12) and never stored or logged in plaintext. Sessions use short-lived (1-hour) `HS256` JWTs with `jti` revocation on logout.
- **Cookie & Token Hygiene:** Session tokens are stored in `HttpOnly`, `SameSite=Strict` cookies (with `Secure` enabled in production) and kept out of `localStorage` on the client.
- **CSRF Protection:** State-changing requests authenticated via session cookies are protected with a double-submit `csrfToken` cookie and `X-CSRF-Token` header verified via `crypto.timingSafeEqual`.
- **Input Validation & Limits:** Request bodies are capped at `50kb` and validated with strict `zod` schemas and length limits.
- **Headers & CORS:** `helmet` enforces Content Security Policy (`default-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'`), and CORS is restricted to `FRONTEND_URL`.
- **Rate Limiting:** Dedicated `express-rate-limit` windows protect global routes, authentication endpoints (`/api/auth/*`), and emotion analysis (`/api/analyze`).
- **Local-First Isolation:** All user data is scoped by authenticated `userId` and stored locally without third-party telemetry or external AI API calls.

---

## Self-Hosting & Production Checklist

If you deploy MindSense beyond `localhost`:

1. Set `NODE_ENV=production` so HTTPS redirects, HSTS, and `Secure` cookies are enforced.
2. Generate a unique, random `JWT_SECRET` (minimum 32 characters) and **never** commit `.env` or `server/data/mindsense.json` to version control.
3. Set `FRONTEND_URL` to your exact HTTPS origin.

---

## Reporting a Vulnerability

If you find a security issue, authentication bypass, or accidental data exposure, thank you for helping keep MindSense safe.

1. **Please do not open a public GitHub issue** for security vulnerabilities.
2. Report the details privately using **GitHub Security Advisories** (under the repository's **Security** tab) or by contacting the repository maintainer directly.
3. Share as much context as you can—affected file or route, steps to reproduce, and any suggested fix.
4. We aim to acknowledge every report within **48 hours** and keep you updated until a fix is verified and released.
