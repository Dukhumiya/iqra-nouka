// The patterns a child colours in "নকশা রঙ করি". Every outline is worked out here from simple
// geometry (squares, circles, arcs): no hand-drawn art, no faces, no animals, no people.
import type { PatternId } from "./types";

export type Region = { id: string; d: string; evenOdd?: true };
export type Pattern = { label: string; viewBox: "0 0 200 200"; regions: Region[] };

/** The colours a child paints with: the only fixed colours in this feature. */
export const PALETTE = [
  { name: "লাল", hex: "#E5484D" },
  { name: "কমলা", hex: "#F59E0B" },
  { name: "হলুদ", hex: "#FACC15" },
  { name: "সবুজ", hex: "#4CAF50" },
  { name: "আকাশি", hex: "#38BDF8" },
  { name: "নীল", hex: "#2F5FB3" },
  { name: "গোলাপি", hex: "#F472B6" },
  { name: "সাদা", hex: "#FFFFFF" },
] as const;
export const BLANK = "#FFFFFF";

const n = (value: number) => String(Math.round(value * 100) / 100);
/** A point at `radius` from the middle of the tile; 0° points right, angles turn clockwise on screen. */
const at = (radius: number, degrees: number, cx = 100, cy = 100) => {
  const a = (degrees * Math.PI) / 180;
  return `${n(cx + radius * Math.cos(a))} ${n(cy + radius * Math.sin(a))}`;
};
const circle = (r: number, cx = 100, cy = 100) =>
  `M${n(cx - r)} ${n(cy)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const polygon = (points: string[]) => `M${points.join("L")}Z`;
const TILE = "M0 0H200V200H0Z";
/** An upright shape with a half-circle top: a window, a door. */
const arch = (left: number, right: number, bottom: number, shoulder: number) => {
  const r = (right - left) / 2;
  return `M${left} ${bottom}V${shoulder}A${r} ${r} 0 0 1 ${right} ${shoulder}V${bottom}Z`;
};

// Two squares of circumradius 80, one turned 45°, cross at eight inner points of radius 61.23.
const INNER = (80 * Math.cos(Math.PI / 4)) / Math.cos(Math.PI / 8);
const outer = (k: number) => at(80, k * 45);
const inner = (k: number) => at(INNER, k * 45 + 22.5);
const eight = [0, 1, 2, 3, 4, 5, 6, 7];
const star = polygon(eight.flatMap((k) => [outer(k), inner(k)]));

const starTile: Pattern = {
  label: "তারার নকশা",
  viewBox: "0 0 200 200",
  regions: [
    { id: "back", d: `${TILE}${star}`, evenOdd: true },
    ...eight.map((k) => ({ id: `tip-${k}`, d: polygon([inner(k + 7), outer(k), inner(k)]) })),
    { id: "middle", d: `${polygon(eight.map(inner))}${circle(22)}`, evenOdd: true as const },
    { id: "centre", d: circle(22) },
  ],
};

const flowerTile: Pattern = {
  label: "ফুলের নকশা",
  viewBox: "0 0 200 200",
  regions: [
    { id: "back", d: TILE },
    { id: "ring", d: `${circle(95)}${circle(84)}`, evenOdd: true },
    ...[0, 1, 2, 3, 4, 5].map((k) => ({
      id: `petal-${k}`,
      d: `M100 100A50 50 0 0 1 ${at(80, k * 60)}A50 50 0 0 1 100 100Z`,
    })),
    { id: "centre", d: circle(16) },
  ],
};

// The glass is the inner arch (55..145 wide, round top of radius 45 around 100,80) cut by two bars.
const glassTop = (x: number) => n(80 - Math.sqrt(45 * 45 - (x - 100) * (x - 100)));
const archWindow: Pattern = {
  label: "জানালার নকশা",
  viewBox: "0 0 200 200",
  regions: [
    { id: "back", d: TILE },
    // The whole arch lies under the glass, so the two thin bars between the panes take the frame's colour.
    { id: "frame", d: arch(40, 160, 185, 80) },
    { id: "glass-left", d: `M55 170V80A45 45 0 0 1 83 ${glassTop(83)}V170Z` },
    { id: "glass-middle", d: `M87 170V${glassTop(87)}A45 45 0 0 1 113 ${glassTop(113)}V170Z` },
    { id: "glass-right", d: `M117 170V${glassTop(117)}A45 45 0 0 1 145 80V170Z` },
    { id: "rosette", d: circle(14, 100, 62) },
    { id: "sill", d: "M30 185H170V197H30Z" },
  ],
};

const domeMosque: Pattern = {
  label: "মসজিদের নকশা",
  viewBox: "0 0 200 200",
  regions: [
    { id: "sky", d: "M0 0H200V150H0Z" },
    { id: "ground", d: "M0 150H200V200H0Z" },
    { id: "minaret-left", d: "M22 60H40V150H22Z" },
    { id: "minaret-right", d: "M160 60H178V150H160Z" },
    { id: "cap-left", d: "M18 60L31 36L44 60Z" },
    { id: "cap-right", d: "M156 60L169 36L182 60Z" },
    { id: "base", d: "M50 100H150V150H50Z" },
    { id: "dome", d: "M62 100A38 38 0 0 1 138 100Z" },
    { id: "finial", d: circle(6, 100, 56) },
    { id: "door", d: arch(88, 112, 150, 125) },
    { id: "window-left", d: arch(60, 74, 135, 120) },
    { id: "window-right", d: arch(126, 140, 135, 120) },
  ],
};

export const PATTERNS: Record<PatternId, Pattern> = {
  "star-tile": starTile,
  "flower-tile": flowerTile,
  "arch-window": archWindow,
  "dome-mosque": domeMosque,
};
