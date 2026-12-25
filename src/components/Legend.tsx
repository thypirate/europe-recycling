import { tiers, noDataColor } from "../data/recycling";

export default function Legend() {
  return (
    <ul aria-label="Municipal recycling rates">
      {[...tiers, { color: noDataColor, label: "No data" }].map((t) => (
        <li key={t.label}>
          <span aria-hidden="true" style={{ color: t.color }}>
            ●{" "}
          </span>
          {t.label}
        </li>
      ))}
    </ul>
  );
}
