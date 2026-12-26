import { useMemo, useState } from "react";
import { WasteTradeArcs, WasteTradeSource, type GlobeArc } from "../data/wasteTrade";

type SortKey =
  | "tonnes-desc"
  | "tonnes-asc"
  | "recovery-desc"
  | "disposal-desc"
  | "not-allocated-desc"
  | "from-asc"
  | "to-asc"
  | "flow-asc";

const FLOW_LABEL: Record<GlobeArc["flowType"], string> = {
  recovery: "Recovery",
  disposal: "Disposal",
  mixed: "Mixed",
};

function tonnes(value: number): string {
  return value.toLocaleString();
}

function sortArcs(arcs: GlobeArc[], sort: SortKey): GlobeArc[] {
  const copy = [...arcs];
  switch (sort) {
    case "tonnes-desc":
      return copy.sort((a, b) => b.tonnes - a.tonnes);
    case "tonnes-asc":
      return copy.sort((a, b) => a.tonnes - b.tonnes);
    case "recovery-desc":
      return copy.sort((a, b) => b.recoveryTonnes - a.recoveryTonnes);
    case "disposal-desc":
      return copy.sort((a, b) => b.disposalTonnes - a.disposalTonnes);
    case "not-allocated-desc":
      return copy.sort((a, b) => b.notAllocatedTonnes - a.notAllocatedTonnes);
    case "from-asc":
      return copy.sort((a, b) => a.from.localeCompare(b.from) || b.tonnes - a.tonnes);
    case "to-asc":
      return copy.sort((a, b) => a.to.localeCompare(b.to) || b.tonnes - a.tonnes);
    case "flow-asc":
      return copy.sort(
        (a, b) =>
          a.flowType.localeCompare(b.flowType) || b.tonnes - a.tonnes,
      );
  }
}

export default function TradeExplorer() {
  const [query, setQuery] = useState("");
  const [flowType, setFlowType] = useState("all");
  const [sort, setSort] = useState<SortKey>("tonnes-desc");

  const rows = useMemo(() => {
    const text = query.trim().toLowerCase();
    const filtered = WasteTradeArcs.filter((arc) => {
      if (flowType !== "all" && arc.flowType !== flowType) return false;
      if (!text) return true;
      return (
        arc.label.toLowerCase().includes(text) ||
        arc.from.toLowerCase().includes(text) ||
        arc.to.toLowerCase().includes(text)
      );
    });
    return sortArcs(filtered, sort);
  }, [query, flowType, sort]);

  return (
    <section className="trade" aria-label="Waste shipments">
      <div className="trade-head">
        <h2 className="trade-title">Waste shipments</h2>
        <p className="trade-lede">
          The {WasteTradeArcs.length} largest notified waste flows between
          European countries for {WasteTradeSource.year}, in tonnes. Recovery
          and disposal are the split parts; the rest is treatment that Eurostat
          does not allocate. Source: {WasteTradeSource.dataset}.
        </p>
      </div>

      <div className="trade-controls">
        <label className="field">
          <span className="field-label">Search flows</span>
          <input
            type="search"
            className="trade-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Country or label, e.g. BE or NL"
          />
        </label>
        <label className="field">
          <span className="field-label">Flow type</span>
          <select
            className="select select-sm"
            value={flowType}
            onChange={(e) => setFlowType(e.target.value)}
          >
            <option value="all">All flows</option>
            <option value="recovery">Recovery</option>
            <option value="disposal">Disposal</option>
            <option value="mixed">Mixed</option>
          </select>
        </label>
        <label className="field">
          <span className="field-label">Sort by</span>
          <select
            className="select select-sm"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
          >
            <option value="tonnes-desc">Total, high to low</option>
            <option value="tonnes-asc">Total, low to high</option>
            <option value="recovery-desc">Recovery, high to low</option>
            <option value="disposal-desc">Disposal, high to low</option>
            <option value="not-allocated-desc">Not allocated, high to low</option>
            <option value="from-asc">From country (A–Z)</option>
            <option value="to-asc">To country (A–Z)</option>
            <option value="flow-asc">Flow type (A–Z)</option>
          </select>
        </label>
      </div>

      <p className="trade-count" aria-live="polite">
        {rows.length} of {WasteTradeArcs.length} flows
      </p>

      <div className="trade-table-wrap">
        <table className="trade-table">
          <thead>
            <tr>
              <th scope="col">Flow</th>
              <th scope="col">From</th>
              <th scope="col">To</th>
              <th scope="col" className="num">
                Total (t)
              </th>
              <th scope="col" className="num">
                Recovery (t)
              </th>
              <th scope="col" className="num">
                Disposal (t)
              </th>
              <th scope="col" className="num">
                Not allocated (t)
              </th>
              <th scope="col">Type</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((arc) => (
              <tr key={arc.label}>
                <td>{arc.label}</td>
                <td>{arc.from}</td>
                <td>{arc.to}</td>
                <td className="num">{tonnes(arc.tonnes)}</td>
                <td className="num">{tonnes(arc.recoveryTonnes)}</td>
                <td className="num">{tonnes(arc.disposalTonnes)}</td>
                <td className="num">{tonnes(arc.notAllocatedTonnes)}</td>
                <td>{FLOW_LABEL[arc.flowType]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
