import { lazy, Suspense, useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import Legend from "./components/Legend";
import Compare from "./components/Compare";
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
    <main
      style={{
        height: "100dvh",
        overflow: "auto",
        color: "white",
        background: "#020c1b",
      }}
    >
      <section style={{ padding: 24 }}>
        <h1>Europe Recycling Monitor</h1>
        <p>
          Points show municipal recycling rates. Turn on Show waste shipments
          on the globe to see all notified waste shipments in{" "}
          {WasteTradeSource.year}.
        </p>
        <label>
          Country and municipal rate{" "}
          <select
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
        {webgl ? (
          <button
            type="button"
            onClick={() => setShowGlobe((v) => !v)}
            aria-expanded={showGlobe}
          >
            {showGlobe ? "Hide globe" : "Load 3D globe"}
          </button>
        ) : (
          <p role="status">
            3D globe is not available in this browser. Use the country list
            above; it has the same data.
          </p>
        )}
        <Legend />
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
      {webgl && showGlobe && (
        <section style={{ height: "80vh", position: "relative" }}>
          <GlobeErrorBoundary>
            <Suspense fallback={<p role="status">Loading globe…</p>}>
              <Globe onSelect={setSelected} selectedCode={selected?.code ?? null} />
            </Suspense>
          </GlobeErrorBoundary>
        </section>
      )}
      <Sidebar
        selected={selected}
        onClose={() => setSelected(null)}
        pinned={pinned?.code === selected?.code}
        onPin={togglePin}
      />
    </main>
  );
}
