// Rebuild the municipal waste fields of src/data/recycling.ts from Eurostat
// env_wasmun ("Generation of municipal waste by waste management operations").
//
//   npx tsx scripts/fetch-recycling.ts            # write the new values
//   npx tsx scripts/fetch-recycling.ts --check    # report differences, write nothing
//
// The script stops with an error when a linked country has no data in
// env_wasmun, so a missing row is not cleared without a clear message.
//
// For every row linked to Eurostat, the script takes the latest year with both
// a generated amount (GEN) and a recycled amount (RCY), in thousand tonnes:
//
//   totalTonnes   = GEN
//   recyclingRate = RCY / GEN * 100, rounded to one decimal
//   year          = that year
//
// municipalHistory holds every such year, with the Eurostat status flags (for
// example "b" for a break in time series) when a year has any.
//
// Rows with another source (Switzerland, BAFU PDF) or no municipal data
// (Liechtenstein) are left as they are.

import {
  fetchMunicipal,
  MUNICIPAL,
  type MunicipalYear,
} from "./lib/eurostat.ts";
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

function setMunicipalHistory(
  block: string,
  history: MunicipalYear[],
): string {
  const literal = JSON.stringify(history);
  const re = /^[ \t]*municipalHistory:[ \t]*\[[\s\S]*?\],[ \t]*$/m;
  if (re.test(block))
    return block.replace(re, `    municipalHistory: ${literal},`);
  const yearRe = /^([ \t]*year:[ \t]*[^,\n]*,)[ \t]*$/m;
  if (!yearRe.test(block))
    throw new Error("recycling.ts: year field not found");
  return block.replace(yearRe, `$1\n    municipalHistory: ${literal},`);
}

const check = process.argv.includes("--check");
const source = readRecyclingSource();
const codes = new Set(
  listBlocks(source)
    .filter((b) => readField(b.text, "municipalSourceUrl") === "EUROSTAT_MUN")
    .map((b) => b.code),
);
if (codes.size === 0)
  throw new Error("recycling.ts: no country links to Eurostat env_wasmun");

const { table, values } = await fetchMunicipal([...codes]);
const lines: string[] = [];
let touched = 0;

const updated = updateBlocks(source, ({ code, text }) => {
  if (!codes.has(code)) return text;
  const next = values.get(code) ?? null;
  if (next === null)
    throw new Error(`env_wasmun has no municipal data for ${code}`);
  let block = setNumberOrNull(text, "recyclingRate", next.recyclingRate);
  block = setNumberOrNull(block, "totalTonnes", next.totalTonnes);
  block = setNumberOrNull(block, "year", next.year);
  block = setMunicipalHistory(block, next.history);
  block = setField(block, "municipalSourceUrl", "EUROSTAT_MUN");
  const note = readNote(block);
  if (note !== null && /env_wasmun \d{4}/.test(note)) {
    block = setNote(
      block,
      note.replace(/env_wasmun \d{4}/, `env_wasmun ${next.year}`),
    );
  }
  if (block !== text) {
    touched++;
    for (const field of ["year", "recyclingRate", "totalTonnes"]) {
      const old = readField(text, field);
      const now = readField(block, field);
      if (old !== now) lines.push(`${code} ${field}: ${old} -> ${now}`);
    }
  }
  return block;
});

for (const line of lines) console.log(line);
if (touched === 0) {
  console.log(
    `recycling.ts already matches ${MUNICIPAL.dataset} (table updated ${table.updated})`,
  );
} else if (check) {
  console.log(
    `${touched} countries differ from ${MUNICIPAL.dataset}; run without --check to write them.`,
  );
  process.exitCode = 1;
} else {
  writeRecyclingSource(updated);
  console.log(
    `updated ${touched} countries in recycling.ts from ${MUNICIPAL.dataset} (table updated ${table.updated})`,
  );
}
