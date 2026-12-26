import { tiers, noDataColor } from "../data/recycling";

export default function Legend() {
  return (
    <ul className="legend" aria-label="Municipal recycling rates">
      {[...tiers, { color: noDataColor, label: "No data" }].map((t) => (
        <li key={t.label}>
          <span
            className="legend-dot"
            style={{ background: t.color }}
            aria-hidden="true"
          />
          {t.label}
        </li>
      ))}
    </ul>
  );
}
