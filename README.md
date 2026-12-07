# Aurum Market Rates Hub

**Live Financial & Market Rates Hub for Pakistan and Global Markets** — a full-stack Next.js (App Router) + TypeScript + Tailwind CSS + Supabase (PostgreSQL) platform featuring an automated multi-source ETL pipeline, CORS-enabled REST API, Reuters/Bloomberg-style embeddable ticker widget (`/widget/ticker`), interactive calculators, and a protected 8-page Admin Console (`/admin`).

> **Live Deployment:** https://frontend-lupf.vercel.app

---

## System Architecture & ETL Fallback Flow

```mermaid
flowchart TD
    Cron["GitHub Actions / Vercel Cron\n(POST /api/cron/sync)"] --> Auth{"Bearer CRON_SECRET\nor Admin JWT?"}
    Auth -- No --> Reject["401 Unauthorized"]
    Auth -- Yes --> Fetchers["6 Modular Fetchers\n(8s timeout + 1 retry)"]

    Fetchers --> P["Primary Sources\n(gold-api, forex.pk, open.er-api, CoinGecko, psx.com.pk, psopk.com)"]
    P -- Success --> Val["Validation Engine\n(Reject <=0/null, Spike >30%, 24h Change)"]
    P -- Failure --> S["Secondary / Formula Fallback\n(metals.dev, frankfurter, Binance, Sarafa Formula, fallback_rates)"]
    S -- Success --> Val
    S -- Failure --> L["Last Resort\n(Keep previous DB snapshot, log failed)"]

    Val -- Valid --> DB["Supabase PostgreSQL\n(latest_rates, rate_history, scraper_logs)"]
    Val -- Rejected --> L

    DB --> API["CORS REST API\n(/api/rates/*, /api/ticker, /api/health/scrapers)"]
    API --> Public["Public Portal (/)\n& Calculators & Docs"]
    API --> Widget["Embeddable Ticker\n(/widget/ticker?theme=dark|light)"]
    DB --> Admin["Protected Admin Console\n(/admin/* + audit_log)"]
```

---

## Pages & Components Breakdown

### Public Pages (`app/(public)/` & `app/widget/`)
| Route | Purpose |
| --- | --- |
| `/` | Main Market Portal (Hero Terminal, Live Ticker, Market Overview, Gold & Silver Board, Trend Charts, Calculators, FX & Fuel, Crypto & PSX, Embed Snippet, Data Status, Footer) |
| `/gold` | Full Gold & Silver Rate Sheet with 1g, 10g, 1 Tola (11.664g), 1 Troy Oz, and 1 Kg weight breakdown across 24K/22K/21K/18K |
| `/calculators/gold` | Standalone interactive Gold Purity & Weight Calculator (Tola/Gram, 24K/22K/21K/18K) |
| `/calculators/currency` | Standalone Multi-Currency Converter (PKR, USD, EUR, GBP, SAR, AED) using live interbank rates |
| `/docs` | Public REST API documentation with copyable `curl` commands, live `/api/ticker` JSON preview, and Dark/Light widget previews |
| `/widget/ticker` | Standalone 48px embeddable scrolling ticker (`?theme=dark` or `?theme=light`) with `CSP: frame-ancestors *` |

### Admin Console Pages (`app/admin/`)
| Route | Purpose |
| --- | --- |
| `/admin/login` | Rate-limited Admin sign-in (Supabase Auth JWT in `HttpOnly` cookie + `ADMIN_EMAILS` whitelist) |
| `/admin` | Pipeline Overview: 24h KPI cards (Last Full Sync, Success Rate, Fallbacks Used, Failed Jobs), Data Feeds table, and 24h hourly sync bar chart |
| `/admin/feeds` | Live status of all 6 data feeds with Primary/Secondary sources, one-click `Sync all feeds`, and per-feed `Sync` buttons |
| `/admin/logs` | Paginated `scraper_logs` explorer (25/page) with Status, Job, and Date Range filters |
| `/admin/fallback` | Editable static Fuel fallback rates (`fallback_rates` table) + Sarafa formula fallback status (`Active now` / `Standby`) |
| `/admin/validation` | Runtime toggles (`Reject 0/null/negative`, `Block large spikes`, `Compute 24h change`, `Max spike %`) persisted to `app_settings` |
| `/admin/schedules` | Automated sync schedules (Fast 15m, Daily 09:00 PKT, On-demand) with last run times |
| `/admin/keys` | Environment variable configuration status (`Configured` / `Missing` / `Optional`) — never exposes secret values |
| `/admin/audit` | Security & activity trail (`audit_log` table) recording sign-ins, manual syncs, and settings updates |

### Core Components (`frontend/components/`)
* **Hero Terminal (`components/hero/`):**
  * `Hero.tsx` — Multi-asset switchable terminal header (`GOLD 24K`, `USD/PKR`, `BTC`, `KSE-100`, `SILVER`, `PETROL`) with `24H / 7D / 30D / 1Y` tabs and touch swipe.
  * `HeroChart.tsx` — Lightweight SVG cubic-bezier area chart with dashed gridlines, gold gradient, and interactive hover/touch crosshair tooltip.
  * `StatsStrip.tsx` & `Sparkline.tsx` — 6-cell interactive switcher strip with mini SVG sparklines.
