export interface CountryRecycling {
  country: string;
  code: string;
  lat: number;
  lng: number;
  recyclingRate: number | null; // percentage of municipal waste recycled/composted; null when unavailable
  totalTonnes: number | null; // thousand tonnes of municipal waste generated per year; null when unavailable
  plasticRate: number | null; // % of plastic waste recycled; null when unavailable
  paperRate: number | null; // % of paper/cardboard recycled; null when unavailable
  glassRate: number | null; // % of glass recycled; null when unavailable
  year: number; // reference year for municipal waste data
  materialYear: number | null; // packaging data year; null when the note is silent or unavailable
  municipalSourceUrl: string | null; // dataset for municipal rate and generation; null when unavailable
  packagingSourceUrl: string | null; // dataset for material rates; null when unavailable
  sourceNote?: string; // methodology caveat
}

const EUROSTAT_MUN =
  "https://ec.europa.eu/eurostat/databrowser/view/env_wasmun/default/table?lang=en";
const EUROSTAT_PKG =
  "https://ec.europa.eu/eurostat/databrowser/view/env_waspacr/default/table?lang=en";
const BAFU_WASTE_2023 =
  "https://www.bafu.admin.ch/dam/en/sd-web/ckykEi0fj6G1/abfallmengen_und_recycling_2023_im_ueberblick.pdf";

