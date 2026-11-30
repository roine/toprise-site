# SEO audit and plan for toprise.app

Audit, 29 Nov 2026. It covers the committed site (`index.html`, `support/`, `privacy/`), the home page being rebuilt on `claude/impeccable-init-609673` (uncommitted when I read it), and the live domain checked with `curl` and `dig`.

## What's done on this branch (`claude/silly-kowalevski-4083cf`)

- `robots.txt`: allows everything and points to the sitemap.
- `sitemap.xml`: lists `/`, `/support/` and `/privacy/` with their canonical trailing-slash URLs. There's no `lastmod`, because the dates would only be guesses; add real dates later if a page starts changing often. The 404 page is left out.
- `<link rel="canonical">` on `support/index.html` and `privacy/index.html`. Each goes directly after the description line, so it doesn't collide with the theme-color, `lang`, copy and footer edits on the impeccable branch.

All of this, plus the home-page canonical and JSON-LD, was merged to `main` in `9ff017b` and is live (see the live check below).

## Live check of production, 30 Nov 2026

I checked https://toprise.app after `9ff017b` (the home-page rebuild merged with the SEO branch) went live, using `curl` and the built-in browser.

**Working now**

- **Hosts and redirects:** `http://`, `www.` (http and https) and `roine.github.io/toprise-site/` all 301 to `https://toprise.app/`, and `/support` 301s to `/support/`. **The www 404 from 29 Nov is fixed.**
- **Crawl files:** `robots.txt` and `sitemap.xml` are served (200, `text/plain` and `application/xml`).
- **Canonicals:** all three pages have them. `/index.html` also returns 200, but its canonical points to `/`, so that's fine.
- **404 page:** an unknown URL returns a real **404 status** with the branded page and `noindex`.
- **Home `<head>`:** the JSON-LD (`WebSite` + `MobileApplication`) is live, along with the full Open Graph set and `twitter:card`. `og.png` is served at 1200×630 (126 KB).
- **Headings:** one `h1` ("Pick the best option, on the spot") and ten `h2`s, one per feature. The professional line ("weighted decision matrix … vendor evaluation, interview scorecards, site visits, property inspections") survived the rebuild, under "For work".
- **Images:** every screenshot has descriptive `alt` text, plus `width` and `height` (no layout shift: CLS measured 0.000). The Duo images below the fold are `loading="lazy"`.
- **No third-party hosts:** every request goes to toprise.app, which matches the privacy page.
- **Page weight:** the HTML is 4 KB over the wire.

**Not indexed yet**

A web search for "Toprise decision matrix iPhone app toprise.app" returned nothing from the site. That's expected for a domain that went live days ago with no Search Console submission. The same search shows that the exact phrase "decision matrix" is already contested on the App Store: Decision Matrix (Binariver), Decision, Good Decision and Decisionwise all appear for it. That's a reason to lean the copy and any future pages towards the moment-of-use phrases where those apps are weak ("rental inspection checklist", "open for inspection", "vendor scorecard", "score on the spot"), while keeping "decision matrix" in the title for relevance.

**New issues found live**

