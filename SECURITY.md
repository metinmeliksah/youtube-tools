# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in this project, please report it responsibly instead of opening a public GitHub issue:

- **Email**: contact@metinmeliksah.com
- **Subject**: `[SECURITY] yt-meliksah vulnerability report`

Please include a clear description of the issue, steps to reproduce, and potential impact. We will acknowledge receipt and work on a fix promptly.

## Security Architecture & Best Practices for Self-Hosting

1. **Keep Your API Key Server-Side Only**
   - Store `YOUTUBE_API_KEY` exclusively in `.dev.vars` (local development) or Cloudflare Pages **Environment Variables / Secrets** (`YOUTUBE_API_KEY`).
   - Never prefix the key with `VITE_` or commit `.dev.vars` / `.env` files to Git.
   - In Google Cloud Console, restrict your API key to **YouTube Data API v3** and apply **HTTP Referrer** restrictions matching your domain (or set `YOUTUBE_API_REFERER` in your environment).

2. **Rate Limiting & Quota Protection**
   - `/api/youtube` enforces IP-based rate limiting and caches valid responses at the Cloudflare edge to protect your daily YouTube Data API v3 quota.
   - Playlist pagination is capped (`MAX_PLAYLIST_PAGES`) to prevent excessive subrequest/quota exhaustion.

3. **Transport & Browser Hardening**
   - Strict Content Security Policy (`script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`).
   - `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, and `Strict-Transport-Security`.
   - Strict regex validation on all YouTube video IDs and playlist IDs on both client and server.
   - CSV export neutralizes spreadsheet formula prefixes (`=`, `+`, `-`, `@`, tab, CR).
