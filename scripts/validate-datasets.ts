// Check the checked-in datasets in src/data/.
//
//   npx tsx scripts/validate-datasets.ts            # structure + live sources
//   npx tsx scripts/validate-datasets.ts --offline  # structure only, no network
//
// Structure checks need no network. Source checks compare the checked-in
// numbers with the current Eurostat tables: env_wasmun for municipal waste,
// env_waspacr for packaging and env_wasship for waste shipments. The script
// lists every difference and exits with code 1 when a check fails or a value
// differs from its source.

import { ranked, rankingYear, recyclingData } from "../src/data/recycling.ts";
import {
  WasteTradeArcs,
  WasteTradeSource,
} from "../src/data/wasteTrade.ts";
import {
  fetchMunicipal,
  fetchPackaging,
  fetchTradeFlows,
  tradeKey,
  MUNICIPAL,
  PACKAGING,
  TRADE,
} from "./lib/eurostat.ts";

let passed = 0;
const errors: string[] = [];
const differences: string[] = [];

function check(ok: boolean, message: string) {
  if (ok) passed++;
  else errors.push(message);
}

const HTTPS = /^https:\/\//;
const MAX_YEAR = new Date().getFullYear() + 1;

function checkRecyclingStructure() {
  const codes = new Set(recyclingData.map((c) => c.code));
  check(
    codes.size === recyclingData.length,
    "recycling.ts: country codes are not unique",
  );
  check(recyclingData.length > 0, "recycling.ts: no countries");

  for (const c of recyclingData) {
    const id = `recycling.ts ${c.code}`;
    check(/^[A-Z]{2}$/.test(c.code), `${id}: code is not two upper-case letters`);
    check(c.country.trim().length > 0, `${id}: country name is empty`);
    check(
      c.lat >= 34 && c.lat <= 72,
      `${id}: latitude ${c.lat} is outside Europe`,
    );
    check(
      c.lng >= -25 && c.lng <= 45,
      `${id}: longitude ${c.lng} is outside Europe`,
    );
    check(
      Number.isInteger(c.year) && c.year >= 1990 && c.year <= MAX_YEAR,
      `${id}: year ${c.year} is not plausible`,
    );
    check(
      c.recyclingRate === null ||
        (Number.isFinite(c.recyclingRate) && c.recyclingRate >= 0),
      `${id}: recyclingRate ${c.recyclingRate} is negative or not a number`,
    );
    check(
      c.totalTonnes === null ||
        (Number.isFinite(c.totalTonnes) && c.totalTonnes > 0),
      `${id}: totalTonnes ${c.totalTonnes} is not positive`,
    );
    check(
      (c.recyclingRate === null) === (c.totalTonnes === null),
      `${id}: recyclingRate and totalTonnes must both be present or both be null`,
    );
    check(
      (c.recyclingRate !== null) === (c.municipalSourceUrl !== null),
      `${id}: municipal link must match the municipal data`,
    );
    if (c.municipalHistory !== undefined) {
      check(
        Array.isArray(c.municipalHistory) && c.municipalHistory.length > 0,
        `${id}: municipalHistory must not be empty`,
      );
      const years = (c.municipalHistory ?? []).map((entry) => entry.year);
      check(
        years.every((y, i) => i === 0 || years[i - 1] < y),
        `${id}: municipalHistory must be sorted by year`,
      );
      for (const entry of c.municipalHistory ?? []) {
        check(
          Number.isInteger(entry.year) && entry.year >= 1990 && entry.year <= MAX_YEAR,
          `${id}: municipalHistory year ${entry.year} is not plausible`,
        );
        check(
          Number.isFinite(entry.recyclingRate) && entry.recyclingRate >= 0,
          `${id}: municipalHistory recyclingRate ${entry.recyclingRate} is invalid`,
        );
        check(
          Number.isFinite(entry.totalTonnes) && entry.totalTonnes > 0,
          `${id}: municipalHistory totalTonnes ${entry.totalTonnes} is invalid`,
        );
        check(
          entry.flags === undefined || /^[a-z]+$/.test(entry.flags),
          `${id}: municipalHistory flags "${entry.flags}" are invalid`,
        );
      }
      if (c.recyclingRate !== null) {
        const latest = (c.municipalHistory ?? []).at(-1);
        check(
          latest?.year === c.year &&
            latest?.recyclingRate === c.recyclingRate &&
            latest?.totalTonnes === c.totalTonnes,
          `${id}: municipalHistory does not match the current municipal data`,
        );
      }
    }
    check(
      c.municipalSourceUrl === null || HTTPS.test(c.municipalSourceUrl),
      `${id}: municipal link is not https`,
    );

    const materials = {
      plasticRate: c.plasticRate,
      paperRate: c.paperRate,
      glassRate: c.glassRate,
    };
    for (const [name, rate] of Object.entries(materials)) {
      check(
        rate === null || (Number.isFinite(rate) && rate >= 0),
        `${id}: ${name} ${rate} is negative or not a number`,
      );
    }
    const hasPackaging = Object.values(materials).some((r) => r !== null);
    check(
      hasPackaging === (c.packagingSourceUrl !== null),
      `${id}: packaging link must match the packaging data`,
    );
    check(
      c.packagingSourceUrl === null || HTTPS.test(c.packagingSourceUrl),
      `${id}: packaging link is not https`,
    );
    if (!hasPackaging) {
      check(
        c.materialYear === null,
        `${id}: materialYear must be null when packaging data is missing`,
      );
    }
    if (c.materialYear !== null) {
      check(
        hasPackaging,
        `${id}: materialYear needs at least one packaging rate`,
      );
      check(
        Number.isInteger(c.materialYear) &&
          c.materialYear >= 1990 &&
          c.materialYear <= MAX_YEAR,
        `${id}: materialYear ${c.materialYear} is not plausible`,
      );
      if (c.recyclingRate !== null) {
        check(
          c.materialYear <= c.year,
          `${id}: materialYear ${c.materialYear} is after year ${c.year}`,
        );
      }
    }
    check(
      typeof c.sourceNote === "string" && c.sourceNote.length > 0,
      `${id}: sourceNote is missing`,
    );
  }

  const withRate = recyclingData.filter(
    (c) => c.recyclingRate !== null && c.year === rankingYear,
  );
  check(
    ranked.length === withRate.length,
    "recycling.ts: ranked must hold every country with a rate for the ranking year",
  );
  check(
    ranked.every(
      (c, i) =>
        i === 0 ||
        (ranked[i - 1].recyclingRate ?? 0) >= (c.recyclingRate ?? 0),
    ),
    "recycling.ts: ranked is not sorted high to low",
  );
}