1. **P2: dark-mode visitors probably load the light screenshots first.** `theme.js` swaps each `src` to its `-dark.webp` file on `DOMContentLoaded`, by which point the browser has already started fetching the light files. I inferred this from the code; I didn't observe it, because the test browser was in light mode. Fix: put each screenshot in a `<picture>` with `<source media="(prefers-color-scheme: dark)" srcset="…-dark.webp">`, and have the toggle change the `<source>` only when the visitor overrides the device setting. That avoids about 150 KB of wasted downloads and the light→dark flash. (Each light screenshot did appear twice in the resource list, but that's the 3D script's `TextureLoader` re-requesting the same URL, and it came from the cache: 0 bytes transferred.)
2. **P2: `device3d.js` is heavy.** It's 594 KB unminified and 149 KB compressed, and it draws on 6 canvases. It's a deferred module and the LCP element is the `h1` text, so it doesn't block the first paint. But it costs main-thread time on mid-range phones, which shows up in INP and in PageSpeed's mobile score. Fix: load it with a dynamic `import()` when the first phone scrolls into view (IntersectionObserver), and keep the static screenshots as the no-JS and slow-device fallback.
3. **P2: measure real speed.** My browser timings aren't reliable, because the pane was in the background (FCP read 9.9 s against a 352 ms load event, which is a background-tab artefact). Run https://pagespeed.web.dev/ on the home page in mobile mode and record LCP, INP and CLS here.
4. **P2: `Try it` is the weakest heading.** "Try it: score a film night" or similar would tell a reader and a crawler what the demo is. The no-JS fallback text ("Turn on JavaScript to play the example.") is what crawlers that don't run JS see, so a one-line description of the demo next to it would help.
5. **P3: JSON-LD `image` is the 256 px icon.** That works, but a 512 px or larger square icon gives search and AI engines a sharper image. Optional.

Still open from 29 Nov: **Search Console**, **OG tags on support and privacy**, and the **support description**.

## Findings (29 Nov 2026, before the rebuild went live)

### URLs and hosting (checked live, 29 Nov 2026)

| Check | Result | Verdict |
|---|---|---|
| `https://toprise.app/` | 200, served by GitHub Pages | ✅ The custom domain works again |
| `http://toprise.app/` | 301 to `https://toprise.app/` | ✅ HTTPS is enforced |
| `https://toprise.app/support` | 301 to `/support/` | ✅ Trailing slash is canonical; links already use it |
| `https://roine.github.io/toprise-site/` | 301 to `https://toprise.app/` | ✅ No duplicate copy on github.io |
| `https://www.toprise.app/` | **404 from GitHub** | ❌ DNS for `www` points to `roine.github.io`, but Pages doesn't redirect it. Anyone typing www gets an error page. |
| `/robots.txt`, `/sitemap.xml` | 404 | ❌ Fixed on this branch |

`CNAME` holds `toprise.app` (the apex), which is the right primary host. The commit log shows `CNAME` being deleted and recreated many times. After merging, check that **Settings → Pages → Custom domain** still says `toprise.app` and **Enforce HTTPS** is ticked.

### Titles and meta descriptions

| Page | Title | Description | Notes |
|---|---|---|---|
| Home | `Toprise: Compare & Decide` (25 chars) | 118 chars, good | The title has no word anyone searches for. "Compare & Decide" is a common App Store subtitle style, but search needs "decision matrix" or "decision app" in it. See P1 below. |
| Support | `Support · Toprise` | "Help with Toprise, and how to get in touch." | Fine for a support page. It could name the topics people search for (export, voice notes). |
| Privacy | `Privacy policy · Toprise` | "Toprise collects nothing. Everything stays on your phone." | Good. Short, true and distinctive. |

### Heading structure

- The committed home page has one `h1` and nothing else.
- The rebuilt home page (impeccable branch) has one `h1` ("Pick the best option, on the spot") and `h2`s per feature: "The best one rises as you tick", "Deal-breakers rule an option out", "See why the leader leads", "Keep your list, decide again", "Nothing leaves your phone", "Made in Melbourne", plus "Try it". The outline is clean. None of the headings uses a search term, which is fine for headings but makes the body copy and the title more important (see Keywords).
- Support and privacy: one `h1` each and question-style `h2`s. Good. The support `h2`s match how people phrase questions.

### Canonicals

None existed. Support and privacy now have them on this branch. Home needs `<link rel="canonical" href="https://toprise.app/">`. The rebuilt page has `og:url` but no canonical.

### Open Graph and Twitter

The rebuilt home page has `og:type`, `og:url`, `og:site_name`, `og:title`, `og:description`, `og:image` (1200×630, with alt text) and `twitter:card=summary_large_image`. That's complete: X/Twitter falls back to the `og:` values, so no `twitter:title` or `twitter:description` is needed. Check that `/og.png` is committed alongside it.

