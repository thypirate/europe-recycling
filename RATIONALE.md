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
  opener, so closing leaves focus on the page body. The full Tab focus trap
  was added later (section 11).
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

**Test.** `tests/recycling.test.ts` now also checks that a missing packaging
source gives `null` values and no other country does, that material years
are set only with material data and are never after the municipal year, that
equal rates share a rank and a shared rank is marked as tied, that bar widths
stay at or below 100% while the printed value is unchanged, and that each
dataset link matches the values and year it backs (including the BAFU link
for Switzerland). After the 26 December 2026 data refresh (section 10), only
Switzerland has `null` packaging values, no two countries share a rate, and
the rank tests use a copy of the top country for the equal-rate case and the
number of countries per rate for the tie rule.
Focus handling was checked by hand in the browser (see section 4). A manual check in Chromium (Local browser, dev server) covered
the country list, the Liechtenstein and Switzerland sidebars, the globe
sizing (canvas matched its section), the pause and reset controls, and the
WebGL-off message. The error boundary fallback for a failed chunk download
was not triggered in the browser. Escape closes the details panel; the Tab
focus trap was added later (section 11).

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
stored format, the current 9.6 point Portugal–Spain difference (42.5 − 32.9,
both 2024), one-decimal rounding (a synthetic 65.1 against 42.5 gives 22.6,
not a floating-point tail), a different-year pair found in the data, and the
missing-rate case. A manual check in the dev server confirmed the
`?compare=PT,ES` link, the different-year message, pinning a country in the
sidebar and choosing a second one, the URL update on both changes, and that
Clear comparison removes the parameter.

A second browser check covered the details panel: choosing Netherlands moved
focus to the dialog (text "Ranked #4 of 30 countries"), Escape closed it and
returned focus to the country list, and the close button did the same.

## 5. Show waste shipments and frame Europe

**Problem.** The globe always showed the waste shipment arcs together with
the country dots, and the initial view was far away. The arcs cover all
notified waste, while the dots show municipal recycling, so a visitor could
read them as one measure. Rotation also kept the dots moving while the
visitor tried to pick a country.

**Change.**

- `src/data/globe.ts` holds `EUROPE_VIEW` (`lat 50, lng 15, altitude 1.3`),
  `autoRotate(rotating, hovering)` and `visibleArcs(arcs, showShipments)`.
- `Globe.tsx` uses the closer Europe view for the first view and for **Reset
  view**.
- `Globe.tsx` has a **Show waste shipments** checkbox. It starts off, so the
  arcs start hidden; when it is on, all 40 arcs are passed to the globe.
- `Globe.tsx` takes a `selectedCode` prop from `App.tsx`. When a country is
  selected (from the globe or from the list), rotation stops and the button
  reads **Play rotation**. The user can start rotation again with the button.
- `App.tsx` text now says that the arcs are behind the **Show waste
  shipments** switch.

**Why it is safe.**

- The arcs and the dots use the same data and helpers as before; only the
  default visibility changes.
- The rotation effect is unchanged for hover; selection only sets the
  existing `rotating` state to false.
- `EUROPE_VIEW` changes only the camera position.

**Test.** `tests/recycling.test.ts` checks that `visibleArcs` returns no
arcs when the switch is off and all arcs when it is on, that `autoRotate` is
false while hovering and when rotation is off, and that the view centre is
inside Europe at a closer altitude. A browser check in the dev server showed
Europe in the first view, no arcs with the switch off, the arcs after
ticking **Show waste shipments**, the button changing to **Play rotation**
after choosing Portugal from the list, and rotation restarting on **Play
rotation**.

## 6. Data anomaly checks

Checked on 26 December 2026 against the live Eurostat API (JSON-stat) for
`env_waspacr` (table updated 10 November 2026) and `env_wasship` (table
updated 19 November 2026). No data file or code changed; this section records
what the checks found.