* **Public Portal Sections:**
  * `Header.tsx` & `MobileTabBar.tsx` — Responsive sticky navbar, mobile dropdown, and fixed mobile bottom tab bar with `More` sheet.
  * `TickerStrip.tsx` — Smooth CSS marquee strip (`#0E1117`, pauses on hover, respects `prefers-reduced-motion`).
  * `MarketOverview.tsx` — 8-card live snapshot grid with category filter pills (`All`, `Gold & Silver`, `Currency`, `Crypto & PSX`, `Fuel`) and mini sparklines.
  * `GoldBoard.tsx` — Side-by-side International (`XAU/USD`, `XAG/USD`) vs. Pakistan Sarafa (`24K`, `22K`, `21K`, `18K` & `999/925`) comparison with `Gold | Silver` toggle.
  * `TrendChart.tsx` & `QuickCalculators.tsx` — Interactive Recharts 7D/30D trend chart (`7D/30D Low & High`) + Gold Calculator & Currency Converter.
  * `FxAndFuel.tsx` — Interbank vs. Open Market FX table (USD, EUR, GBP, SAR, AED) + PSO Fuel prices card.
  * `CryptoAndStocks.tsx` — Bitcoin, Ethereum, Tether (USD + PKR) cards + PSX KSE-100 card with sparkline.
  * `EmbedAndStatus.tsx` — Dark/Light `<iframe>` generator + live preview + 6-feed Data Status card.
  * `HealthDrawer.tsx` — Slide-over System Health drawer (bottom sheet on mobile) showing active sources and admin-only refresh.
  * `Footer.tsx`, `Logo.tsx`, `ThemeProvider.tsx`, `ThemeToggle.tsx`, `StatusBadge.tsx`, `ChangeIndicator.tsx`, `Segmented.tsx` — Branded dark footer, theme switcher (`next-themes`), and accessible UI primitives.
* **Admin Components (`components/admin/`):**
  * `AdminShell.tsx` — Fixed desktop sidebar (mobile slide-in drawer), `View site →` shortcut, `Sync fast assets`, and `Run full sync` controls.
  * `FeedsTableClient.tsx`, `LogsTableClient.tsx`, `FallbackFormClient.tsx`, `ValidationFormClient.tsx` — Interactive admin tables and forms.

---

## Supabase SQL Schema

Run [`frontend/supabase/schema.sql`](./frontend/supabase/schema.sql) in the Supabase SQL Editor. It creates:
- `latest_rates`, `rate_history`, `scraper_logs`, `fallback_rates`, `app_settings`, `audit_log`
- Performance indexes (`latest_rates_category`, `rate_history_rate_time`, `scraper_logs_ran_at`, `scraper_logs_job_ran`, `audit_log_created`)
- Row Level Security (RLS): public `SELECT` on `latest_rates` & `rate_history` only; all writes and admin tables require `SUPABASE_SERVICE_ROLE_KEY`.

---

## REST API Documentation

All public `GET` routes include `Access-Control-Allow-Origin: *` and `Cache-Control: public, s-maxage=60, stale-while-revalidate=300`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/rates/all` | All 6 categories grouped with `updatedAt` timestamps |
| `GET` | `/api/rates/[category]` | Category-specific rates (`gold`, `silver`, `currency`, `fuel`, `crypto`, `stocks`) |
| `GET` | `/api/rates/history/[symbol]?days=7` | Historical points (`1`, `7`, `30`, or `365` days) for charts |
| `GET` | `/api/ticker` | Lightweight JSON payload for scrolling market tickers |
| `GET` | `/api/health/scrapers` | Per-category pipeline health, active source, and last sync time |
| `POST` | `/api/cron/sync?scope=all` | Protected sync endpoint (`Authorization: Bearer CRON_SECRET` or admin JWT) |

---

## Embeddable Ticker Widget (`<iframe>` Snippet)

```html
<!-- Dark Theme -->
<iframe
  src="https://frontend-lupf.vercel.app/widget/ticker?theme=dark"
  width="100%" height="48"
  style="border:0" loading="lazy"
  title="Live market rates ticker">
</iframe>

<!-- Light Theme -->
<iframe
  src="https://frontend-lupf.vercel.app/widget/ticker?theme=light"
  width="100%" height="48"
  style="border:0" loading="lazy"
  title="Live market rates ticker">
</iframe>
```

---

## Local Setup & Deployment

1. **Install dependencies:**
   ```bash
   cd frontend
   npm install
   ```
2. **Database:** Create a Supabase project and run `frontend/supabase/schema.sql` in the SQL Editor.
3. **Environment:** Copy `frontend/.env.example` to `frontend/.env.local` and fill in your Supabase URL, keys, `CRON_SECRET`, and `ADMIN_EMAILS`.
4. **Run & First Sync:**
   ```bash
   npm run dev
   curl -X POST "http://localhost:3000/api/cron/sync?scope=all" -H "Authorization: Bearer YOUR_CRON_SECRET"
   ```
5. **Deploy (Vercel + GitHub Actions):**
   - Push to a public GitHub repo ending with `_AlchemistDigitalSolution`.
   - Set **Root Directory** to `frontend` in Vercel and add all env vars (set `NEXT_PUBLIC_SITE_URL` to your Vercel URL).
   - Add `SITE_URL` and `CRON_SECRET` in GitHub **Settings → Secrets → Actions** for automated 15-minute syncs (`.github/workflows/sync.yml`).
6. **Admin Login (Demo / Evaluator Access):**
   - **URL:** `https://frontend-lupf.vercel.app/admin/login`
   - **Email:** `admin@aurum.pk`
   - **Password:** `AurumAdmin123!`
   - *(To add more admins, create a user in Supabase **Authentication → Users** and include their email in `ADMIN_EMAILS`.)*
