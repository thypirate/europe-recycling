import { useMemo, useState } from "react";
import {
  recyclingData,
  countryByCode,
  getColor,
  formatRate,
  type CountryRecycling,
} from "../data/recycling";
import { WasteTradeArcs, type GlobeArc } from "../data/wasteTrade";
import { visibleArcs } from "../data/globe";
import { europeOutlines } from "../data/europeMap";
import { MAP_HEIGHT, MAP_WIDTH, project } from "../data/mapProjection";

function arcPath(arc: GlobeArc): string {
  const start = project(arc.startLat, arc.startLng);
  const end = project(arc.endLat, arc.endLng);
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const length = Math.hypot(dx, dy) || 1;
  const offset = Math.min(80, length * 0.18);
  const nx = -dy / length;
  const ny = dx / length;
  const cx = (start.x + end.x) / 2 + nx * offset;
  const cy = (start.y + end.y) / 2 + ny * offset;
  return `M ${start.x} ${start.y} Q ${cx} ${cy} ${end.x} ${end.y}`;
}

function arcWidth(tonnes: number): number {
  return Math.max(1.5, Math.min(8, Math.sqrt(tonnes / 1000) / 10));
}

interface Props {
  onSelect: (country: CountryRecycling | null) => void;
  selectedCode: string | null;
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
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        role="group"
        aria-label="Countries by municipal recycling rate"
      >
        {/* Outlines give a larger click target. Keyboard and screen reader
            users have the dots, which carry the same action. */}
        <g aria-hidden="true">
          {europeOutlines.map((outline) => {
            const country = outline.code ? countryByCode(outline.code) : null;
            return (
              <path
                key={outline.name}
                d={outline.d}
                className={`map2d-land${country ? " has-data" : ""}`}
                style={
                  country
                    ? { fill: getColor(country.recyclingRate) }
                    : undefined
                }
                onClick={country ? () => onSelect(country) : undefined}
              >
                <title>
                  {country
                    ? `${country.country}: ${formatRate(country.recyclingRate)}`
                    : outline.name}
                </title>
              </path>
            );
          })}
        </g>
        {/* The waste shipments table lists the same flows as text. */}
        <g aria-hidden="true">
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
        </g>
        {points.map(({ country, x, y }) => {
          const selected = selectedCode === country.code;
          const label = `${country.country}: ${formatRate(country.recyclingRate)}`;
          return (
            <g
              key={country.code}
              className="map2d-dot"
              role="button"
              tabIndex={0}
              aria-label={label}
              onClick={() => onSelect(country)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelect(country);
                }
              }}
            >
              <title>{label}</title>
              <circle
                cx={x}
                cy={y}
                r={selected ? 13 : 10}
                fill={getColor(country.recyclingRate)}
                stroke={selected ? "#ffffff" : "#04070d"}
                strokeWidth={selected ? 2.5 : 1}
              />
              <text x={x} y={y} dy="0.36em" textAnchor="middle">
                {country.code}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="map2d-note">
        A flat view of the same country dots and shipment arcs. Select a country
        for its details. Colours match the recycling rate legend. Outlines:
        Natural Earth.
      </p>
    </section>
  );
}