**Iceland paper 120.3% (env_waspacr, 2023).** The app stores `paperRate: 120.3`
for Iceland with `materialYear: 2023`. The live table has no 120.3 value for
Iceland paper in any year 2010–2024. For 2023 it gives 100.0 for paper and
cardboard packaging (`W150101`, unit `RT_TGT2025`), with flags `b d` (break in
time series, definition differs). Iceland plastic is also lower in the live
table (38.9 against 39.1 in the app); Iceland glass (59.5) matches. So 120.3%
cannot be confirmed from the current table. The rate can still be over 100%
in general (see Slovenia), and the bar cap handles that; but before the app
states 120.3%, the figure needs a new download from the current table. A
wider check of all 66 material rates in the app for 2022–2024 against
`RT_TGT2025` found 6 more differences:

| Country | Value | App | Live (10 Nov 2026) |
| --- | --- | ---: | ---: |
| Denmark | plastic 2023 | 27.8 | 22.7 |
| Cyprus | glass 2023 | 39.4 | 32.6 (flag `e`, estimated) |
| Luxembourg | plastic 2023 | 38.8 | 42.9 |
| Luxembourg | paper 2023 | 77.9 | 79.4 |
| Luxembourg | glass 2023 | 92.1 | 90.4 |
| Iceland | plastic 2023 | 39.1 | 38.9 (flag `b d`) |

So the difference is not only in the Iceland cell. The stored data matched an
earlier Eurostat release than the table of 10 November 2026. These numbers
were not changed by hand; the rebuild in section 10 took the current table
values (Iceland paper is now 100.0% for 2024).

**Slovenia glass 112.0% (env_waspacr, 2023).** Confirmed: the live table gives
112.0 for Slovenia glass packaging (`W150107`, unit `RT_TGT2025`, 2023) with
no flag. A rate above 100% can happen because the rate divides the weight of
packaging waste recycled by the weight of packaging waste generated, and the
two sides can cover different flows. Waste sent for recycling can come from
packaging placed on the market or counted as generated in another country,
even in another year. Eurostat does not cap the rate at 100%. The Slovenian
glass series has been near or above 100% for years (2016: 100.2, 2018: 104.0,
2023: 112.0, 2024: 96.9), so 112 is not a single bad cell. The app caps the
drawn bar at 100% and prints the value beside it. The rebuild (section 10)
stores the 2024 value, 96.9%.

**Belgium → Netherlands gap, 11,354 t (env_wasship, 2024).** The app stores
BE → NL as 3,389,180 t total, 3,363,056 t recovery and 14,770 t disposal.
Those parts leave 11,354 t unaccounted (3,389,180 − 3,363,056 − 14,770).
The live table has a fourth operation code inside the total, `TRT_NAL`
("Waste treatment not allocated"): exactly 11,354 t for BE → NL in 2024. The
total `TRT` equals recovery + disposal + not allocated (3,363,044 + 14,770 +
11,354 = 3,389,168). So the gap is not missing data and not an error: it is
waste treatment that Eurostat does not split into recovery and disposal.
At the time, `scripts/fetch-waste-trade.ts` asked Eurostat for `TRT`, `RCV`
and `DSP` only, so this part was counted in the arc's total but not in its
tooltip split. The same held for the other larger gaps: BE → DE (139 t),
DK → NO (3,379 t) and DK → DE (674 t). Six other arcs differ by 1 t from
rounding; BE → FR shows 1,137 t against 1,138 t live, where Eurostat's own
parts add up to 1 t more than its total. Section 12 now stores and shows the
not-allocated part.

The live BE → NL total was 3,389,168 t, 12 t below the old snapshot, because
the recovery value was revised down by 12 t (3,363,044 now). The rebuild in
section 10 stores 3,389,168 t, 3,363,044 t recovery and 14,770 t disposal
(`retrieved: 2026-12-26`). The 11,354 t gap is now stored as
`notAllocatedTonnes` and shown in the arc tooltip (section 12).

**Resolved by the rebuild (section 10).** The stored values now come from the
tables of 15 October 2026 (`env_wasmun`), 10 November 2026 (`env_waspacr`)
and 19 November 2026 (`env_wasship`). `validate-datasets.ts` reports 0
differences.

