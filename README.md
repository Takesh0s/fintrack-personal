# FinTrack Personal

> Lightweight multi-profile personal finance tracker built with **Vite** and **Supabase**.  
> Log expenses by payment method, track monthly budgets, and stay in the green.

---

## ✨ Features

- **Multi-profile support** — each account has isolated data (RLS enforced at DB level)
- **Custom payment methods** — add credit cards, debit, Pix, cash, or anything else
- **Monthly budget control** — traffic-light system (🟢 / 🟡 / 🔴) based on spending percentage
- **Cross-device sync** — powered by Supabase (PostgreSQL) — works on mobile and desktop simultaneously
- **PWA-ready** — installable on Android (Chrome) and iOS (Safari) with no app store required
- **Secure credentials** — Supabase keys are injected via environment variables at build time (never hardcoded)

---

## 🛠 Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Bundler     | Vite 6                              |
| Frontend    | HTML5, CSS3, Vanilla JavaScript     |
| Database    | Supabase (PostgreSQL + RLS)         |
| Auth        | Supabase Auth (email/password)      |
| Hosting     | Vercel (static output from `dist/`) |
| PWA         | Web App Manifest + Service Worker   |

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Takesh0s/fintrack-personal.git
cd fintrack-personal
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

Open `.env.local` and fill in your Supabase credentials:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

> **Where to find these values:** Supabase dashboard → Settings → API

### 4. Run the database schema

In your Supabase project, go to **SQL Editor** and run [`supabase/schema.sql`](./supabase/schema.sql).

### 5. Start the dev server

```bash
npm run dev
```

App will open at `http://localhost:3000`.

### 6. Build for production

```bash
npm run build
```

Output goes to `dist/` — ready to deploy.

---

## ☁️ Deploying to Vercel

1. Push the repository to GitHub
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import the repo
3. In **Settings → Environment Variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Vercel will auto-detect Vite and run `npm run build` — deploy in ~1 minute

---

## 🔒 Security Model

- **Row Level Security (RLS)** — all tables have policies that restrict each user to their own rows, enforced at the PostgreSQL level
- **Environment variables** — Supabase credentials are injected at build time via `import.meta.env`; `.env.local` is git-ignored and never committed
- **anon key safety** — the Supabase `anon` key is safe to include in client-side builds; it only allows operations permitted by RLS policies

---

## 📱 Installing as a PWA

**Android (Chrome):** menu ⋮ → *Add to Home Screen*  
**iOS (Safari):** share icon → *Add to Home Screen*

---

## 📁 Project Structure

```
fintrack-personal/
├── src/
│   ├── index.html              # Login page
│   ├── dashboard.html          # Monthly overview & budget status
│   ├── transactions.html       # Log and list expenses
│   ├── settings.html           # Profile & payment method settings
│   ├── css/
│   │   ├── main.css            # Global styles, design tokens, reset
│   │   └── components.css      # Page-specific UI components
│   └── js/
│       ├── config.js           # App config + env variable access
│       ├── supabase-client.js  # Supabase singleton (npm package)
│       ├── auth.js             # Auth & session management
│       ├── dashboard.js        # Budget calculations & chart rendering
│       ├── transactions.js     # Expense CRUD with filtering
│       └── settings.js         # Profile & payment method management
├── public/
│   ├── manifest.json           # PWA manifest
│   ├── sw.js                   # Service Worker (stale-while-revalidate)
│   └── icons/                  # PWA icons (192×192 and 512×512)
├── supabase/
│   └── schema.sql              # Full DB schema with RLS policies & triggers
├── .env.example                # Environment variable template (committed)
├── .gitignore
├── vite.config.js              # Multi-page Vite configuration
├── package.json
└── README.md
```

---

## 📄 License

MIT — free to use, modify, and distribute.
