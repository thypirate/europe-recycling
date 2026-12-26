// Shared Eurostat access for the data scripts under scripts/.
// Eurostat returns JSON-stat: values in a flat map, ordered by the dimensions.

export interface JsonStat {
  id: string[];
  size: number[];
  value: Record<string, number>;
  status?: Record<string, string>;
  updated?: string;
  dimension: Record<string, { category: { index: Record<string, number> } }>;
}

export interface Cell {
  value: number | undefined;
  status: string | undefined;
}

export class Table {
  private data: JsonStat;
  private codes: Record<string, string[]> = {};

  constructor(data: JsonStat) {
    this.data = data;
    for (const dim of data.id) {
      const index = data.dimension[dim].category.index;
      this.codes[dim] = Object.keys(index).sort((a, b) => index[a] - index[b]);
    }
  }

  get updated(): string {
    return this.data.updated ?? "";
  }

  categories(dim: string): string[] {
    return this.codes[dim] ?? [];
  }

  has(dim: string, code: string): boolean {
    return (this.codes[dim] ?? []).includes(code);
  }

  // Read one cell. A selection must name every dimension of the table.
  cell(sel: Record<string, string>): Cell {
    let pos = 0;
    for (let i = 0; i < this.data.id.length; i++) {
      const dim = this.data.id[i];
      const code = sel[dim];
      const idx =
        code === undefined
          ? undefined
          : this.data.dimension[dim].category.index[code];
      if (idx === undefined) return { value: undefined, status: undefined };
      pos = pos * this.data.size[i] + idx;
    }
    const key = String(pos);
    return { value: this.data.value[key], status: this.data.status?.[key] };
  }
}

const API =
  "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data";

