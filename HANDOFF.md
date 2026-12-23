# Cognexa website: hand-off for a new Claude Code session

Read this first. It is the state of the site as of 3 Dec 2026 (after the speed release, commit 964278b) and the working rules agreed with the owner.

## Owner's standing rules (follow exactly)
- Shipping rule (updated 12 Dec 2026 by the owner): ship tested changes directly. Every change must pass the build, tests, link check, accessibility scan and a desktop/tablet/phone visual check before it goes live. Do not publish broken or untested changes.
- Ship only the specific change asked for.
- Compact replies. No em or en dashes anywhere (copy or replies).
- Clean black-and-white, Squarespace-like look. Font: Inter Tight. Zero "AI slop": no gradient blobs, glowing dots, spaced-out uppercase labels, numbered 01/02 steps, mirrored "AI can / only humans can" lists, buzzword headings.
- Do not invent facts (client counts by country, results, cities, process details, statistics, credentials). Ask the owner. Articles cite only sources that have been checked; examples made up to illustrate a point are labelled as illustrations.
- Do not spend money or paid credits (invideo, Semrush beyond what is approved, Browser Use, any paid API) without asking.
- Dhiren Sharma's face must never appear on the site.
- The repo is public: no secrets in it. `public/form.php` keeps `$TO = ''` in the repo; it is set to the contact address only in the build that is uploaded.

## How it is built
- Static site. Source: `src/*.mjs` (template strings), content in `content/settings/*.json`, `content/services/*.json`, `content/industries/*.json`, `content/articles/*.json`, `content/pages/*.json`.
- Styles: `public/assets/css/site.css` (new rules are appended at the end). Scripts: `public/assets/js/site.js`, `public/assets/js/hero3d.js` (About hero).
- Fonts are self-hosted in `public/assets/fonts/` (Inter Tight and JetBrains Mono, the same Google Fonts files; licence in that folder). Do not add Google Fonts links back.
- `npm run build` writes 44 pages into `public/`. `npm test` runs 13 checks; keep them passing.
- `src/build.mjs` post-processes every page: `withHead()` adds "15 minutes with a co-founder. We reply within one working day." under every in-page "Book a call" button; `markBehave()` wraps behave/behaviour words in h1/h2 for the colour-fade highlight; `markItalics()`.
- Bump `?v=` for `hero3d.js` and `hero3d.css` in `src/pages.mjs` when they change (now `hero3d.js?v=11`, `hero3d.css?v=8`). `site.css` and `site.js` versions are hashed automatically.
- `site.css`, `site.js` and every other `/assets/css|js` file are cached for one year (see `.htaccess`). Any file whose version is set by hand (`showcase.*`, `hero3d.*`, `film.js`, `aurora.js`) MUST get a new `?v=` whenever it changes, or returning visitors keep the old copy.
- Local check: `python3 -m http.server 8765` inside `public/`, then Playwright at 1440x900 and 390x844. For Lighthouse, serve with compression (brotli) as the live host does; an uncompressed server overstates the CSS cost.

## Hosting and deploy (Hostinger, via the Hostinger Connector)
- Live at https://cognexadigital.com on Hostinger shared hosting. Netlify and AWS are not used (`HOSTING.md` is out of date; follow this note).
- Deploys use the claude.ai **Hostinger Connector** (tools `mcp__Hostinger_Connector__search`, `execute`, `multi-execute`). Composio is not needed for deploys.
- Run the session on the cloud environment **`cognexa-`**. Its network allows `srv1716-files.hstgr.io` (Hostinger upload server) and `cognexadigital.com` (live checks). The Default environment blocks both.
- Release routine, in this order (it has caught real problems):
  1. `git fetch origin live-hostinger` and confirm nothing new is on GitHub. Other sessions also deploy to this site; on 2 Dec one deployed homepage changes in the middle of another session's upload.
  2. Build and test. For every file you are about to upload, confirm the live copy matches the last commit (`curl` with a cache-busting query, compare with `git show HEAD:public/<path>`). If anything differs, stop and find out why before overwriting.
  3. Commit and push to `live-hostinger`.
  4. Set `$TO` in `public/form.php` only if `form.php` is part of the upload (owner confirms the address). Never commit that value.
  5. Get the account username with `hosting_websites_list` (filter domain `cognexadigital.com`), then `hosting_files_generate-upload-url` (username + domain), which returns `url`, `auth_key`, `rest_auth_key`.
  6. TUS-upload each changed file to `{url}/<path>?override=true`: POST with `X-Auth`, `X-Auth-Rest`, `Tus-Resumable: 1.0.0`, `Upload-Length`, `Upload-Offset: 0` (expect 201), then PATCH with `Content-Type: application/offset+octet-stream` and the bytes (expect 204 and `Upload-Offset` equal to the size). Upload fonts and images first, then CSS and JS, then pages, then the sitemap. Check the keys are set before the loop: on 2 Dec a broken command chain sent every request without keys.
  7. Verify every uploaded file byte for byte on the live site, then load the key pages in a browser and check for script errors.
  8. Run `node tools/indexnow.mjs <changed paths>` once the files are verified live (reaches Bing and other IndexNow engines, not Google). Add `--dry` to see the request first; `--since YYYY-MM-DD` takes every sitemap URL with a lastmod on or after that date.
- Full deploy (rarely needed): zip `public/` (exclude `assets/video/cognexa-showreel.mp4` and `assets/video/hero-pause-1080.mp4`), upload as `site.zip`, then `hosting_websites_deploy-static-site-archive` with `archive_path: site.zip`. Do not use `hosting_deploy` from Git: it would publish the repo source, not the built `public/` folder, and drop the `$TO` value.
- GitHub: the owner's account is linked to Claude Code. The repo also answers at `akshaykrishnan-sys/Cognexa-`.
- Search Console and Analytics are not connected in this environment. The owner has another session with Search Console connected; give them a ready-to-paste prompt for it, and remember the API cannot request indexing (the owner clicks "Request indexing").

