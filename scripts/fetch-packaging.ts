// Rebuild the packaging fields of src/data/recycling.ts from Eurostat
// env_waspacr ("Packaging waste by waste management operations and waste
// category"), unit RT_TGT2025 (rate for the 2025 target and onwards).
//
//   npx tsx scripts/fetch-packaging.ts            # write the new values
//   npx tsx scripts/fetch-packaging.ts --check    # report differences, write nothing
//
// For every country the script takes the latest year with at least one of
// paper and cardboard (W150101), plastic (W150102) or glass (W150107)
// packaging. A material without a value in that year is null. A country with
// no value in any year has null rates, a null materialYear and no packaging
// link.

import { fetchPackaging, PACKAGING } from "./lib/eurostat.ts";
import {
  listBlocks,
  readField,
  readNote,
  readRecyclingSource,
  setField,
  setNote,
  setNumberOrNull,
  updateBlocks,
  writeRecyclingSource,
} from "./lib/recyclingFile.ts";

const NO_DATA_NOTE = "Packaging rates: no data reported.";

const check = process.argv.includes("--check");
const source = readRecyclingSource();
const codes = listBlocks(source).map((b) => b.code);

const { table, values } = await fetchPackaging(codes);
const lines: string[] = [];
let touched = 0;

const updated = updateBlocks(source, ({ code, text }) => {
  const next = values.get(code) ?? null;
  const before = text;
  let block = text;
  if (next === null) {
    block = setNumberOrNull(block, "plasticRate", null);
    block = setNumberOrNull(block, "paperRate", null);
    block = setNumberOrNull(block, "glassRate", null);
    block = setNumberOrNull(block, "materialYear", null);
    block = setField(block, "packagingSourceUrl", "null");
    const note = readNote(block);
    if (
      note !== null &&
      note !== NO_DATA_NOTE &&
      note.includes("env_waspacr")
    ) {
      block = setNote(block, NO_DATA_NOTE);
    }
  } else {
    block = setNumberOrNull(block, "plasticRate", next.plasticRate);
    block = setNumberOrNull(block, "paperRate", next.paperRate);
    block = setNumberOrNull(block, "glassRate", next.glassRate);
    block = setNumberOrNull(block, "materialYear", next.year);
    block = setField(block, "packagingSourceUrl", "EUROSTAT_PKG");
    const note = readNote(block);
    if (note === NO_DATA_NOTE) {
      const munYear = readField(block, "year");
      block = setNote(
        block,
        `recyclingRate/totalTonnes: env_wasmun ${munYear}. Material rates: env_waspacr ${next.year}.`,
      );
    } else if (note !== null && /env_waspacr \d{4}/.test(note)) {
      block = setNote(
        block,
        note.replace(/env_waspacr \d{4}/, `env_waspacr ${next.year}`),
      );
    }
  }
  if (block !== before) {
    touched++;
    for (const field of [
      "materialYear",
      "plasticRate",
      "paperRate",
      "glassRate",
      "packagingSourceUrl",
    ]) {
      const old = readField(before, field);
      const now = readField(block, field);
      if (old !== now) lines.push(`${code} ${field}: ${old} -> ${now}`);
    }
  }
  return block;
});

for (const line of lines) console.log(line);
if (touched === 0) {
  console.log(
    `recycling.ts already matches ${PACKAGING.dataset} (table updated ${table.updated})`,
  );
} else if (check) {
  console.log(
    `${touched} countries differ from ${PACKAGING.dataset}; run without --check to write them.`,
  );
  process.exitCode = 1;
} else {
  writeRecyclingSource(updated);
  console.log(
    `updated ${touched} countries in recycling.ts from ${PACKAGING.dataset} (table updated ${table.updated})`,
  );
}
