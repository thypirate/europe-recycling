import { test } from "vitest";
import assert from "node:assert/strict";
import {
  formatRate,
  getColor,
  ranked,
  rankOf,
  isTied,
  barWidth,
  compareRates,
  formatCompareParam,
  parseCompareParam,
  countryByCode,
  breakYears,
  flagText,
  historySegments,
  rankingYear,
  recyclingData,
  noDataColor,
} from "../src/data/recycling.ts";
import { WasteTradeArcs } from "../src/data/wasteTrade.ts";
import { matchesFlow, tradeCountryName } from "../src/data/tradeSearch.ts";
import { europeOutlines } from "../src/data/europeMap.ts";
import {
  MAP_HEIGHT,
  MAP_WIDTH,
  project,
} from "../src/data/mapProjection.ts";
import {
  EUROPE_VIEW,
  arcTooltip,
  autoRotate,
  visibleArcs,
} from "../src/data/globe.ts";

test("zero and missing data have different meanings", () => {
  assert.equal(formatRate(0), "0%");
  assert.equal(formatRate(null), "No data");
  assert.equal(getColor(null), noDataColor);
  assert.equal(recyclingData.find((c) => c.code === "LI")?.recyclingRate, null);
  assert.equal(ranked.some((c) => c.code === "LI"), false);
});

test("material rates without a source value are missing, not zero", () => {
  for (const c of recyclingData) {
    const values = [c.plasticRate, c.paperRate, c.glassRate];
    if (c.code === "CH") {
      assert.deepEqual(values, [null, null, null], c.code);
      assert.equal(c.materialYear, null, c.code);
    } else {
      assert.ok(
        values.every((v) => typeof v === "number" && v > 0),
        `${c.code} should have reported material rates`,
      );
    }
  }
});

test("material years are set only with material data and never after the municipal year", () => {
  const byCode = Object.fromEntries(recyclingData.map((c) => [c.code, c]));
  assert.equal(byCode.ES.materialYear, 2024);
  assert.equal(byCode.BG.materialYear, 2022); // Oldest packaging year in the data.
  assert.equal(byCode.LI.materialYear, 2024); // No municipal rate to compare.
  assert.equal(byCode.CH.materialYear, null);
  for (const c of recyclingData) {
    if (c.plasticRate === null) {
      assert.equal(c.materialYear, null, c.code);
    }
    // Liechtenstein has no municipal rate, so its 2024 packaging year is not
    // compared with the municipal year field (2023).
    if (c.materialYear !== null && c.recyclingRate !== null) {
      assert.ok(c.materialYear <= c.year, c.code);
    }
  }
});

test("colors change at the published boundaries", () => {
  assert.deepEqual(
    [0, 10, 20, 35, 49.9, 50].map(getColor),
    ["#ff3300", "#ff8800", "#ffee00", "#88ff00", "#88ff00", "#00ff88"],
  );
});

test("countries with equal rates share a rank", () => {
  const byCode = Object.fromEntries(recyclingData.map((c) => [c.code, c]));
  assert.equal(rankOf(byCode.LI), null);
  assert.equal(rankOf(ranked[0]), 1);
  // No two countries share a rate in the current data, so use a copy of the
  // top country to check that an equal rate gets the same rank.
  const copy = { ...ranked[0], code: "ZZ" };
  assert.equal(rankOf(copy), rankOf(ranked[0]));
  for (const a of ranked) {
    for (const b of ranked) {
      const ra = rankOf(a)!;
      const rb = rankOf(b)!;
      if (a.recyclingRate > b.recyclingRate) assert.ok(ra < rb);
      if (a.recyclingRate === b.recyclingRate) assert.equal(ra, rb);
    }
  }
});

test("a shared rank is marked as tied", () => {
  const byCode = Object.fromEntries(recyclingData.map((c) => [c.code, c]));
  assert.equal(isTied(byCode.LI), false);
  // No two countries share a rate in the current data, so every country is
  // untied. The rule is checked against the number of countries per rate, so
  // this stays correct if a future refresh creates a tie.
  for (const c of ranked) {
    const sameRate = ranked.filter(
      (x) => x.recyclingRate === c.recyclingRate,
    ).length;
    assert.equal(isTied(c), sameRate > 1, c.code);
  }
});

test("bar widths stay inside the track while the printed value is kept", () => {
  assert.equal(barWidth(120.3), 100);
  assert.equal(barWidth(112), 100);
  assert.equal(barWidth(39.5), 39.5);
  assert.equal(barWidth(null), 0);
  assert.equal(formatRate(120.3), "120.3%");
});

