// Projection for the flat map: Lambert azimuthal equal-area centred on Europe
// (52° N, 10° E), the usual choice for European maps. It keeps country areas in
// proportion and fits Iceland and Cyprus in a compact frame.
//
// scripts/build-europe-map.ts uses the same function for the country outlines,
// so dots, arcs and outlines always line up. Run it again after a change here.

export const MAP_WIDTH = 900;
export const MAP_HEIGHT = 820;

const RAD = Math.PI / 180;
const LAT0 = 52 * RAD;
const LNG0 = 10 * RAD;
const SCALE = 1130; // map units per Earth radius
const ORIGIN_X = 405; // where the centre point sits in the frame
const ORIGIN_Y = 465;

export function project(lat: number, lng: number): { x: number; y: number } {
  const phi = lat * RAD;
  const dLng = lng * RAD - LNG0;
  const k = Math.sqrt(
    2 /
      (1 +
        Math.sin(LAT0) * Math.sin(phi) +
        Math.cos(LAT0) * Math.cos(phi) * Math.cos(dLng)),
  );
  return {
    x: ORIGIN_X + SCALE * k * Math.cos(phi) * Math.sin(dLng),
    y:
      ORIGIN_Y -
      SCALE *
        k *
        (Math.cos(LAT0) * Math.sin(phi) -
          Math.sin(LAT0) * Math.cos(phi) * Math.cos(dLng)),
  };
}