export const recyclingData: CountryRecycling[] = [
  {
    country: "Germany",
    code: "DE",
    lat: 51.16,
    lng: 10.45,
    recyclingRate: 65.1,
    totalTonnes: 52471,
    plasticRate: 51.3,
    paperRate: 86.6,
    glassRate: 80.6,
    year: 2024,
    materialYear: null,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "Includes composting & digestion. Germany's Duales System underpins high rates.",
  },
  {
    country: "France",
    code: "FR",
    lat: 46.23,
    lng: 2.21,
    recyclingRate: 47.0,
    totalTonnes: 36313,
    plasticRate: 25.7,
    paperRate: 94.8,
    glassRate: 83.7,
    year: 2024,
    materialYear: null,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "France has a legal target of 65% by 2025; currently behind schedule.",
  },
  {
    country: "Italy",
    code: "IT",
    lat: 41.87,
    lng: 12.57,
    recyclingRate: 64.1,
    totalTonnes: 28840,
    plasticRate: 49.0,
    paperRate: 92.6,
    glassRate: 77.4,
    year: 2023,
    materialYear: 2023,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2023. Material rates: env_waspacr 2023.",
  },
  {
    country: "Spain",
    code: "ES",
    lat: 40.46,
    lng: -3.75,
    recyclingRate: 42.5,
    totalTonnes: 22292,
    plasticRate: 46.2,
    paperRate: 79.2,
    glassRate: 69.8,
    year: 2024,
    materialYear: 2023,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2023.",
  },
  {
    country: "Poland",
    code: "PL",
    lat: 51.92,
    lng: 19.15,
    recyclingRate: 48.0,
    totalTonnes: 14158,
    plasticRate: 46.3,
    paperRate: 92.9,
    glassRate: 69.7,
    year: 2024,
    materialYear: 2022,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2022.",
  },
  {
    country: "Netherlands",
    code: "NL",
    lat: 52.13,
    lng: 5.29,
    recyclingRate: 57.0,
    totalTonnes: 8504,
    plasticRate: 49.1,
    paperRate: 89.4,
    glassRate: 80.6,
    year: 2024,
    materialYear: 2023,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2023.",
  },
  {
    country: "Belgium",
    code: "BE",
    lat: 50.5,
    lng: 4.47,
    recyclingRate: 56.2,
    totalTonnes: 8295,
    plasticRate: null,
    paperRate: null,
    glassRate: null,
    year: 2024,
    materialYear: null,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: null,
    sourceNote: "Packaging rates: no data reported.",
  },
  {
    country: "Greece",
    code: "EL",
    lat: 39.07,
    lng: 21.82,
    recyclingRate: 17.7,
    totalTonnes: 5440,
    plasticRate: 32.7,
    paperRate: 76.7,
    glassRate: 25.9,
    year: 2023,
    materialYear: null,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "Landfill still dominates; among the lowest recycling rates in the EU.",
  },
  {
    country: "Czechia",
    code: "CZ",
    lat: 49.82,
    lng: 15.47,
    recyclingRate: 43.4,
    totalTonnes: 5840,
    plasticRate: null,
    paperRate: null,
    glassRate: null,
    year: 2023,
    materialYear: null,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: null,
    sourceNote: "Packaging rates: no data reported.",
  },
  {
    country: "Portugal",
    code: "PT",
    lat: 39.4,
    lng: -8.22,
    recyclingRate: 25.7,
    totalTonnes: 5550,
    plasticRate: 39.5,
    paperRate: 62.8,
    glassRate: 55.9,
    year: 2024,
    materialYear: null,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "Recycling rate from env_wasmun (municipal waste); packaging rates from env_waspacr.",
  },
  {
    country: "Sweden",
    code: "SE",
    lat: 60.13,
    lng: 18.64,
    recyclingRate: 46.7,
    totalTonnes: 4513,
    plasticRate: 28.6,
    paperRate: 80.9,
    glassRate: 84.7,
    year: 2024,
    materialYear: null,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "Sweden incinerates ~50% for energy; recycling rate reflects material recovery only.",
  },
  {
    country: "Hungary",
    code: "HU",
    lat: 47.16,
    lng: 19.5,
    recyclingRate: 33.5,
    totalTonnes: 3957,
    plasticRate: 27.6,
    paperRate: 67.8,
    glassRate: 29.8,
    year: 2024,
    materialYear: 2022,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2022.",
  },
  {
    country: "Austria",
    code: "AT",
    lat: 47.51,
    lng: 14.55,
    recyclingRate: 62.8,
    totalTonnes: 7142,
    plasticRate: 26.9,
    paperRate: 79.6,
    glassRate: 79.3,
    year: 2023,
    materialYear: 2023,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2023. Material rates: env_waspacr 2023.",
  },
  {
    country: "Bulgaria",
    code: "BG",
    lat: 42.73,
    lng: 25.49,
    recyclingRate: 52.5,
    totalTonnes: 3156,
    plasticRate: null,
    paperRate: null,
    glassRate: null,
    year: 2023,
    materialYear: null,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: null,
    sourceNote: "Packaging rates: no data reported.",
  },
  {
    country: "Denmark",
    code: "DK",
    lat: 56.26,
    lng: 9.5,
    recyclingRate: 47.0,
    totalTonnes: 4511,
    plasticRate: 27.8,
    paperRate: 71.8,
    glassRate: 68.9,
    year: 2024,
    materialYear: 2023,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2023.",
  },
  {
    country: "Finland",
    code: "FI",
    lat: 61.92,
    lng: 25.75,
    recyclingRate: 47.1,
    totalTonnes: 2570,
    plasticRate: 29.3,
    paperRate: 96.2,
    glassRate: 91.7,
    year: 2024,
    materialYear: 2023,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2023.",
  },
  {
    country: "Slovakia",
    code: "SK",
    lat: 48.67,
    lng: 19.7,
    recyclingRate: 54.7,
    totalTonnes: 2649,
    plasticRate: 54.1,
    paperRate: 81.6,
    glassRate: 77.3,
    year: 2024,
    materialYear: 2023,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2023.",
  },
  {
    country: "Norway",
    code: "NO",
    lat: 60.47,
    lng: 8.47,
    recyclingRate: 50.1,
    totalTonnes: 3992,
    plasticRate: 30.2,
    paperRate: 85.1,
    glassRate: 80.4,
    year: 2024,
    materialYear: 2023,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2023.",
  },
  {
    country: "Ireland",
    code: "IE",
    lat: 53.41,
    lng: -8.24,
    recyclingRate: 43.1,
    totalTonnes: 3135,
    plasticRate: 29.6,
    paperRate: 75.7,
    glassRate: 83.3,
    year: 2023,
    materialYear: 2023,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2023. Material rates: env_waspacr 2023.",
  },
  {
    country: "Croatia",
    code: "HR",
    lat: 45.1,
    lng: 15.2,
    recyclingRate: 47.5,
    totalTonnes: 1879,
    plasticRate: 34.9,
    paperRate: 64.6,
    glassRate: 62.5,
    year: 2024,
    materialYear: 2022,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2022.",
  },
  {
    country: "Lithuania",
    code: "LT",
    lat: 55.17,
    lng: 23.88,
    recyclingRate: 55.7,
    totalTonnes: 1333,
    plasticRate: 42.9,
    paperRate: 83.4,
    glassRate: 74.8,
    year: 2024,
    materialYear: 2023,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2023.",
  },
  {
    country: "Slovenia",
    code: "SI",
    lat: 46.15,
    lng: 14.99,
    recyclingRate: 71.6,
    totalTonnes: 1118,
    plasticRate: 51.5,
    paperRate: 82.2,
    glassRate: 112.0,
    year: 2024,
    materialYear: 2023,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2023.",
  },
  {
    country: "Latvia",
    code: "LV",
    lat: 56.88,
    lng: 24.6,
    recyclingRate: 62.6,
    totalTonnes: 863,
    plasticRate: 59.2,
    paperRate: 74.9,
    glassRate: 69.3,
    year: 2024,
    materialYear: 2023,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2023.",
  },
  {
    country: "Estonia",
    code: "EE",
    lat: 58.6,
    lng: 25.01,
    recyclingRate: 44.9,
    totalTonnes: 514,
    plasticRate: 42.4,
    paperRate: 90.6,
    glassRate: 68.0,
    year: 2024,
    materialYear: 2023,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2023.",
  },
  {
    country: "Cyprus",
    code: "CY",
    lat: 35.13,
    lng: 33.43,
    recyclingRate: 31.2,
    totalTonnes: 669,
    plasticRate: 49.0,
    paperRate: 91.8,
    glassRate: 39.4,
    year: 2024,
    materialYear: 2023,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2023.",
  },
  {
    country: "Luxembourg",
    code: "LU",
    lat: 49.82,
    lng: 6.13,
    recyclingRate: 57.0,
    totalTonnes: 461,
    plasticRate: 38.8,
    paperRate: 77.9,
    glassRate: 92.1,
    year: 2024,
    materialYear: 2023,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2023.",
  },
  {
    country: "Malta",
    code: "MT",
    lat: 35.94,
    lng: 14.38,
    recyclingRate: 25.7,
    totalTonnes: 354,
    plasticRate: 31.9,
    paperRate: 53.6,
    glassRate: 65.2,
    year: 2024,
    materialYear: 2023,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2024. Material rates: env_waspacr 2023.",
  },
  {
    country: "Iceland",
    code: "IS",
    lat: 64.96,
    lng: -19.02,
    recyclingRate: 49.1,
    totalTonnes: 224,
    plasticRate: 39.1,
    paperRate: 120.3,
    glassRate: 59.5,
    year: 2023,
    materialYear: 2023,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun 2023. Material rates: env_waspacr 2023.",
  },
  {
    country: "Romania",
    code: "RO",
    lat: 45.94,
    lng: 24.97,
    recyclingRate: 17.4,
    totalTonnes: 5822,
    plasticRate: 32.0,
    paperRate: 68.8,
    glassRate: 36.9,
    year: 2023,
    materialYear: 2023,
    municipalSourceUrl: EUROSTAT_MUN,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "High landfill dependency; lowest recycling rate in the dataset.",
  },
  {
    country: "Switzerland",
    code: "CH",
    lat: 46.82,
    lng: 8.23,
    recyclingRate: 52.0,
    totalTonnes: 6027,
    plasticRate: null,
    paperRate: null,
    glassRate: null,
    year: 2023,
    materialYear: null,
    municipalSourceUrl: BAFU_WASTE_2023,
    packagingSourceUrl: null,
    sourceNote:
      "Packaging rates: no data reported. Data from Federal Office for the Environment (BAFU/FOEN); not in Eurostat.",
  },
  {
    country: "Liechtenstein",
    code: "LI",
    lat: 47.14,
    lng: 9.55,
    recyclingRate: null,
    totalTonnes: null,
    plasticRate: 39.7,
    paperRate: 85.0,
    glassRate: 76.7,
    year: 2023,
    materialYear: 2023,
    municipalSourceUrl: null,
    packagingSourceUrl: EUROSTAT_PKG,
    sourceNote:
      "recyclingRate/totalTonnes: env_wasmun None. Material rates: env_waspacr 2023.",
  },
];

