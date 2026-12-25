# Changelog

All notable changes to the Samsara Group website are recorded here.
Format: keep the newest release on top. Dates are ISO (`YYYY-MM-DD`).

## Unreleased

### Changed

- Updated `next` and `eslint-config-next` from 16.5.1 to 16.5.3.
- 404 images are lazy, so other pages no longer preload them (about 150 KB).
- Leaflet and its map tiles load only when the map is near the viewport.
- Menu images in the single, grid and pager styles use `srcSet`; the zoom overlay
  still uses the original.
- Local brand assets are cached by browsers for one day.
- The custom cursor and marquees stop animating when idle or off screen.
- `HomePage.js` is a server component; its hero animation is now CSS only.
- Home shows the brand count as plain text; the HTML used to say "0" until a script ran.
- Brand pages open with their gallery as the header: logo and tagline sit on the photo,
  which fades into the brand colour. Swipe, tap or use the dots to change photo. A brand
  without a gallery keeps the plain colour.
- The "See All Brands" link never shows an arrow or emoji, whatever the CMS label holds.
- "Find us" links on brand pages share one style and no longer touch each other.
- On phones every brand card stacks its tagline under the name.
- Contact rows show WhatsApp, Instagram and Maps as plain logos, without a box.
- Headings use Besley and body text uses Red Hat Text.
- The BRANDS dropdown stops at 6 brands, then shows "See all N brands"; search still
  covers every brand and scrolls inside the same height.
- The BRANDS dropdown lists brands with their category, one click away, next to
  a photo and speciality of the highlighted brand.
- The footer is dark, with the tagline and up to 6 brands, then "See all N brands".
- Brands, About, Events, Career and Contact are redesigned: wider content, larger
  text, and no brand card left alone on a row. Events shows the brands when no event
  is planned, and Career opens with a photo.
- Each brand has its own muted colour, shown on its page and wherever it is pointed
  at; everything else stays neutral. The optional Studio field `brandColor` overrides it.
- Phones and tablets have their own home layout: headline and one button on the first
  screen, brands as photo cards that swipe sideways.
- The home page links to the full list as soon as there are more brands than it shows.
- Each page has one calm motion of its own, played once: Home headline lines slide up and
  its photo uncovers, Brands logos appear one by one, Events rows rise, the Career photo
  settles into its frame, About hairlines draw across. Contact and brand pages stay still.
  All of it is static with reduced motion.
- Changing page starts at the top at once instead of scrolling up through the new page.
- Besley is for headings only; brand names in the footer, dropdown, and mobile menu use
  Red Hat Text.
- The home About section has a Besley heading in sentence case and an outlined
  button; its small label above the heading is gone.
- The home background moves through the brand photos every 3 seconds, with a pause
  button; it stays still for visitors who prefer reduced motion.
- With a mouse, the home brands are on the first screen of the home page; pointing at one shows
  its colour and photo.
- The brand logo rows are gone from the footer and Career.
- The header is solid, so page text no longer shows through it.
- Menu images open their zoom view from the keyboard; focus stays inside it and
  returns to the image on close.
- Past events disappear from `/events` the day after their date (Jakarta time).
- JobPosting data uses `jobLocation` and Google's employment type values.
- The CSP also covers paths that start with `api`.
- Brand pages keep their layout with extreme content: long links and words wrap,
  wide logos keep their proportions, gallery dots wrap instead of being cut off.
- Updated `@sanity/client` from 7.28.0 to 8.18.0 (major). `npm test` (37 tests)
  and `npm run build` remain green; no API changes were needed.
- Updated `@sanity/client` from 7.27.0 to 7.28.0 (patch; range unchanged, lockfile
  only). `npm test` and `npm run build` remain green.
- `npm audit fix` patched the dev-only `cross-spawn` and `minimatch` advisories;
  `npm audit` is now clean (0 findings).

## 1.1.2 — 2026-11-26

### Added

- Home Page SEO fields in Studio and unique meta descriptions for Home and About.
- LocalBusiness JSON-LD for the three brands with complete NAP data: Samsara,
  Svarga, and Acasa.
- Visible H1 text for the logo-only brand H1s (visually hidden; no visual
  change).
- `npm run audit:pii` guard; CI checks the public Sanity dataset for forbidden
  document types and fields.
- Staging preview smoke workflow and Dependabot for npm and GitHub Actions.

### Changed

- Vercel function region set to Singapore (`sin1`) at the project level.
- Preview deployments show a STAGING badge; the `staging` branch is a mirror of
  `master` for the stable staging URL.

## 1.1.1 — 2026-11-21

### Fixed

- 404/500 pages now actually get horizontal padding. `px-5vw` was not a
  Tailwind utility; it is now the arbitrary value `px-[5vw]`.

### Added

- `apple-icon.png` (180×180) and a web app manifest at `/manifest.webmanifest`.
- `/.well-known/security.txt` pointing to the private advisory form.
- Unit tests for `isSafeSlug`, `safeUrl`, `jsonLdHtml` and the CSP built by
  `proxy.js`; `npm test` now runs every `scripts/*.test.mjs`.

### Changed

- Lockfile refreshed: `npm audit` reports 0 vulnerabilities.
- Documentation pruned from 10 to 5 active docs. The release checklist, client
  intake form, Hostinger migration guide, old security audit, and October work
  report are archived outside the repository.

## 1.1.0 — 2026-11-18

First handover release of the five-brand website.

### Fixed

- Brand marquee no longer leaves a blank stretch before looping; the shared
  `BrandMarquee` measures the panel and repeats the list to cover it.
- About philosophy cards now use the same hover lift, hairline grid and
  terracotta title as the home brand cards.
- `force-dynamic` no longer overrides the 60-second Sanity data cache on every
  request. HTML stays dynamic (CSP nonce), the data layer is cached again.
- Sitemap no longer stamps every URL with the current time; brand URLs use the
  document's `_updatedAt`.
- CSP image allowlist dropped two hosts that were never used
  (`images.unsplash.com`, `lh3.googleusercontent.com`).

### Documentation

- Smoke count corrected to 77; stale `PageTransition`, `urlFor`, `CARD_LOGO`
  and menu Layout/Download references removed.
- Handover, release checklist, maintenance guide and CMS tutorial aligned with
  the current code.

## 1.0.0 — 2026-11-12

- Repository release baseline (tag `v1.0.0`), including the project landing page.
