import { countryByCode } from "./recycling.ts";
import type { GlobeArc } from "./wasteTrade.ts";

// Trade partners that have no row in recycling.ts.
const EXTRA_NAMES: Record<string, string> = { UK: "United Kingdom" };

export function tradeCountryName(code: string): string {
  return countryByCode(code)?.country ?? EXTRA_NAMES[code] ?? code;
}

// True when a flow matches the search text: a country name or part of one, a
// country code, or the flow label ("BE → NL").
export function matchesFlow(arc: GlobeArc, query: string): boolean {
  const text = query.trim().toLowerCase();
  if (!text) return true;
  const codes = [arc.from, arc.to].map((c) => c.toLowerCase());
  // A known code matches only that country. Otherwise "NL" would also find
  // Finland and "DE" would also find Sweden.
  if (tradeCountryName(text.toUpperCase()) !== text.toUpperCase())
    return codes.includes(text);
  return (
    arc.label.toLowerCase().includes(text) ||
    [arc.from, arc.to].some((c) =>
      tradeCountryName(c).toLowerCase().includes(text),
    )
  );
}