// One set of bands for the globe, the sidebar and the legend. These match the
// colours published in the README.
export const tiers = [
  { min: 50, color: "#00ff88", label: "50% and up" },
  { min: 35, color: "#88ff00", label: "35% to under 50%" },
  { min: 20, color: "#ffee00", label: "20% to under 35%" },
  { min: 10, color: "#ff8800", label: "10% to under 20%" },
  { min: 0, color: "#ff3300", label: "Under 10%" },
];

export const noDataColor = "#94a3b8";

export function getColor(rate: number | null): string {
  if (rate === null) return noDataColor;
  return tiers.find((tier) => rate >= tier.min)?.color ?? noDataColor;
}

export function formatRate(rate: number | null): string {
  return rate === null ? "No data" : rate + "%";
}

// Countries with a municipal rate, highest first. An unknown rate is not zero,
// so it has no place in a ranking.
export const ranked = recyclingData
  .filter(
    (c): c is CountryRecycling & { recyclingRate: number } =>
      c.recyclingRate !== null,
  )
  .sort((a, b) => b.recyclingRate - a.recyclingRate);

// Countries with the same rate share a rank, and the next rank is skipped
// (1, 2, 2, 4). A missing rate has no rank.
export function rankOf(country: CountryRecycling): number | null {
  if (country.recyclingRate === null) return null;
  const better = ranked.filter(
    (c) => c.recyclingRate > country.recyclingRate!,
  ).length;
  return better + 1;
}