Support and privacy have no OG tags. That's low priority, since people rarely share them, but adding `og:title`, `og:description`, `og:url` and the same `og:image` keeps link previews consistent. The block is under "For later".

### Structured data

None exists anywhere. A `MobileApplication` block on the home page helps Google and other engines understand the site as the home of an iPhone app, and it ties the site to the App Store listing once that exists.

**Limit to know:** Google shows its software-app rich result (stars and price in search) only when the markup includes `aggregateRating` or `review`. Toprise has no ratings yet and we must not invent any, so this markup won't earn a rich result for now. It's still worth adding for entity understanding. Add a rating only once the App Store has real ones, and only if the site shows them on the page too.

### Internal links

Every page links to every other page from the header and footer, using root-relative paths with a trailing slash. There are no orphan pages and no broken links. The new `404.html` on the impeccable branch has `noindex`. That's correct, and it's why it's left out of the sitemap.

### Language

The impeccable branch sets `lang="en-AU"`, which matches the copy. Since it's one language at one URL, `hreflang` isn't needed.

## Keyword opportunities

I had no search-volume data, so these are hypotheses to check in Google Search Console after launch, not numbers. The site's best search assets are the phrases where the generic tool (a spreadsheet) is the current answer and Toprise is the on-the-spot alternative.

**Professional audience** (higher intent, more specific queries):

- "decision matrix app", "weighted decision matrix app", "decision matrix iPhone"
- "weighted scoring" / "scoring matrix" app
- "vendor evaluation scorecard", "vendor comparison matrix"
- "interview scorecard app"
- "site inspection checklist app", "property inspection app"

**Personal audience** (broader, more competitive):

- "compare flats" / "rental inspection checklist" / "apartment viewing checklist" (AU and UK say flat; US says apartment)
- "house hunting app", "open for inspection checklist" (Australian phrasing)
- "car comparison checklist", "wedding venue comparison"
- "how to decide between two job offers", "pros and cons app"

**Differentiators no competitor can easily copy** (good for title and description text, low volume but high match):

- "offline", "no account", "private decision app"

Where to use them, given the house style of plain, short, true copy:

1. **The title** (biggest single lever): see P1.
2. **The professional fact line**, which already says "weighted decision matrix" and "vendor evaluation, interview scorecards, site visits, property inspections". Keep that line in the rebuild, word for word if possible. Right now it's the only place the professional keywords appear.
3. **Body text under the feature `h2`s**: use "flats", "inspection", "checklist" and "scorecard" in the sentences, rather than forcing them into the headings.
4. **Later, one page per use**, such as `/rental-inspection-checklist/` or `/vendor-evaluation-scorecard/`. Each would explain how to score that choice and give a starter list. That's where real search traffic for a small app comes from, but it's new content, so it's a decision for Jon, not a quick fix.

## Prioritised plan

**P0: blocking**

- [x] **Fixed by 30 Nov: `www.toprise.app`** (owner: Jon or the App Store session). It returns GitHub's 404. Options: (a) in Settings → Pages, GitHub redirects www to the apex automatically when the apex is the custom domain and the `www` CNAME record points to `<user>.github.io`, so check that DNS and re-save the custom domain to make Pages re-check it; or (b) delete the `www` DNS record so it doesn't resolve at all. (a) is better.

**P1: before launch**

- [x] **Merged (`9ff017b`) and live: this branch**: robots, sitemap and the two canonicals.
- [x] **Live: home page head additions** (the impeccable session or Jon): the canonical and the JSON-LD from the block below.
- [x] **Done 30 Nov: Home title, now `Toprise: Compare & Decide · Decision Matrix`.** Jon dropped the "for iPhone" suffix the same day: no "for iPhone" anywhere, because the app is meant for other devices too. Original note: Suggestion: `Toprise: Decision Matrix App for iPhone` (39 chars). The brand title "Toprise: Compare & Decide" is recorded as a brand commitment, so this is Jon's call. A middle option keeps both: `Toprise: Compare & Decide · Decision Matrix for iPhone` (54 chars, still under the ~60 that Google shows).
- [ ] **Google Search Console**: verify the domain with a DNS TXT record (no tag in the HTML, no tracking, so the privacy page stays true), submit `https://toprise.app/sitemap.xml`, then check coverage a week later. Bing Webmaster Tools can import from Search Console.

