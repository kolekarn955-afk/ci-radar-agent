# 🛰️ CI Radar — E-Commerce Competitive Intelligence Radar

A working prototype that **blends unformatted web reviews, influencer video transcripts, and structured pricing databases** to surface competitor weaknesses and recommend pricing/promo moves — with a Q&A chatbot powered by **GitHub Models** (`gpt-4o-mini`).

> **Stack:** React 18 + Vite + TailwindCSS (sky blue / white / brown light theme) · Node.js + Express + better-sqlite3 · OpenAI SDK pointed at GitHub Models.

---

## ✨ Features

1. **Scraper & Transcript Parser** — ingest raw customer reviews, YouTube/TikTok transcripts, blog posts. Auto-tags sentiment + topic.
2. **Price & Inventory SQL Join** — joins `products` × `pricing_history` × `sales_trends` × `reviews` in a single SQL CTE; renders price + stock + sentiment overlay.
3. **Feature-Gap Analyzer** — clusters competitor complaints into normalized topics (`short battery life`, `bluetooth drops`, …) with an opportunity score.
4. **Dynamic Pricing Recommendation Engine** — recommends small price uplifts, campaign pushes, or matching promos when a competitor's negative sentiment spikes or stock drops.
5. **Q&A Chatbot (GitHub Models)** — answers grounded in the live snapshot. Default model: `gpt-4o-mini` via GitHub Models.

---

## 🚀 Two-command setup

```bash
# 1) Install everything (root + backend + frontend, thanks to npm workspaces)
npm install

# 2) Add your GitHub token, then run both servers
cp backend/.env.example backend/.env
#   → paste your GITHUB_TOKEN into backend/.env

npm run dev
```

That's it. You'll have:

- 🛰️ Backend on **http://localhost:5050** (REST + SQLite)
- 🎨 Frontend on **http://localhost:5173**

### Other handy commands

| Command           | What it does                                      |
|-------------------|---------------------------------------------------|
| `npm run dev`     | Run backend + frontend together (concurrently)    |
| `npm run build`   | Production build of the frontend (`dist/`)        |
| `npm run start`   | Run backend + serve the built frontend            |
| `npm run seed`    | Re-seed the SQLite database with demo data       |

---

## 🔑 GitHub Models setup (default provider)

1. Create a **fine-grained PAT** at <https://github.com/settings/tokens>.  
   For "Models" the required scope is **Models: Read** (a classic `ghp_…` token also works if your account has Models access).
2. Put it in `backend/.env`:
   ```
   GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxx
   GITHUB_MODEL=gpt-4o-mini
   ```
3. Restart the backend. The Q&A page will show `● live` once the token is detected.

If no token is set, the chat still works in **offline mode** and returns a deterministic summary so the UI is never broken.

---

## 🗂️ Project layout

```
ci-radar/
├── package.json            ← 2-command orchestrator (workspaces + concurrently)
├── backend/
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── server.js
│       ├── routes/index.js
│       ├── services/
│       │   ├── scraper.js          ← Feature 1
│       │   ├── pricing.js          ← Feature 2 (SQL CTE)
│       │   ├── featureGap.js       ← Feature 3
│       │   ├── dynamicPricing.js   ← Feature 4
│       │   └── chatbot.js          ← GitHub Models client
│       └── db/{index.js, seed.js, seedIfEmpty.js, data/radar.db}
└── frontend/
    ├── package.json
    ├── tailwind.config.js          ← sky/white/brown theme tokens
    ├── vite.config.js              ← proxies /api → :5050
    ├── index.html
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css               ← Tailwind + custom components
        ├── lib/api.js
        ├── components/{Shell.jsx, Charts.jsx}
        └── pages/{Dashboard, Scraper, Pricing, Gaps, Recos, Chat}.jsx
```

---

## 🎨 Design system

Light theme built around three tokens — **sky blue** (primary), **white** (surface), **brown / bark** (accent). Tailored to feel premium + data-dense without being clinical.

- Custom `radar` decorator (animated conic gradient mask) in the sidebar
- `glass-card` (backdrop-blur) for content surfaces
- `chip-*` and `btn-*` primitives to keep tone consistent
- `font-display: Bricolage Grotesque`, `font-sans: Inter`, `font-mono: JetBrains Mono`

---

## 📡 REST surface

| Method | Path                              | Description                              |
|--------|-----------------------------------|------------------------------------------|
| GET    | `/api/health`                     | Liveness + counts + provider info        |
| GET    | `/api/scraper/feed?product_id=…`  | Recent reviews + transcripts             |
| POST   | `/api/scraper/ingest`             | Ingest raw text with sentiment + topic   |
| GET    | `/api/pricing/overview`           | Feature 2 — joined pricing + sentiment   |
| GET    | `/api/pricing/history/:id`        | Per-product price + stock time series    |
| GET    | `/api/pricing/sales/:id`          | Per-product sales trend                  |
| GET    | `/api/gaps?window=30&product_id=…`| Feature 3 — complaint clusters           |
| GET    | `/api/pricing/recommend?brand=…`  | Feature 4 — pricing/promo recommendations|
| GET    | `/api/chat/provider`              | Active model + provider                  |
| POST   | `/api/chat`                       | Q&A against the live snapshot            |

---

## 🧪 Try it

1. Open the **Dashboard** to see the live snapshot.
2. Hit **Scraper & Feed** and paste a fake review like `Battery is dead in 2 hours, total ripoff` → watch sentiment + topic get parsed.
3. Open **Pricing & Stock** → pick a competitor → see price/stock chart and sales trend.
4. Open **Pricing Recos** to see which competitor weaknesses are triggering campaigns.
5. Open **Q&A Assistant** → ask *"Should I raise price on Nimbus AirBuds Pro 3?"* — the answer is grounded in the live snapshot.

Have fun 🌊
