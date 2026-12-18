# Emaar India — CMS Frontend

The public-facing website for **Emaar India**, built with **Next.js 16** (App Router, React 19) and powered by a **Strapi** headless CMS backed by **PostgreSQL**.

The frontend renders marketing and corporate pages (properties, blog, press releases, careers, investor relations, and more), pulls all content from Strapi, and proxies the Strapi admin and media endpoints so the whole site is served from a single origin.

> **Note on Next.js:** This project runs a build of Next.js with breaking changes from the stock release. Before writing application code, read the relevant guide under `node_modules/next/dist/docs/` and follow `AGENTS.md`.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js `16.3.5` (App Router) |
| UI | React `19.2.8` |
| Styling | Tailwind CSS v4 (`@tailwindcss/postcss`) |
| Fonts | `@fontsource-variable/source-sans-3` |
| Icons | Font Awesome (`@fortawesome/*`) |
| Maps | `maplibre-gl` |
| Carousels | `swiper` |
| CMS | Strapi (headless) on PostgreSQL |
| Runtime | Node.js `25` (see `.node-version`) |

## Prerequisites

- **Node.js 25** (pinned in `.node-version`)
- A running **Strapi** instance with its **PostgreSQL** database
- `STRAPI_URL` pointing at that Strapi instance

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure the environment. Create a `.env` file in the project root:

   ```bash
   # URL of the Strapi backend the site reads from and proxies to
   STRAPI_URL=http://localhost:1337
   ```

3. Run the development server:

   ```bash
   npm run dev
   ```

   This serves the site at [http://localhost:3002](http://localhost:3002) (see `server.js`).

### Available scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Build the production bundle |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

> `server.js` is a custom HTTP server that binds Next.js to `127.0.0.1:3002` (override the port with the `PORT` env var).

## How content flows

The site is fully CMS-driven. `next.config.mjs` rewrites a set of paths straight through to Strapi (`STRAPI_URL`, default `http://127.0.0.1:1337`), so the Strapi admin and assets appear under the frontend's own domain:

- `/uploads/*` — media files served by Strapi
- `/admin`, `/admin/*` — Strapi admin panel
- `/content-manager/*`, `/content-type-builder/*`, `/upload/*`, `/users-permissions/*`, `/i18n/*` — Strapi internal APIs

Images are served unoptimized and allow any remote host (`next.config.mjs`).

## Routes

Pages are defined under the App Router. Highlights:

- **Properties** — `/properties/residential`, `/properties/commercial`, status-filtered variants (`/properties/residential/[status]`, `/properties/commercial/[status]`), and detail pages (`/properties/[slug]`)
- **Editorial** — `/blog`, `/blog/[slug]`, `/press-release-listing`, `/press-release-listing/[slug]`, `/media`, `/latest-launches`
- **Corporate** — `/about-emaar` (and `/awards`, `/emaar-foundation`, `/environmental-policy`), `/careers`, `/investor-relations`, `/compliance`, `/contact-us`, `/faq`
- **Legal** — `/privacy-policy`, `/terms-and-conditions`, `/disclaimer`
- **Catch-all** — `/[...slug]` renders arbitrary CMS pages
- **SEO** — `/sitemap.xml`, `/robots.txt`, `/html-sitemap`

### API routes

- `POST /api/enquiry` — lead / enquiry form submissions
- `POST /api/careers` — career applications
- `GET /api/header-search` — site search
- `POST /api/revalidate` — on-demand revalidation (CMS webhook)

## CMS helper scripts

These one-off Node scripts seed and sync content directly against the Strapi PostgreSQL database. They connect to a local Postgres with credentials hardcoded at the top of each file — review and adjust those (host, database, user, password) before running.

| Script | Purpose |
| --- | --- |
| `install.js` | Runs `npm install` inside the sibling `cms/` (Strapi) project |
| `grant-perms.js` | Grants the Strapi public role read access to the public content-type APIs |
| `sync-content.js` | Imports pages and content from `cms-data.json` into Strapi |
| `sync-all-to-strapi.js` | Full content seed (pages, sections, settings) into the Strapi DB |
| `sync-media.js` | Registers files in `cms/public/uploads` as Strapi media entries |
| `populate-page-sections.js` | Attaches section components to pages |
| `test-live-edit.js` | Smoke test that updates `site_sections` rows directly |

`cms-data.json` holds the source content used by the sync scripts.

Run a script with:

```bash
node sync-all-to-strapi.js
```

## Deployment

Build and start the production server:

```bash
npm run build
npm run start
```

Ensure `STRAPI_URL` in the deployment environment points at the production Strapi instance.
