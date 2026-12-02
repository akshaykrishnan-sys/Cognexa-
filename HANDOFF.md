# Cognexa website: hand-off for a new Claude Code session

Read this first. It is the state of the site as of 2 Dec 2026 (updated after the About hero fix) and the working rules agreed with the owner.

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

## Hosting and deploy (Hostinger, via the Hostinger Connector)
- Live at https://cognexadigital.com on Hostinger shared hosting. Netlify and AWS are not used (`HOSTING.md` is out of date; follow this note).
- Deploys use the claude.ai **Hostinger Connector** (tools `mcp__Hostinger_Connector__search`, `execute`, `multi-execute`). Composio is no longer needed for deploys.
- Run the session on the cloud environment **`cognexa-`**. Its network allows `srv1716-files.hstgr.io` (Hostinger upload server) and `cognexadigital.com` (live checks). The Default environment blocks both.
  1. Build, then set `$TO` in `public/form.php` to the contact address (owner will confirm it). Never commit that value.
  2. Get the account username with operation `hosting_websites_list` (filter domain `cognexadigital.com`), then `hosting_files_generate-upload-url` (username + domain). It returns `url`, `auth_key`, `rest_auth_key`.
  3. Small change: TUS-upload just the changed files to `{url}/<path>?override=true`: POST with `X-Auth`, `X-Auth-Rest`, `Tus-Resumable: 1.0.0`, `Upload-Length`, `Upload-Offset: 0` (expect 201), then PATCH with `Content-Type: application/offset+octet-stream` and the bytes (expect 204). No deploy step needed.
  4. Full deploy: zip the contents of `public/` (exclude `assets/video/cognexa-showreel.mp4` and `assets/video/hero-pause-1080.mp4`), TUS-upload to `{url}/site.zip?override=true`, then operation `hosting_websites_deploy-static-site-archive` with `archive_path: site.zip`. Do not use `hosting_deploy` from Git: it would publish the repo source, not the built `public/` folder, and drop the `$TO` value.
  5. Before uploading, confirm the live files match the last shipped version (`hosting_files_website-content` reads a live file). After uploading, verify on the live site with a cache-busting query string, and bump `?v=` on changed scripts in `src/pages.mjs`.
- GitHub: the owner's account is linked to Claude Code; push to `live-hostinger` only after "ship". The repo now also answers at `akshaykrishnan-sys/Cognexa-`.
- Composio is only wanted for Google Search Console and Google Analytics. It is not yet a connector in the organization: an admin has to add it as a custom connector (Composio MCP URL) before those can be read here.

## What is live (latest work)
- Header and all CTAs: "Book a call". Under every in-page button: "with the Head of Behavioural Science, Cognexa" (no name, no photo).
- About page hero: 3D scroll story (`public/assets/js/hero3d.js`, `hero3d.css`, self-hosted three.js r128 in `assets/js/vendor/`). Behaviour / Narrative / Technology worlds converge into a core, then a nine-step ring. Milky Way background (galactic band + 9,000 stars, drifts, follows scroll and pointer). Scene auto-fits between header and headline at every size, and keeps the header's full height clear even while the header is slid away on scroll (fix shipped 2 Dec 2026, `hero3d.js?v=8`). Copy: "Every decision has a reason. We find it." / "Most brands fix what they can see." / "We work in the gaps." / "Technology does half the work. People decide the rest." + "600+ clients around the world since 2020."
- About page below the hero: founders, one clean section "The request is rarely the real problem." (three rows), founder quote, clients, colour-block film, FAQ, closing. GoodUX partner block removed for now (data kept in `content/settings/clients.json`).
- AI adoption race page `/ai-adoption-race/` with homepage teaser; ePathUSA removed from the homepage websites showcase.
- SEO: US + UK targeting (`og:locale` en_US, `areaServed` includes United States), keyword map in `docs/KEYWORD-MAP.md`, `sitemap-www.xml`, IndexNow. Google indexing of the www pages was pending at hand-off.
- SEO, AEO and GEO release (shipped 2 Dec 2026, commit a1029d3): 404 and /thanks/ noindex; Organization and WebSite named "Cognexa Digital" (alternate "Cognexa"); full Article schema (publisher, dateModified, absolute image, citations) and per-article Open Graph image; FAQPage on new articles; "Keep reading" block on every service and industry page (map: `READING` in `src/articles.mjs`); titles and descriptions within length (`content/settings/seo.json`); sitemap lastmod uses real article dates.
- Article format: `content/articles/*.json` supports `desc`, `keywords`, `updated`, `imageAlt`, `faq` (question, answer) and `refs` (text, url). In section text, a block starting `### ` is a subheading and a block of `- ` lines is a list. New articles must also be added to `public/llms.txt` (hand-edited) and to `seo.json`.
- New articles: behavioural science in marketing, choice overload, consumer research methods. Illustrations `ig-besci`, `ig-choice`, `ig-research` (832x520 WebP, house style: dark grid, amber accent, serif italic title, sentence-case mono kicker).
- Full audit, scorecard (readiness about 66/100, brand authority about 10/100), content cluster plan, authority plan and 90-day roadmap: the owner's Claude doc "Cognexa Digital: SEO, AEO and GEO Audit and Roadmap" (private; ask the owner for the link).
- Analytics: GA4 `G-5N6B069BM1`. Real outside traffic is small (about 15 to 20 people a week, a third from the US).

## Open items (agreed, not done)
1. Performance (people report the site feels slow): homepage loads about 31 MB on phones (20 videos, showreel fetched twice); AI race page runs three WebGL scenes and drops 30 to 45% of frames; About hero renders at 2.5x pixel ratio on phones. Plan: lazy-load videos only in view and fix the double fetch, render 3D only while visible, cap phones at 1.5x and halve stars, pause when the tab is hidden, remove or soften Lenis smooth scroll.
2. About page polish: unify section styles (black/white + one accent), founders' portraits same size and crop, minimum 14px text, fix the unreadable dark client logo, founder notes (owner to send 2 lines each).
3. Case studies use illustrative figures: owner to supply real results or approve a clear label.
4. US directories (Clutch, DesignRush and others): kit in `docs/US-OUTREACH-KIT.md`; needs the owner's manual sign-ups.
5. Re-check Google indexing of the www pages (was scheduled for Fri 4 Dec on the old account). Needs Search Console access (Composio, see above) or the owner checks it.
6. Homepage: the "SaaS launch film: at scale" thumbnail reads "You're loosing thousands" (should be "losing"); if it is baked into the video, the fix is in the film. Desktop hero: the Book a call button sits indented from the headline's left edge while the line under it aligns.
7. About hero on phones: the Behaviour and Technology captions overlap their shapes.
8. SEO follow-ups (see the audit doc): resubmit the sitemap and request indexing for the 3 new articles once Search Console is connected; owner to claim Google Business Profile, Bing Places, Crunchbase and Clutch and send URLs for the Organization `sameAs`; owner to decide on founder bylines and on the unverifiable claims ("one of the world's first", "600+ clients"); case study page skips from H1 to H3 (minor).
