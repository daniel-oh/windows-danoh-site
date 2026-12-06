"use client";

import { useAtomValue } from "jotai";
import { useEffect, useRef, useState } from "react";
import { windowAtomFamily } from "@/state/window";
import { useMotionAllowed } from "@/lib/useMotionAllowed";
import { FILAMENTS, RADIUS, THEMES, baseAngles, decay, pulled, toGlobe, touchStrength } from "@/lib/plasma/model";
import styles from "./Plasma.module.css";

// A plasma globe in a Win98 window: the one program on the desktop that
// looks like it came from the future. Filaments of charge wander from a
// bright core to the glass; a touch gathers them to your finger, a press
// discharges. Raw WebGL2 and one fragment shader, no library.
//
// What keeps it cheap: the motion (filament angles, the pull of a touch,
// the discharge) is computed on the CPU in lib/plasma/model.ts and handed
// over as uniforms, so the shader only draws. The drawing buffer is capped
// at 720px on its long side whatever the screen, and the loop stops when
// the window is minimised, scrolled out of view or the tab is hidden.
// Without WebGL2 a still, CSS-drawn globe stands in. Under reduced motion
// the gas drifts slowly, nothing flickers, and a press does not flash.

const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 u_res; uniform float u_time; uniform float u_burst; uniform float u_power; uniform float u_calm;
uniform float u_ang[${FILAMENTS}]; uniform float u_reach[${FILAMENTS}]; uniform float u_pull[${FILAMENTS}];
uniform vec3 u_core; uniform vec3 u_arc; uniform vec3 u_rim;
out vec4 o;
const float PI = 3.14159265; const float R = ${RADIUS.toFixed(3)};
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 3; i++){ v += a * noise(p); p *= 2.07; a *= .5; } return v; }
float adiff(float a, float b){ return mod(a - b + PI, 2. * PI) - PI; }
void main(){
  vec2 uv = (gl_FragCoord.xy - .5 * u_res) / min(u_res.x, u_res.y) * 2.;
  float r = length(uv), th = atan(uv.y, uv.x), t = u_time;
  float inside = smoothstep(R + .006, R - .006, r);
  vec3 col = vec3(.012, .01, .028) * (1.2 - .5 * r);           // the room: near black, faintly violet
  float arcs = 0., contact = 0.;
  for (int i = 0; i < ${FILAMENTS}; i++){
    float fi = float(i), reach = u_reach[i] * u_power, pull = u_pull[i];
    float rr = clamp(r / max(reach, .001), 0., 1.2);
    // the path wanders more the further it gets from the core; crackle is the fine jitter on top
    // The wander is pinned at both ends: zero at the core and zero again where the tendril lands,
    // so every one arrives exactly at its contact point instead of stopping short beside it.
    float env = rr * (1. - pow(smoothstep(.55, 1., rr), 1.5));
    float wig = (fbm(vec2(r * 3.2 - t * 1.5, fi * 7.3 + t * .35)) - .5) * 1.9 * env;
    wig += (noise(vec2(r * 17. - t * 8., fi * 11.)) - .5) * .3 * env * (1. - u_calm);
    float path = u_ang[i] + wig * (1. - .55 * pull);
    float d = abs(adiff(th, path)) * r;
    // thicker toward the glass, flaring into a foot where it meets it; a touch makes one fat and bright
    // (the foot only where the end is on the glass: a fat strand ending in mid-air is cut square, and that edge reads as a ring)
    float onGlass = smoothstep(R - .05, R - .005, reach);
    float w = (.004 + .006 * rr + .012 * smoothstep(.86, 1., rr) * onGlass) * (1. + 1.1 * pull) + .004 * u_burst;
    float along = smoothstep(reach + .014, reach - mix(.05, .01, onGlass), r) * smoothstep(.02, .09, r);
    // a fork that comes and goes: it leaves the tendril past halfway and lands a little to one side
    float side = hash(vec2(fi, 3.)) < .5 ? -1. : 1.;
    float gate = smoothstep(.42, .62, noise(vec2(t * .45, fi * 9.))) * (1. - pull) * (1. - u_calm);
    float d2 = abs(adiff(th, path + side * .2 * smoothstep(.45, 1., rr))) * r;
    float w2 = w * .6; float line2 = w2 / (d2 + w2 * .5);
    arcs += along * gate * smoothstep(.45, .6, rr) * line2 * line2 * .55;
    float flick = mix(.72 + .28 * noise(vec2(t * 13. + fi * 5., fi)), 1., u_calm);
    float line = w / (d + w * .5);
    // the soft glow round each tendril, measured as from a capsule: past the tip it rounds off instead of being cut
    float halo = .02 / (length(vec2(d, max(r - reach, 0.))) + .02);
    float soft = smoothstep(.02, .09, r);
    arcs += flick * (along * line * line * (1. + 1.6 * pull) + soft * halo * halo * .12 * (1. + 2. * pull));
    // where it lands: a glow spread along the glass, or a round spark under a fingertip inside it
    float da = adiff(th, u_ang[i]) * r, dr = r - reach;
    // (spread only when the end is actually on the glass: a half-pulled tendril ends in mid-air, and a spread glow there draws an arc)
    contact += (1. + 5. * pull) / (da * da * mix(900., 240., onGlass) + dr * dr * mix(900., 2400., onGlass) + 1.) * smoothstep(.6, 1., u_power);
    contact += gate * onGlass * .5 / (pow(adiff(th, u_ang[i] + side * .2) * r, 2.) * 400. + dr * dr * 2400. + 1.) * smoothstep(.6, 1., u_power);
  }
  float core = .06 / (r * r * 7. + .06) + .5 * exp(-r * r * 260.);
  vec3 gas = u_core * core * (.75 + .5 * fbm(vec2(th * 2. + t * .7, r * 6. - t * 1.6)));
  gas += u_arc * arcs * .75 + u_core * arcs * arcs * .04;              // the hottest strands burn toward white
  gas += mix(u_arc, u_core, .45) * contact * .35;
  gas += u_arc * .07 * fbm(uv * 2.4 + t * .04) * (1. - r / R);   // a faint haze of charged gas
  gas += u_arc * u_burst * .45 * (1. - r / R);
  col += gas * inside * u_power + u_core * core * inside * (1. - u_power) * .6;
  // the glass: a cool rim, a thin edge, one window-shaped highlight
  col += u_rim * smoothstep(R - .12, R, r) * inside * .3;
  col += u_rim * exp(-abs(r - R) * 140.) * .55;
  vec2 h = (uv - vec2(-.34, .4)) * vec2(1., 1.7); col += vec3(1.) * exp(-dot(h, h) * 38.) * inside * .3;
  col += u_arc * .07 / (1. + pow(max(r - R, 0.) * 8., 2.)) * (1. - inside) * u_power;   // light spilling into the room
  // the surface it stands on: a faint pool of its own light just under the glass
  vec2 fl = vec2(uv.x, uv.y + R + .09); col += u_arc * .09 * exp(-(fl.x * fl.x * 5. + fl.y * fl.y * 160.)) * u_power * (1. + u_burst);
  col = 1. - exp(-col * 1.5);
  o = vec4(col, 1.);
}`;

const MAX_BUFFER = 720;

export function Plasma({ id }: { id: string }) {
  const win = useAtomValue(windowAtomFamily(id));
  const motion = useMotionAllowed();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [theme, setTheme] = useState(0);
  const [failed, setFailed] = useState(false);
  const HINT = "Touch the glass. Press to discharge.";
  const [hint, setHint] = useState(HINT);
  // "Zap." is a moment, not a state: the instruction comes back after it
  useEffect(() => {
    if (hint === HINT) return;
    const t = setTimeout(() => setHint(HINT), 1400);
    return () => clearTimeout(t);
  }, [hint]);
  const live = useRef({ theme: 0, motion: true, ptr: { x: 0, y: 0 }, target: 0, touch: 0, pressed: false, burst: 0, visible: true, minimized: false });

  useEffect(() => { live.current.theme = theme; }, [theme]);
  useEffect(() => { live.current.motion = motion; }, [motion]);
  useEffect(() => { live.current.minimized = win.status === "minimized"; }, [win.status]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) { requestAnimationFrame(() => setFailed(true)); return; }
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { requestAnimationFrame(() => setFailed(true)); return; }
    gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const U = { res: u("u_res"), time: u("u_time"), burst: u("u_burst"), power: u("u_power"), calm: u("u_calm"), ang: u("u_ang"), reach: u("u_reach"), pull: u("u_pull"), core: u("u_core"), arc: u("u_arc"), rim: u("u_rim") };

    const size = () => {
      const r = canvas.getBoundingClientRect();
      const scale = Math.min(window.devicePixelRatio || 1, 2, MAX_BUFFER / Math.max(r.width, r.height, 1));
      canvas.width = Math.max(1, Math.round(r.width * scale)); canvas.height = Math.max(1, Math.round(r.height * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    const ro = new ResizeObserver(size); ro.observe(canvas); size();
    const io = new IntersectionObserver(([e]) => { live.current.visible = e.isIntersecting; });
    io.observe(canvas);

    let raf = 0, last = performance.now(), clock = 0, power = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const L = live.current;
      if (document.hidden || !L.visible || L.minimized) { last = now; return; }
      const dt = Math.min((now - last) / 1000, 0.1); last = now;
      clock += dt * (L.motion ? 1 : 0.12);
      power = L.motion ? Math.min(1, power + dt / 0.9) : 1;          // it powers on, once
      L.touch += (L.target - L.touch) * Math.min(1, dt * (L.target > L.touch ? 10 : 4));
      L.burst = L.motion ? decay(L.burst, dt) : 0;
      const f = pulled(baseAngles(clock), L.touch, L.ptr);
      const th = THEMES[L.theme];
      gl.uniform2f(U.res, canvas.width, canvas.height);
      gl.uniform1f(U.time, clock); gl.uniform1f(U.burst, L.burst); gl.uniform1f(U.power, power * power * (3 - 2 * power)); gl.uniform1f(U.calm, L.motion ? 0 : 1);
      gl.uniform1fv(U.ang, f.map((x) => x.angle)); gl.uniform1fv(U.reach, f.map((x) => x.reach)); gl.uniform1fv(U.pull, f.map((x) => x.pull));
      gl.uniform3fv(U.core, th.core); gl.uniform3fv(U.arc, th.arc); gl.uniform3fv(U.rim, th.rim);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); gl.getExtension("WEBGL_lose_context")?.loseContext(); };
  }, []);

  // Pointer: a mouse near the glass pulls gently, a press (or a finger) pulls hard and discharges.
  const at = (e: React.PointerEvent) => { const r = e.currentTarget.getBoundingClientRect(); return toGlobe(e.clientX - r.left, e.clientY - r.top, r.width, r.height); };
  const onMove = (e: React.PointerEvent) => { const L = live.current; L.ptr = at(e); L.target = touchStrength(L.ptr, L.pressed || e.pointerType === "touch"); };
  const onDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const L = live.current; L.pressed = true; L.ptr = at(e); L.target = touchStrength(L.ptr, true);
    if (L.target > 0) { L.burst = 1; setHint("Zap."); }
  };
  const onUp = (e: React.PointerEvent) => { const L = live.current; L.pressed = false; L.target = e.pointerType === "touch" ? 0 : touchStrength(L.ptr, false); };
  const onLeave = () => { const L = live.current; if (!L.pressed) L.target = 0; };
  // Keyboard: the arrows walk a fingertip round the glass, Space or Enter discharges.
  const kbd = useRef(Math.PI / 4);
  const onKey = (e: React.KeyboardEvent) => {
    const L = live.current;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") kbd.current += 0.25;
    else if (e.key === "ArrowRight" || e.key === "ArrowDown") kbd.current -= 0.25;
    else if (e.key === " " || e.key === "Enter") { L.burst = 1; L.target = 1; setHint("Zap."); }
    else return;
    e.preventDefault();
    L.ptr = { x: Math.cos(kbd.current) * RADIUS * 0.95, y: Math.sin(kbd.current) * RADIUS * 0.95 };
    L.target = 1;
  };
  const onKeyUp = () => { live.current.target = 0.6; };

  return (
    <div className={styles.root} data-theme={THEMES[theme].id}>
      <div className={styles.toolbar} role="group" aria-label="Gas">
        {THEMES.map((t, i) => (
          <button key={t.id} type="button" aria-pressed={i === theme} onClick={() => setTheme(i)}>
            <span className={styles.swatch} style={{ background: `rgb(${t.arc.map((c) => Math.round(c * 255)).join(",")})` }} aria-hidden="true" />
            {t.label}
          </button>
        ))}
      </div>
      <div className={styles.stage}>
        <canvas
          ref={canvasRef}
          className={styles.canvas}
          hidden={failed}
          tabIndex={0}
          role="img"
          aria-label={`A plasma globe with ${THEMES[theme].label} gas. Use the arrow keys to move your fingertip round the glass, and Space to discharge.`}
          onPointerMove={onMove}
          onPointerDown={onDown}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onPointerLeave={onLeave}
          onKeyDown={onKey}
          onKeyUp={onKeyUp}
          onBlur={() => { live.current.target = 0; }}
        />
        {failed && <div className={styles.still} role="img" aria-label="A plasma globe. This browser can't draw the live version." />}
      </div>
      <div className="status-bar">
        <p className="status-bar-field" aria-live="polite">{failed ? "This browser can't run the live globe." : hint}</p>
        <p className={`status-bar-field ${styles.gas}`}>{THEMES[theme].label}</p>
      </div>
    </div>
  );
}
