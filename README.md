<div align="center">
  <a href="https://yt.meliksah.org">
    <img src="logo.png" alt="Melikşah YouTube Tools" width="230" />
  </a>

  <h1>YouTube Tools — Melikşah</h1>

  <p>
    <strong>An open-source, multilingual YouTube toolkit built with React 19, Vite, and Cloudflare Pages Functions.</strong><br />
    Calculate playlist duration, export playlist metadata, download video thumbnails, convert links, and build timestamp URLs — completely free, fast, and without logging in.
  </p>

  <p>
    <a href="https://yt.meliksah.org"><strong>Live App (yt.meliksah.org)</strong></a>
    &nbsp;·&nbsp;
    <a href="https://meliksah.org"><strong>More Info (meliksah.org)</strong></a>
    &nbsp;·&nbsp;
    <a href="./README.tr.md"><strong>Türkçe README</strong></a>
    &nbsp;·&nbsp;
    <a href="https://github.com/metinmeliksah/youtube-tools/issues">Report Issue</a>
  </p>

  <p>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-e1002d?style=flat-square" alt="MIT License" /></a>
    <img src="https://img.shields.io/badge/React-19-111115?style=flat-square&logo=react" alt="React 19" />
    <img src="https://img.shields.io/badge/Vite-8-111115?style=flat-square&logo=vite" alt="Vite 8" />
    <img src="https://img.shields.io/badge/Cloudflare-Pages%20Functions-111115?style=flat-square&logo=cloudflare" alt="Cloudflare Pages Functions" />
    <img src="https://img.shields.io/badge/Languages-10%20(RTL%20Ready)-111115?style=flat-square" alt="10 Languages" />
  </p>
</div>

---