function checkTradeStructure() {
  // UK is a trade partner with no dot on the globe (see EXTRA_COORDS in
  // scripts/fetch-waste-trade.ts).
  const known = new Set([...recyclingData.map((c) => c.code), "UK"]);
  const byCode = new Map(recyclingData.map((c) => [c.code, c]));
  const colors: Record<string, string> = {
    recovery: "#00ff88cc",
    disposal: "#ff4444cc",
    mixed: "#ffaa00cc",
  };

  check(WasteTradeArcs.length > 1, "wasteTrade.ts: not enough arcs");
  check(
    WasteTradeSource.dataset === TRADE.dataset,
    "wasteTrade.ts: dataset is not env_wasship",
  );
  check(HTTPS.test(WasteTradeSource.url), "wasteTrade.ts: source url is not https");
  check(
    Number.isInteger(WasteTradeSource.year) &&
      WasteTradeSource.year >= 1990 &&
      WasteTradeSource.year <= MAX_YEAR,
    "wasteTrade.ts: source year is not plausible",
  );
  check(
    /^\d{4}-\d{2}-\d{2}$/.test(WasteTradeSource.retrieved),
    "wasteTrade.ts: retrieved is not a date",
  );
  check(
    WasteTradeSource.note.trim().length > 0,
    "wasteTrade.ts: source note is empty",
  );

  WasteTradeArcs.forEach((arc, i) => {
    const id = `wasteTrade.ts ${arc.label || `arc ${i}`}`;
    check(
      Number.isFinite(arc.tonnes) && arc.tonnes > 0,
      `${id}: tonnes ${arc.tonnes} is not positive`,
    );
    if (i > 0) {
      check(
        WasteTradeArcs[i - 1].tonnes >= arc.tonnes,
        `${id}: arcs are not sorted by tonnes, high to low`,
      );
    }
    check(arc.from !== arc.to, `${id}: starts and ends in the same country`);
    check(
      known.has(arc.from) && known.has(arc.to),
      `${id}: unknown country code`,
    );
    check(
      arc.label === `${arc.from} → ${arc.to}`,
      `${id}: label does not match from/to`,
    );
    check(
      Number.isFinite(arc.recoveryTonnes) && arc.recoveryTonnes >= 0,
      `${id}: recoveryTonnes is invalid`,
    );
    check(
      Number.isFinite(arc.disposalTonnes) && arc.disposalTonnes >= 0,
      `${id}: disposalTonnes is invalid`,
    );
    check(
      Number.isFinite(arc.notAllocatedTonnes) && arc.notAllocatedTonnes >= 0,
      `${id}: notAllocatedTonnes is invalid`,
    );
    // Recovery, disposal and not allocated add up to the total, but Eurostat
    // can round the parts by 1 t.
    const parts =
      arc.recoveryTonnes + arc.disposalTonnes + arc.notAllocatedTonnes;
    check(
      parts <= arc.tonnes + 1 && parts >= arc.tonnes - 1,
      `${id}: recovery + disposal + not allocated (${parts}) does not match the total ${arc.tonnes}`,
    );
    // Same 0.75 share rule as scripts/fetch-waste-trade.ts.
    const expected =
      arc.recoveryTonnes / arc.tonnes >= 0.75
        ? "recovery"
        : arc.disposalTonnes / arc.tonnes >= 0.75
          ? "disposal"
          : "mixed";
    check(
      arc.flowType === expected,
      `${id}: flowType ${arc.flowType} should be ${expected}`,
    );
    check(
      arc.color === colors[arc.flowType],
      `${id}: colour does not match flowType`,
    );
    const ends = [
      { code: arc.from, lat: arc.startLat, lng: arc.startLng },
      { code: arc.to, lat: arc.endLat, lng: arc.endLng },
    ];
    for (const end of ends) {
      const row = byCode.get(end.code);
      if (row) {
        check(
          Math.abs(end.lat - row.lat) < 1e-9 &&
            Math.abs(end.lng - row.lng) < 1e-9,
          `${id}: coordinates do not match ${row.code}`,
        );
      }
    }
  });
}

