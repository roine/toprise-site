# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

The site is a static marketing and support site at toprise.app (GitHub Pages: `CNAME`, `.nojekyll`; plain HTML pages plus one shared `style.css`, with no build step). The product it presents is a native iPhone app. The site itself is web.

## Users

Two audiences carry equal weight:

- **People making big personal choices**: comparing flats, houses, cars, venues, schools, laptops or job offers, often while they view each option in person.
- **Professionals who score options at work**: vendor evaluation, interview scorecards, site visits, property inspections. For them Toprise is a weighted decision matrix in their pocket.

Site visitors come to find out what Toprise is, then (once it launches) to get it from the App Store. They also come for support and the privacy policy.

## Product Purpose

Toprise helps you pick the best option on the spot. You write down what matters once, tick it for each option as you look around, and the best option rises to the top. Success means the user can choose with confidence, without spreadsheets or memory.

The site exists to explain this, to give the App Store its required support and privacy pages, and later to send visitors to the store listing.

## Positioning

Confirmed core: you set your criteria once and score each option in person, as you see it, and a live ranking falls out. On top of that, the app is private, offline and free:

- Everything stays on the phone. There is no account, no backend, no ads, no analytics and no tracking, and the app makes no network calls. The App Store privacy label is "Data not collected". The app's only outbound action is opening toprise.app in the browser when the user taps Privacy policy or Help in Settings.
- It works fully offline.
- Release 1 is free with nothing capped: unlimited lists, decisions, options, photos and voice notes.

What the developer wants the site to lead with:

- **On-the-spot scoring by voice.** While viewing an option, hold a row to record a note, and the phone transcribes it.
- **The live ranking.** Places swap as you tick. Gold marks the leader (its score and progress bar on the green score card, the 1st-place medal, Compare's 1st column), and options knocked out by a must are marked Out. There is no "gold card": the current option's score card is always green. Compare explains why the leader leads, for example "Park Road does better on Natural light…".

## Operating Context

- Scoring happens in the field: walking round a flat, a car lot, a venue or a site visit, phone in hand.
- How it works: you build a **list** of **items** once, optionally grouped into **sections**. Each item is worth points: the default is +5, and drawbacks are negative. Each **decision** runs that list on its **options**. For each option you answer every item Yes, Strong yes (double points) or No. Items marked "Must have" or "Must avoid" knock an option out ("Out of the running"). Options are ranked by total score, and Compare also shows a % match. "Choose the winner" ends the decision.
- Notes on an option can be voice, typed or photos. Voice notes are transcribed on the device only. If the phone can't recognise the language offline, the audio is kept without text. The voice-note language is set in Settings: follow the phone, or English (AU, US, UK, India or Canada).
- Data leaves the app in three ways only. Compare exports one decision as **CSV** through the share sheet, Settings → Export everything exports all data, and the data is included in iPhone backups. There is no XLSX.

## Capabilities and Constraints

- What people see in the app: the three tabs Lists, Decisions and Settings, plus options, items, sections, Compare, notes, Must have / Must avoid / Drawback, Choose the winner and "match". Answers appear as Yes / Strong yes / No / Not ticked, and the app has no single word for them. A list's options take the list's own noun ("Add a car", "3 cars"). The US English version says "check" for "tick".
- Photos are shrunk to 1600 px on the longest side and saved as JPEG inside the app, with their location data removed. The originals stay in the camera roll.
- Permissions for the microphone, speech recognition, camera and photo library are optional and are requested only when the feature is used.
- No data recovery: Toprise has no servers, so lost data cannot be restored by support.
- Pricing: release 1 is free, with no in-app purchases, tip jar or paid tier, and nothing capped. A later paid tier in the same app is planned but undecided. Site copy may say "free" and "nothing capped" for now, but must not promise "free forever" and must not invent limits or prices.
- Devices: iPhone only, with no iPad or Mac build. The app has layouts for the iPhone Duo (foldable).
- The site has no cookies and no tracking. Since 2 Dec 2026 it counts visits with Umami Cloud (cookieless, no IP stored, no cross-site tracking): page views, referrers, country, browser and device, App Store badge taps and how often the "Not yet available in your country" note shows. Anything beyond that needs a privacy policy update first. The app itself still has no analytics.
- Status: live. Apple approved 1.0.0 (3) on 2 Dec 2026 and Jon released it the same day, in Australia, the United States and the United Kingdom. App Store Connect app ID 6840506808, bundle ID app.toprise. The store link is https://apps.apple.com/app/id6840506808 (no country in the path, so Apple sends each visitor to their own store). The home page links to it in the first screen and at the end, Safari shows the Smart App Banner, and the JSON-LD carries it as `downloadUrl`, `installUrl` and `sameAs`. Don't write "for iPhone" in availability lines (Jon, 30 Nov 2026).
- Hosting: GitHub Pages with the custom domain toprise.app. Links between pages are root-relative (`/privacy/`, `/support/`), so they break unless the site is served from the domain root.
- Support channel: support@toprise.app.

## Brand Commitments

- Name: **Toprise**. Tagline in use: "Pick the best option, on the spot". The home page title is "Toprise: Compare & Decide · Decision Matrix" (30 Nov 2026). Never add a "for iPhone" suffix anywhere: Jon expects the app on iPad and other devices.
- Footer sign-off: "Made with ❤️ in Melbourne". Who makes the app, and how it is funded, is not recorded: don't publish personal details or "independent developer" claims without Jon's OK.
  It replaced the owner's name on purpose, so don't put a personal name back on the site.
- Assets: `icon.png` (app icon), `favicon.png`, `apple-touch-icon.png`.
- Voice is plain, short and direct, written in British English ("look round", "flats"). Short bold lead-ins introduce each fact, and nothing is overclaimed.
- The privacy promises are binding product facts. They are not marketing tone.

## Evidence on Hand

- Real app screenshots exist, taken on iOS 27 simulators: an iPhone 17 Pro set and an iPhone Duo set (inner and outer screens). They were uploaded to App Store Connect and are not in this repo yet. Get the files from the App Store release work rather than mock up app UI.
- In the repo now: the app icon and the site copy only.
- There are no testimonials, user quotes, press, ratings, download counts or a launch date. Do not fabricate any of them.

## Product Principles

1. **Truth over persuasion.** Every claim on the site must match what the app and the privacy policy actually do.
2. **Built for the moment of looking.** Present Toprise as the thing you use while standing in front of the option, not as homework afterwards. The ranking moves live as you answer.
3. **Two audiences, one tool.** Speak to personal and professional choosers with the same product. Neither should feel like an afterthought.
4. **Privacy is the product.** No account, no tracking and offline use are central, so the site practises them too.
5. **Free, stated honestly.** Say it's free and nothing is capped, which is true today. Never invent limits or upsells, and never promise "free forever", because a later paid tier is still undecided.
