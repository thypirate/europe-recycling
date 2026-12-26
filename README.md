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

Belgium, Czechia, Bulgaria and Switzerland have no packaging rates in the
source. Their plastic, paper and glass values are `null` and the sidebar
shows "No data" without a bar. If two countries have the same municipal
rate, they share the same rank and the panel marks it "(tied)".

Municipal data and packaging data can come from different years. The sidebar
shows each year next to its own metric and values, with the dataset link for
that group beside the year (Eurostat `env_wasmun` for municipal figures,
Eurostat `env_waspacr` for packaging, and the BAFU waste statistics PDF for
Switzerland). It says "year unknown" when the source note gives no year for
the packaging data. Bar widths are capped at 100%, so reported values above
100% (Iceland paper, Slovenia glass) stay inside the track and keep their
printed number.

Click a country dot, or choose a country from the list on the first screen.
The **Load 3D globe** button loads the 3D view on demand. The globe has
**Pause rotation** and **Reset view** buttons, and it starts without rotation
when the browser asks for reduced motion. If the browser has no WebGL, the
page says so and keeps the country list. If the globe fails to load, an error
message replaces only the globe.

Opening the country details panel moves focus into it. Escape or the close
button closes the panel and returns focus to the control that opened it.

### Compare two countries

Choose a country from the list or the globe, then click **Pin for
comparison** in its details panel. Choose a second country in the comparison
panel. Both bars use the same 0–100% scale. The difference in percentage
points is shown only when both municipal rates exist for the same year. When
the years differ, or a rate is missing, the panel shows each rate and year
and says why the difference is not shown. The pair is stored in the URL, for
example `?compare=PT,ES`, so you can share the comparison.

### What about the arcs you say?

The animated arcs are the 40 largest cross-border waste shipments between countries on the globe in 2024, taken from Eurostat's [`env_wasship`](https://ec.europa.eu/eurostat/databrowser/view/env_wasship/default/table?lang=en) dataset (_Transboundary shipments of notified waste by partner, hazardousness and waste management operations_). Each flow is the exporting country's reported tonnage, hazardous and non-hazardous combined. This covers **all notified waste**, not only municipal waste, so the arcs and the dots measure different things. Arc thickness scales with tonnage. Hover over an arc to see its tonnes, the recovery/disposal split and the source.

Each arc is coloured by the treatment the shipment was notified for:

| Colour | Treatment                                                                         |
| ------ | --------------------------------------------------------------------------------- |
| Green  | Recovery (R-codes) is at least 75% of the flow                                    |
| Red    | Disposal (D-codes) is at least 75% of the flow                                    |
| Amber  | Mixed: neither recovery nor disposal reaches 75%                                  |

In 2024 the largest flow is Belgium → Netherlands (3.4 Mt), followed by Netherlands → Germany (2.3 Mt). Luxembourg exports by far the most waste per capita: about 3,150 kg per person, against 354 kg for Belgium, the next highest. None of the 40 largest flows is mostly disposal. Italy's exports to Germany, Sweden and France are mixed.

The arc data in `src/data/wasteTrade.ts` is generated, so don't edit it by hand. To rebuild it from the Eurostat API:

```bash
npx tsx scripts/fetch-waste-trade.ts              # latest year, 40 largest flows
npx tsx scripts/fetch-waste-trade.ts --year 2023 --top 30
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
```

The pull request checks in `.github/workflows/check.yml` run the same three
commands. The deploy workflow stays on `main`.

The production build splits the app into a small entry bundle (~66 kB gzipped) and a separate globe chunk (~517 kB gzipped, mostly three.js) that loads only when the user opens the 3D view.

## License

Licensed under MIT
