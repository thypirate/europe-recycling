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
    <div>
      <div className="compare-row-head">
        <span>
          {country.country}{" "}
          <span className="compare-row-year">({country.year})</span>
        </span>
        <strong className="compare-row-rate">
          {formatRate(country.recyclingRate)}
        </strong>
      </div>
      {country.recyclingRate !== null && (
        <div className="bar-track">
          <div
            className="bar-fill"
            style={{
              width: `${barWidth(country.recyclingRate)}%`,
              background: getColor(country.recyclingRate),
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
    <section aria-label="Country comparison" className="compare">
      <h2 className="compare-title">Country comparison</h2>
      {result?.reason === "same-year" && second && (
        <p className="compare-diff">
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
        <p className="compare-diff is-muted">
          Difference not shown: the municipal years differ ({pinned.year} and{" "}
          {second.year}).
        </p>
      )}
      {result?.reason === "missing-rate" && second && (
        <p className="compare-diff is-muted">
          Difference not shown:{" "}
          {missing.map((c) => c.country).join(" and ")}{" "}
          {missing.length === 2 ? "have" : "has"} no municipal recycling rate.
        </p>
      )}
      {second ? (
        <div className="compare-rows">
          <CompareRow country={pinned} />
          <CompareRow country={second} />
        </div>
      ) : (
        <p className="compare-diff is-muted">
          Pinned: {pinned.country}. Choose a second country to compare.
        </p>
      )}
      <div className="compare-actions">
        <label className="field">
          <span className="field-label">Second country</span>
          <select
            className="select select-sm"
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
        </label>
        <button
          type="button"
          className="btn btn-ghost btn-small"
          onClick={onClear}
        >
          Clear comparison
        </button>
      </div>
    </section>
  );
}
