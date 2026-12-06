// The plasma globe's motion, apart from its shader so it can be tested
// without a GPU: where each filament points, how a touch pulls them, and
// how a discharge decays. Everything here is a pure function of time and
// input; the component only feeds it a clock and the pointer.

export const FILAMENTS = 7;
/** The glass, as a fraction of half the stage's short side. */
export const RADIUS = 0.82;

export type Theme = { id: string; label: string; core: [number, number, number]; arc: [number, number, number]; rim: [number, number, number] };

const hex = (h: string): [number, number, number] => [0, 2, 4].map((i) => parseInt(h.slice(1 + i, 3 + i), 16) / 255) as [number, number, number];

/**
 * Three gases. Magenta is the one asked for; Ion is the cold one; "danoh."
 * is the wordmark's lime dot as a live core. Labels are short enough for
 * three Win98 buttons on a 320px phone.
 */
export const THEMES: Theme[] = [
  { id: "plasma", label: "Plasma", core: hex("#ffe1fb"), arc: hex("#f25bd0"), rim: hex("#a58bff") },
  { id: "ion", label: "Ion", core: hex("#e8fdff"), arc: hex("#38d4ff"), rim: hex("#86b4ff") },
  { id: "danoh", label: "danoh.", core: hex("#f6ffd6"), arc: hex("#c8ef3f"), rim: hex("#8fd7a8") },
];

/** Smooth, cheap 1D noise in -1..1: a few incommensurate sines, so filaments wander without repeating visibly. */
const wander = (t: number, seed: number) =>
  (Math.sin(t * 0.13 + seed * 1.7) * 0.55 + Math.sin(t * 0.071 + seed * 3.1) * 0.3 + Math.sin(t * 0.193 + seed * 5.3) * 0.15);

/** Shortest signed angle from b to a, in -PI..PI. */
export const angleDiff = (a: number, b: number) => {
  const d = (((a - b + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  return d - Math.PI;
};

/** Where each filament reaches the glass at time t (seconds), with no touch: spread round the globe, drifting, never close enough to merge (each strays under 0.35 rad of a 0.9 rad spacing). */
export const baseAngles = (t: number) =>
  Array.from({ length: FILAMENTS }, (_, i) => (i * 2 * Math.PI) / FILAMENTS + wander(t, i) * 0.34);

/**
 * A touch on the glass gathers the filaments nearest it, the nearest most,
 * like a hand on a real plasma globe. `touch` is 0..1 (how firmly), `at` is
 * the touch in globe space. Returns each filament's angle and how far out it
 * reaches (the glass, or the touch if the touch is inside).
 */
export function pulled(base: number[], touch: number, at: { x: number; y: number }) {
  const a = Math.atan2(at.y, at.x);
  const reach = Math.min(Math.max(Math.hypot(at.x, at.y), 0.25), RADIUS);
  return base.map((b) => {
    const d = Math.abs(angleDiff(b, a));
    const near = 1 - Math.min(1, d / 1.4);
    const pull = touch * near * near * (3 - 2 * near);   // smoothstep: the nearest few move, the far side stays
    return { angle: b + angleDiff(a, b) * pull, reach: RADIUS + (reach - RADIUS) * pull, pull };
  });
}

/** Pointer position in the canvas (CSS px) to globe space: centre 0,0, the short side's half is 1, y up. */
export function toGlobe(x: number, y: number, w: number, h: number) {
  const s = Math.min(w, h) / 2;
  return { x: (x - w / 2) / s, y: (h / 2 - y) / s };
}

/** How firmly a pointer touches: pressed is full; a hovering mouse near the glass pulls gently; far away, nothing. */
export function touchStrength(at: { x: number; y: number }, pressed: boolean, hover = 0.6) {
  const r = Math.hypot(at.x, at.y);
  if (r > RADIUS * 1.35) return 0;
  return pressed ? 1 : hover * Math.min(1, (RADIUS * 1.35 - r) / (RADIUS * 0.35));
}

/** A discharge fades over about half a second at 60 fps, independent of frame rate. */
export const decay = (burst: number, dt: number) => burst * Math.exp(-dt * 6);