## 7. Data scripts

**Problem.** The country values in `src/data/recycling.ts` were a hand-made
snapshot with no way to rebuild or check them; only `wasteTrade.ts` had a
script. The checks in section 6 showed stale packaging values, and a wider
check showed that most municipal values and three waste shipment flows also
differ from the live Eurostat tables.

**Change.**

- `scripts/lib/eurostat.ts` is a small JSON-stat reader shared by the scripts
  (`Table.cell`, `deriveMunicipal`, `derivePackaging`, `fetchMunicipal`,
  `fetchPackaging`, `fetchTradeFlows`). Municipal values use the latest year
  with `GEN > 0` and `RCY`: `totalTonnes = GEN` (thousand tonnes), and
  `recyclingRate = RCY / GEN * 100`, rounded to one decimal. Packaging values
  use the latest year with any of paper (`W150101`), plastic (`W150102`) or
  glass (`W150107`) in unit `RT_TGT2025`; a missing material is `null`.
- `scripts/lib/recyclingFile.ts` finds country rows by their braces, not by
  field order, and reads and updates fields by name. A row without a
  two-letter `code` stops the script with an error. Helper code, comments and
  layout do not change. Notes on one line and notes on the next line are both
  handled.
- `scripts/fetch-recycling.ts` rebuilds the municipal fields for rows linked
  to Eurostat `env_wasmun`. Switzerland (BAFU PDF) and Liechtenstein (no
  municipal data) are left alone. It updates the `env_wasmun` year in the
  source note. If a linked country has no data in `env_wasmun`, the script
  stops with an error instead of clearing the row. `--check` lists the
  differences and exits with code 1 without writing the file.
- `scripts/fetch-packaging.ts` rebuilds the packaging fields for all rows
  from Eurostat `env_waspacr`. When a country gains or loses packaging data,
  its link and standard note change with it. A note with the `env_waspacr`
  year gets the new year. `--check` works as above.
- `scripts/validate-datasets.ts` runs structure checks: codes, coordinates in
  Europe, plausible years, non-finite and negative numbers, missing data
  paired with missing links, `materialYear` never after the municipal year,
  ranked list order, arcs sorted by tonnes with valid labels, colours, flow
  type and coordinates, recovery + disposal not above the total, and the
  source metadata. Without `--offline` it compares the checked-in values with
  `env_wasmun`, `env_waspacr` and `env_wasship` and lists every difference.
- `scripts/fetch-waste-trade.ts` is unchanged; it already rebuilds
  `wasteTrade.ts`.
- `tests/scripts.test.ts` adds offline tests for the JSON-stat reader, both
  derivations (latest complete year, rounding, a real zero, missing
  materials) and the file helpers (both note layouts).

**Review pass.** A fresh review simplified and hardened the new files:

- `recyclingFile.ts`: the row pattern no longer depends on `country` and
  `code` sitting in a fixed order. A missing code is an error, not a silent
  skip.
- `fetch-recycling.ts`: removed the silent "clear the row" branch. A linked
  country with no data now fails the run with a message. The note year pattern
  is `env_wasmun YYYY` only (no `None` case, which never applied to a linked
  row). Codes are kept in a `Set`.
- `fetch-packaging.ts`: dropped the `BAFU` check in the "lost data" note
  branch. Switzerland's note has no `env_waspacr` token, so the existing
  token check already leaves it alone.
- `validate-datasets.ts`: removed a needless `Math.min` helper, added comments
  for the UK trade partner, the 0.75 flow rule and the rows skipped in the
  municipal source check.
- `tsconfig.node.json` now also typechecks `scripts/`, `tests/`, `e2e/` and
  `playwright.config.ts`, so `npm run build` catches type errors in the new
  code. `npx tsc -b` passes.
- `playwright.config.ts`: one `BASE_URL` constant for the test and the dev
  server; removed `trace: "on-first-retry"` because there are no retries.
