import { test } from "vitest";
import assert from "node:assert/strict";
import {
  Table,
  deriveMunicipal,
  derivePackaging,
  type JsonStat,
} from "../scripts/lib/eurostat.ts";
import {
  listBlocks,
  readField,
  setField,
  readNote,
  setNote,
  setNumberOrNull,
  updateBlocks,
} from "../scripts/lib/recyclingFile.ts";

// Build a small JSON-stat table. Dimension order and sizes matter: values are
// flat in that order, like the Eurostat API.
function makeTable(
  dims: Record<string, string[]>,
  value: Record<string, number>,
  status: Record<string, string> = {},
): Table {
  const id = Object.keys(dims);
  return new Table({
    id,
    size: id.map((k) => dims[k].length),
    value,
    status,
    dimension: Object.fromEntries(
      id.map((k) => [
        k,
        {
          category: {
            index: Object.fromEntries(dims[k].map((c, i) => [c, i])),
          },
        },
      ]),
    ),
  } as JsonStat);
}

test("municipal values use the latest year and robust rate rounding", () => {
  // Dimensions: freq, wst_oper (GEN, RCY), unit, geo, time (2022..2024).
  const table = makeTable(
    {
      freq: ["A"],
      wst_oper: ["GEN", "RCY"],
      unit: ["THS_T"],
      geo: ["XX"],
      time: ["2022", "2023", "2024"],
    },
    {
      "0": 100, // 2022 GEN
      "1": 200, // 2023 GEN
      "2": 300, // 2024 GEN
      "3": 50, // 2022 RCY
      "4": 71, // 2023 RCY
      "5": 100, // 2024 RCY
    },
  );
  assert.deepEqual(deriveMunicipal(table, "XX"), {
    year: 2024,
    recyclingRate: 33.3,
    totalTonnes: 300,
    history: [
      { year: 2022, recyclingRate: 50, totalTonnes: 100 },
      { year: 2023, recyclingRate: 35.5, totalTonnes: 200 },
      { year: 2024, recyclingRate: 33.3, totalTonnes: 300 },
    ],
  });
  assert.equal(deriveMunicipal(table, "YY"), null);
});

test("municipal years with only one part are skipped", () => {
  // 2024 has GEN but no RCY, so the latest complete year is 2023.
  const table = makeTable(
    {
      freq: ["A"],
      wst_oper: ["GEN", "RCY"],
      unit: ["THS_T"],
      geo: ["XX"],
      time: ["2023", "2024"],
    },
    { "0": 200, "1": 300, "2": 50 },
  );
  assert.deepEqual(deriveMunicipal(table, "XX"), {
    year: 2023,
    recyclingRate: 25,
    totalTonnes: 200,
    history: [{ year: 2023, recyclingRate: 25, totalTonnes: 200 }],
  });
  // A real zero recycling amount is kept.
  const zero = makeTable(
    {
      freq: ["A"],
      wst_oper: ["GEN", "RCY"],
      unit: ["THS_T"],
      geo: ["XX"],
      time: ["2024"],
    },
    { "0": 300, "1": 0 },
  );
  assert.deepEqual(deriveMunicipal(zero, "XX"), {
    year: 2024,
    recyclingRate: 0,
    totalTonnes: 300,
    history: [{ year: 2024, recyclingRate: 0, totalTonnes: 300 }],
  });
});

test("packaging values take the latest year and null out missing materials", () => {
  // Dimensions: freq, waste (plastic, paper, glass), unit, geo, time (2022, 2023).
  const table = makeTable(
    {
      freq: ["A"],
      waste: ["W150102", "W150101", "W150107"],
      unit: ["RT_TGT2025"],
      geo: ["XX"],
      time: ["2022", "2023"],
    },
    {
      "0": 40, // 2022 plastic
      "1": 45, // 2023 plastic
      "2": 80, // 2022 paper, none in 2023
      "4": 70, // 2022 glass
      "5": 75, // 2023 glass
    },
  );
  assert.deepEqual(derivePackaging(table, "XX"), {
    year: 2023,
    plasticRate: 45,
    paperRate: null,
    glassRate: 75,
  });
  assert.equal(derivePackaging(table, "YY"), null);
});

test("recycling file helpers change only the named fields", () => {
  const source = [
    "export const recyclingData = [",
    "  {",
    '    country: "Testland",',
    '    code: "TL",',
    "    recyclingRate: 12.1,",
    "    totalTonnes: 34,",
    "    sourceNote:",
    '      "recyclingRate/totalTonnes: env_wasmun 2023. Material rates: env_waspacr 2023.",',
    "  },",
    "  {",
    '    country: "Otherland",',
    '    code: "OL",',
    "    recyclingRate: null,",
    "    totalTonnes: null,",
    '    sourceNote: "Packaging rates: no data reported.",',
    "  },",
    "];",
  ].join("\n");

  const blocks = listBlocks(source);
  assert.equal(blocks.length, 2);
  assert.equal(blocks[0].code, "TL");
  assert.equal(readField(blocks[0].text, "recyclingRate"), "12.1");
  assert.match(readNote(blocks[0].text) ?? "", /env_wasmun 2023/);
  assert.equal(
    readNote(blocks[1].text),
    "Packaging rates: no data reported.",
  );

  const next = updateBlocks(source, ({ code, text }) => {
    if (code === "OL") {
      return setNote(text, "Material rates: env_waspacr 2024.");
    }
    let block = setNumberOrNull(text, "recyclingRate", null);
    block = setField(block, "totalTonnes", "35");
    const note = readNote(block) ?? "";
    return setNote(block, note.replace("env_waspacr 2023", "env_waspacr 2024"));
  });
  assert.match(next, /recyclingRate: null,/);
  assert.match(next, /totalTonnes: 35,/);
  assert.match(next, /env_waspacr 2024/);
  assert.match(next, /country: "Testland",/);
  assert.match(next, /sourceNote: "Material rates: env_waspacr 2024\.",/);
  assert.match(next, /export const recyclingData = \[/);
  assert.doesNotMatch(next, /recyclingRate: 12\.1/);

  // Field order inside a row does not matter.
  const reordered = source.replace(
    '    country: "Otherland",\n    code: "OL",',
    '    code: "OL",\n    country: "Otherland",',
  );
  assert.deepEqual(
    listBlocks(reordered).map((b) => b.code),
    ["TL", "OL"],
  );
});

test("municipal history keeps Eurostat flags, also across a skipped year", () => {
  const table = makeTable(
    {
      freq: ["A"],
      wst_oper: ["GEN", "RCY"],
      unit: ["THS_T"],
      geo: ["XX"],
      time: ["2021", "2022", "2023", "2024"],
    },
    // 2022 has GEN but no RCY, so it is skipped.
    { "0": 100, "1": 100, "2": 100, "3": 100, "4": 10, "6": 30, "7": 40 },
    { "1": "b", "3": "e", "7": "be" },
  );
  assert.deepEqual(
    deriveMunicipal(table, "XX")?.history.map((h) => [h.year, h.flags]),
    [
      [2021, undefined],
      [2023, "b"], // carried over from 2022
      [2024, "be"],
    ],
  );
});
