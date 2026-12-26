import { lazy, Suspense, useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import Legend from "./components/Legend";
import Compare from "./components/Compare";
import TradeExplorer from "./components/TradeExplorer";
import GlobeErrorBoundary from "./components/GlobeErrorBoundary";
import {
  recyclingData,
  formatRate,
  countryByCode,
  parseCompareParam,
  formatCompareParam,
  type CountryRecycling,
} from "./data/recycling";
import { WasteTradeSource } from "./data/wasteTrade";

const Globe = lazy(() => import("./components/Globe"));
// Only browsers without WebGL need the flat map and its country outlines.
const Map2D = lazy(() => import("./components/Map2D"));

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function App() {
  const [selected, setSelected] = useState<CountryRecycling | null>(null);
  const [showGlobe, setShowGlobe] = useState(false);
  const [webgl] = useState(hasWebGL);
  const [initialPair] = useState(() =>
    parseCompareParam(new URLSearchParams(window.location.search).get("compare")),
  );
  const [pinned, setPinned] = useState<CountryRecycling | null>(() =>
    initialPair ? countryByCode(initialPair[0]) : null,
  );
  const [second, setSecond] = useState<CountryRecycling | null>(() =>
    initialPair ? countryByCode(initialPair[1]) : null,
  );

  // Keep the pair in the URL so the comparison can be shared.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (pinned && second) {
      url.searchParams.set("compare", formatCompareParam(pinned, second));
    } else {
      url.searchParams.delete("compare");
    }
    window.history.replaceState(null, "", url);
  }, [pinned, second]);

  function togglePin(country: CountryRecycling) {
    if (pinned?.code === country.code) {
      setPinned(null);
      setSecond(null);
      return;
    }
    setPinned(country);
    if (second?.code === country.code) setSecond(null);
  }

  return (
    <main className="app">
      <div className="backdrop" aria-hidden="true" />

      <header className="nav">
        <div className="brand">
          <svg
            className="brand-mark"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="4.2" fill="#f4f7fb" />
            <ellipse
              cx="12"
              cy="12"
              rx="10.4"
              ry="4.4"
              transform="rotate(-24 12 12)"
              stroke="rgba(244,247,251,0.55)"
              strokeWidth="1.2"
            />
            <circle cx="20.2" cy="7.4" r="1.4" fill="#8ab4ff" />
          </svg>
          <span>Europe Recycling Monitor</span>
        </div>
        <p className="nav-note">Municipal waste · Eurostat</p>
      </header>

      <section className="hero">
        <p className="hero-kicker">Europe · Municipal waste</p>
        <h1 className="hero-title">See how Europe recycles.</h1>
        <p className="hero-lede">
          Points show municipal recycling rates for {recyclingData.length}{" "}
          countries. Compare two countries, or turn on waste shipments from{" "}
          {WasteTradeSource.year} on the globe.
        </p>
        <div className="hero-actions">
          {webgl ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setShowGlobe((v) => !v)}
              aria-expanded={showGlobe}
            >
              {showGlobe ? "Hide globe" : "Load 3D globe"}
            </button>
          ) : (
            <GlobeErrorBoundary message="The map could not load. The country list has the same data.">
              <Suspense
                fallback={
                  <p role="status" className="stage-status">
                    Loading map…
                  </p>
                }
              >
                <Map2D
                  onSelect={setSelected}
                  selectedCode={selected?.code ?? null}
                />
              </Suspense>
            </GlobeErrorBoundary>
          )}
          <label className="field">
            <span className="field-label">
              Country and municipal rate
            </span>
            <select
              className="select"
              value={selected?.code ?? ""}
              onChange={(e) =>
                setSelected(
                  recyclingData.find((c) => c.code === e.target.value) ?? null,
                )
              }
            >
              <option value="">Choose a country</option>
              {recyclingData.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.country} · {formatRate(c.recyclingRate)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {pinned && (
        <Compare
          pinned={pinned}
          second={second}
          onSecond={setSecond}
          onClear={() => {
            setPinned(null);
            setSecond(null);
          }}
        />
      )}

      <div className="legend-wrap">
        <Legend />
      </div>

      {webgl && showGlobe && (
        <section className="stage" aria-label="3D globe">
          <GlobeErrorBoundary>
            <Suspense
              fallback={
                <p role="status" className="stage-status">
                  Loading globe…
                </p>
              }
            >
              <Globe
                onSelect={setSelected}
                selectedCode={selected?.code ?? null}
              />
            </Suspense>
          </GlobeErrorBoundary>
        </section>
      )}

      {!showGlobe && <div className="horizon" aria-hidden="true" />}

      <TradeExplorer />

      <footer className="foot">
        Sources: Eurostat env_wasmun, env_waspacr and env_wasship. Municipal
        and packaging years can differ.
      </footer>

      <Sidebar
        selected={selected}
        onClose={() => setSelected(null)}
        pinned={pinned?.code === selected?.code}
        onPin={togglePin}
      />
    </main>
  );
}