- `e2e/phone-check.spec.ts`: the expected rates and difference sentence now
  come from `countryByCode`, `compareRates` and `formatRate` in
  `src/data/recycling.ts`, not hard-coded numbers, so a data refresh does not
  break the test. Removed the redundant `is higher` check (the two remaining
  negative checks already cover the sentence).
- `tests/scripts.test.ts`: the row-helper test now also lists rows whose
  fields are in a different order.
- README and RATIONALE wording updated to match (build size, test numbers,
  error behaviour).

**Why it is safe.**

- The scripts change only named fields in the country rows, and `--check`
  never writes. The order matters: run `fetch-recycling.ts` first, because
  `fetch-packaging.ts` reads the municipal year when it fills a standard
  note.
- The checked-in data was not refreshed in this change. The structure check
  passed on it (1053 checks), and the live check showed what a rebuild would
  change. The refresh was done later as a separate step (section 10).

**Test and check.** Before the data refresh (section 10):

- `npx tsx scripts/fetch-recycling.ts --check`: 28 countries differed
  (48 field changes).
- `npx tsx scripts/fetch-packaging.ts --check`: 29 countries differed
  (114 field changes).
- `npx tsx scripts/validate-datasets.ts --offline`: 1053 structure checks
  passed, 0 failed.
- `npx tsx scripts/validate-datasets.ts` against the live Eurostat tables
  (26 December 2026): 169 differences. 48 municipal field differences in 28
  countries; 114 packaging field differences in 29 countries; 7 values in
  3 waste shipment flows (BE → NL total 3,389,180 in the file against
  3,389,168 live; FR → BE 900,006 against 771,619; LU → DE 390,713 against
  402,139). The tables reported `env_wasmun` updated 15 October 2026 and
  `env_waspacr` updated 10 November 2026.
- Write mode was tested on a backup copy of `recycling.ts`: both scripts
  updated the file (28 and 29 countries), the notes for Belgium, Czechia and
  Bulgaria changed from "Packaging rates: no data reported." to the standard
  note, and the offline structure check passed on the result (1074 checks).
  The original file was then restored at that time.

After the refresh (section 10), both fetch scripts report "already matches"
and `validate-datasets.ts` passes with 1074 structure checks and 0
differences.

## 8. Playwright phone smoke test

**Problem.** The comparison link and the Liechtenstein case were checked by
hand in a desktop browser. The guide asks to "check it on a phone": open the
shared link, read the difference without hovering, then switch to
Liechtenstein and confirm that the missing rate never gives a numerical gap.
There was no browser test for that path.

**Change.**

- Added `@playwright/test` as a dev dependency and `npm run test:e2e`.
- `playwright.config.ts` sets a phone-sized viewport (390 × 844, 2× pixel
  density, touch and mobile flags, Chromium). It starts `npm run dev` on
  `127.0.0.1:5173` with the `/europe-recycling/` base path, or reuses a server
  that is already running there. The test URL and the server URL share one
  constant.
- `e2e/phone-check.spec.ts` opens `?compare=PT,ES`. It computes the expected
  Portugal rate, Spain rate and difference sentence from `src/data/recycling.ts`
  (`countryByCode`, `compareRates`, `formatRate`), so the test follows a data
  refresh without edits. It checks that both rate values and "Difference: X
  percentage points (Y is higher)." are visible as page text, without any
  pointer action. It then chooses Liechtenstein as the second country and
  checks for "Difference not shown: Liechtenstein has no municipal recycling
  rate." and "No data", and that no "Difference:" line and no "percentage
  points" text appears.
- `test-results` and `playwright-report` are in `.gitignore`.

**Why it is safe.**

- The test only reads the page and uses the normal form control; it does not
  load the 3D globe, so it is fast and does not need WebGL.
- The test lives in `e2e/`, so the existing `npm test` glob for
  `tests/*.test.ts` does not pick it up. `npm test` still needs no network
  and no browser.

