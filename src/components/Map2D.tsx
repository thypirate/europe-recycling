import { useMemo, useState } from "react";
import { recyclingData, getColor, formatRate, type CountryRecycling } from "../data/recycling";
import { WasteTradeArcs, type GlobeArc } from "../data/wasteTrade";
import { visibleArcs } from "../data/globe";

const WIDTH = 900;
const HEIGHT = 600;
const MIN_LNG = -12;
const MAX_LNG = 32;
const MIN_LAT = 34;
const MAX_LAT = 72;

function project(lat: number, lng: number): { x: number; y: number } {
  const x = ((lng - MIN_LNG) / (MAX_LNG - MIN_LNG)) * WIDTH;
  const y = ((MAX_LAT - lat) / (MAX_LAT - MIN_LAT)) * HEIGHT;
  return { x, y };
}

function arcPath(arc: GlobeArc): string {
  const start = project(arc.startLat, arc.startLng);
  const end = project(arc.endLat, arc.endLng);
  const midLng = (arc.startLng + arc.endLng) / 2;
  const midLat = (arc.startLat + arc.endLat) / 2;
  const mid = project(midLat, midLng);
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const length = Math.hypot(dx, dy) || 1;
  const offset = Math.min(80, length * 0.18);
  const nx = -dy / length;
  const ny = dx / length;
  const cx = mid.x + nx * offset;
  const cy = mid.y + ny * offset;
  return `M ${start.x} ${start.y} Q ${cx} ${cy} ${end.x} ${end.y}`;
}

function arcWidth(tonnes: number): number {
  return Math.max(1.5, Math.min(8, Math.sqrt(tonnes / 1000) / 10));
}

interface Props {
  onSelect?: (country: CountryRecycling | null) => void;
  selectedCode?: string | null;
}

export default function Map2D({ onSelect, selectedCode }: Props) {
  const [showShipments, setShowShipments] = useState(false);
  const arcs = visibleArcs(WasteTradeArcs, showShipments);

  const points = useMemo(
    () =>
      recyclingData.map((country) => ({
        country,
        ...project(country.lat, country.lng),
      })),
    [],
  );

  return (
    <section className="map2d" aria-label="2D map">
      <div className="map2d-head">
        <h2 className="map2d-title">Map of Europe</h2>
        <label className="pill-btn globe-switch">
          <input
            type="checkbox"
            checked={showShipments}
            onChange={(e) => setShowShipments(e.target.checked)}
          />
          Show waste shipments
        </label>
      </div>
      <svg
        className="map2d-svg"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label="Map of Europe with recycling rates and waste shipments"
      >
        <rect
          x="0"
          y="0"
          width={WIDTH}
          height={HEIGHT}
          fill="rgba(6, 10, 18, 0.6)"
        />
        {arcs.map((arc) => (
          <path
            key={arc.label}
            d={arcPath(arc)}
            fill="none"
            stroke={arc.color.slice(0, 7)}
            strokeWidth={arcWidth(arc.tonnes)}
            strokeOpacity="0.75"
            strokeLinecap="round"
          >
            <title>
              {arc.label}: {arc.tonnes.toLocaleString()} t, recovery{" "}
              {arc.recoveryTonnes.toLocaleString()} t, disposal{" "}
              {arc.disposalTonnes.toLocaleString()} t
              {arc.notAllocatedTonnes > 0
                ? `, not allocated ${arc.notAllocatedTonnes.toLocaleString()} t`
                : ""}
            </title>
          </path>
        ))}
        {points.map(({ country, x, y }) => {
          const selected = selectedCode === country.code;
          return (
            <g key={country.code}>
              <circle
                cx={x}
                cy={y}
                r={selected ? 7 : 5}
                fill={getColor(country.recyclingRate)}
                stroke={selected ? "#ffffff" : "rgba(255,255,255,0.5)"}
                strokeWidth={selected ? 2 : 1}
                style={{ cursor: onSelect ? "pointer" : "default" }}
                onClick={() => onSelect?.(country)}
                tabIndex={onSelect ? 0 : -1}
                onKeyDown={(event) => {
                  if (onSelect && (event.key === "Enter" || event.key === " ")) {
                    event.preventDefault();
                    onSelect(country);
                  }
                }}
              >
                <title>
                  {country.country}: {formatRate(country.recyclingRate)}
                </title>
              </circle>
            </g>
          );
        })}
      </svg>
      <p className="map2d-note">
        A flat view of the same country dots and shipment arcs. Colours match
        the legend above.
      </p>
    </section>
  );
}
