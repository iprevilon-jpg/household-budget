# Ivan & Candice — Household Budget

Zero-based household budget tracker with weekly planning, real-time sync, and PWA support.

---

## Deploy in 4 steps (~10 minutes total)

### Step 1 — Push to GitHub

1. Create a new repo at github.com (name it `household-budget`)
2. In your terminal, inside this folder:
   ```bash
   npm install
   git init
   git add .
   git commit -m "initial budget app"
   git remote add origin https://github.com/YOUR_USERNAME/household-budget.git
   git push -u origin main
   ```

### Step 2 — Set up Supabase (free)

1. Go to **supabase.com** → "Start your project" → sign up / log in
2. Click "New Project" → give it a name (e.g. `household-budget`) → set a password → Create
3. Wait ~2 minutes for it to spin up
4. Go to **SQL Editor** (left sidebar) → New Query
5. **Paste the entire contents of `supabase-schema.sql`** → click Run
6. Go to **Settings → API** (left sidebar)
7. Copy:
   - **Project URL** (looks like `https://xxxx.supabase.co`)
   - **anon public** key (long string under "Project API keys")

### Step 3 — Deploy to Vercel (free)

1. Go to **vercel.com** → "Continue with GitHub" → authorize
2. Click "Import Project" → select your `household-budget` repo
3. Before hitting Deploy, click **"Environment Variables"** and add:
   - `VITE_SUPABASE_URL` = your Project URL from step 2
   - `VITE_SUPABASE_ANON_KEY` = your anon key from step 2
4. Click **Deploy** — takes about 60 seconds
5. You'll get a URL like `household-budget.vercel.app`

### Step 4 — Install on your phones (PWA)

**iPhone (Safari):**
1. Open your Vercel URL in Safari
2. Tap the Share button (box with arrow)
3. Scroll down → "Add to Home Screen"
4. Tap Add

**Android (Chrome):**
1. Open your Vercel URL in Chrome
2. Tap the 3-dot menu
3. "Add to Home screen" → Add

Both phones will now have the app icon. Open it and it feels native.

---

## Local development

```bash
cp .env.example .env
# Fill in your Supabase values in .env
npm install
npm run dev
```

---

## Features

- **Dual income** — Ivan (gold) and Candice (purple), separate totals that combine into one household
- **Weekly view** — 5 week buckets inside each month (1–7, 8–14, 15–21, 22–28, 29–end)
- **Bi-weekly pay schedule** — Ivan's Corning checks auto-calculated (anchored May 7, 2026)
- **Income confirmation** — flip from "estimated" to "confirmed" when the check posts
- **Weekly recurring** — Groceries, Gas etc. auto-appear in every week
- **Due dates** — each bill knows which week it lands in, sorted automatically
- **Sub-categories** — bills grouped under Housing, Transportation, Debt, Subscriptions, Personal
- **Real-time sync** — you update on your phone, Candice sees it instantly on hers
- **Pre-loaded data** — 31 categories from your NewLife Budget PDF, with due dates
- **Zero-based meter** — tracks every dollar until income = budgeted
- **Summary tab** — weekly cash flow, group breakdown, monthly stats
- **Works offline** — PWA with service worker caching

---

## Adding more months

The app uses month navigation (‹ May 2026 ›). When you navigate to a new month, income
and transactions start fresh for that month. Categories and sub-categories carry over
to every month automatically — you never re-enter your bill list.
