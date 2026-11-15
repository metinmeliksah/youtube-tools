# Testing & Verification Checklist

## Automated Checks

- `npm run lint` passes with 0 errors and 0 warnings
- `npm run build` completes cleanly
- `npm audit` reports 0 vulnerabilities
- `npx wrangler pages functions build --outdir /tmp/fn-check` compiles Cloudflare Functions cleanly

## Routing & Localization

- `/` loads in English (`<html lang="en" dir="ltr">`)
- `/tr`, `/zh`, `/hi`, `/es`, `/fr`, `/bn`, `/pt`, `/ru` load in respective locales
- `/ar` sets `<html lang="ar" dir="rtl">`
- Invalid locale paths redirect cleanly to `/`
- Language switcher preserves the current tool route without full page reload

## UI & Functional Checks

- Brand `logo.png` renders cleanly in both Header and Footer across light, dark, and system themes
- Quick launch input on Homepage redirects to `/playlist-duration?list=...` and auto-analyzes
- Playlist Duration supports up to 5 playlists/IDs, combined totals, custom speeds (`0.25x`–`16x`), and daily completion sliders
- Playlist Exporter filters results live and exports TXT, CSV (formula-safe), and JSON
- Thumbnail Downloader shows resolution labels, pixel dimensions, copy URL, and open links
- Link Converter and Timestamp URL Builder validate YouTube IDs strictly and copy links reliably

## Security Verification

- `dist/assets/*.js` contains no `YOUTUBE_API_KEY` or `AIza` secret strings
- `POST /api/youtube` returns `405 Method Not Allowed`
- Invalid `playlistId` / `videoId` returns `400 Bad Request`
- CSP in `functions/[[path]].js` disallows `'unsafe-inline'` scripts and restricts `img-src` to HTTPS YouTube thumbnail hosts
