import {
  type CountryRecycling,
  getColor,
  formatRate,
  ranked,
  rankOf,
  barWidth,
  packagingDatasetUrl,
} from "../data/recycling";

interface Props {
  selected: CountryRecycling | null;
  onClose: () => void;
}

function Bar({
  label,
  value,
  color,
}: {
  label: string;
  value: number | null;
  color: string;
}) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 4,
          fontSize: 12,
          color: "#1D1128",
        }}
      >
        <span>{label}</span>
        <span style={{ color: "#1D1128" }}>{formatRate(value)}</span>
      </div>
      {value !== null && (
        <div
          style={{
            background: "rgba(94,43,255,0.12)",
            borderRadius: 4,
            height: 6,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${barWidth(value)}%`,
              height: "100%",
              background: color,
              borderRadius: 4,
              transition: "width 0.6s ease",
            }}
          />
        </div>
      )}
    </div>
  );
}

function Rank({ country }: { country: CountryRecycling }) {
  const rank = rankOf(country);
  if (rank === null) {
    return <span style={{ color: "#1D1128", fontSize: 13 }}>Unranked</span>;
  }
  return (
    <span style={{ color: "#1D1128", fontSize: 13 }}>
      Ranked <strong style={{ color: "#1D1128" }}>#{rank}</strong> of{" "}
      {ranked.length} countries
    </span>
  );
}

export default function Sidebar({ selected, onClose }: Props) {
  if (!selected) return null;

  const color = getColor(selected.recyclingRate);
  const hasMaterial =
    selected.plasticRate !== null ||
    selected.paperRate !== null ||
    selected.glassRate !== null;

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        right: 0,
        width: "min(320px, 100vw)",
        height: "100vh",
        background: "#fff",
        backdropFilter: "blur(16px)",
        borderLeft: "1px solid rgba(94,43,255,0.25)",
        padding: "28px 24px",
        color: "#1D1128",
        zIndex: 100,
        display: "flex",
        flexDirection: "column",
        gap: 0,
        overflowY: "auto",
      }}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close country details"
        style={{
          position: "absolute",
          top: 16,
          right: 16,
          background: "none",
          border: "none",
          color: "#1D1128",
          cursor: "pointer",
          fontSize: 20,
          lineHeight: 1,
          padding: 4,
        }}
      >
        ✕
      </button>

      <div style={{ marginBottom: 20 }}>
        <div
          style={{
            fontSize: 11,
            color: "#1D1128",
            textTransform: "uppercase",
            letterSpacing: 2,
            marginBottom: 6,
          }}
        >
          Country Detail
        </div>
        <h2 style={{ margin: 0, fontSize: 22, color: "#1D1128" }}>
          {selected.country}
        </h2>
        <div style={{ marginTop: 4 }}>
          <Rank country={selected} />
        </div>
      </div>

      <div
        style={{
          background: "rgba(94,43,255,0.06)",
          border: `1px solid ${color}`,
          borderRadius: 12,
          padding: "18px 20px",
          marginBottom: 20,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontSize: 11,
            color: "#1D1128",
            textTransform: "uppercase",
            letterSpacing: 2,
          }}
        >
          Overall Recycling Rate
        </div>
        <div
          style={{
            fontSize: 52,
            fontWeight: 700,
            color: "#514F59",
            lineHeight: 1.1,
            margin: "8px 0 2px",
          }}
        >
          {formatRate(selected.recyclingRate)}
        </div>
        <div style={{ fontSize: 13, color: "#1D1128" }}>
          {selected.totalTonnes === null
            ? "Generation unavailable"
            : selected.totalTonnes.toLocaleString() + "k tonnes/year"}
        </div>
        <div style={{ fontSize: 11, color: "#1D1128", marginTop: 6 }}>
          Municipal data year: <strong>{selected.year}</strong>
        </div>
      </div>

      <div style={{ marginBottom: 20 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            marginBottom: 12,
          }}
        >
          <span
            style={{
              fontSize: 11,
              color: "#1D1128",
              textTransform: "uppercase",
              letterSpacing: 2,
            }}
          >
            By Material
          </span>
          <span style={{ fontSize: 11, color: "#1D1128" }}>
            {selected.materialYear === null
              ? "Packaging data year unknown"
              : `Packaging data year: ${selected.materialYear}`}
          </span>
        </div>
        <Bar label="Plastic" value={selected.plasticRate} color="#5e2bff" />
        <Bar
          label="Paper & Cardboard"
          value={selected.paperRate}
          color="#c04cfd"
        />
        <Bar label="Glass" value={selected.glassRate} color="#fc6dab" />
      </div>

      <div
        style={{
          background: "rgba(94,43,255,0.06)",
          border: "1px solid rgba(94,43,255,0.15)",
          borderRadius: 8,
          padding: "14px 14px",
          marginTop: "auto",
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        <div
          style={{
            fontSize: 11,
            color: "#1D1128",
            textTransform: "uppercase",
            letterSpacing: 2,
          }}
        >
          Data Source
        </div>
        <a
          href={selected.sourceUrl}
          target="_blank"
          rel="noreferrer"
          style={{
            fontSize: 12,
            color: "#1D1128",
            lineHeight: 1.5,
            textDecoration: "none",
            wordBreak: "break-word",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.textDecoration = "underline")
          }
          onMouseLeave={(e) => (e.currentTarget.style.textDecoration = "none")}
        >
          {selected.source} ↗
        </a>
        {hasMaterial && (
          <a
            href={packagingDatasetUrl}
            target="_blank"
            rel="noreferrer"
            style={{
              fontSize: 12,
              color: "#1D1128",
              lineHeight: 1.5,
              textDecoration: "none",
            }}
          >
            Packaging dataset ↗
          </a>
        )}
        {selected.sourceNote && (
          <div
            style={{
              fontSize: 11,
              color: "#1D1128",
              lineHeight: 1.6,
              borderTop: "1px solid rgba(94,43,255,0.12)",
              paddingTop: 8,
              marginTop: 2,
            }}
          >
            {selected.sourceNote}
          </div>
        )}
      </div>
    </div>
  );
}
