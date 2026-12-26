// Read and update the country rows of src/data/recycling.ts. Only the fields
// passed to the helpers change; helper code, comments and formatting stay.

import { readFileSync, writeFileSync } from "node:fs";

export const RECYCLING_FILE = new URL(
  "../../src/data/recycling.ts",
  import.meta.url,
);

// A country row starts with two spaces and an opening brace and ends with two
// spaces and "},". Field order inside the row does not matter.
const BLOCK = /\n {2}\{\n[\s\S]*?\n {2}\},/g;
// Notes are written on one line or on the line after the field name. The
// leading \s* matches both forms and keeps the layout when the note is set.
const NOTE = /(sourceNote:\s*")((?:[^"\\]|\\.)*)(")/;

export interface CountryBlock {
  code: string;
  text: string;
}

export function readRecyclingSource(): string {
  return readFileSync(RECYCLING_FILE, "utf8");
}

export function writeRecyclingSource(text: string): void {
  writeFileSync(RECYCLING_FILE, text);
}

function blockCode(text: string): string {
  const m = text.match(/^[ \t]*code:[ \t]*"([A-Z]{2})",[ \t]*$/m);
  if (!m) throw new Error("recycling.ts: country row has no two-letter code");
  return m[1];
}

export function listBlocks(source: string): CountryBlock[] {
  return [...source.matchAll(BLOCK)].map((m) => ({
    code: blockCode(m[0]),
    text: m[0],
  }));
}

export function updateBlocks(
  source: string,
  update: (block: CountryBlock) => string,
): string {
  return source.replace(BLOCK, (text: string) =>
    update({ code: blockCode(text), text }),
  );
}

export function readField(block: string, field: string): string | null {
  const m = block.match(new RegExp(`^[ \\t]*${field}:[ \\t]*(.+),[ \\t]*$`, "m"));
  return m ? m[1].trim() : null;
}

export function setField(
  block: string,
  field: string,
  value: string,
): string {
  const re = new RegExp(`^([ \\t]*${field}:[ \\t]*).*,[ \\t]*$`, "m");
  if (!re.test(block)) throw new Error(`recycling.ts: field "${field}" not found`);
  return block.replace(re, (_m: string, lead: string) => `${lead}${value},`);
}

export function setNumberOrNull(
  block: string,
  field: string,
  value: number | null,
): string {
  return setField(block, field, value === null ? "null" : String(value));
}

export function readNote(block: string): string | null {
  const m = block.match(NOTE);
  return m ? m[2] : null;
}

export function setNote(block: string, note: string): string {
  if (!NOTE.test(block)) throw new Error("recycling.ts: sourceNote not found");
  return block.replace(
    NOTE,
    (_m: string, lead: string, _old: string, end: string) =>
      `${lead}${note}${end}`,
  );
}
