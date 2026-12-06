import { FILAMENTS, RADIUS, THEMES, angleDiff, baseAngles, decay, pulled, toGlobe, touchStrength } from "./model";

describe("plasma globe model", () => {
  it("spreads the filaments round the globe when nobody touches it", () => {
    for (let t = 0; t < 600; t += 0.7) {
      const a = baseAngles(t);
      expect(a).toHaveLength(FILAMENTS);
      const s = a.map((x) => ((x % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)).sort((p, q) => p - q);
      const gaps = s.map((x, i) => (i ? x - s[i - 1] : x + 2 * Math.PI - s[s.length - 1]));
      expect(Math.min(...gaps)).toBeGreaterThan(0.15);
    }
  });

  it("leaves everything alone with no touch", () => {
    const base = baseAngles(3);
    const p = pulled(base, 0, { x: 0.5, y: 0 });
    p.forEach((f, i) => { expect(f.angle).toBeCloseTo(base[i]); expect(f.reach).toBeCloseTo(RADIUS); });
  });

  it("gathers the nearest filament onto a firm touch and leaves the far side", () => {
    const base = baseAngles(0);
    const at = { x: Math.cos(base[0] + 0.2) * 0.5, y: Math.sin(base[0] + 0.2) * 0.5 };
    const p = pulled(base, 1, at);
    expect(Math.abs(angleDiff(p[0].angle, Math.atan2(at.y, at.x)))).toBeLessThan(0.05);
    expect(p[0].reach).toBeCloseTo(0.5, 1);
    const far = p.reduce((m, f) => (f.pull < m.pull ? f : m));
    expect(far.pull).toBe(0);
    expect(far.reach).toBeCloseTo(RADIUS);
  });

  it("maps the canvas centre to the globe centre and keeps the globe round on any shape", () => {
    expect(toGlobe(200, 150, 400, 300)).toEqual({ x: 0, y: 0 });
    expect(toGlobe(350, 150, 400, 300).x).toBeCloseTo(1);
    expect(toGlobe(200, 0, 400, 300).y).toBeCloseTo(1);
  });

  it("pulls hard when pressed, gently when hovering, not at all far away", () => {
    expect(touchStrength({ x: 0.3, y: 0 }, true)).toBe(1);
    const hover = touchStrength({ x: 0.3, y: 0 }, false);
    expect(hover).toBeGreaterThan(0); expect(hover).toBeLessThan(1);
    expect(touchStrength({ x: 2, y: 0 }, true)).toBe(0);
  });

  it("fades a discharge at the same rate whatever the frame rate", () => {
    let a = 1, b = 1;
    for (let i = 0; i < 60; i++) a = decay(a, 1 / 60);
    for (let i = 0; i < 30; i++) b = decay(b, 1 / 30);
    expect(a).toBeCloseTo(b, 6);
    expect(a).toBeLessThan(0.01);
  });

  it("has three gases with valid colours", () => {
    expect(THEMES.map((t) => t.id)).toEqual(["plasma", "ion", "danoh"]);
    for (const t of THEMES) for (const c of [t.core, t.arc, t.rim]) for (const v of c) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(1); }
  });
});
