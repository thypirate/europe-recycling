# Rationale for the europe-recycling improvements

Notes for the changes taken from `PROJECT-IMPROVEMENTS.md` section 4 and from
the shared ChatGPT review of `europe-recycling` (25 December 2026). The other
sections of the guide cover other repositories.

## 1. Make the map, ranking and legend agree

**Problem.** The country data marked Liechtenstein's municipal figures as
unavailable in a note but encoded both as zero. `Globe.tsx` showed "N/A" on
hover, while `Sidebar.tsx` gave Liechtenstein a percentage and a rank. In
addition, `getColor` used thresholds of 55/40/25/12, while the README and the
unused `Legend.tsx` used 50/35/20/10. Bulgaria, Slovakia, Norway and
Switzerland sit between 50 and 55.

**Change.**

- `src/data/recycling.ts` now types `recyclingRate` and `totalTonnes` as
  `number | null`. Liechtenstein's two municipal values are `null`; its three
  reported material rates stay. Real zeroes keep their value.
- The data file exports one set of bands (`tiers`, 50/35/20/10) that matches
  the README, a `noDataColor`, `getColor` for `number | null`, `formatRate`,
  and `ranked`, the list of countries with a rate, highest first.
- `Globe.tsx` uses `getColor` and `formatRate` directly. Point size still uses
  0 for an unknown rate so the location stays visible.
- `Sidebar.tsx` shows "No data" and "Unranked" for Liechtenstein, uses
  `ranked` for the rank count (30 measured countries), shows "Generation
  unavailable" when tonnage is null, fits narrow screens
  (`min(320px, 100vw)`) and names its close button.
- `Legend.tsx` is now a compact key built from `tiers` plus "No data". The
  old average mixed years and is removed.

**Why it is safe.**

- Only the `LI` row changes value; no other country data is touched.
- Missing data is a separate state from zero, so a zero rate still prints
  "0%" and stays in the ranking.
- The bands in the code now equal the bands published in the README.

**Test.** `tests/recycling.test.ts` checks that zero and missing data have
different meanings, that Liechtenstein is unranked while 30 countries are
ranked, that colours change at the published boundaries, that country keys
are unique and that shipment totals descend.

## 2. Let people explore without loading 3D

**Problem.** The production build puts about 2 MB of JavaScript in one file,
most of it three.js. The app imported the globe at once, and country
selection required clicking a point.

**Change.** `src/App.tsx` now shows a country list and the legend first. The
globe is loaded on demand with `React.lazy` behind a **Load 3D globe** button,
with a status message while it loads. The list and the globe share the same
selection state, so both open the same country details.

**Why it is safe.**

- The lazy import stays at module level, as React requires.
- The list stays usable when 3D is unavailable, and it works with the
  keyboard through a native `select`.
- A user who opens the globe still pays the three.js cost, but only then.

**Test.** The test command checks the data functions. The list and lazy load
are checked with `npm run build` (the entry file is now separate from the
globe chunk).

## 3. Follow-ups from the shared ChatGPT review

**Problem.** The review found more data and rendering issues in the same
files:

- Belgium, Czechia, Bulgaria and Switzerland stored packaging rates as 0.
  Their link points to the municipal dataset only, so the values look like
  missing observations, not measured zeroes.
- The sidebar showed one "reference year" for all metrics, although 16
  countries mix municipal and packaging years (for example Poland: 2024
  municipal, 2022 packaging).
- Iceland paper is 120.3% and Slovenia glass is 112%. The sidebar bar used
  the value as its width, so the bar overflowed.
- Countries with equal rates got different ranks (Portugal and Malta at
  25.7%; Netherlands and Luxembourg at 57.0%).
- The globe used `window.innerWidth/innerHeight`, so it did not fit its
  section. The ref was `any`. Earth images came from an unversioned CDN URL.
- Rotation could not be paused or reset, and the app ignored reduced-motion
  settings.
- With WebGL disabled, the page went blank and gave no message.
- There was no pull-request check job.

**Change.**

- `plasticRate`, `paperRate` and `glassRate` are `number | null`. The four
  rows with all-zero packaging values now use `null` with the note
  "Packaging rates: no data reported." `Bar` prints "No data" and draws no
  bar for `null`. No country has a real zero packaging value.
