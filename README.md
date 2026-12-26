# Europe Recycling

An interactive 3D globe showing municipal waste recycling rates across 31 European countries. It uses React, Three.js and [react-globe.gl](https://github.com/vasturiano/react-globe.gl).

**Live demo: [thypirate.github.io/europe-recycling](https://thypirate.github.io/europe-recycling/)**

![The globe turns on Europe, waste shipments switch on, and the panel for Germany shows its recycling rate and history](docs/demo.gif)

## What you're looking at

### The globe points

Each dot represents a country, with size and colour indicating its municipal waste recycling rate:

| Colour       | Rate   |
| ------------ | ------ |
| Green        | ≥ 50%  |
| Yellow-green | 35–50% |
| Yellow       | 20–35% |
| Orange       | 10–20% |
| Red          | < 10%  |
| Grey         | No data |

Missing data is distinguished from zero: Liechtenstein is shown as grey and
"Unranked", rather than ranked at 0%. Rankings use the 2024 common reporting
year, with equal rates sharing a rank and 2023-only countries marked unrated.

The details panel supports municipal history, a year slider, tonnage, Eurostat
data-quality flags and breaks in time series. Municipal and packaging figures
may use different years and are labelled and sourced separately. Unknown or
missing packaging values are not treated as zero.

Countries can be selected from the initial list or the map. The 3D globe loads
on demand and offers pause, reset and waste-shipment controls. It respects
reduced-motion preferences and stops rotating after selection.

Browsers without WebGL receive a flat 2D fallback with the same country
details, dots and shipment arcs. Keyboard selection and focus-trapped country
panels are supported; Escape or the close control restores focus to the opener.

### Compare two countries

Pin a country for comparison, then select another. Bars use a shared 0–100%
scale, while percentage-point differences appear only for matching years.
Missing or mismatched data is explained explicitly. Comparisons are encoded in
the URL, for example `?compare=PT,ES`.

### What about the arcs you say?

The animated arcs show the 40 largest cross-border waste flows in 2024 from
Eurostat's [`env_wasship`](https://ec.europa.eu/eurostat/databrowser/view/env_wasship/default/table?lang=en)
dataset. They start hidden and can be enabled from the globe controls. Arc
thickness represents total hazardous and non-hazardous tonnage, while the arcs
cover all notified waste rather than only municipal waste.

Tooltips show tonnage, recovery/disposal split, unallocated tonnage and source.
The Waste shipments table provides the same flows with search, filtering and
sorting.

Each arc is coloured by the treatment the shipment was notified for:

| Colour | Treatment                                                                         |
| ------ | --------------------------------------------------------------------------------- |
| Green  | Recovery (R-codes) is at least 75% of the flow                                    |
| Red    | Disposal (D-codes) is at least 75% of the flow                                    |
| Amber  | Mixed: neither recovery nor disposal reaches 75%                                  |

The largest flows are Belgium → Netherlands (3.4 Mt) and Netherlands →
Germany (2.3 Mt). No large flow is mostly disposal.

### Rebuilding and checking the recycling data

The country datasets are generated snapshots from Eurostat and BAFU. Rebuild
the municipal, packaging or shipment data with:

```bash
npx tsx scripts/fetch-recycling.ts      # municipal values from env_wasmun
npx tsx scripts/fetch-packaging.ts      # packaging values from env_waspacr
npx tsx scripts/fetch-waste-trade.ts    # waste shipment arcs from env_wasship
```

- `fetch-recycling.ts` uses the latest year containing generated and recycled
  tonnes, calculates the recycling rate and preserves special source rows.
- `fetch-packaging.ts` uses the latest available paper, plastic or glass
  packaging values and leaves unavailable materials as `null`.
- `fetch-waste-trade.ts` rebuilds the 40 largest shipment flows.
- Add `--check` to preview data changes without writing. `validate-datasets.ts`
  checks file structure and compares checked-in values with live sources;
  `--offline` skips network validation.

The checked-in datasets were most recently validated on 26 December 2026:
0 failures and 0 source differences. Script helper logic has offline tests.

Flat-map country outlines come from public-domain Natural Earth data and are
generated in `src/data/europeMap.ts`. Rebuild them after changing the map
projection:

```bash
npx tsx scripts/build-europe-map.ts
```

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
Playwright tests in `e2e/` at 390 × 844. Coverage includes shared comparisons,
missing-rate handling, details-panel focus trapping, shipment sorting/filtering
and keyboard behaviour. Install Chromium once with
`npx playwright install chromium`.

Pull request checks run tests, lint, build and browser tests. Deployments run
the same checks on `main` and publish only after they pass.

The production build separates the small entry bundle, on-demand 3D globe
bundle and 2D fallback map. Earth images and application assets are self-hosted.

## License

Licensed under [MIT](LICENSE). The Earth images in `src/assets/` come from
[three-globe](https://github.com/vasturiano/three-globe) (MIT).