## What is live (latest work)
- Header and all CTAs: "Book a call". Under every in-page button: "15 minutes with a co-founder. We reply within one working day." (no name, no photo).
- Homepage: sent in its final layout (header floating over the hero, light logo in place, hero marked `is-under`, header heights per breakpoint in CSS), so nothing moves when the script runs. Phones get a 106 KB hero film and still images in the brief carousel. Hero poster preloaded. Lab: Lighthouse 90 to 92, first paint 1.1 s, layout shift under 0.001; Lighthouse estimates main content at 3.3 to 3.5 s although the headline paints at about 0.5 s in a real run.
- About page hero (`hero3d.js`, `hero3d.css`, three.js r128 in `assets/js/vendor/`): three worlds converge into a core, then a nine-step ring that orbits continuously and holds its size to the end. Step and world names are large and bright; the three worlds stay visible inside a softer core glow. The Milky Way turns and drifts like a timelapse on its own. Over the last part of the scroll a warp exit flies through the core with light streaks and dims into the founders section (story uses the first 84% of the scroll, `P_END`; hero is 600vh). Phones: 1.5x pixel ratio and half the particles. Reduced motion gets the fade only.
- About page below the hero: founders, "The request is rarely the real problem." (three rows), founder quote, clients, colour-block film, FAQ, closing. GoodUX partner block removed for now (data kept in `content/settings/clients.json`).
- AI adoption race page `/ai-adoption-race/`; its three scenes render only when visible and use a lower resolution on phones.
- Editorial standards page `/editorial-standards/` (content in `content/pages/editorial.json`), linked from every footer and article and set as `publishingPrinciples` in the schema. Two commitments on it were for the owner to confirm: a person reviews every claim and source, and main guides are reviewed yearly.
- Contact details: hello@cognexadigital.com shown on the contact page and in every footer.
- Analytics: GA4 `G-5N6B069BM1`, loaded after the page load event (events queue until it arrives). Forms send `generate_lead` (fit call, About contact) and `sign_up` (newsletter); the owner should mark `generate_lead` as a key event in GA4. Real outside traffic was about 15 to 20 people a week before these releases.
- Structured data: one Organization (`/#org`, name "Cognexa Digital", alternate "Cognexa") linked from WebSite, both offices, all 8 Service pages (provider by id, areas UK, US and India), founders (Person with role-based `knowsAbout`) and every Article (author and publisher, citations, FAQPage where there are FAQs). 404 and /thanks/ are noindex.
- Content: 17 articles (about 1,000 words on average). Article JSON supports `desc`, `keywords`, `updated`, `imageAlt`, `faq` (question, answer) and `refs` (text, url); in section text a block starting `### ` is a subheading and a block of `- ` lines is a list. Every article ends with "Where Cognexa can help" (map `HELP` in `src/articles.mjs`); service and industry pages show related reading (map `READING`). New articles must also be added to `public/llms.txt` (hand-edited) and `content/settings/seo.json`. Illustrations are 832x520 WebP in the house style (dark grid, amber accent, serif italic title, sentence-case mono kicker).
- Topic hubs and the full keyword-to-URL map with intent and a cannibalisation check: `docs/KEYWORD-MAP.md`.
- Owner-facing kits: `docs/LISTINGS-KIT.md` (profile copy, one entity name, field notes for Clutch and DesignRush) and `docs/LINKEDIN-POSTS.md` (eight weekly posts from 7 Dec with tracked links).
- Full audit, scorecards (end of 2 Dec: overall readiness about 72/100, brand authority about 10/100), authority plan and 90-day roadmap: the owner's Claude doc "Cognexa Digital: SEO, AEO and GEO Audit and Roadmap" (private; ask the owner for the link).

## Open items (agreed, not done)
1. Performance, remaining: Lenis smooth scroll is still on every page (remove or soften); the homepage CSS is one large render-blocking file. Confirm real-user Core Web Vitals in Search Console about 28 days after 3 Dec before doing more.
2. About page polish: unify section styles (black/white + one accent), founders' portraits same size and crop, minimum 14px text, fix the unreadable dark client logo, founder notes (owner to send 2 lines each).
3. Case studies use illustrative figures: owner to supply real results or approve a clear label.
4. Directories and profiles: the owner creates Google Business Profile, LinkedIn page, Clutch, DesignRush, Bing Places and Crunchbase from `docs/LISTINGS-KIT.md`, then sends the URLs for the Organization `sameAs` list.
5. Search Console: resubmit the sitemap (42 URLs) and request indexing for the new articles and editorial standards; re-check the www pages. Done by the owner in the session that has Search Console.
6. Homepage: the "SaaS launch film: at scale" thumbnail reads "You're loosing thousands" (should be "losing"); if it is baked into the video, the fix is in the film. Desktop hero: the Book a call button sits indented from the headline's left edge while the line under it aligns.
7. About hero on phones: check that the step and world names do not overlap their shapes now that they are larger.
8. Owner decisions: founder bylines and short bios with verifiable credentials; the unverifiable claims ("one of the world's first", "600+ clients"); company registration number and registered address of QuantyX Technologies Pvt. Ltd; prices are shown only in US dollars; fit call slots are UK and India hours only (05:00 in New York).
9. Content still to write when the owner can supply real examples: brand strategy and perception, and competitive intelligence hub pages. First original research study (checkout audit or pricing page study) needs real data collection.
10. Backlink analysis needs a backlink tool (Semrush units remain on the owner's account); none is connected here.