- Added `materialYear: number | null`, filled from the verified source notes
  (`2023`, `2022`, or `null` when the note is silent or the data is
  missing). The sidebar shows the municipal year beside the overall rate and
  the packaging year beside the material bars ("Packaging data year
  unknown" when null), each with its own dataset link.
- `source` and the single `sourceUrl` are replaced by
  `municipalSourceUrl` and `packagingSourceUrl` (`string | null`). Municipal
  rows link to Eurostat `env_wasmun`; Switzerland links to the BAFU waste
  statistics overview PDF (the note says its figure is not from Eurostat);
  Liechtenstein has no municipal link because it has no municipal values.
  Packaging rows with values link to Eurostat `env_waspacr`; the four rows
  without packaging values have no link. The bottom box now holds only the
  source note.
- `barWidth` caps the bar at 100% but `formatRate` still prints the reported
  number (120.3%).
- `rankOf` gives equal rates a shared rank and skips the next rank
  (1, 2, 2, 4), and `isTied` marks a shared rank with "(tied)". `Rank` uses
  both.
- `Sidebar.tsx` now behaves like a dialog panel: opening it moves focus to
  the panel, closing it returns focus to the control that opened it (the
  country list or globe button), and Escape closes it. The panel has
  `role="dialog"`, an accessible name with the country, and `tabIndex={-1}`.
  If the panel was opened by clicking a globe point, there is no focusable
  opener, so closing leaves focus on the page body.
- Focus handling uses a `wasOpen` ref so React StrictMode's double effect run
  does not overwrite the stored opener with the panel itself.
- `Globe.tsx` measures its container with `ResizeObserver`, uses the
  `GlobeMethods` type from `react-globe.gl`, pins the Earth image URLs to
  `three-globe@2.45.2` (the installed version), and centres the initial view
  on Europe.
- Added **Pause rotation** and **Reset view** buttons. When the browser sets
  `prefers-reduced-motion`, rotation starts off, the reset view does not
  animate, and arc dashes do not animate.
- `App.tsx` checks for WebGL before it offers the 3D button. A new
  `GlobeErrorBoundary` wraps only the globe, so a failed chunk download or
  renderer start shows a message and leaves the list usable.
- Added `.github/workflows/check.yml`: it runs tests, lint and build on pull
  requests. The deploy workflow is unchanged.

**Why it is safe.**

- Data values that were already numeric are unchanged, except the four
  all-zero packaging rows that the review flagged as unverified.
- `materialYear` only repeats years already written in the `sourceNote`
  text; it adds no new claims.
- Every view still reads the same functions from `src/data/recycling.ts`.
- The WebGL check and the error boundary only wrap the optional 3D parts.

**Test.** `tests/recycling.test.ts` now also checks that the four flagged
countries have `null` packaging values and no other country does, that
material years are never after the municipal year, that equal rates share a
rank, that bar widths stay at or below 100% while the printed value is
unchanged, that tied ranks are marked (Netherlands/Luxembourg,
Portugal/Malta) and single ranks are not, and that each dataset link matches
the values and year it backs (including the BAFU link for Switzerland).
Focus handling was checked by hand in the browser (see section 4). A manual check in Chromium (Local browser, dev server) covered
the country list, the Liechtenstein and Switzerland sidebars, the globe
sizing (canvas matched its section), the pause and reset controls, and the
WebGL-off message. The error boundary fallback for a failed chunk download
was not triggered in the browser. Focus trapping and Escape to close the
details panel are still open.

## 4. Compare two countries

**Problem.** A visitor could see one country at a time. The guide's
"first impressions" item asks for a comparison that answers a question such
as "How do Portugal and Spain compare?", with the year check and a
shareable link.

**Change.**

- `src/data/recycling.ts` adds `countryByCode`, `parseCompareParam`,
  `formatCompareParam` and `compareRates`. `compareRates` returns the
  absolute difference in percentage points (rounded once to one decimal)
  only when both rates exist and both municipal years are equal. Otherwise
  it returns `null` and a reason: `missing-rate` or `different-year`.
- `Sidebar.tsx` adds a **Pin for comparison** button (it becomes **Unpin
  country** when the country is pinned).
- `Compare.tsx` is the comparison panel. It shows the pinned country, a
  second-country list (the pinned country is not offered again), two bars on
  the same 0–100% scale, and the difference sentence. When the years differ
  or a rate is missing, it shows both rates with their years and says why no
  difference is shown. **Clear comparison** removes the pin and the second
  country.
- `App.tsx` reads `?compare=PT,ES` on load and accepts the pair only when it
  is two different known country codes. When both countries are chosen, it
  writes the pair back with `history.replaceState`; when one is cleared, it
  removes the parameter.

**Why it is safe.**

- The comparison reads the same `recyclingData` numbers as every other view
  and draws no difference when the years differ.
- An invalid or repeated URL value is ignored and the app opens with no
  comparison.
- The URL update replaces the current history entry, so it adds no back
  button steps.

**Test.** `tests/recycling.test.ts` checks the URL parser (valid, lower
case, missing second code, repeated code, unknown code, three codes), the
stored format, the 16.8 point Portugal–Spain difference, one-decimal
rounding (65.1 − 42.5 = 22.6, not a floating-point tail), the different-year
case, and the missing-rate case. A manual check in the dev server confirmed
the `?compare=PT,ES` link (16.8 points, Spain higher), the different-year
message (Portugal 2024 vs Italy 2023), pinning Italy in the sidebar and
choosing Austria (1.3 points, Italy higher), the URL update on both changes,
and that Clear comparison removes the parameter.

A second browser check covered the details panel: choosing Netherlands moved
focus to the dialog (text "Ranked #6 of 30 countries (tied)"), Escape closed
it and returned focus to the country list, and the close button did the same.

## 5. Checks

```bash
npm test
npm run lint
npm run build
```

Result: 11 tests pass, lint passes, the build passes. The build reports a
small entry file (about 68 kB gzipped) and a separate globe chunk (about
517 kB gzipped). Vite still warns that the globe chunk is larger than
500 kB. These are build sizes; browser time was not measured.

Not done from the review: the historical timeline, waste trade explorer,
2D map, Vitest/Playwright, and an explanation for the
Belgium–Netherlands shipment difference. A full focus trap (Tab stays inside
the open details panel) is not implemented.
