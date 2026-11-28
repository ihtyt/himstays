# HimStays

Mountain stays across Himachal Pradesh: browse, book, review, host, plan trips.

This repo has two ways to run it:

| | What | Needs |
|---|---|---|
| **Showcase** (recommended for demos) | Front-end only, all interactions work with clicks, data saved in the browser | Node.js, or just a browser |
| **Full app** | Express + EJS + MongoDB version | Node.js + internet (first run downloads an embedded MongoDB) |

## Run on a Mac

### 1. Get the code

```bash
git clone <this-repo-url>
cd <repo-folder>
```

(Don't have git? Run `xcode-select --install`, or download the repo as a ZIP from GitHub and unzip it.)

### 2. Run the showcase

Nothing to install; it has no dependencies.

```bash
node scripts/showcase.js
```

Open **http://localhost:5173**.

No Node? Just double-click `showcase/index.html`; it works straight from the file. (Voice input needs `http://localhost`, so use the command above for that.)

Install Node if needed: `brew install node` (or download from https://nodejs.org, version 18 or newer).

### 3. (Optional) Run the full Express app

```bash
npm install
npm run demo
```

Open **http://localhost:8080** and log in with `demo` / `demo1234`. It starts its own embedded MongoDB and seeds sample data. The first run downloads a MongoDB binary (~100 MB), so it needs internet and takes a minute.

## Showcase notes

- Log in with any name and a password of 4+ characters, or tap "Continue as demo guest".
- Everything (bookings, wishlist, reviews, hosted listings) is stored in the browser's `localStorage`. Clear site data to reset.
- Photos load from Unsplash, so keep internet on. Offline, you'll see placeholders instead.
- The AI planner and video call are simulated in the browser.

## Voice input

Works on **http://localhost:5173** in **Chrome, Edge or Safari** (not Firefox). The first time you tap a mic, the browser asks for microphone permission; click Allow.

- **AI Trip Planner:** tap the big mic and say your plan, e.g. *"Four days in Manali with my wife, budget thirty thousand, we love food and trekking."* Your words are turned into text, then destination, days, travellers, budget and interests are pulled out, a prompt is built from them (shown under the result) and the itinerary is generated from it. You can also type or edit the text and press "Understand & plan".
- **Login:** tap the mic next to the name field and say your name. Passwords are never voice-entered.
- **Footer:** tap the mic in the "What should we add next?" box to dictate feedback.

Notes: speech-to-text is done by the browser (Chrome and Edge send the audio to their speech service, so internet is needed). Turning that text into a plan is done locally by simple rules in `showcase/app.js`; there is no external AI service or API key.

## Troubleshooting

- **Mic button greyed out:** the browser has no speech recognition (e.g. Firefox). Use Chrome, Edge or Safari.
- **"Microphone is blocked":** click the lock icon in the address bar, allow the microphone, and tap the mic again. On a Mac also check System Settings → Privacy & Security → Microphone for your browser.

- **Port already in use:** `PORT=5174 node scripts/showcase.js`
- **`command not found: node`:** install Node (see above), then reopen the terminal.
- **Blank page / old version:** hard refresh (Cmd+Shift+R).

## Real (non-demo) setup of the Express app

Copy `.env.example` to `.env` and fill in MongoDB, Cloudinary, Gemini and Agora values, then `npm start`. See `CLAUDE.md` for architecture notes.
