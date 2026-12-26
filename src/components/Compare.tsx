import {
  barWidth,
  compareRates,
  countryByCode,
  formatRate,
  getColor,
  recyclingData,
  type CountryRecycling,
} from "../data/recycling";

interface Props {
  pinned: CountryRecycling;
  second: CountryRecycling | null;
  onSecond: (c: CountryRecycling | null) => void;
  onClear: () => void;
}

function CompareRow({ country }: { country: CountryRecycling }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          marginBottom: 4,
          fontSize: 14,
        }}
      >
        <span>
          {country.country}{" "}
          <span style={{ fontSize: 12, color: "#9fb3cc" }}>
            ({country.year})
          </span>
        </span>
        <strong>{formatRate(country.recyclingRate)}</strong>
      </div>
      {country.recyclingRate !== null && (
        <div
          style={{
            background: "rgba(255,255,255,0.12)",
            borderRadius: 4,
            height: 8,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${barWidth(country.recyclingRate)}%`,
              height: "100%",
              background: getColor(country.recyclingRate),
              borderRadius: 4,
            }}
          />
        </div>
      )}
    </div>
  );
}

export default function Compare({ pinned, second, onSecond, onClear }: Props) {
  const result = second ? compareRates(pinned, second) : null;
  const missing = second
    ? [pinned, second].filter((c) => c.recyclingRate === null)
    : [];

  return (
    <section aria-label="Country comparison" style={{ padding: "0 24px 24px" }}>
      <h2 style={{ fontSize: 18, margin: "0 0 8px" }}>Country comparison</h2>
      {result?.reason === "same-year" && second && (
        <p>
          Difference:{" "}
          <strong>{result.difference} percentage points</strong>
          {result.difference === 0
            ? " (same rate)."
            : ` (${
                pinned.recyclingRate! > second.recyclingRate!
                  ? pinned.country
                  : second.country
              } is higher).`}
        </p>
      )}
      {result?.reason === "different-year" && second && (
        <p>
          Difference not shown: the municipal years differ ({pinned.year} and{" "}
          {second.year}).
        </p>
      )}
      {result?.reason === "missing-rate" && second && (
        <p>
          Difference not shown:{" "}
          {missing.map((c) => c.country).join(" and ")}{" "}
          {missing.length === 2 ? "have" : "has"} no municipal recycling rate.
        </p>
      )}
      {second ? (
        <div style={{ maxWidth: 480 }}>
          <CompareRow country={pinned} />
          <CompareRow country={second} />
        </div>
      ) : (
        <p>Pinned: {pinned.country}. Choose a second country to compare.</p>
      )}
      <label>
        Second country{" "}
        <select
          value={second?.code ?? ""}
          onChange={(e) => onSecond(countryByCode(e.target.value))}
        >
          <option value="">Choose a second country</option>
          {recyclingData
            .filter((c) => c.code !== pinned.code)
            .map((c) => (
              <option key={c.code} value={c.code}>
                {c.country} · {formatRate(c.recyclingRate)}
              </option>
            ))}
        </select>
      </label>{" "}
      <button type="button" onClick={onClear}>
        Clear comparison
      </button>
    </section>
  );
}
