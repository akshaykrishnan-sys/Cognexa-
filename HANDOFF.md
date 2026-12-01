# Cognexa website — hand-off for a new Claude Code session

Read this first. It is the state of the site as of 29 Nov 2026 and the working rules agreed with the owner.

## What this is
The Cognexa website (behavioural insights agency, London + Bangalore). Live at https://cognexadigital.com, served by Netlify project **cognexa-digital** (site id `03828dba-44a8-4320-92a0-a9cd342844d9`). Plain static site: no database, no framework.

## How it is built
- Source: `src/*.mjs` (pages are template strings), content in `content/settings/*.json`, one stylesheet `public/assets/css/site.css` (new rules are appended at the end), one script `public/assets/js/site.js`.
- `npm run build` (= `node src/build.mjs`) writes 32 pages into `public/`. `npm test` runs 13 checks; keep them passing.
- Local check: `python3 -m http.server 8101` inside `public/`, then test with Playwright at desktop and phone sizes.
- Homepage blocks live in `src/home.mjs`: `HOME_KEEP = ['HERO','CLIENTS','BRIEF CHOOSER','DESIGN CAPABILITIES','PROOF','FINAL CTA']`. Other folds were moved to About and Case studies.

## Update, 1 Dec 2026: hosting moved to Hostinger
- The live site is now served by Hostinger (Premium plan, account `u714443252`), not Netlify. DNS for cognexadigital.com is managed in Hostinger; email stays on Google Workspace (leave MX, SPF, DKIM, DMARC and the google-site-verification TXT records alone).
- This branch (`live-hostinger`) holds exactly what is live. Build with `npm run build`, then upload the contents of `public/` as a zip (skip `assets/video/cognexa-showreel.mp4` and `hero-pause-1080.mp4`) and extract it in `public_html`.
- Before uploading, set the enquiry inbox in `public/form.php` (`$TO`); it is blank in the repo.
- Search Console: the domain property `sc-domain:cognexadigital.com` is verified by DNS.

## Deploying
- Netlify builds from the uploaded source with `node src/build.mjs`, publish dir `public` (see `netlify.toml`).
- Upload a clean copy only: `git archive HEAD` into a temp folder, then delete `media/`, `tools/film/`, `cognexa-brand-film-1080p.mp4`, `public/assets/video/cognexa-showreel.mp4`, `public/assets/video/hero-pause-1080.mp4` (unused, large). About 88 MB.
- Deploy with the Netlify connector (`deploy-site` for the site id above); it returns an `npx @netlify/mcp ... --proxy-path ...` command to run from that folder.
- Do not use netlify.com/drop: it creates a new site instead of updating cognexadigital.com.
- Hostinger: the owner may move hosting to Hostinger later. `public/.htaccess` and `public/form.php` are there for that. Upload `public/` to `public_html`, point DNS A/www records at Hostinger, leave MX records alone, enable SSL.

## Owner's standing rules
- Nothing goes live and nothing is pushed until the owner says so; show a preview first.
- Keep replies compact.
- Videos at 1080p. Animations run even with reduced motion.
- Black-and-white, clean, Squarespace-like look; font Inter Tight; "no AI slop"; real footage, not AI-looking footage.
- Ask before spending invideo credits.
- Repo is public: no secrets in it.

## Current state (latest work)
- Hero slide 1: black-and-white close-up film (`hero-mono.mp4`), headline "We design for the moment people decide." + one CTA.
- Top nav: Services · About us · Contact · Thinking. Industries is in the footer only. Footer shows the real Cognexa logo (`assets/img/logo-light.webp`). No scroll progress bar.
- Brief chooser: each brief ends with "Discuss this in a 15-min call" (→ /contact/).
- "Behavioural design" section (Dhiren Sharma's work, routed through Cognexa), three tabs:
  1. **Ads**: 3D arc of 19 HD ads (`assets/img/dc/cx-*.webp`, 900px), scroll-linked, auto-spins, Einstein/Base Culture centred by default; two faster drifting rows below.
  2. **Motion & AI films**: `assets/video/dc/showreel-v3.mp4` (Dhiren's on-camera intro and email removed; "I've" → "We've"; "Because I know neuromarketing" → "Because we know how consumers behave"), 4 AI product films, 6 motion pieces. Dhiren does not want his face on the site; clips with people on camera were removed.
  3. **Websites & UI/UX**: laptop + phone auto-scrolling Dhiren's real store pages (`assets/img/ui/*`).
- Favicon set (brain mark) + Organization logo `/icon-512.png`; Google may still show the old Lovable icon until it recrawls (request indexing in Search Console).
- Google Analytics 4: `G-5N6B069BM1` (in `content/settings/site.json`), live.
- Page weight on first load is about 3.4 MB; the 1080p showreel only loads just before its hero slide.

## Open items
- Search Console: request indexing for https://cognexadigital.com/ and the www version so Google drops the Lovable icon and old title.
- Contact form inbox to confirm if hosting moves off Netlify.
- Delete the failed "rococo-alpaca" Netlify site (optional).

## Next job
The redesign brief is in `docs/REDESIGN-BRIEF.md`. Follow it, keeping the house rules above.
