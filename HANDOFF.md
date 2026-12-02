# Cognexa website: hand-off for a new Claude Code session

Read this first. It is the state of the site as of 2 Dec 2026 and the working rules agreed with the owner.

## Owner's standing rules (follow exactly)
- Nothing goes live and nothing is pushed until the owner says "ship". Show a preview first (screenshots, desktop and phone).
- Ship only the specific change asked for.
- Compact replies. No em or en dashes anywhere (copy or replies).
- Clean black-and-white, Squarespace-like look. Font: Inter Tight. Zero "AI slop": no gradient blobs, glowing dots, spaced-out uppercase labels, numbered 01/02 steps, mirrored "AI can / only humans can" lists, buzzword headings.
- Do not invent facts (client counts by country, results, cities, process details). Ask the owner.
- Do not spend money or paid credits (invideo, Semrush beyond what is approved, Browser Use, any paid API) without asking.
- Dhiren Sharma's face must never appear on the site.
- The repo is public: no secrets in it. `public/form.php` keeps `$TO = ''` in the repo; it is set to the contact address only in the build that is uploaded.

## How it is built
- Static site. Source: `src/*.mjs` (template strings), content in `content/settings/*.json`, `content/services/*.json`, `content/industries/*.json`.
- Styles: `public/assets/css/site.css` (new rules are appended at the end). Script: `public/assets/js/site.js`.
- `npm run build` writes 35 pages into `public/`. `npm test` runs 13 checks; keep them passing.
- `src/build.mjs` post-processes every page: `withHead()` adds "with the Head of Behavioural Science, Cognexa" under every in-page "Book a call" button; `markBehave()` wraps behave/behaviour words in h1/h2 for the colour-fade highlight; `markItalics()`.
- Local check: `python3 -m http.server 8765` inside `public/`, then Playwright at 1440x900 and 390x844.

## Hosting and deploy (Hostinger, via Composio)
- Live at https://cognexadigital.com on Hostinger shared hosting. Netlify is no longer used.
- Deploys use the owner's Composio connection: tool `HOSTINGER_MCP_EXECUTE`.
  1. Build, then set `$TO` in `public/form.php` to the contact address (owner will confirm it).
  2. Full deploy: zip the contents of `public/` (exclude `assets/video/cognexa-showreel.mp4` and `assets/video/hero-pause-1080.mp4`), call operation `hosting_files_generate-upload-url` (params: the owner's Hostinger username and domain `cognexadigital.com`), TUS-upload the zip to `{url}/site.zip?override=true` (POST with `X-Auth`, `X-Auth-Rest`, `Upload-Length`, `Tus-Resumable: 1.0.0`, then PATCH with the bytes), then operation `hosting_websites_deploy-static-site-archive` with `archive_path: site.zip`.
  3. Small change: TUS-upload just the changed files straight to `{url}/<path>?override=true`. No deploy step needed.
  4. Verify on the live site with a cache-busting query string.
- The new account must connect Composio (Hostinger, Google Search Console, Google Analytics) before it can deploy or read data.

## What is live (latest work)
- Header and all CTAs: "Book a call". Under every in-page button: "with the Head of Behavioural Science, Cognexa" (no name, no photo).
- About page hero: 3D scroll story (`public/assets/js/hero3d.js`, `hero3d.css`, self-hosted three.js r128 in `assets/js/vendor/`). Behaviour / Narrative / Technology worlds converge into a core, then a nine-step ring. Milky Way background (galactic band + 9,000 stars, drifts, follows scroll and pointer). Scene auto-fits between header and headline at every size. Copy: "Every decision has a reason. We find it." / "Most brands fix what they can see." / "We work in the gaps." / "Technology does half the work. People decide the rest." + "600+ clients around the world since 2020."
- About page below the hero: founders, one clean section "The request is rarely the real problem." (three rows), founder quote, clients, colour-block film, FAQ, closing. GoodUX partner block removed for now (data kept in `content/settings/clients.json`).
- AI adoption race page `/ai-adoption-race/` with homepage teaser; ePathUSA removed from the homepage websites showcase.
- SEO: US + UK targeting (`og:locale` en_US, `areaServed` includes United States), keyword map in `docs/KEYWORD-MAP.md`, `sitemap-www.xml`, IndexNow. Google indexing of the www pages was pending at hand-off.
- Analytics: GA4 `G-5N6B069BM1`. Real outside traffic is small (about 15 to 20 people a week, a third from the US).

## Open items (agreed, not done)
1. Performance (people report the site feels slow): homepage loads about 31 MB on phones (20 videos, showreel fetched twice); AI race page runs three WebGL scenes and drops 30 to 45% of frames; About hero renders at 2.5x pixel ratio on phones. Plan: lazy-load videos only in view and fix the double fetch, render 3D only while visible, cap phones at 1.5x and halve stars, pause when the tab is hidden, remove or soften Lenis smooth scroll.
2. About page polish: unify section styles (black/white + one accent), founders' portraits same size and crop, minimum 14px text, fix the unreadable dark client logo, founder notes (owner to send 2 lines each).
3. Case studies use illustrative figures: owner to supply real results or approve a clear label.
4. US directories (Clutch, DesignRush and others): kit in `docs/US-OUTREACH-KIT.md`; needs the owner's manual sign-ups.
5. Re-check Google indexing of the www pages (was scheduled for Fri 4 Dec on the old account).