**Test and check.** `npm run test:e2e` passed at first with this one test
(about 4 seconds, Chromium headless). After the focus trap was added
(section 11), it runs 2 tests. The test was run against the running dev
server. The pull request workflow `.github/workflows/check.yml` now runs it:
after the build it installs Chromium (`npx playwright install --with-deps
chromium`) and runs `npm run test:e2e`. Playwright starts the dev server
itself because none is running in the job.

## 9. Starlink-inspired visual refresh

**Problem.** The page had two looks: a dark navy page with raw controls, and
a white details panel in the old purple palette. The legend was unstyled, the
globe sat in a box below the text, and the page did not feel like a space or
satellite product.

**Change.**

- Local font: `@fontsource/barlow` (DIN-style sans, Latin subset) loaded in
  `main.tsx`, so no font request goes to a third-party server. Weights 400,
  500, 600 and 700.
- `src/index.css` now holds the design system: space black `#04070d`, light ink
  `#f4f7fb`, hairline borders, translucent glass panels, one icy accent
  `#8ab4ff`, pill buttons and a few shared classes. The data colours for the
  recycling tiers did not change.
- `src/App.tsx`: sticky glass top bar with an orbit brand mark, a centred
  hero ("See how Europe recycles."), one clear primary action (**Load 3D globe**),
  a styled country field, the legend as a glass strip, and a full-bleed
  globe stage with hairline edges. A soft Earth-horizon glow appears on the
  landing view when the globe is hidden (desktop only).
- `src/components/Compare.tsx`: the comparison is a centred dark glass card
  with the difference, two bars, the second-country field and a ghost button.
  All text and labels stay the same, so the Playwright test still reads them.
- `src/components/Sidebar.tsx`: the details panel is now a dark glass sheet
  with the tier colour on a large rate figure, thin dividers, cool-blue
  material bars, a circular close button and a pinned/unpinned pill button.
  Focus, Escape and dialog behaviour are unchanged.
- `src/components/Globe.tsx`: the controls are a glass pill cluster top-right;
  **Show waste shipments** is a real switch; the tooltip is a dark glass chip.
  Labels, button text and behaviour are unchanged.
- `src/components/Legend.tsx` and `GlobeErrorBoundary.tsx` use the shared
  classes.
- Respect for `prefers-reduced-motion` (transitions off) and visible
  `:focus-visible` outlines are kept. Body text, muted text and labels use
  colours with readable contrast on the dark background.

**Why it is safe.** The state, data, URL handling, focus handling, lazy globe
load and WebGL fallback are unchanged. Only markup wrappers, class names and
styles moved. Existing strings that tests and users rely on stay verbatim.

**Check.** Screenshots in headless Chromium at 1440 × 900 and at a phone
viewport (390 × 844, 2× density) were reviewed for the landing view, the
shared `?compare=PT,ES` view, the Liechtenstein case, the loaded globe and
the country panel. The phone comparison card is fully visible without
scrolling. The Playwright smoke test still passes.

## 10. Data refresh from Eurostat (26 December 2026)

**Change.** Ran the scripts in order against the live Eurostat API:

- `npx tsx scripts/fetch-recycling.ts`: updated 28 countries from
  `env_wasmun` (table updated 15 October 2026).
- `npx tsx scripts/fetch-packaging.ts`: updated 29 countries from
  `env_waspacr` (table updated 10 November 2026).
- `npx tsx scripts/fetch-waste-trade.ts`: wrote 40 of 324 flows for 2024
  (smallest kept 160,773 t), `retrieved: 2026-12-26` (table updated
  19 November 2026).

What the files contain now:

- Municipal year is 2024 for 28 countries and 2023 for Romania (Eurostat),
  Switzerland (BAFU) and Liechtenstein (no municipal rate). Only Liechtenstein
  has no municipal rate, so 30 countries are ranked.
- Packaging year is 2024 for 28 countries, 2022 for Bulgaria and Hungary,
  2023 for Romania, and none for Switzerland. Belgium, Czechia and Bulgaria
  gained standard 2024 packaging values and notes.
