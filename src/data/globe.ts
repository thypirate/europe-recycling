import type { GlobeArc } from "./wasteTrade";

// A close view centred on Europe. The earlier view (altitude 2.2) showed most
// of the eastern hemisphere.
export const EUROPE_VIEW = { lat: 50, lng: 15, altitude: 1.3 };

// Rotation runs only when the user has it on and the pointer is not over a
// country point.
export function autoRotate(rotating: boolean, hovering: boolean): boolean {
  return rotating && !hovering;
}

// Waste shipment arcs are hidden by default, so the country dots are easy to
// read and the two measures are not mixed.
export function visibleArcs(
  arcs: GlobeArc[],
  showShipments: boolean,
): GlobeArc[] {
  return showShipments ? arcs : [];
}

// HTML shown when the pointer is over a waste shipment arc. Tonnes are shown
// in kilotonnes, as before; the not-allocated part can be small, so it stays in
// tonnes and appears only when it is above zero.
export function arcTooltip(
  arc: GlobeArc,
  dataset: string,
  year: number,
): string {
  const kt = (t: number) => `${Math.round(t / 1000).toLocaleString()} kt`;
  const notAllocated =
    arc.notAllocatedTonnes > 0
      ? ` · not allocated ${Math.round(arc.notAllocatedTonnes).toLocaleString()} t`
      : "";
  return `<b>${arc.label}</b>: ${kt(arc.tonnes)}<br/>recovery ${kt(arc.recoveryTonnes)} · disposal ${kt(arc.disposalTonnes)}${notAllocated}<br/><small>Eurostat ${dataset}, ${year}</small>`;
}
