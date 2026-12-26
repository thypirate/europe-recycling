# Europe Recycling

An interactive 3D globe visualising municipal waste recycling rates across 31 European countries, built with React, Three.js and [react-globe.gl](https://github.com/vasturiano/react-globe.gl).

**Live demo: [thypirate.github.io/europe-recycling](https://thypirate.github.io/europe-recycling/)**

![recycling globe](https://media0.giphy.com/media/v1.Y2lkPTc5MGI3NjExemNhdHBzYzhxN3VyNDN3cDQ5M282bmh0anN1ajl3Y2dnbDAxcHAzZiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/OcdBzXdTXBoAXWzV7N/giphy.gif)

## What you're looking at

### The globe points

Each dot represents a country. Its size and colour reflect the national municipal waste recycling rate:

| Colour       | Rate   |
| ------------ | ------ |
| Green        | ≥ 50%  |
| Yellow-green | 35–50% |
| Yellow       | 20–35% |
| Orange       | 10–20% |
| Red          | < 10%  |
| Grey         | No data |

A missing rate is not a zero. Liechtenstein has no municipal rate in the
source, so its dot is grey, the tooltip says "No data" and the sidebar says
"Unranked". A rate of 0% would still be red and ranked.

The ranking uses only the year that most countries report (2024). Romania and
Switzerland have 2023 data, so the sidebar says that they are not ranked.

Switzerland has no packaging rates in the Eurostat source. Its plastic,
paper and glass values are `null` and the sidebar shows "No data" without a
bar. If two countries have the same municipal rate, they share the same rank
and the panel marks it "(tied)" (no two countries share a rate in the current
data).

Municipal data and packaging data can come from different years. The sidebar
shows each year next to its own metric and values, with the dataset link for
that group beside the year (Eurostat `env_wasmun` for municipal figures,
Eurostat `env_waspacr` for packaging, and the BAFU waste statistics PDF for
Switzerland). It says "year unknown" when the packaging year is missing. For
example, Bulgaria and Hungary show 2024 municipal data with 2022 packaging
data. Bar widths are capped at 100%, so a reported value above 100% would
stay inside the track and keep its printed number.

When a country has more than one year of municipal data, the details panel
shows a small chart and a slider for those years. Moving the slider, or
pointing at the chart, shows that year's recycling rate and tonnage. The chart
line stops at missing years and at breaks in the data. The panel also shows Eurostat's status flags
(break in time series, estimated, imputed, provisional) and lists the break
years, because figures before and after a break are not directly comparable.
For example, Poland goes from 40.9% in 2022 to 27.6% in 2023, but 2023 is a
break.

Click a country dot, or choose a country from the list on the first screen.
The **Load 3D globe** button loads the 3D view on demand. The view starts
close on Europe. The globe has **Pause rotation**, **Reset view** and **Show
waste shipments** controls. It starts without rotation when the browser asks
for reduced motion, and it stops rotating when you select a country. If the browser has no WebGL, the page shows a flat 2D map with country outlines, the same country dots and shipment arcs, plus the country list. Click a country or its dot, or use Tab and Enter, to open its details. If the globe fails to load, an error
message replaces only the globe.

Opening the country details panel moves focus into it. While it is open, Tab
and Shift+Tab move between its controls and wrap from the last control to the
first and back, so focus stays inside the panel. Escape or the close button
closes the panel and returns focus to the control that opened it.

### Compare two countries

Choose a country from the list or the globe, then click **Pin for
comparison** in its details panel. Choose a second country in the comparison
panel. Both bars use the same 0–100% scale. The difference in percentage
points is shown only when both municipal rates exist for the same year. When
the years differ, or a rate is missing, the panel shows each rate and year
and says why the difference is not shown. The pair is stored in the URL, for
example `?compare=PT,ES`, so you can share the comparison.

### What about the arcs you say?

The animated arcs are the 40 largest cross-border waste shipments between countries on the globe in 2024, taken from Eurostat's [`env_wasship`](https://ec.europa.eu/eurostat/databrowser/view/env_wasship/default/table?lang=en) dataset (_Transboundary shipments of notified waste by partner, hazardousness and waste management operations_). They start hidden; turn on **Show waste shipments** to see them. Each flow is the exporting country's reported tonnage, hazardous and non-hazardous combined. This covers **all notified waste**, not only municipal waste, so the arcs and the dots measure different things. Arc thickness scales with tonnage. Hover over an arc to see its tonnes, the recovery/disposal split, the not-allocated part (when Eurostat has one) and the source. For example, Belgium → Netherlands includes 11,354 t of waste treatment that Eurostat does not split into recovery or disposal; the tooltip shows it as "not allocated".

Each arc is coloured by the treatment the shipment was notified for:

| Colour | Treatment                                                                         |
| ------ | --------------------------------------------------------------------------------- |
| Green  | Recovery (R-codes) is at least 75% of the flow                                    |
| Red    | Disposal (D-codes) is at least 75% of the flow                                    |
| Amber  | Mixed: neither recovery nor disposal reaches 75%                                  |

In 2024 the largest flow is Belgium → Netherlands (3.4 Mt), followed by Netherlands → Germany (2.3 Mt). Luxembourg exports by far the most waste per capita: about 3,170 kg per person, against 354 kg for Belgium, the next highest. None of the 40 largest flows is mostly disposal. Italy's exports to Germany, Sweden and France are mixed.

The same 40 flows are also listed in the **Waste shipments** section on the page, with search by country name or code, a flow type filter and sorting, so they can be explored without the globe.

The arc data in `src/data/wasteTrade.ts` is generated, so don't edit it by hand. To rebuild it from the Eurostat API:

```bash
npx tsx scripts/fetch-waste-trade.ts              # latest year, 40 largest flows
npx tsx scripts/fetch-waste-trade.ts --year 2023 --top 30
```

### Rebuilding and checking the recycling data

The country rows in `src/data/recycling.ts` are a snapshot. Three scripts can
rebuild the numbers from Eurostat:

```bash
npx tsx scripts/fetch-recycling.ts      # municipal values from env_wasmun
npx tsx scripts/fetch-packaging.ts      # packaging values from env_waspacr
npx tsx scripts/fetch-waste-trade.ts    # waste shipment arcs from env_wasship
```

- `fetch-recycling.ts` takes the latest year with both a generated amount
  (`GEN`) and a recycled amount (`RCY`), in thousand tonnes. `totalTonnes` is
  `GEN` and `recyclingRate` is `RCY / GEN * 100`, rounded to one decimal. The
  Switzerland row (BAFU PDF) and the Liechtenstein row (no municipal data)
  keep their source.
- `fetch-packaging.ts` takes the latest year with paper and cardboard
  (`W150101`), plastic (`W150102`) or glass (`W150107`) packaging in unit
  `RT_TGT2025`. A material with no value in that year is `null`.
- Both scripts update only the values, years, links and note years in the
  country rows. Add `--check` to list the differences without writing. If a
  linked country has no municipal data in `env_wasmun`, `fetch-recycling.ts`
  stops with an error instead of clearing the row.
- `scripts/validate-datasets.ts` checks the structure of both data files
  without a network, then compares the checked-in numbers with the current
  Eurostat tables. Use `--offline` to skip the source check. The exit code is
  1 when a check fails or a value differs from its source.

The checked-in data was rebuilt from the Eurostat tables on 26 December 2026
with these scripts (`env_wasmun` updated 15 October 2026, `env_waspacr`
updated 10 November 2026, `env_wasship` updated 19 November 2026).
`npx tsx scripts/validate-datasets.ts` passes: 0 failures and 0 differences against the sources. The helper logic has offline
tests in `tests/scripts.test.ts`.

The country outlines of the flat map in `src/data/europeMap.ts` are generated
from [Natural Earth](https://www.naturalearthdata.com/) (public domain). Run
`npx tsx scripts/build-europe-map.ts` again after a change to
`src/data/mapProjection.ts`.

## Getting started

```bash
npm ci
npm run dev
```

```bash
npm test        # data tests; no network needed
npm run lint
npm run build
npm run test:e2e   # Playwright tests at a phone-sized viewport
```

`npm run test:e2e` starts the dev server (or uses a running one) and runs the
Playwright tests in `e2e/` at 390 × 844. `e2e/phone-check.spec.ts` opens
`?compare=PT,ES`, reads the Portugal–Spain difference without hovering, then
switches the second country to Liechtenstein and checks that no numerical
gap is shown. `e2e/focus-trap.spec.ts` opens Portugal in the details panel,
checks that Tab and Shift+Tab stay inside it, and that Escape closes it and
returns focus to the country list. `e2e/trade-explorer.spec.ts` checks that
the waste shipments section lists all 40 flows, sorts them by not-allocated
amount, filters them by text, and restores the full list. The expected numbers come from
`src/data/recycling.ts`, so a data refresh does not break the tests. Install
the browser once with `npx playwright install chromium`.

The pull request checks in `.github/workflows/check.yml` run tests, lint,
build, then install Chromium and run `npm run test:e2e`. The deploy workflow
runs on `main`. It runs the same checks first and publishes only when they
pass.

The production build splits the app into a small entry bundle (~78 kB gzipped) and a separate globe chunk (~512 kB gzipped, mostly three.js) that loads only when the user opens the 3D view. The flat map (~40 kB gzipped) loads only without WebGL. All files, including the Earth images, come from the site itself.

## License

Licensed under [MIT](LICENSE). The Earth images in `src/assets/` come from
[three-globe](https://github.com/vasturiano/three-globe) (MIT).
