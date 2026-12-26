import test from "node:test";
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
  recyclingData,
  noDataColor,
} from "../src/data/recycling.ts";
import { WasteTradeArcs } from "../src/data/wasteTrade.ts";

test("zero and missing data have different meanings", () => {
  assert.equal(formatRate(0), "0%");
  assert.equal(formatRate(null), "No data");
  assert.equal(getColor(null), noDataColor);
  assert.equal(recyclingData.find((c) => c.code === "LI")?.recyclingRate, null);
  assert.equal(ranked.some((c) => c.code === "LI"), false);
  assert.equal(ranked.length, 30); // Update when coverage changes.
});

test("material rates without a source value are missing, not zero", () => {
  const codes = ["BE", "CZ", "BG", "CH"];
  for (const c of recyclingData) {
    const values = [c.plasticRate, c.paperRate, c.glassRate];
    if (codes.includes(c.code)) {
      assert.deepEqual(values, [null, null, null], c.code);
      assert.ok(c.sourceNote, c.code);
    } else {
      assert.ok(
        values.every((v) => typeof v === "number" && v > 0),
        `${c.code} should have reported material rates`,
      );
    }
  }
});

test("material years come from the source notes and are never after the municipal year", () => {
  const byCode = Object.fromEntries(recyclingData.map((c) => [c.code, c]));
  assert.equal(byCode.ES.materialYear, 2023);
  assert.equal(byCode.PL.materialYear, 2022);
  assert.equal(byCode.LI.materialYear, 2023);
  assert.equal(byCode.PT.materialYear, null); // Note gives no material year.
  for (const c of recyclingData) {
    if (c.materialYear !== null) {
      assert.ok(c.materialYear <= c.year, c.code);
    }
    if (c.plasticRate === null) {
      assert.equal(c.materialYear, null, c.code);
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
  assert.equal(rankOf(byCode.NL), rankOf(byCode.LU)); // Both 57.0%.
  assert.equal(rankOf(byCode.PT), rankOf(byCode.MT)); // Both 25.7%.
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
  assert.equal(isTied(byCode.NL), true); // 57.0% with Luxembourg.
  assert.equal(isTied(byCode.LU), true);
  assert.equal(isTied(byCode.PT), true); // 25.7% with Malta.
  assert.equal(isTied(byCode.MT), true);
  assert.equal(isTied(byCode.DE), false);
  assert.equal(isTied(byCode.LI), false);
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
  assert.equal(sameYear.difference, 16.8);
  // 65.1 - 42.5 is 22.599999... in floating point; round once for display.
  assert.equal(compareRates(byCode.DE, byCode.ES).difference, 22.6);
  const otherYear = compareRates(byCode.PT, byCode.IT); // 2024 vs 2023.
  assert.equal(otherYear.reason, "different-year");
  assert.equal(otherYear.difference, null);
  const missing = compareRates(byCode.PT, byCode.LI);
  assert.equal(missing.reason, "missing-rate");
  assert.equal(missing.difference, null);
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