- Top rates: Germany 69.0%, Slovenia 62.4%, Austria 60.7%, Netherlands 58.0%,
  Belgium 56.6%. Portugal is 32.9% (was 25.7%), Spain stays at 42.5% and
  Italy is 52.3% for 2024 (was 64.1% for 2023). No two countries share a rate
  in this data, and no stored rate is above 100% (Iceland paper is 100.0%,
  Slovenia glass 96.9%).
- Waste shipments: BE → NL is 3,389,168 t (3,363,044 recovery, 14,770
  disposal), FR → BE is 771,619 t and LU → DE is 402,139 t. The other 37 arcs
  are unchanged in value and order.

**Tests.** `tests/recycling.test.ts` now checks the new values: only
Switzerland has `null` packaging values, material years ES 2024 / BG 2022 /
LI 2024 / CH null, the 9.6 point Portugal–Spain difference (42.5 − 32.9),
rounding with a synthetic 65.1, and a different-year pair found in the data.
The material-year loop skips Liechtenstein (its 2024 packaging year is not
compared with the 2023 municipal year field, because it has no municipal
rate; the validator skips the same case). Equal-rank tests use a copy of the
top country, and the tied test checks the rule against the number of
countries per rate, because there is no real tie now. The Playwright test
needed no change: it reads the expected values from the data module.

**Docs.** README and RATIONALE now show the rebuild date, the remaining
missing packaging source (Switzerland), the packaging-year examples
(Bulgaria and Hungary, 2022) and the new validation result. The per-capita
sentence for Luxembourg in the README changed from about 3,150 kg to about
3,170 kg because LU → DE grew.

**Check.** `npx tsx scripts/fetch-recycling.ts --check` and
`npx tsx scripts/fetch-packaging.ts --check` both report "already matches".
`npx tsx scripts/validate-datasets.ts` passes: 1074 structure checks, 0
failed, 0 differences against the live tables. `npm test` (16 tests), lint,
build and `npm run test:e2e` pass.

## 11. Focus trap in the details panel

**Problem.** The details panel took focus when it opened and returned focus
when it closed, but Tab could leave the panel and move to controls behind
it. A keyboard user could tab into the page while the dialog was open.

**Change.**

- `src/components/Sidebar.tsx` adds a Tab handler while the panel is open. It
  collects the visible links and buttons inside the panel. Tab on the last
  control (or from outside the panel) moves to the first; Shift+Tab on the
  first control (or from the panel itself or outside) moves to the last. If
  the panel has no controls, focus stays on the panel. The panel also has
  `aria-modal="true"`.
- `e2e/focus-trap.spec.ts` is a Playwright test. It focuses the country list,
  chooses Portugal, checks that focus moves to the dialog, then walks Tab
  through close, pin, the municipal link and the packaging link. It checks
  that Tab wraps from the last link to close, that Shift+Tab wraps back and
  moves in reverse order, that focus stays inside the panel, that Escape
  closes it, and that focus returns to the country list.
- Escape handling, focus return and the other dialog behaviour are unchanged.

**Why it is safe.** The handler only acts on Tab while the panel is open. It
reads the controls from the DOM, so a country with fewer links (Liechtenstein
has no municipal link; Switzerland has no packaging link) still works.

**Check.** `npm run test:e2e` passes with 2 tests (phone check and focus
trap). `npm test` (16 tests), lint and build pass.

## 12. Not-allocated treatment in arc tooltips

**Problem.** Eurostat's total waste shipment figure (`TRT`) includes a fourth
operation, `TRT_NAL` ("Waste treatment not allocated"), that is neither
recovery nor disposal. The arc tooltip showed only recovery and disposal, so
the parts did not add up to the total. On Belgium → Netherlands the gap was
11,354 t. Section 6 recorded this as an open follow-up.

**Change.**

- `scripts/fetch-waste-trade.ts` asks Eurostat for `TRT_NAL` as well, and each
  arc now stores `notAllocatedTonnes`. `fetchTradeFlows` in
  `scripts/lib/eurostat.ts` does the same, so the validator compares the
  field with the live table.