test("each dataset link matches the values and year it backs", () => {
  for (const c of recyclingData) {
    if (c.recyclingRate !== null) {
      assert.ok(c.municipalSourceUrl?.startsWith("https://"), c.code);
    } else {
      assert.equal(c.municipalSourceUrl, null, c.code);
    }
    const hasPackaging =
      c.plasticRate !== null || c.paperRate !== null || c.glassRate !== null;
    assert.equal(c.packagingSourceUrl !== null, hasPackaging, c.code);
    if (hasPackaging) {
      assert.ok(c.packagingSourceUrl?.startsWith("https://"), c.code);
    }
  }
  // Switzerland's municipal figure comes from BAFU, not Eurostat.
  assert.match(countryByCode("CH")!.municipalSourceUrl!, /bafu\.admin\.ch/);
  assert.match(countryByCode("PT")!.municipalSourceUrl!, /env_wasmun/);
  assert.match(countryByCode("PT")!.packagingSourceUrl!, /env_waspacr/);
});

test("compare link keeps only two different known country codes", () => {
  assert.deepEqual(parseCompareParam("PT,ES"), ["PT", "ES"]);
  assert.deepEqual(parseCompareParam(" pt, es "), ["PT", "ES"]);
  assert.equal(parseCompareParam(null), null);
  assert.equal(parseCompareParam(""), null);
  assert.equal(parseCompareParam("PT"), null);
  assert.equal(parseCompareParam("PT,PT"), null);
  assert.equal(parseCompareParam("PT,XX"), null);
  assert.equal(parseCompareParam("PT,ES,DE"), null);
  assert.equal(formatCompareParam(countryByCode("PT")!, countryByCode("ES")!), "PT,ES");
});

test("difference is shown only for the same year and both rates", () => {
  const byCode = Object.fromEntries(recyclingData.map((c) => [c.code, c]));
  const sameYear = compareRates(byCode.PT, byCode.ES); // Both 2024.
  assert.equal(sameYear.reason, "same-year");
  assert.equal(sameYear.difference, 9.6); // 42.5 - 32.9.
  // 65.1 - 42.5 is 22.599999... in floating point; round once for display.
  const synthetic = { ...byCode.ES, recyclingRate: 65.1 };
  assert.equal(compareRates(synthetic, byCode.ES).difference, 22.6);
  // Use a country whose municipal year differs from Portugal's.
  const otherYear = recyclingData.find(
    (c) => c.recyclingRate !== null && c.year !== byCode.PT.year,
  )!;
  const different = compareRates(byCode.PT, otherYear);
  assert.equal(different.reason, "different-year");
  assert.equal(different.difference, null);
  const missing = compareRates(byCode.PT, byCode.LI);
  assert.equal(missing.reason, "missing-rate");
  assert.equal(missing.difference, null);
});

test("shipment arcs start hidden and the globe frames Europe", () => {
  // Arcs are off by default and on only when the switch is set.
  assert.deepEqual(visibleArcs(WasteTradeArcs, false), []);
  assert.equal(visibleArcs(WasteTradeArcs, true), WasteTradeArcs);
  // Rotation is paused while a point is hovered.
  assert.equal(autoRotate(true, false), true);
  assert.equal(autoRotate(true, true), false);
  assert.equal(autoRotate(false, false), false);
  // The initial view looks at the middle of Europe.
  assert.ok(EUROPE_VIEW.lat > 40 && EUROPE_VIEW.lat < 60);
  assert.ok(EUROPE_VIEW.lng > 0 && EUROPE_VIEW.lng < 30);
  assert.ok(EUROPE_VIEW.altitude < 2);
});

test("country keys are unique and shipment totals descend", () => {
  assert.equal(
    new Set(recyclingData.map((c) => c.code)).size,
    recyclingData.length,
  );
  assert.ok(WasteTradeArcs.length > 0);
  WasteTradeArcs.forEach((arc, i) => {
    assert.ok(arc.tonnes > 0 && arc.from !== arc.to);
    if (i) assert.ok(WasteTradeArcs[i - 1].tonnes >= arc.tonnes);
  });
});

test("arc splits include the not-allocated treatment", () => {
  for (const arc of WasteTradeArcs) {
    assert.ok(
      Number.isFinite(arc.notAllocatedTonnes) && arc.notAllocatedTonnes >= 0,
      arc.label,
    );
    const parts =
      arc.recoveryTonnes + arc.disposalTonnes + arc.notAllocatedTonnes;
    // Eurostat can round the parts by 1 t from the total.
    assert.ok(Math.abs(arc.tonnes - parts) <= 1, arc.label);
  }
  // The gap that the anomaly check found is now stored as its own part.
  const beNl = WasteTradeArcs.find((a) => a.label === "BE → NL")!;
  assert.equal(beNl.notAllocatedTonnes, 11354);
  assert.equal(
    beNl.recoveryTonnes + beNl.disposalTonnes + beNl.notAllocatedTonnes,
    beNl.tonnes,
  );
});

