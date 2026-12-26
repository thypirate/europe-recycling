import type { PointerEvent } from "react";
import { historySegments, breakYears, type MunicipalYear } from "../data/recycling";

const WIDTH = 316;
const HEIGHT = 112;
const PAD = { left: 34, right: 8, top: 8, bottom: 20 };

interface Props {
  history: MunicipalYear[];
  index: number;
  onIndex: (index: number) => void;
}

// Recycling rate by year. The line stops at a break in time series and at a
// missing year, so it never joins figures that are not comparable. Hidden from
// screen readers: the slider below reads out the same years and rates.
export default function HistoryChart({ history, index, onIndex }: Props) {
  const first = history[0].year;
  const last = history[history.length - 1].year;
  const top = Math.max(
    20,
    Math.ceil(Math.max(...history.map((h) => h.recyclingRate)) / 20) * 20,
  );
  const x = (year: number) =>
    PAD.left +
    ((year - first) / (last - first)) * (WIDTH - PAD.left - PAD.right);
  const y = (rate: number) =>
    HEIGHT - PAD.bottom - (rate / top) * (HEIGHT - PAD.top - PAD.bottom);
  const current = history[index];

  function pick(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const at = ((event.clientX - box.left) / box.width) * WIDTH;
    let nearest = 0;
    history.forEach((h, i) => {
      if (Math.abs(x(h.year) - at) < Math.abs(x(history[nearest].year) - at))
        nearest = i;
    });
    onIndex(nearest);
  }

  return (
    <svg
      className="history-chart"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      aria-hidden="true"
      onPointerDown={pick}
      onPointerMove={pick}
    >
      {[0, top / 2, top].map((rate) => (
        <g key={rate}>
          <line
            className="grid"
            x1={PAD.left}
            x2={WIDTH - PAD.right}
            y1={y(rate)}
            y2={y(rate)}
          />
          <text x={PAD.left - 6} y={y(rate)} dy="0.35em" textAnchor="end">
            {rate}%
          </text>
        </g>
      ))}
      {breakYears(history).map((year) => (
        <line
          key={year}
          className="break"
          x1={x(year - 0.5)}
          x2={x(year - 0.5)}
          y1={PAD.top}
          y2={HEIGHT - PAD.bottom}
        />
      ))}
      {historySegments(history).map((segment) =>
        segment.length === 1 ? (
          <circle
            key={segment[0].year}
            className="single"
            cx={x(segment[0].year)}
            cy={y(segment[0].recyclingRate)}
            r={2}
          />
        ) : (
          <polyline
            key={segment[0].year}
            className="line"
            points={segment
              .map((h) => `${x(h.year)},${y(h.recyclingRate)}`)
              .join(" ")}
          />
        ),
      )}
      {current && (
        <circle
          className="marker"
          cx={x(current.year)}
          cy={y(current.recyclingRate)}
          r={5}
        />
      )}
      <text x={PAD.left} y={HEIGHT - 4}>
        {first}
      </text>
      <text x={WIDTH - PAD.right} y={HEIGHT - 4} textAnchor="end">
        {last}
      </text>
    </svg>
  );
}