- `src/data/globe.ts` builds the arc tooltip in a small helper, `arcTooltip`.
  It adds " · not allocated N t" after recovery and disposal when the value
  is above zero. The not-allocated part stays in tonnes because it can be
  small (139 t on BE → DE would round to 0 kt); the other parts stay in
  kilotonnes. Zero values are left out, so most arcs look as before.
- `wasteTrade.ts` was rebuilt: 40 arcs for 2024, `retrieved: 2026-12-26`,
  with the same totals and order. Five arcs have a not-allocated part:
  BE → NL 11,354 t, BE → DE 139 t, DK → NO 3,379 t, DK → DE 674 t and
  BE → FR 1,138 t. The source note mentions `TRT_NAL`.
- `scripts/validate-datasets.ts` checks that `notAllocatedTonnes` is a
  non-negative number and that recovery + disposal + not allocated match the
  total within 1 t (Eurostat rounding), and compares the field with the live
  table.

**Why it is safe.** Totals, flow types (recovery or disposal at 75% or more
of the total), colours and arc order do not change. The sum check passes for
all 40 arcs: 33 match exactly and 7 differ by 1 t from Eurostat rounding.

**Tests.** `tests/recycling.test.ts` checks that every arc has a valid
`notAllocatedTonnes`, that the three parts add up to the total within 1 t,
that BE → NL stores 11,354 t, and that the tooltip text shows
"not allocated 11,354 t" for BE → NL and omits the phrase when the value is
zero (LU → FR).

**Check.** `npx tsx scripts/validate-datasets.ts` passes: 1114 structure
checks, 0 failed, 0 differences against the live tables. `npm test`
(18 tests), lint, build and `npm run test:e2e` (2 tests) pass.

## 13. Checks

```bash
npm test
npm run lint
npm run build
npm run test:e2e
npx tsx scripts/validate-datasets.ts
```

`npm run build` also typechecks `scripts/`, `tests/`, `e2e/` and the Playwright
config. The commands print their own counts and sizes, so they are not repeated
here.

## 14. Waste trade explorer

**Problem.** The 40 waste shipment arcs were only visible on the 3D globe.
A visitor without WebGL, or one who wanted to compare flows, had no way to
read the numbers.

**Change.**

- `src/components/TradeExplorer.tsx` lists all 40 flows in a table with
  total, recovery, disposal and not-allocated amounts in tonnes. It has a
  text search (label, from, to), a flow type filter (all, recovery, disposal,
  mixed) and a sort selector (total, recovery, disposal, not allocated, from,
  to, flow type). The section has `aria-label="Waste shipments"`.
- `src/App.tsx` renders it below the globe stage, so it is available with or
  without the 3D view.
- `e2e/trade-explorer.spec.ts` checks that all 40 rows render, that sorting
  by not-allocated amount puts BE → NL first, that filtering by text leaves
  one row, and that clearing the filter restores all 40 rows.

**Why it is safe.** The component reads `WasteTradeArcs` directly and does
not change the data or the globe. Sorting and filtering are local state.

**Check.** `npm run test:e2e` passes with 3 tests. `npm test`, lint and
build pass.

## 15. 2D map fallback

**Problem.** Visitors without WebGL saw only a note telling them to use the
country list. They could not see the dots or the shipment arcs.

**Change.**

- `src/components/Map2D.tsx` draws the same country dots and shipment arcs
  on a flat SVG map of Europe, using the same colours. It has a **Show waste
  shipments** switch, like the globe, and clicking a dot opens the country
  details. It is shown in place of the 3D button when WebGL is unavailable.
- `src/App.tsx` renders it instead of the old WebGL note.

**Why it is safe.** It reuses `recyclingData`, `WasteTradeArcs`, `getColor`
and `visibleArcs`. It does not change the data or the globe.

**Check.** `npm run lint`, `npm run build`, `npm test` and `npm run test:e2e`
pass.

## 16. Municipal history timeline

**Problem.** The details panel showed only the latest municipal recycling
rate. Visitors could not see how a country's rate changed over time.

**Change.**