// True when another measured country has the same rate, so the shared rank
// carries a note.
export function isTied(country: CountryRecycling): boolean {
  if (country.recyclingRate === null) return false;
  return (
    ranked.filter((c) => c.recyclingRate === country.recyclingRate).length > 1
  );
}

// Bar width in percent, capped at 100 so a value above 100% (for example
// Iceland paper at 120.3%) stays inside its track. The printed value is not
// changed.
export function barWidth(rate: number | null): number {
  if (rate === null) return 0;
  return Math.min(Math.max(rate, 0), 100);
}

export function countryByCode(code: string): CountryRecycling | null {
  return recyclingData.find((c) => c.code === code) ?? null;
}

// Read the ?compare=PT,ES URL parameter. Return null when the value is not
// two different known country codes.
export function parseCompareParam(value: string | null): [string, string] | null {
  if (!value) return null;
  const parts = value.toUpperCase().split(",").map((p) => p.trim());
  if (parts.length !== 2 || parts[0] === parts[1]) return null;
  if (!parts.every((code) => countryByCode(code) !== null)) return null;
  return [parts[0], parts[1]];
}

export function formatCompareParam(
  a: CountryRecycling,
  b: CountryRecycling,
): string {
  return `${a.code},${b.code}`;
}

export interface RateComparison {
  // Absolute difference in percentage points, rounded once to one decimal.
  // Null when the two rates cannot be compared.
  difference: number | null;
  reason: "same-year" | "different-year" | "missing-rate";
}

export function compareRates(
  a: CountryRecycling,
  b: CountryRecycling,
): RateComparison {
  if (a.recyclingRate === null || b.recyclingRate === null) {
    return { difference: null, reason: "missing-rate" };
  }
  if (a.year !== b.year) {
    return { difference: null, reason: "different-year" };
  }
  const difference =
    Math.round(Math.abs(a.recyclingRate - b.recyclingRate) * 10) / 10;
  return { difference, reason: "same-year" };
}