async function checkSources() {
  const tableInfo: string[] = [];

  // Only rows that link to env_wasmun are compared. Switzerland (BAFU PDF)
  // and Liechtenstein (no municipal data) are not in that table.
  const munCodes = recyclingData
    .filter((c) => c.municipalSourceUrl === MUNICIPAL.url)
    .map((c) => c.code);
  const mun = await fetchMunicipal(munCodes);
  tableInfo.push(`${MUNICIPAL.dataset} updated ${mun.table.updated}`);
  for (const c of recyclingData) {
    if (!munCodes.includes(c.code)) continue;
    const fresh = mun.values.get(c.code) ?? null;
    if (fresh === null) {
      if (c.recyclingRate !== null || c.totalTonnes !== null) {
        differences.push(
          `recycling.ts ${c.code}: ${MUNICIPAL.dataset} has no data, file has ${c.recyclingRate}% / ${c.totalTonnes} kt`,
        );
      }
      continue;
    }
    if (c.year !== fresh.year)
      differences.push(
        `recycling.ts ${c.code} year: file ${c.year}, ${MUNICIPAL.dataset} ${fresh.year}`,
      );
    if (c.recyclingRate !== fresh.recyclingRate)
      differences.push(
        `recycling.ts ${c.code} recyclingRate: file ${c.recyclingRate}, ${MUNICIPAL.dataset} ${fresh.recyclingRate}`,
      );
    if (c.totalTonnes !== fresh.totalTonnes)
      differences.push(
        `recycling.ts ${c.code} totalTonnes: file ${c.totalTonnes}, ${MUNICIPAL.dataset} ${fresh.totalTonnes}`,
      );
    const fileHistory = c.municipalHistory ?? [];
    if (JSON.stringify(fileHistory) !== JSON.stringify(fresh.history))
      differences.push(
        `recycling.ts ${c.code} municipalHistory: values, years or flags differ (file ${fileHistory.length} years, ${MUNICIPAL.dataset} ${fresh.history.length} years)`,
      );
  }

  const pac = await fetchPackaging(recyclingData.map((c) => c.code));
  tableInfo.push(`${PACKAGING.dataset} updated ${pac.table.updated}`);
  for (const c of recyclingData) {
    const id = `recycling.ts ${c.code}`;
    const fresh = pac.values.get(c.code) ?? null;
    if (fresh === null) {
      const hasSome =
        c.plasticRate !== null ||
        c.paperRate !== null ||
        c.glassRate !== null ||
        c.materialYear !== null ||
        c.packagingSourceUrl !== null;
      if (hasSome) {
        differences.push(
          `${id}: ${PACKAGING.dataset} has no data, file has ${c.plasticRate}/${c.paperRate}/${c.glassRate} (${c.materialYear})`,
        );
      }
      continue;
    }
    if (c.materialYear !== fresh.year)
      differences.push(
        `${id} materialYear: file ${c.materialYear}, ${PACKAGING.dataset} ${fresh.year}`,
      );
    for (const key of ["plasticRate", "paperRate", "glassRate"] as const) {
      if (c[key] !== fresh[key])
        differences.push(
          `${id} ${key}: file ${c[key]}, ${PACKAGING.dataset} ${fresh[key]}`,
        );
    }
    if (c.packagingSourceUrl !== PACKAGING.url)
      differences.push(
        `${id} packagingSourceUrl: file ${c.packagingSourceUrl}, expected ${PACKAGING.url}`,
      );
  }

  const flows = await fetchTradeFlows(
    WasteTradeSource.year,
    WasteTradeArcs.map((a) => ({ from: a.from, to: a.to })),
  );
  for (const arc of WasteTradeArcs) {
    const fresh = flows.get(tradeKey(arc.from, arc.to));
    const id = `wasteTrade.ts ${arc.label}`;
    if (!fresh) {
      differences.push(`${id}: not found in ${TRADE.dataset}`);
      continue;
    }
    for (const key of [
      "tonnes",
      "recoveryTonnes",
      "disposalTonnes",
      "notAllocatedTonnes",
    ] as const) {
      if (fresh[key] !== arc[key])
        differences.push(
          `${id} ${key}: file ${arc[key]}, ${TRADE.dataset} ${fresh[key]}`,
        );
    }
  }
  return tableInfo;
}

checkRecyclingStructure();
checkTradeStructure();

const offline = process.argv.includes("--offline");
let sourceInfo: string[] = [];
if (!offline) sourceInfo = await checkSources();

console.log(
  `recycling.ts: ${recyclingData.length} countries, wasteTrade.ts: ${WasteTradeArcs.length} arcs`,
);
console.log(`Structure checks: ${passed} passed, ${errors.length} failed`);
for (const e of errors) console.log(`  FAIL ${e}`);

if (offline) {
  console.log("Source checks skipped (--offline).");
} else {
  console.log(
    `Source checks against Eurostat (${sourceInfo.join("; ")}): ${differences.length} differences`,
  );
  for (const d of differences) console.log(`  DIFF ${d}`);
}

if (errors.length || differences.length) {
  console.log(
    "Run the fetch scripts under scripts/ to rebuild the data, then run this check again.",
  );
  process.exitCode = 1;
} else if (offline) {
  console.log("Data is valid (source checks skipped).");
} else {
  console.log("Data is valid and matches the sources.");
}
