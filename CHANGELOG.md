# Changelog

## [2.1.0] - 2026-11-15

### Visual Redesign & Branding
- **YouTube-Red Studio Theme**: Redesigned dark (`#09090b`) and light (`#f6f6f8`) themes around YouTube Crimson accents (`#ff1a35` / `#e1002d`), refined studio grid backdrop, and tabular monospace numeric readouts.
- **Brand Logo Integration**: Integrated `logo.png` in both `Header` and `Footer`, and replaced the leftover starter favicon with a custom YouTube-red SVG icon.
- **Modular UI Architecture**: Split monolithic `App.jsx` into clean `components/`, `pages/`, and `hooks/` modules with a shared `Layout`, responsive tool navigation bar, quick-launch homepage hero bar, 3×2 tool bento grid, combined multi-playlist totals, live export filtering, and interactive FAQ accordion.

### Security & Open-Source Hardening
- **Removed Client-Side Key Injection**: Removed `import.meta.env.VITE_YOUTUBE_API_KEY` `define` block from `vite.config.js` so API keys can never leak into compiled client bundles.
- **Hardened CSP & Security Headers**: Removed `'unsafe-inline'` from `script-src` (using external `/theme-init.js`), tightened `img-src` and `connect-src`, added `object-src 'none'`, `frame-src 'none'`, `COOP`, `CORP`, and `HSTS` in `functions/[[path]].js`.
- **API & Edge Cache Fixes**: Fixed Cloudflare edge caching in `functions/api/youtube.js` by removing `Set-Cookie` from cacheable API JSON responses, added `405` enforcement on non-GET `/api/youtube` requests, unified dev/prod YouTube API logic in `functions/_lib/youtube.js`, added upstream fetch timeouts & pagination caps, and made upstream `Referer` configurable for self-hosters.
- **Input & Export Safety**: Added CSV formula-injection sanitization in `toCsv()`, strict ID regex & YouTube hostname validation in `parsePlaylistId()` / `parseVideoId()`, and safe URL checking (`isSafeExternalUrl()`).
- **Dependencies & Licensing**: Patched all npm audit advisories (`0 vulnerabilities`), fixed all ESLint errors, and added `LICENSE` (MIT) and `SECURITY.md`.

## [2.0.0] - 2026-03-28

- Redesigned UI, multi-language routing, and Cloudflare Pages Functions integration.

## [1.0.0] - 2024-03-23

- Initial release with basic YouTube playlist tools.
