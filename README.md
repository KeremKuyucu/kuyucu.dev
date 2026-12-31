# kuyucu.dev

Personal portfolio website, shared authentication portal, and personal admin dashboard for **Kerem Kuyucu** ([kuyucu.dev](https://kuyucu.dev)).

Built with Next.js (App Router), React 19, TypeScript, Tailwind CSS v4, and Supabase.

## Key Features

- **Bilingual Portfolio (`/` & `/tr`)**
  - Home, About (education, skills, certificates), Projects showcase & detail pages, and Contact page in English and Turkish.
  - Live GitHub repository metadata (stars, forks, last commit, status) via `/api/github`.
  - Contact form submission backed by Supabase (`/api/contact`).
- **Shared Authentication Portal (`/auth` & `/auth/[...slug]`)**
  - Central portal for applications using Kuyucu Auth, including localized Terms of Service, Privacy Policy, and Account Deletion pages.
  - Self-service deletion (`/auth/[lang]/delete-account`): users sign in with Google to delete their data in one app or their whole account. To add an app, register it in `app/data/auth-apps.ts` and list its tables in `lib/account/app-data.ts`.
- **URL Shortener (`/go/[slug]`)**
  - Redirects short slugs to target URLs with click tracking stored in Supabase.
- **Free Game Alerts (`/api/cron/free-games`)**
  - Emails `NOTIFICATION_TO_EMAIL` when a new free game appears on Epic Games or Steam, read from the [LootScraper](https://github.com/eikowagenknecht/lootscraper) feeds. Call it hourly from an external scheduler such as cron-job.org (`10 * * * *`) with the `Authorization: Bearer <CRON_SECRET>` header. Run `docs/sql/free_games.sql` first.
- **Admin Dashboard (`/admin`)**
  - Authenticated workspace (Supabase Auth) featuring:
    - **Overview** — Quick summary across modules.
    - **Notes & Messages** — Personal notes and contact form inbox.
    - **Analytics & AI Insights** — Visitor and application telemetry (`/api/logs`), IP lookup, and Gemini-powered aggregate insights (`/api/admin/analytics/ai-insights`) with PII redaction.
    - **Error Logs** — Application error ingestion (`/api/error-logs`) and inspection.
    - **Short Links** — Create and manage `/go/[slug]` redirects.
    - **Uptime Monitor** — Service health checks (`/api/monitor`), scheduled daily via Vercel Cron (`vercel.json`), with email alerts via Resend.
    - **Log Retention** — A daily Supabase Cron job (`docs/sql/cleanup_logs.sql`) deletes telemetry and error logs older than 90 days.

## Tech Stack

- **Framework:** Next.js 15 (App Router, Turbopack), React 19, TypeScript 5
- **Styling & Icons:** Tailwind CSS v4, `react-icons`, `@iconify/react`, `@fortawesome/fontawesome-svg-core`
- **Database & Auth:** Supabase (`@supabase/supabase-js`, `@supabase/ssr`)
- **AI:** Google GenAI (`@google/genai`)
- **Email & Monitoring:** Resend HTTP API, Vercel Cron
- **Analytics:** Vercel Analytics (`@vercel/analytics`)

## Local Setup

### Prerequisites

- Node.js 20+
- npm

### Installation

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/KeremKuyucu/kuyucu.dev.git
   cd kuyucu.dev
   npm install
   ```

2. Create a `.env.local` file in the project root and populate the required environment variables listed below.

3. Start the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server with Turbopack |
| `npm run build` | Build the production bundle |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

## Environment Variables

Configure these in `.env.local` for local development (or in your hosting provider's dashboard for production):

### Core (Supabase)

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL (also falls back to `SUPABASE_URL` on the server) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase public publishable key (`sb_publishable_...`) |
| `SUPABASE_SECRET_KEY` | Supabase secret key (`sb_secret_...`, server-side only) |

### AI Features

| Variable | Description |
| --- | --- |
| `GEMINI_API_KEY` | Google Gemini API key for analytics insights |
| `AI_REDACT_TERMS` | *(Optional)* Comma-, semicolon-, or newline-separated extra terms to redact before sending data to AI |

### Monitoring & Email Alerts

| Variable | Description |
| --- | --- |
| `CRON_SECRET` | Bearer secret authorizing scheduled cron requests (`/api/monitor`, `/api/cron/*`) |
| `RESEND_API_KEY` | Resend API key for alert emails |
| `NOTIFICATION_TO_EMAIL` | Default recipient address for alert notifications |

### Optional API Variables

| Variable | Description |
| --- | --- |
| `NOTIFY_TOKEN` | Optional: bearer token for `POST /api/bildirim` (Discord) and `POST /api/bildirim?kanal=eposta` (email to `NOTIFICATION_TO_EMAIL`), with an optional file up to 4 MB |
| `NOTIFY_DISCORD_WEBHOOK_URL` | Optional: Discord channel that `/api/bildirim` posts to |
| `GITHUB_TOKEN` | GitHub personal access token to avoid unauthenticated rate limits on `/api/github` |

## License

This project is licensed under the **GNU General Public License v3.0**. See the [LICENSE](./LICENSE) file for details.