**At launch** (when the App Store URL is public)

- [ ] Add `<meta name="apple-itunes-app" content="app-id=6840506808">` (the Smart App Banner in Safari).
- [ ] Add the App Store URL to the JSON-LD as `downloadUrl` and in `sameAs`, then link the badge to it.
- [ ] Re-check the `offers` price in the JSON-LD whenever pricing changes. It says 0 because release 1 is free.

**P2: next pass**

- [ ] **Dark-mode double download**: use `<picture>` sources instead of swapping `src` in `theme.js` (live check item 1).
- [ ] **Lazy-load `device3d.js`** when the phones scroll into view (live check item 2).
- [ ] **Run PageSpeed Insights** (mobile) and record LCP, INP and CLS here.
- [ ] **Rename the `Try it` heading** and describe the demo next to the no-JS fallback.

- [ ] OG tags on support and privacy (block below).
- [ ] Support description that names the topics: "Help with Toprise: exporting to CSV, voice notes, permissions and where your data lives. Email support@toprise.app."
- [ ] Use-case pages (see Keywords 4), if Jon wants to invest in content.

**P3: polish**

- [ ] `lastmod` dates in the sitemap once pages change on a schedule.
- [ ] `aggregateRating` in the JSON-LD, once there are real App Store ratings shown on the page.

## Paste-ready: home page `<head>` additions

The rebuilt home page already has the OG and Twitter tags and `theme-color`, so only these are new. Put them after the description line:

```html
  <link rel="canonical" href="https://toprise.app/">
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://toprise.app/#website",
        "url": "https://toprise.app/",
        "name": "Toprise",
        "inLanguage": "en-AU"
      },
      {
        "@type": "MobileApplication",
        "@id": "https://toprise.app/#app",
        "name": "Toprise",
        "url": "https://toprise.app/",
        "description": "Score options and pick the best on the spot. A weighted decision matrix on your iPhone. Free, no account, works offline.",
        "image": "https://toprise.app/icon.png",
        "operatingSystem": "iOS",
        "applicationCategory": "ProductivityApplication",
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "AUD"
        }
      }
    ]
  }
  </script>
```

Notes on the block:

- **`applicationCategory`**: `ProductivityApplication` is a guess. Confirm it matches the App Store primary category (`BusinessApplication` if it's listed under Business).
- **Left out on purpose**: `aggregateRating`, `review`, `datePublished`, `softwareVersion`, a minimum iOS version, `downloadUrl`/`installUrl` (TODO at launch, app ID 6840506808) and any author or publisher name. The owner's name was taken off the site on purpose, and the App Store seller name isn't public yet.
- **`priceCurrency`** is required next to `price`. Since the price is 0, the currency doesn't matter; AUD matches where it's made.
- Keep `description` in step with the meta description if either changes.

At launch, add these keys to the `MobileApplication` object:

```json
        "downloadUrl": "https://apps.apple.com/app/id6840506808",
        "sameAs": ["https://apps.apple.com/app/id6840506808"]
```

That URL pattern is a placeholder until the real listing is live. Use the URL App Store Connect gives you.

## For later: OG block for support and privacy

```html
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://toprise.app/support/">
  <meta property="og:site_name" content="Toprise">
  <meta property="og:title" content="Support · Toprise">
  <meta property="og:description" content="Help with Toprise, and how to get in touch.">
  <meta property="og:image" content="https://toprise.app/og.png">
  <meta name="twitter:card" content="summary_large_image">
```

For the privacy page, swap the URL, title and description.