- `MunicipalYear` and an optional `municipalHistory` field were added to
  `CountryRecycling`. `deriveMunicipal` now returns every year with both a
generated amount and a recycled amount, and `fetch-recycling.ts` stores that
  list as `municipalHistory` for the 29 Eurostat-linked countries.
- `validate-datasets.ts` checks the history structure and compares it with
  the live table.
- `Sidebar.tsx` shows a **Municipal history** section with a range slider when
  a country has more than one year. Moving the slider shows that year's rate
  and tonnage.

**Why it is safe.** The latest rate, rank and comparison behaviour are
unchanged. The slider only reads the stored history.

**Check.** `npm run lint`, `npm run build`, `npm test`,
`npm run test:e2e` and `npx tsx scripts/validate-datasets.ts` pass.

## 17. Fixes to the 2D map, history and shipment search

**Problem.** A review of sections 14 to 16 found four faults that the tests
did not catch:

- Iceland and Cyprus were outside the frame of the 2D map. The test counted
  31 dots in the page, and a clipped dot still counts.
- The 2D map had no outlines or labels, and `role="img"` hid its dots from
  screen readers.
- The history slider showed changes across Eurostat breaks in time series as
  if they were real. There are 52 such breaks in 23 countries.
- The shipment search asked for a country but matched only codes, so
  "Belgium" found nothing.

**Change.**

- `src/data/mapProjection.ts` holds an equal-area projection that fits all 31
  countries. `scripts/build-europe-map.ts` uses it to write Natural Earth
  outlines to `src/data/europeMap.ts`, so outlines and dots always line up.
- `Map2D.tsx` draws the outlines, puts the country code in each dot, and makes
  each dot a named button. A click on the outline also works, because the dots
  are small on a phone. The map loads on demand, so visitors with WebGL do not
  download the outlines.
- `deriveMunicipal` stores Eurostat's status flags in `municipalHistory`. A
  break in a skipped year moves to the next stored year, so it is not lost.
  `Sidebar.tsx` shows the flags and lists the break years at all times, since
  a visitor can move across a break without stopping on it.
- `src/data/tradeSearch.ts` matches country names and codes. An exact code
  matches only that country; otherwise "NL" would also find Finland. The table
  shows country names and sorts by them.

**Why it is safe.** No stored figure changed: without the new flags,
`recycling.ts` is identical to the earlier file.

**Tests.** Unit tests check that every country and shipment end is inside the
map frame, the flag handling and the search. The Playwright map test compares
each dot with the visible frame.

## 18. Smaller fixes from the review

- **Ranking.** Only rates from the year that most countries report are ranked.
  The comparison panel already refuses to compare two different years, and the
  ranking now follows the same rule. Romania and Switzerland (2023) show "Not
  ranked" with the reason.
- **History.** A small chart above the slider shows the trend, which a slider
  alone cannot. Its line stops at breaks and missing years. The slider gives
  screen readers the year and rate instead of a position number.
- **Source notes.** Liechtenstein's note said "env_wasmun None". France's note
  named a 65% target with no source, and Germany's credited the Duales System
  for its high rate with no source, so both claims are removed. Sweden's note said that
  the rate covers material recovery only, but the Eurostat figure includes
  composting and digestion (869 of 2,082 thousand tonnes in 2024).
- **Earth images.** They are part of the build instead of a request to
  unpkg.com, so the globe does not depend on another site.
- **Deployment.** `deploy.yml` runs the checks from `check.yml` first and
  publishes only when they pass.
- **Tests.** The browser tests read their countries and expected values from the
  data, and the unit tests use made-up rows or general rules, so a data refresh
  does not break them.
- **Validator.** It no longer rejects packaging data that is newer than the
  municipal data. Eurostat updates the two tables separately, and the page
  shows each year beside its own figures.
- **Dependencies.** `npm audit fix` updated the lock file: 21 known
  vulnerabilities in development tools before, 0 after.
- **2D map on phones.** The country codes in the dots are hidden there because
  they were too small to read.
- **Licence.** Added the `LICENSE` file that the README refers to.
