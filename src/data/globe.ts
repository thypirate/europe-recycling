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
