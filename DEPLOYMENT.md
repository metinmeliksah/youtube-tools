# Cloudflare Pages Deployment Guide

## Prerequisites

- GitHub repository connected to Cloudflare Pages
- A Google Cloud project with **YouTube Data API v3** enabled and an API key

## Cloudflare Pages Build Settings

- **Build command**: `npm run build`
- **Build output directory**: `dist`
- **Root directory**: `/`

## Environment Variables (Secrets)

In **Cloudflare Pages → Settings → Environment Variables**, configure:

- `YOUTUBE_API_KEY` *(Secret)*: Your YouTube Data API v3 key
- `YOUTUBE_API_REFERER` *(Optional)*: Custom `Referer` sent to Google API if your key uses HTTP referrer restrictions (defaults automatically to `<request-origin>/`)

> Re-deploy after adding or changing Cloudflare Pages environment variables so Functions pick up the changes.

## Google Cloud API Key Restriction Checklist

1. Restrict the API key to **YouTube Data API v3** only.
2. Add **HTTP referrers (websites)** matching your deployment domain (e.g., `https://yt.meliksah.org/*`).
3. Monitor your daily quota (`10,000` units/day default) in Google Cloud Console.

## Security & Caching Overview

- **Middleware & Headers**: Implemented in `functions/[[path]].js` and `public/_headers` (`CSP`, `HSTS`, `X-Frame-Options`, `X-Content-Type-Options`, `COOP`, `CORP`, `Permissions-Policy`).
- **API Function**: Implemented in `functions/api/youtube.js` and `functions/_lib/youtube.js`:
  - `GET`-only method enforcement (`405` otherwise)
  - 30 requests / 60 seconds IP rate limit
  - 600-second edge cache via `caches.default`
  - Pagination limit (`20` pages max) and 10s upstream fetch timeout
