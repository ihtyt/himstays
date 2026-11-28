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
git clone https://github.com/sharmagireesh/major-project.git
cd major-project
git checkout showcase-demo      # the branch that contains the showcase
```

(Don't have git? Run `xcode-select --install`, or download the repo as a ZIP from GitHub and unzip it.)

### 2. Run the showcase

Nothing to install; it has no dependencies.

```bash
node scripts/showcase.js
```

Open **http://localhost:5173**.

No Node? Just double-click `showcase/index.html`; it works straight from the file.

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

## Troubleshooting

- **Port already in use:** `PORT=5174 node scripts/showcase.js`
- **`command not found: node`:** install Node (see above), then reopen the terminal.
- **Blank page / old version:** hard refresh (Cmd+Shift+R).

## Real (non-demo) setup of the Express app

Copy `.env.example` to `.env` and fill in MongoDB, Cloudinary, Gemini and Agora values, then `npm start`. See `CLAUDE.md` for architecture notes.