export async function fetchTable(
  dataset: string,
  params: [string, string][],
): Promise<Table> {
  const url = new URL(`${API}/${dataset}`);
  url.searchParams.set("format", "JSON");
  url.searchParams.set("lang", "EN");
  for (const [key, value] of params) url.searchParams.append(key, value);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${dataset}: HTTP ${res.status} from Eurostat`);
  return new Table((await res.json()) as JsonStat);
}

export const MUNICIPAL = {
  dataset: "env_wasmun",
  unit: "THS_T",
  url: "https://ec.europa.eu/eurostat/databrowser/view/env_wasmun/default/table?lang=en",
} as const;

export const PACKAGING = {
  dataset: "env_waspacr",
  unit: "RT_TGT2025",
  url: "https://ec.europa.eu/eurostat/databrowser/view/env_waspacr/default/table?lang=en",
} as const;

export const TRADE = {
  dataset: "env_wasship",
  unit: "T",
} as const;

export interface MunicipalYear {
  year: number;
  recyclingRate: number; // RCY / GEN * 100, one decimal
  totalTonnes: number; // GEN, thousand tonnes
  flags?: string; // Eurostat status letters of GEN and RCY, e.g. "b" or "be"
}

// Merge Eurostat status flags into one string of sorted, unique letters.
export function mergeFlags(...statuses: (string | undefined)[]): string {
  return [...new Set(statuses.join(""))].sort().join("");
}

export interface MunicipalValues {
  year: number;
  recyclingRate: number; // RCY / GEN * 100, one decimal
  totalTonnes: number; // GEN, thousand tonnes
  history: MunicipalYear[]; // every year with both GEN and RCY
}

// The latest year with both a generated amount and a recycled amount.
export function deriveMunicipal(
  table: Table,
  code: string,
): MunicipalValues | null {
  if (!table.has("geo", code)) return null;
  const years = table
    .categories("time")
    .map(Number)
    .sort((a, b) => a - b);
  const history: MunicipalYear[] = [];
  // A break in a year that is skipped below still separates the years around
  // it, so it moves to the next year that is kept.
  let skippedBreak = "";
  for (const year of years) {
    const base = {
      freq: "A",
      unit: MUNICIPAL.unit,
      geo: code,
      time: String(year),
    };
    const gen = table.cell({ ...base, wst_oper: "GEN" });
    const rcy = table.cell({ ...base, wst_oper: "RCY" });
    const flags = mergeFlags(gen.status, rcy.status, skippedBreak);
    if (gen.value === undefined || gen.value <= 0 || rcy.value === undefined) {
      if (flags.includes("b")) skippedBreak = "b";
      continue;
    }
    skippedBreak = "";
    history.push({
      year,
      recyclingRate: Math.round((rcy.value / gen.value) * 1000) / 10,
      totalTonnes: gen.value,
      ...(flags ? { flags } : {}),
    });
  }
  if (history.length === 0) return null;
  const latest = history[history.length - 1];
  return {
    year: latest.year,
    recyclingRate: latest.recyclingRate,
    totalTonnes: latest.totalTonnes,
    history,
  };
}

export interface PackagingValues {
  year: number;
  plasticRate: number | null;
  paperRate: number | null;
  glassRate: number | null;
}

export const PACKAGING_WASTES = {
  plasticRate: "W150102",
  paperRate: "W150101",
  glassRate: "W150107",
} as const;

// The latest year with at least one of plastic, paper or glass packaging.
export function derivePackaging(
  table: Table,
  code: string,
): PackagingValues | null {
  if (!table.has("geo", code)) return null;
  const years = table
    .categories("time")
    .map(Number)
    .sort((a, b) => a - b);
  let out: PackagingValues | null = null;
  for (const year of years) {
    const rate = (waste: string) =>
      table.cell({
        freq: "A",
        waste,
        unit: PACKAGING.unit,
        geo: code,
        time: String(year),
      }).value ?? null;
    const plasticRate = rate(PACKAGING_WASTES.plasticRate);
    const paperRate = rate(PACKAGING_WASTES.paperRate);
    const glassRate = rate(PACKAGING_WASTES.glassRate);
    if (plasticRate === null && paperRate === null && glassRate === null)
      continue;
    out = { year, plasticRate, paperRate, glassRate };
  }
  return out;
}

export interface FetchResult<T> {
  table: Table;
  values: Map<string, T | null>;
}

export async function fetchMunicipal(
  codes: string[],
): Promise<FetchResult<MunicipalValues>> {
  const params: [string, string][] = [
    ["unit", MUNICIPAL.unit],
    ["wst_oper", "GEN"],
    ["wst_oper", "RCY"],
  ];
  for (const code of codes) params.push(["geo", code]);
  const table = await fetchTable(MUNICIPAL.dataset, params);
  const values = new Map(
    codes.map((code) => [code, deriveMunicipal(table, code)]),
  );
  return { table, values };
}

export async function fetchPackaging(
  codes: string[],
): Promise<FetchResult<PackagingValues>> {
  const params: [string, string][] = [["unit", PACKAGING.unit]];
  for (const waste of Object.values(PACKAGING_WASTES))
    params.push(["waste", waste]);
  for (const code of codes) params.push(["geo", code]);
  const table = await fetchTable(PACKAGING.dataset, params);
  const values = new Map(
    codes.map((code) => [code, derivePackaging(table, code)]),
  );
  return { table, values };
}

export interface TradeFlow {
  tonnes: number;
  recoveryTonnes: number;
  disposalTonnes: number;
  notAllocatedTonnes: number;
}

export function tradeKey(from: string, to: string): string {
  return `${from}→${to}`;
}

// Export flows as reported by the exporting country, for the stored pairs.
export async function fetchTradeFlows(
  year: number,
  pairs: { from: string; to: string }[],
): Promise<Map<string, TradeFlow>> {
  const params: [string, string][] = [
    ["time", String(year)],
    ["stk_flow", "EXP"],
    ["hazard", "HAZ_NHAZ"],
    ["unit", TRADE.unit],
    ["wst_oper", "TRT"],
    ["wst_oper", "RCV"],
    ["wst_oper", "DSP"],
    ["wst_oper", "TRT_NAL"],
  ];
  for (const from of [...new Set(pairs.map((p) => p.from))])
    params.push(["geo", from]);
  for (const to of [...new Set(pairs.map((p) => p.to))])
    params.push(["partner", to]);
  const table = await fetchTable(TRADE.dataset, params);
  const out = new Map<string, TradeFlow>();
  for (const { from, to } of pairs) {
    // An empty cell counts as 0, as in scripts/fetch-waste-trade.ts.
    const cell = (op: string) =>
      table.cell({
        freq: "A",
        stk_flow: "EXP",
        partner: to,
        hazard: "HAZ_NHAZ",
        wst_oper: op,
        unit: TRADE.unit,
        geo: from,
        time: String(year),
      }).value ?? 0;
    out.set(tradeKey(from, to), {
      tonnes: cell("TRT"),
      recoveryTonnes: cell("RCV"),
      disposalTonnes: cell("DSP"),
      notAllocatedTonnes: cell("TRT_NAL"),
    });
  }
  return out;
}