> **Want to use it right away without installing anything?**
> Visit **[yt.meliksah.org](https://yt.meliksah.org)** to use all tools directly in your browser.
> For detailed information about this project and other open-source tools and articles by Melikşah, visit **[meliksah.org](https://meliksah.org)**.

---

## Features

- **Playlist Duration Calculator**: Analyze up to 5 playlists at once, view combined totals, compare playback speeds (`1x`, `1.25x`, `1.5x`, `1.75x`, `2x`, `2.5x`, `3x` + custom speeds), and calculate daily watch-time completion timelines.
- **Playlist Exporter**: Extract video title, channel, duration, and URL into a searchable/filterable table and export as **TXT** (links only or title + link), **CSV** (with spreadsheet formula-injection protection), or **JSON**.
- **Thumbnail Downloader**: Fetch all available YouTube thumbnail resolutions (`maxres`, `standard`, `high`, `medium`, `default`) with pixel dimensions, direct preview, and one-click URL copy.
- **YouTube Link Converter**: Convert any YouTube video URL into Watch, Short (`youtu.be`), Embed, Privacy-Enhanced (`youtube-nocookie.com`), and Shorts URLs.
- **Timestamp URL Builder**: Create watch, short, and embed links starting from an exact second.
- **10 Languages & RTL Support**: English (`/`), Turkish (`/tr`), Chinese (`/zh`), Hindi (`/hi`), Spanish (`/es`), French (`/fr`), Arabic (`/ar`, full RTL), Bengali (`/bn`), Portuguese (`/pt`), and Russian (`/ru`).
- **Light, Dark & System Themes**: Zero-flash theme initialization compatible with strict Content Security Policy (`script-src 'self'`).

---

## Tech Stack & Architecture

- **Frontend**: React 19, React Router 7, i18next, Vite 8
- **Backend / Edge**: Cloudflare Pages Functions ([`functions/api/youtube.js`](./functions/api/youtube.js), [`functions/[[path]].js`](./functions/[[path]].js), [`functions/_lib/youtube.js`](./functions/_lib/youtube.js))
- **External API**: YouTube Data API v3 (server-side only — never exposed to the client)

---

## Local Installation & Setup

### Prerequisites

- **Node.js** `18+` (LTS `20+` or `22+` recommended) and `npm`
- A **Google Cloud** project with **YouTube Data API v3** enabled and an API key

### 1. Get a YouTube Data API v3 Key

1. Open [Google Cloud Console](https://console.cloud.google.com/).
2. Create or select a project.
3. Navigate to **APIs & Services → Library**, search for **YouTube Data API v3**, and click **Enable**.
4. Go to **APIs & Services → Credentials → Create Credentials → API key**.
5. *(Recommended)* Restrict the key to **YouTube Data API v3**. If you also apply **HTTP referrers** restrictions, set `YOUTUBE_API_REFERER` in your environment variables for production.

### 2. Clone & Install

```bash
git clone https://github.com/metinmeliksah/youtube-tools.git
cd youtube-tools
npm install
```

### 3. Configure Environment Variables

Create `.dev.vars` from the example template:

```bash
cp .dev.vars.example .dev.vars
```

Edit `.dev.vars` and add your YouTube Data API v3 key:

```env
YOUTUBE_API_KEY=your_youtube_data_api_key_here
```

> **Security note:** Never commit `.dev.vars` or `.env` files to Git, and **never** prefix your API key with `VITE_`. During local development, Vite reads `YOUTUBE_API_KEY` from `.dev.vars` on the Node server side inside [`vite.config.js`](./vite.config.js) and never bundles it into browser JavaScript.

### 4. Start the Local Server

```bash
npm run dev
```

Open the local URL printed in your terminal (typically `http://localhost:5173`). Both the frontend and `/api/youtube` endpoints work out of the box.

### 5. Test Production Build with Cloudflare Pages Functions (Optional)

To simulate the exact Cloudflare Pages production runtime locally with Wrangler:

```bash
npm run pages:dev
```

This builds `dist/` and starts `wrangler pages dev` using `.dev.vars`.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts Vite development server with local `/api/youtube` middleware |
| `npm run build` | Creates production build in `dist/` |
| `npm run preview` | Serves the built `dist/` static output locally |
| `npm run lint` | Runs ESLint checks across the codebase |
| `npm run pages:dev` | Builds `dist/` and runs Cloudflare Pages Functions locally via Wrangler |
| `npm run pages:deploy` | Builds `dist/` and deploys directly to Cloudflare Pages via Wrangler |

---

## Deploying to Cloudflare Pages

You can deploy from GitHub via the Cloudflare Dashboard or directly via `npm run pages:deploy`:

1. Connect your repository to **Cloudflare Pages**.
2. Configure build settings:
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Root directory**: `/`
3. Add environment variables in **Cloudflare Pages → Settings → Environment Variables**:
   - `YOUTUBE_API_KEY` *(Secret)*: Your YouTube Data API v3 key
   - `YOUTUBE_API_REFERER` *(Optional)*: Custom HTTP `Referer` if your Google API key restricts referrers
4. Trigger a deploy (or re-deploy after changing secrets).

See [DEPLOYMENT.md](./DEPLOYMENT.md) for the full deployment checklist.

---

## API Reference

### `GET /api/youtube`

| Parameter | Required | Description |
| --- | --- | --- |
| `action` | Yes | `playlist-duration`, `playlist-export`, or `thumbnail` |
| `playlistId` | For playlist actions | Valid YouTube playlist ID (`13–64` alphanumeric/`_`/`-` chars) |
| `videoId` | For `thumbnail` | Valid 11-character YouTube video ID |

Non-`GET` requests return `405 Method Not Allowed`.

---

## Security Design

- **Server-Side API Key**: `YOUTUBE_API_KEY` is read strictly on the server (Cloudflare Pages Functions or Vite dev middleware) and never bundled into client assets.
- **Strict Content Security Policy**: `script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `connect-src 'self'`, and HTTPS-only thumbnail origins (`https://*.ytimg.com`, `https://img.youtube.com`).
- **HTTP Security Headers**: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, `Permissions-Policy`, and `Strict-Transport-Security`.
- **Input & Output Protection**: Strict ID regex & hostname validation, CSV formula-injection neutralization, `10s` upstream timeouts, and pagination cap (`MAX_PLAYLIST_PAGES = 20`).
- **Rate Limiting & Edge Caching**: `30` requests/minute per IP (`CF-Connecting-IP`) and `600s` (10-minute) Cloudflare edge caching.

See [SECURITY.md](./SECURITY.md) and [TESTING.md](./TESTING.md) for vulnerability reporting and verification checklists.

---

## Branding Customization

Replace [`logo.png`](./logo.png) in the repository root to customize the wordmark rendered in the header and footer, and update [`public/favicon.svg`](./public/favicon.svg) if desired.

---

## Links & Author

- **Live Toolkit**: [yt.meliksah.org](https://yt.meliksah.org)
- **More Info & Projects**: [meliksah.org](https://meliksah.org)
- **GitHub Repository**: [github.com/metinmeliksah/youtube-tools](https://github.com/metinmeliksah/youtube-tools)
- **Author**: Metin Melikşah Dermencioğlu ([metinmeliksah.com](https://metinmeliksah.com))
- **Contact**: [contact@metinmeliksah.com](mailto:contact@metinmeliksah.com)
- **GitHub / LinkedIn**: [@metinmeliksah](https://github.com/metinmeliksah) · [LinkedIn](https://linkedin.com/in/metinmeliksah)

---

## License & Attribution

Licensed under the [MIT License](./LICENSE) — Copyright (c) 2026 Metin Melikşah Dermencioğlu.

If you use or deploy this project on your own site, simply leaving a link to [meliksah.org](https://meliksah.org) and a short thank-you / credit in your footer is more than enough and greatly appreciated.
