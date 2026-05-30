# FinTrack Personal

> A lightweight, multi-profile personal finance tracker built with vanilla JavaScript and Supabase.  
> Designed for real-world daily use: log expenses by payment method, track monthly budgets, and stay in the green.

---

## ✨ Features

- **Multi-profile support** — each profile has isolated data (ideal for family members sharing the same device)
- **Custom payment methods** — add credit cards, debit, Pix, cash, or anything else
- **Monthly budget control** — visual traffic-light system (green / yellow / red) based on your spending
- **Cross-device sync** — powered by Supabase (PostgreSQL), works on mobile and desktop simultaneously
- **PWA-ready** — installable on Android and iOS directly from the browser, no app store required
- **Offline-friendly** — Service Worker caches static assets for faster loads

---

## 🛠 Tech Stack

| Layer       | Technology                        |
|-------------|-----------------------------------|
| Frontend    | HTML5, CSS3, Vanilla JavaScript   |
| Database    | Supabase (PostgreSQL)             |
| Auth/State  | Supabase Auth (email/password)    |
| Hosting     | Vercel                            |
| PWA         | Web App Manifest + Service Worker |

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/fintrack-personal.git
cd fintrack-personal
```

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Click **New Project** and fill in the details
3. After the project is ready, go to **Settings → API**
4. Copy your **Project URL** and **anon public key**

### 3. Run the SQL schema

In your Supabase project, go to **SQL Editor** and run the contents of [`supabase/schema.sql`](./supabase/schema.sql).

### 4. Configure environment variables

Open `js/config.js` and replace the placeholders:

```js
export const SUPABASE_URL = 'https://your-project-id.supabase.co';
export const SUPABASE_ANON_KEY = 'your-anon-key-here';
```

### 5. Deploy to Vercel

1. Push your code to a GitHub repository
2. Go to [vercel.com](https://vercel.com) and import the repository
3. No build step needed — Vercel will serve static files automatically
4. Done! Your app is live.

---

## 🗄 Database Schema

```
profiles
  id (uuid, FK → auth.users)
  display_name (text)
  monthly_budget (numeric)
  created_at (timestamptz)

payment_methods
  id (uuid)
  profile_id (uuid, FK → profiles)
  name (text)              -- e.g. "Nubank", "Inter", "Pix"
  type (text)              -- credit | debit | pix | cash | other
  monthly_limit (numeric)  -- optional per-method limit
  color (text)             -- hex color for UI
  is_active (boolean)
  created_at (timestamptz)

transactions
  id (uuid)
  profile_id (uuid, FK → profiles)
  payment_method_id (uuid, FK → payment_methods)
  description (text)
  amount (numeric)
  category (text)
  date (date)
  created_at (timestamptz)
```

---

## 📁 Project Structure

```
fintrack-personal/
├── index.html              # Login / profile selection
├── dashboard.html          # Monthly overview & budget status
├── transactions.html       # Log and list expenses
├── settings.html           # Payment methods, budget, profile
├── css/
│   ├── main.css            # Global styles, variables, reset
│   └── components.css      # Reusable UI components
├── js/
│   ├── config.js           # Supabase credentials (git-ignored in production)
│   ├── supabase-client.js  # Supabase client initialization
│   ├── auth.js             # Authentication & session management
│   ├── dashboard.js        # Dashboard logic & budget calculations
│   ├── transactions.js     # Transaction CRUD operations
│   └── settings.js         # Settings & payment method management
├── supabase/
│   └── schema.sql          # Full database schema with RLS policies
├── manifest.json           # PWA manifest
├── sw.js                   # Service Worker for PWA caching
└── README.md
```

---

## 🔒 Security

- All database access is protected by **Row Level Security (RLS)** policies in Supabase
- Each user can only read and write their own data — enforced at the database level
- No sensitive credentials are stored in the browser beyond the Supabase anon key (which is safe to expose)

---

## 📱 Installing as a PWA

### Android (Chrome)
1. Open the app URL in Chrome
2. Tap the menu (⋮) → **Add to Home Screen**
3. The app installs like a native app

### iOS (Safari)
1. Open the app URL in Safari
2. Tap the share icon → **Add to Home Screen**

---

## 📄 License

MIT — free to use, modify, and distribute.