test("arc tooltip shows the not-allocated part only when it is above zero", () => {
  const beNl = WasteTradeArcs.find((a) => a.label === "BE → NL")!;
  const withGap = arcTooltip(beNl, "env_wasship", 2024);
  assert.match(withGap, /<b>BE → NL<\/b>: 3,389 kt/);
  assert.match(withGap, /not allocated 11,354 t/);
  assert.match(withGap, /Eurostat env_wasship, 2024/);

  const luFr = WasteTradeArcs.find((a) => a.label === "LU → FR")!;
  assert.equal(luFr.notAllocatedTonnes, 0);
  assert.doesNotMatch(arcTooltip(luFr, "env_wasship", 2024), /not allocated/);
});

test("Eurostat flags are described and breaks are listed", () => {
  assert.equal(flagText(undefined), "");
  assert.equal(flagText("be"), "break in time series, estimated");
  assert.equal(flagText("z"), 'Eurostat flag "z"');
  const year = (y: number, flags?: string) => ({
    year: y,
    recyclingRate: 1,
    totalTonnes: 1,
    flags,
  });
  // A break in the first year has no earlier year to differ from.
  assert.deepEqual(
    breakYears([year(2000, "b"), year(2001), year(2002, "be"), year(2003, "e")]),
    [2002],
  );
  // Poland's drop from 2022 to 2023 is a break, not a real fall.
  assert.ok(breakYears(countryByCode("PL")!.municipalHistory!).includes(2023));
});

test("shipment search accepts country names and codes", () => {
  const find = (q: string) => WasteTradeArcs.filter((a) => matchesFlow(a, q));
  assert.equal(find("  ").length, WasteTradeArcs.length);
  assert.ok(find("Belgium").length > 0);
  assert.deepEqual(find("belgium"), find("BE"));
  assert.deepEqual(find("United Kingdom"), find("UK"));
  // "NL" is a code, so it does not also find Finland.
  assert.ok(find("nl").every((a) => a.from === "NL" || a.to === "NL"));
  assert.equal(find("BE → NL").length, 1);
  assert.equal(find("Atlantis").length, 0);
  for (const a of WasteTradeArcs) {
    assert.notEqual(tradeCountryName(a.from), a.from);
    assert.notEqual(tradeCountryName(a.to), a.to);
  }
});

test("the flat map holds every country and shipment end", () => {
  const margin = 15; // a selected dot stays inside the frame
  const inFrame = (lat: number, lng: number) => {
    const { x, y } = project(lat, lng);
    return (
      x >= margin &&
      x <= MAP_WIDTH - margin &&
      y >= margin &&
      y <= MAP_HEIGHT - margin
    );
  };
  for (const c of recyclingData) {
    assert.ok(inFrame(c.lat, c.lng), `${c.code} is outside the map`);
    assert.ok(europeOutlines.some((o) => o.code === c.code), c.code);
  }
  for (const a of WasteTradeArcs) {
    assert.ok(inFrame(a.startLat, a.startLng), a.label);
    assert.ok(inFrame(a.endLat, a.endLng), a.label);
  }
});

test("only rates from the ranking year are ranked", () => {
  const rated = recyclingData.filter((c) => c.recyclingRate !== null);
  assert.ok(ranked.length > rated.length / 2);
  for (const c of rated) {
    if (c.year === rankingYear) assert.notEqual(rankOf(c), null, c.code);
    else assert.equal(rankOf(c), null, c.code);
  }
  const older = { ...ranked[0], year: rankingYear - 1 };
  assert.equal(rankOf(older), null);
  assert.equal(isTied(older), false);
});

test("the history line stops at breaks and missing years", () => {
  const year = (y: number, flags?: string) => ({
    year: y,
    recyclingRate: 1,
    totalTonnes: 1,
    flags,
  });
  const segments = historySegments([
    year(2000, "b"),
    year(2001),
    year(2002, "b"),
    year(2003, "e"),
    year(2006),
  ]);
  assert.deepEqual(
    segments.map((s) => s.map((h) => h.year)),
    [[2000, 2001], [2002, 2003], [2006]],
  );
});

test("source notes do not name a missing year", () => {
  for (const c of recyclingData)
    assert.doesNotMatch(c.sourceNote ?? "", /None|null|undefined/, c.code);
});
