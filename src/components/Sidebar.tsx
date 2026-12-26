import { useEffect, useRef, useState } from "react";
import {
  type CountryRecycling,
  getColor,
  formatRate,
  ranked,
  rankOf,
  isTied,
  barWidth,
  breakYears,
  flagText,
  rankingYear,
} from "../data/recycling";
import HistoryChart from "./HistoryChart";

interface Props {
  selected: CountryRecycling | null;
  onClose: () => void;
  pinned: boolean;
  onPin: (country: CountryRecycling) => void;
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
    <div className="bar">
      <div className="bar-head">
        <span>{label}</span>
        <span className="bar-value">{formatRate(value)}</span>
      </div>
      {value !== null && (
        <div className="bar-track">
          <div
            className="bar-fill"
            style={{
              width: `${barWidth(value)}%`,
              background: color,
            }}
          />
        </div>
      )}
    </div>
  );
}

function DatasetLink({
  href,
  label,
}: {
  href: string | null;
  label: string;
}) {
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noreferrer" className="dataset-link">
      {label} ↗
    </a>
  );
}

function Rank({ country }: { country: CountryRecycling }) {
  const rank = rankOf(country);
  if (rank === null) {
    return (
      <span className="sidebar-rank">
        {country.recyclingRate === null
          ? "Unranked"
          : `Not ranked: ${country.year} data, the ranking uses ${rankingYear}`}
      </span>
    );
  }
  return (
    <span className="sidebar-rank">
      Ranked <strong>#{rank}</strong> of {ranked.length} countries with{" "}
      {rankingYear} data
      {isTied(country) ? " (tied)" : ""}
    </span>
  );
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function focusableIn(panel: HTMLElement | null): HTMLElement[] {
  if (!panel) return [];
  return Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => el.getClientRects().length > 0,
  );
}

export default function Sidebar({ selected, onClose, pinned, onPin }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const wasOpen = useRef(false);
  const open = selected !== null;

  const history =
    selected?.municipalHistory && selected.municipalHistory.length > 0
      ? selected.municipalHistory
      : selected && selected.recyclingRate !== null && selected.totalTonnes !== null
        ? [
            {
              year: selected.year,
              recyclingRate: selected.recyclingRate,
              totalTonnes: selected.totalTonnes,
            },
          ]
        : [];
  const [previousCode, setPreviousCode] = useState(selected?.code ?? null);
  const [historyIndex, setHistoryIndex] = useState(0);
  if (previousCode !== (selected?.code ?? null)) {
    setPreviousCode(selected?.code ?? null);
    setHistoryIndex(history.length > 0 ? history.length - 1 : 0);
  }
  const historyEntry = history[historyIndex] ?? null;
  const breaks = breakYears(history);
  const latestFlags = flagText(history.at(-1)?.flags);
  const entryFlags = flagText(historyEntry?.flags);

  // Move focus to the panel when it opens and return it to the control that
  // opened it when it closes.
  useEffect(() => {
    if (open && !wasOpen.current) {
      openerRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      panelRef.current?.focus();
    } else if (!open && wasOpen.current && openerRef.current) {
      if (openerRef.current.isConnected) openerRef.current.focus();
      openerRef.current = null;
    }
    wasOpen.current = open;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const items = focusableIn(panel);
      if (items.length === 0) {
        e.preventDefault();
        panel.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const inside = active instanceof Node && panel.contains(active);
      if (e.shiftKey) {
        // Wrap from the first control (or from outside) to the last.
        if (!inside || active === first || active === panel) {
          e.preventDefault();
          last.focus();
        }
      } else if (!inside || active === last) {
        // Wrap from the last control (or from outside) to the first.
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!selected) return null;

  return (
    <div
      ref={panelRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={`Country details: ${selected.country}`}
      className="sidebar"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close country details"
        className="sidebar-close"
      >
        ✕
      </button>

      <div className="sidebar-head">
        <div className="sidebar-kicker">Country Detail</div>
        <h2 className="sidebar-title">{selected.country}</h2>
        <Rank country={selected} />
        <div>
          <button
            type="button"
            onClick={() => onPin(selected)}
            aria-pressed={pinned}
            className={`btn btn-small btn-pin ${
              pinned ? "btn-primary" : "btn-ghost"
            }`}
          >
            {pinned ? "Unpin country" : "Pin for comparison"}
          </button>
        </div>
      </div>

      <div className="sidebar-rate">
        <div className="rate-label">Overall Recycling Rate</div>
        <div
          className="rate-value"
          style={{ color: getColor(selected.recyclingRate) }}
        >
          {formatRate(selected.recyclingRate)}
        </div>
        <div className="rate-meta">
          {selected.totalTonnes === null
            ? "Generation unavailable"
            : selected.totalTonnes.toLocaleString() + "k tonnes/year"}
        </div>
        <div className="rate-year">
          <span>
            Municipal data year: <strong>{selected.year}</strong>
          </span>
          <DatasetLink
            href={selected.municipalSourceUrl}
            label="Municipal dataset"
          />
        </div>
        {latestFlags && (
          <p className="data-flag">
            Eurostat flag for {selected.year}: {latestFlags}.
          </p>
        )}
      </div>

      {history.length > 1 && (
        <div className="sidebar-history">
          <div className="materials-head">
            <span className="section-label">Municipal history</span>
            <span className="materials-meta">
              {historyEntry?.year ?? selected.year}{" · "}
              {formatRate(historyEntry?.recyclingRate ?? selected.recyclingRate)}
            </span>
          </div>
          <HistoryChart
            history={history}
            index={historyIndex}
            onIndex={setHistoryIndex}
          />
          <input
            type="range"
            min={0}
            max={history.length - 1}
            value={historyIndex}
            onChange={(e) => setHistoryIndex(Number(e.target.value))}
            aria-label="Municipal history year"
            aria-valuetext={
              historyEntry
                ? `${historyEntry.year}, ${formatRate(historyEntry.recyclingRate)}`
                : undefined
            }
            className="history-slider"
          />
          <div className="rate-meta">
            {historyEntry?.totalTonnes === undefined
              ? "Generation unavailable"
              : historyEntry.totalTonnes.toLocaleString() + "k tonnes/year"}
          </div>
          <p className="data-flag" aria-live="polite">
            {entryFlags &&
              `Eurostat flag for ${historyEntry?.year}: ${entryFlags}.`}
          </p>
          {breaks.length > 0 && (
            <p className="history-breaks">
              Breaks in series: {breaks.join(", ")}. Figures from a break year
              onwards are not directly comparable with earlier years.
            </p>
          )}
        </div>
      )}

      <div className="sidebar-materials">
        <div className="materials-head">
          <span className="section-label">By Material</span>
          <span className="materials-meta">
            {selected.materialYear === null
              ? "Packaging data year unknown"
              : `Packaging data year: ${selected.materialYear}`}
            {" · "}
            <DatasetLink
              href={selected.packagingSourceUrl}
              label="Packaging dataset"
            />
          </span>
        </div>
        <Bar label="Plastic" value={selected.plasticRate} color="#6ea8ff" />
        <Bar
          label="Paper & Cardboard"
          value={selected.paperRate}
          color="#a9c9ff"
        />
        <Bar label="Glass" value={selected.glassRate} color="#e3efff" />
      </div>

      <div className="sidebar-notes">
        <div className="section-label">Source notes</div>
        {selected.sourceNote && (
          <p className="sidebar-notes-text">{selected.sourceNote}</p>
        )}
      </div>
    </div>
  );
}
