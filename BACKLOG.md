# Site improvement backlog

Running list of things to improve on toprise.app. Add findings as research continues; tick items off when they ship.

Severity: **P0** blocking · **P1** fix before launch · **P2** next pass · **P3** polish.

## Hosting

- [ ] **P0 (in progress in the App Store session)**: The GitHub Pages custom domain is unset, so the site is served from roine.github.io/toprise-site/. Every link and asset path starts from the site root (`/style.css`, `/support/`, `/privacy/`), so all of them 404 there. Restore `toprise.app` as the custom domain.

## Audit, 29 Nov 2026: 17/20 (Good)

Scores: accessibility 3, performance 4, theming 3, responsive 3, implementation integrity 4. The detector came back clean on both the source and the rendered page. The full local report is in `.impeccable/audit/`, which is gitignored.

- [x] **P2 Focus ring**: `style.css` has no `:focus-visible` rule, and Safari's blue default ring is hard to see on the canopy-green header (WCAG 2.4.7). Fix: `a:focus-visible { outline: 2px solid var(--crown); outline-offset: 3px; }` (crown on canopy is 5.2:1). Then check it on the light background too. → `/impeccable polish`
- [x] **P2 Touch targets**: Header nav and footer links are about 22–24 px tall, under Apple's 44 pt guideline (they still pass WCAG 2.5.8 through spacing). Fix: vertical padding on `header nav a` and `footer a`. → `/impeccable adapt`
- [x] **P2 404 page**: There is no `404.html`, so a bad URL lands on GitHub's unbranded 404 with no way back. Fix: add a `404.html` with the shared header, footer and a link home. → `/impeccable harden`
- [x] **P2 px type**: The body is set at `17px` and every size is in px, so a reader's larger default text size is ignored (page zoom still works). Fix: base size `106.25%`, other sizes in rem. → `/impeccable typeset`
- [x] **P3 Colour tokens**: `#6FD3AE` is hard-coded twice (dark-mode accent) and `#fff` three times. Fix: `--accent` and `--on-canopy` tokens. → `/impeccable polish`
- [x] **P3 Inline style and lang**: `index.html` has `style="margin-top: 28px;"` on the "Coming soon" line; move it to CSS. The copy is Australian/British English, so set `lang="en-AU"`. → `/impeccable polish`

## Copy accuracy (from the app developer's fact-check)

- [x] Support page says "export a spreadsheet". The export is **CSV**, from Compare (one decision) or Settings → Export everything (all data). Say so, and mention Export everything.
- [x] The privacy policy says the app "makes no network connections". Tapping Privacy policy or Help in Settings opens toprise.app in the browser. Consider adding a clause about this.
- [x] Home page "Free." claim is true for release 1, but a later paid tier is undecided. Keep the wording to today's facts and never say "free forever".

## Content opportunities

- [x] The developer wants the site to lead with **scoring on the spot by voice** (hold a row to record a note, transcribed on the phone) and the **live ranking** (places swap as you tick, the leader gets a gold card, options knocked out by a must are marked Out, and Compare explains why the leader leads). The home page mentions neither.
- [x] Real screenshots exist (iOS 27 simulator: iPhone 17 Pro and iPhone Duo inner and outer screens), uploaded to App Store Connect by the App Store session. Bring them into the repo for the home page.
- [x] Done 2 Dec 2026: App Store link in the first screen and at the end of the home page. Now shows Apple's badge (see below).

## From competitor research (29 Nov 2026, see `research/app-sites.md`)

- [x] **P1** Put real app screenshots in a device frame in, or right after, the first screen. 5 of 8 reference sites do this; Toprise shows no app UI at all.
- [ ] **P2** Show the moment of use: someone standing in a flat or car yard with the ranking on screen. Use a still photo plus the app, not video.
- [x] **P2** Replace the four-fact list with one section per feature, each with a short benefit headline and a screenshot: live ranking, voice notes, must-haves knocking options out, Compare explaining the leader, privacy.
- [x] **P2** Give privacy its own section. It's the strongest true claim, and other sites treat theirs as a headline feature.
- [x] **P2** Add a short maker's note (Melbourne, independent, no investors if that's true; confirm wording with Jon) as honest proof until real reviews exist.
- [x] **P2** Add an `og:image` share card and `og:`/`twitter:` meta tags, so links shared in Messages and social apps show a preview.
- [x] **P3** Let the brand green carry more of the page than the header bar alone.
- [x] **Launch** (2 Dec 2026) Store link in the first screen and repeated at the end; Smart App Banner `<meta name="apple-itunes-app" content="app-id=6840506808">` added.
- [x] **Launch** Done 2 Dec 2026: Apple's official "Download on the App Store" badge (US-UK English SVGs from Apple's marketing tools, hosted in /img) replaces the text button. White badge in the hero; black or white at the end of the page to match the theme.
- [ ] **Launch** Add a press kit page.
- [ ] **Launch** Add awards, ratings and quotes only once they're real.

## Shipped 29 Nov 2026 (branch claude/impeccable-init-609673)

- Home page rebuilt: the playable film-night demo from the app's intro in the first screen, four feature sections with real screenshots (`img/*.webp`), a privacy band, a maker's note and a closing section. Share card is `og.png`.
- Still open: the maker's note wording ("independent developer") needs Jon's or the developer's confirmation. The moment-of-use **photo** was not added; the live demo stands in for it. Launch items stay open.
- Added later the same day:
  - a "Talk while you look round" voice-notes section with a real notes screenshot;
  - "Two pages on iPhone Duo", a scroll-driven fold that goes folded → half open → flat, using real Duo captures;
  - a light/dark switch on every page that remembers the choice in the visitor's browser, with every screenshot in matching light and dark versions;
  - the site copy says "item", never "row".
