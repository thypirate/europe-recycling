import { useRef, useEffect, useState, useCallback, useMemo } from "react";
import GlobeGL, { type GlobeMethods } from "react-globe.gl";
import {
  recyclingData,
  getColor,
  formatRate,
  type CountryRecycling,
} from "../data/recycling";
import {
  WasteTradeArcs,
  WasteTradeSource,
  type GlobeArc,
} from "../data/wasteTrade";
import { EUROPE_VIEW, autoRotate, visibleArcs } from "../data/globe";

interface GlobePoint {
  lat: number;
  lng: number;
  size: number;
  color: string;
  country: CountryRecycling;
}

// Pinned to the installed three-globe version so the image URLs do not change
// under the app.
const EARTH_TEXTURE =
  "https://unpkg.com/three-globe@2.45.2/example/img/earth-night.jpg";
const EARTH_BUMP =
  "https://unpkg.com/three-globe@2.45.2/example/img/earth-topology.png";

const tooltipStyle: React.CSSProperties = {
  position: "absolute",
  bottom: 80,
  left: "50%",
  transform: "translateX(-50%)",
  background: "rgba(10,20,40,0.92)",
  border: "1px solid rgba(100,200,255,0.3)",
  borderRadius: 8,
  padding: "10px 18px",
  color: "#fff",
  fontSize: 14,
  pointerEvents: "none",
  textAlign: "center",
  backdropFilter: "blur(8px)",
  whiteSpace: "nowrap",
};

const controlsStyle: React.CSSProperties = {
  position: "absolute",
  top: 12,
  left: 12,
  display: "flex",
  gap: 8,
  zIndex: 2,
};

const controlButtonStyle: React.CSSProperties = {
  background: "rgba(10,20,40,0.82)",
  color: "#fff",
  border: "1px solid rgba(100,200,255,0.3)",
  borderRadius: 6,
  padding: "6px 10px",
  fontSize: 13,
  cursor: "pointer",
};

export default function Globe({
  onSelect,
  selectedCode,
}: {
  onSelect: (c: CountryRecycling | null) => void;
  selectedCode: string | null;
}) {
  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewSet = useRef(false);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [hovered, setHovered] = useState<GlobePoint | null>(null);
  const [reducedMotion] = useState(
    () =>
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false,
  );
  const [rotating, setRotating] = useState(!reducedMotion);
  const [showShipments, setShowShipments] = useState(false);

  const points: GlobePoint[] = useMemo(
    () =>
      recyclingData.map((c) => ({
        lat: c.lat,
        lng: c.lng,
        // Point size uses 0 for an unknown rate so the location stays visible;
        // the colour and the tooltip show that the rate is missing.
        size: 0.4 + ((c.recyclingRate ?? 0) / 100) * 1.2,
        color: getColor(c.recyclingRate),
        country: c,
      })),
    [],
  );

  // Size the globe to its container instead of the window.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect) return;
      const width = Math.round(rect.width);
      const height = Math.round(rect.height);
      setSize((prev) =>
        prev.width === width && prev.height === height
          ? prev
          : { width, height },
      );
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const globe = globeRef.current;
    if (!globe) return;
    const controls = globe.controls();
    controls.enableDamping = true;
    controls.autoRotateSpeed = 0.3;
    controls.autoRotate = autoRotate(rotating, hovered !== null);
  }, [rotating, hovered, size.width]);

  // Selecting a country stops the rotation, so the dots stay still.
  // This adjusts state during render, as React suggests for a prop change.
  const [lastSelectedCode, setLastSelectedCode] = useState(selectedCode);
  if (selectedCode !== lastSelectedCode) {
    setLastSelectedCode(selectedCode);
    if (selectedCode) setRotating(false);
  }

  useEffect(() => {
    const globe = globeRef.current;
    if (!globe || viewSet.current) return;
    globe.pointOfView(EUROPE_VIEW, 0);
    viewSet.current = true;
  }, [size.width]);

  const resetView = useCallback(() => {
    globeRef.current?.pointOfView(EUROPE_VIEW, reducedMotion ? 0 : 800);
  }, [reducedMotion]);

  const handlePointHover = useCallback((point: object | null) => {
    setHovered(point as GlobePoint | null);
  }, []);

  const handleClick = useCallback(
    (point: object | null) => {
      if (point) onSelect((point as GlobePoint).country);
    },
    [onSelect],
  );

  return (
    <div
      ref={containerRef}
      style={{ position: "relative", width: "100%", height: "100%" }}
    >
      {size.width > 0 && size.height > 0 && (
        <GlobeGL
          ref={globeRef}
          width={size.width}
          height={size.height}
          backgroundColor="rgba(0,0,0,0)"
          globeImageUrl={EARTH_TEXTURE}
          bumpImageUrl={EARTH_BUMP}
          atmosphereColor="#4488ff"
          atmosphereAltitude={0.18}
          pointsData={points}
          pointLat="lat"
          pointLng="lng"
          pointAltitude={0.015}
          pointRadius={(d: object) => (d as GlobePoint).size * 0.35}
          pointColor={(d: object) =>
            hovered === (d as GlobePoint) ? "#ffffff" : (d as GlobePoint).color
          }
          pointResolution={8}
          onPointHover={handlePointHover}
          onPointClick={handleClick}
          arcsData={visibleArcs(WasteTradeArcs, showShipments)}
          arcStartLat="startLat"
          arcStartLng="startLng"
          arcEndLat="endLat"
          arcEndLng="endLng"
          arcColor={(d: object) => (d as GlobeArc).color.slice(0, 7)}
          arcDashLength={0.4}
          arcDashGap={0.1}
          arcDashAnimateTime={reducedMotion ? 0 : 2000}
          arcStroke={(d: object) =>
            Math.max(
              0.2,
              Math.min(1.2, Math.sqrt((d as GlobeArc).tonnes / 1000) / 50),
            )
          }
          arcLabel={(d: object) => {
            const a = d as GlobeArc;
            const kt = (t: number) => `${Math.round(t / 1000).toLocaleString()} kt`;
            return `<b>${a.label}</b>: ${kt(a.tonnes)}<br/>recovery ${kt(a.recoveryTonnes)} · disposal ${kt(a.disposalTonnes)}<br/><small>Eurostat ${WasteTradeSource.dataset}, ${WasteTradeSource.year}</small>`;
          }}
          arcAltitudeAutoScale={0.3}
        />
      )}

      <div style={controlsStyle}>
        <button
          type="button"
          style={controlButtonStyle}
          onClick={() => setRotating((r) => !r)}
          aria-pressed={rotating}
        >
          {rotating ? "Pause rotation" : "Play rotation"}
        </button>
        <button type="button" style={controlButtonStyle} onClick={resetView}>
          Reset view
        </button>
        <label
          style={{
            ...controlButtonStyle,
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <input
            type="checkbox"
            checked={showShipments}
            onChange={(e) => setShowShipments(e.target.checked)}
          />
          Show waste shipments
        </label>
      </div>

      {hovered && (
        <div style={tooltipStyle}>
          <strong
            style={{
              color: getColor(hovered.country.recyclingRate),
              fontSize: 16,
            }}
          >
            {hovered.country.country}
          </strong>
          <div style={{ color: "#aac8ff", marginTop: 2 }}>
            Recycling rate:{" "}
            <strong style={{ color: "#fff" }}>
              {formatRate(hovered.country.recyclingRate)}
            </strong>
          </div>
          <div style={{ color: "#778899", fontSize: 12, marginTop: 2 }}>
            Click for details
          </div>
        </div>
      )}
    </div>
  );
}
