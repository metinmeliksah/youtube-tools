# YouTube Tools — Melikşah

**By Metin Melikşah Dermencioğlu**

An open-source, multilingual YouTube toolkit built with React 19, Vite, and Cloudflare Pages Functions. Calculate playlist duration, export playlist metadata, download video thumbnails, convert video links, and build timestamp URLs without logging in.

## Features

- **Playlist Duration Calculator**: Analyze up to 5 playlists at once, view combined totals, compare playback speeds (`1x`–`3x` + custom speeds), and calculate daily completion timelines.
- **Playlist Exporter**: Extract video title, channel, duration, and URL into a searchable table and export as TXT, CSV (with formula-injection protection), or JSON.
- **Thumbnail Downloader**: Fetch all available thumbnail resolutions (`maxres`, `standard`, `high`, `medium`, `default`) with dimensions and one-click URL copy.
- **YouTube Link Converter**: Generate Watch, Short (`youtu.be`), Embed, Privacy-Enhanced (`youtube-nocookie.com`), and Shorts URLs.
- **Timestamp URL Builder**: Generate watch, short, and embed URLs starting at an exact second.
- **10 Languages & RTL Support**: EN (`/`), TR (`/tr`), ZH (`/zh`), HI (`/hi`), ES (`/es`), FR (`/fr`), AR (`/ar`), BN (`/bn`), PT (`/pt`), RU (`/ru`).
- **Light, Dark & System Themes**: Zero-flash initialization compatible with strict CSP (`script-src 'self'`).

## Architecture

- **Frontend**: React 19 + React Router 7 + i18next + Vite 8
- **Backend / Edge**: Cloudflare Pages Functions (`functions/api/youtube.js`, `functions/[[path]].js`, `functions/_lib/youtube.js`)
- **API**: YouTube Data API v3 (server-side only)

## Getting Started

1. Clone the repository:

```bash
git clone https://github.com/metinmeliksah/yt-meliksah.git
cd yt-meliksah
```

2. Install dependencies:

```bash
npm install
```

3. Create `.dev.vars` from the example file:

```bash
cp .dev.vars.example .dev.vars
```

4. Add your YouTube Data API v3 key to `.dev.vars`:

```env
YOUTUBE_API_KEY=your_youtube_data_api_key_here
```

> Never commit `.dev.vars` or `.env` files, and never prefix your API key with `VITE_`.

5. Start the local development server:

```bash
npm run dev
```

To test production builds with Cloudflare Pages Functions locally:

```bash
npm run pages:dev
```

## Security Design

- **Server-Side API Key**: `YOUTUBE_API_KEY` is read strictly on the server (Cloudflare Pages Function or Vite dev middleware) and is never bundled into client JavaScript.
- **Strict Content Security Policy**: `script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `connect-src 'self'`, and HTTPS-only thumbnail origins (`https://*.ytimg.com`, `https://img.youtube.com`).
- **HTTP Security Headers**: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, `Permissions-Policy`, and `Strict-Transport-Security`.
- **Input Validation & Safety**: Strict regex validation (`playlistId` and `videoId`), YouTube hostname verification for dynamic links, CSV formula-injection neutralization, HTTP method enforcement (`405` on non-GET `/api/youtube`), upstream fetch timeouts, and pagination caps (`MAX_PLAYLIST_PAGES = 20`).
- **Rate Limiting & Edge Caching**: 30 requests/minute per IP (`CF-Connecting-IP`) and 10-minute Cloudflare edge caching (`600s`).

See [SECURITY.md](./SECURITY.md) for responsible disclosure and hardening recommendations.

## API Endpoint

### `GET /api/youtube`

Query parameters:
- `action`: `playlist-duration` | `playlist-export` | `thumbnail`
- `playlistId`: YouTube playlist ID (for playlist actions)
- `videoId`: YouTube video ID (for `thumbnail`)

## Branding Note

Replace `logo.png` in the project root directory to customize the wordmark rendered in the header and footer, and update `public/favicon.svg` if desired.

## License

Licensed under the [MIT License](./LICENSE) — Copyright (c) 2026 Metin Melikşah Dermencioğlu.
