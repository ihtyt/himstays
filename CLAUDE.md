# CLAUDE.md

HimStays (package name `major-project`): an Airbnb-style stay-booking web app. Server-rendered Express + EJS + MongoDB (Mongoose), Passport local auth.

## Commands

- `npm run demo` — zero-setup demo: embedded MongoDB (`mongodb-memory-server`), seeds 29 listings + a demo user on first run, serves on http://localhost:8080. Login `demo` / `demo1234`. Data persists in `.demo-db/` (gitignored); delete that folder to reset.
- `npm run showcase` — **front-end-only presentation build** in `showcase/` (plain HTML/CSS/JS, hash routing, no backend, no accounts), served at http://localhost:5173 by `scripts/showcase.js`. Can also be opened directly via `showcase/index.html`. All state (login, bookings, wishlist, reviews, hosted listings) is in `localStorage` under `himstays.showcase.v1`; clear it to reset. Listings are Himachal-themed mock data in `showcase/app.js` (`SEED`), with photos chosen to match each place. The AI planner and video call are simulated client-side. Voice input (planner, login name, footer feedback) uses the browser's `SpeechRecognition` (resolved lazily via `getSR()`; works only on localhost/https in Chrome/Edge/Safari); the transcript is parsed by `parseTripRequest()` (rule-based, no LLM) and turned into a visible system prompt by `buildSystemPrompt()`. Passwords are deliberately never voice-entered. A real mic can't be tested in the Claude browser pane (mic is blocked), so tests there use a fake `SpeechRecognition` that must override both `window.SpeechRecognition` and `window.webkitSpeechRecognition`. This is independent of the Express app.
- `npm start` — real run (`node app.js`); needs a `.env` (copy `.env.example`) with at least `ATLASDB_URL` and `SECRET`.
- `npm run seed` — seeds a local `mongodb://127.0.0.1:27017/Wanderlust` DB from `models/init/data.js`. Note: it hardcodes an owner ObjectId that won't exist in a fresh DB; `scripts/demo.js` is the better seed path.
- No test suite or linter is configured.

## Layout

- `app.js` — entry point: DB connect, session store (connect-mongo), passport, route mounting, 404/error handlers. Listens on port 8080 (hardcoded).
- `routes/` → `controllers/` → `models/`. Routers: `listing` (CRUD, booking, `/geocode` proxy to OSM Nominatim), `review`, `user` (auth), `ai` (Gemini trip planner, `POST /api/ai/plan`), `video` + `call` (Agora video calls between guest and host, with `CallRequest` model).
- `views/` — EJS templates using `ejs-mate` layout (`views/layout/boilerplate.ejs`). `public/` — static CSS/JS.
- `middleware.js` — `isLoggedIn`, `isOwner`, Joi validation (`schema.js`).
- `cloudConfig.js` — Cloudinary storage for listing image uploads.
- `components/AITripPlanner.jsx` — not wired into the build (no bundler); the live planner is `views/ai/planner.ejs`.

## External services (all optional for the demo)

| Feature | Env vars | Without them |
|---|---|---|
| Image upload on create/edit listing | `CLOUD_NAME`, `CLOUD_API_KEY`, `CLOUD_API_SECRET` | Falls back to local disk (`public/uploads/`, gitignored) |
| AI trip planner | `GEMINI_API_KEY` | `/api/ai/plan` returns an error |
| Video calls | `AGORA_APP_ID`, `AGORA_APP_CERTIFICATE` | Token endpoint fails |
| Map geocoding | none (`NOMINATIM_USER_AGENT` optional) | Needs internet access |

## Gotchas

- `.env` is gitignored; never commit secrets.
- `package.json` pins `engines.node` to 18.13.0; the project also runs on newer Node (tested on v24).
- `npm audit` reports vulnerabilities (notably `multer@1.x`); not yet addressed.
