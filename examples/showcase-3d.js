/**
 * 3D showcase: five short scenes made to show what the library can do, and a reel that plays
 * them back to back (with a title card) as one trailer video.
 *
 *     npx tsanim render examples/showcase-3d.js showcase-reel -qh
 *
 * Everything here is computed from the scene time, so every frame is the same however you seek.
 * Each scene is a function of `t0`, the time it starts at: `always` gets the time of the whole
 * scene it is in, so the reel passes each part its start time.
 */
import {
  defscene, scene, join, play, wait, add, create, transform, fadeIn, fadeOut, write, laggedStart,
  setCamera, moveCamera, orbitCamera, setBackground, setLight, moveLight, always, trace,
  sphere, surface, torus, path, line, circle, group, text, title, parametricCurve,
  cameraView, follow, screenRect, deg, tau, pi,
} from "../src/browser/index.js";

const space = "#05070d";

/** A colour part-way along a list of hex colours (t from 0 to 1). */
function ramp(colors, t) {
  const rgb = colors.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255));
  const x = Math.max(0, Math.min(1, t)) * (rgb.length - 1);
  const i = Math.min(rgb.length - 2, Math.floor(x)), u = x - i;
  return rgb[i].map((c, k) => c + (rgb[i + 1][k] - c) * u);
}

/** Deterministic pseudo-random numbers (so the stars are the same in every frame). */
function seeded(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/** A small caption at the bottom of the screen, pinned while the camera moves. */
const caption = (s, color = "grey") => text(s, { fontSize: 30, color, at: [0, -3.5], fixed: true });

// ---------------------------------------------------------------------------------------
// --- 1. The Lorenz attractor ---
// ---------------------------------------------------------------------------------------
// The butterfly of chaos theory, integrated step by step and drawn in coloured stages while
// the camera circles it. A bright bead rides the front of the curve.
const lorenzPoints = (() => {
  const sigma = 10, rho = 28, beta = 8 / 3, dt = 0.005, k = 0.12;
  let x = 0.1, y = 0, z = 0;
  const pts = [];
  for (let i = 0; i < 9000; i++) {
    // midpoint (second-order) step: steady enough for a smooth curve
    const dx1 = sigma * (y - x), dy1 = x * (rho - z) - y, dz1 = x * y - beta * z;
    const xm = x + dx1 * dt / 2, ym = y + dy1 * dt / 2, zm = z + dz1 * dt / 2;
    x += sigma * (ym - xm) * dt;
    y += (xm * (rho - zm) - ym) * dt;
    z += (xm * ym - beta * zm) * dt;
    if (i > 200 && i % 3 === 0) pts.push([k * x, k * y, k * (z - 25)]);   // skip the start-up
  }
  return pts;
})();
const lorenzStages = 60;
const lorenzColors = ["#3b82f6", "#22d3ee", "#a3e635", "#facc15", "#f97316", "#ef4444"];
const lorenzSegments = Array.from({ length: lorenzStages }, (_, i) => {
  const per = Math.ceil(lorenzPoints.length / lorenzStages);
  const pts = lorenzPoints.slice(i * per, Math.min(lorenzPoints.length, (i + 1) * per + 1));
  return path(pts, { color: ramp(lorenzColors, i / (lorenzStages - 1)), strokeWidth: 2.5 });
});
const lorenzDraw = 9;            // seconds of drawing
const lorenzStart = 1;           // when the drawing starts (after the title)
const bead = sphere({ radius: 0.09, color: "white", unlit: true, res: [12, 8] });

const lorenzSteps = (t0 = 0) => [
  setBackground(space),
  setCamera({ phi: deg(72), theta: deg(-50), zoom: 1.05, projection: "persp" }),
  play(fadeIn("title", title("The Lorenz attractor")), fadeIn("cap", caption("dx/dt = σ(y − x)   dy/dt = x(ρ − z) − y   dz/dt = xy − βz"))),
  always("bead", (_s, t) => {
    const f = (t - t0 - lorenzStart) / lorenzDraw;
    if (f <= 0 || f >= 1) return undefined;
    return { ...bead, pos: lorenzPoints[Math.floor(f * (lorenzPoints.length - 1))] };
  }),
  play({ runTime: lorenzDraw, rate: "linear" },
    laggedStart(lorenzSegments.map((sg, i) => create(`lz${i}`, sg)), { lagRatio: 1 }),
    orbitCamera(deg(150))),
  play({ runTime: 4, rate: "smooth" }, moveCamera({ phi: deg(40), theta: deg(160), zoom: 1.08 })),
  wait(0.5)];
defscene("lorenz-attractor", lorenzSteps());

// ---------------------------------------------------------------------------------------
// --- 2. Interference of two waves ---
// ---------------------------------------------------------------------------------------
// A water surface recomputed every frame: two sources send out ripples that add up and cancel.
const sources = [[-1.6, 0], [1.6, 0]];
const ripplesStart = 1;
function water(t) {
  return surface((u, v) => {
    let h = 0;
    for (const [sx, sy] of sources) {
      const r = Math.hypot(u - sx, v - sy);
      h += 0.32 * Math.sin(3.2 * r - 4 * t) / (1 + 0.35 * r);
    }
    return [u, v, h];
  }, { u: [-5.5, 5.5], v: [-4, 4], res: [90, 66], color: "#38bdf8" });
}
const sourceBall = sphere({ radius: 0.16, color: "#f43f5e", res: [16, 10] });

const waveSteps = (t0 = 0) => [
  setBackground(space),
  setCamera({ phi: deg(62), theta: deg(-70), zoom: 0.95, projection: "persp" }),
  setLight({ pos: [-6, -8, 9], intensity: 2.4, ambient: 0.55 }),
  play(fadeIn("title", title("Two waves interfere")), fadeIn("cap", caption("h = Σ sin(k·r − ω·t) / (1 + r)", "white"))),
  always("water", (_s, t) => {
    const local = t - t0 - ripplesStart;
    return { ...water(local), opacity: Math.min(1, Math.max(0, local)) };      // fades in over a second
  }),
  ...sources.map(([x, y], i) => always(`src-${i}`, (_s, t) => ({ ...sourceBall, pos: [x, y, 0.35 * Math.sin(4 * (t - t0 - ripplesStart))] }))),
  play({ runTime: 7, rate: "linear" }, orbitCamera(deg(80))),
  // from above, a low light from the side makes the crests and the still lines between them stand out
  play({ runTime: 3 }, moveCamera({ phi: deg(8), theta: deg(-90), zoom: 1.1 }),
    moveLight({ pos: [-9, -2, 2.2], intensity: 3.2, ambient: 0.25 })),
  wait(1.5)];
defscene("wave-interference", waveSteps());

// ---------------------------------------------------------------------------------------
// --- 3. DNA double helix ---
// ---------------------------------------------------------------------------------------
// Two backbones, base pairs in matching colours, and the molecule turning in front of a moving camera.
const dnaPairs = 20, dnaRadius = 1.15, dnaHeight = 5.2, dnaTurns = 2;
const dnaAngle = (i) => (tau * dnaTurns * i) / (dnaPairs - 1);
const dnaZ = (i) => -dnaHeight / 2 + (dnaHeight * i) / (dnaPairs - 1);
const strand = (phase, color) => parametricCurve(
  s => [dnaRadius * Math.cos(tau * dnaTurns * s + phase), dnaRadius * Math.sin(tau * dnaTurns * s + phase), -dnaHeight / 2 + dnaHeight * s],
  0, 1, { color, strokeWidth: 7 });
const basePairs = [["#ef4444", "#facc15"], ["#22c55e", "#3b82f6"]];       // A-T, C-G
const rungs = Array.from({ length: dnaPairs }, (_, i) => {
  const a = dnaAngle(i), z = dnaZ(i);
  const p = [dnaRadius * Math.cos(a), dnaRadius * Math.sin(a), z];
  const q = [dnaRadius * Math.cos(a + pi), dnaRadius * Math.sin(a + pi), z];
  const mid = [0, 0, z];
  const [c1, c2] = basePairs[(i * 7) % 3 === 0 ? 1 : 0];                  // a fixed, irregular sequence
  const [ca, cb] = i % 2 ? [c2, c1] : [c1, c2];
  return group([
    line(p, mid, { color: ca, strokeWidth: 6 }), line(mid, q, { color: cb, strokeWidth: 6 }),
    sphere({ radius: 0.13, color: "white", at: p, res: [12, 8] }),
    sphere({ radius: 0.13, color: "white", at: q, res: [12, 8] }),
  ]);
});

const dnaSteps = () => [
  setBackground(space),
  setCamera({ phi: deg(78), theta: deg(-90), zoom: 0.95, projection: "persp" }),
  play(fadeIn("title", title("The double helix")), fadeIn("cap", caption("two strands, base pairs A–T and C–G"))),
  play({ runTime: 2.5 }, create("s1", strand(0, "#a78bfa")), create("s2", strand(pi, "#60a5fa"))),
  play({ runTime: 3, rate: "linear" }, laggedStart(rungs.map((r, i) => fadeIn(`bp${i}`, r)), { lagRatio: 0.25 })),
  play({ runTime: 6, rate: "linear" }, orbitCamera(deg(240))),
  play({ runTime: 2.5 }, moveCamera({ phi: deg(58), zoom: 1.05 })),
  wait(0.5)];
defscene("dna-helix", dnaSteps());

// ---------------------------------------------------------------------------------------
// --- 4. Impossible shapes ---
// ---------------------------------------------------------------------------------------
// One surface morphs from a sphere into a Möbius strip (one side, one edge), a Klein bottle
// (no inside), a torus and back. The checker texture shows how the surface twists.
const checker = { checker: ["#1d4ed8", "#fbbf24"], n: [24, 8] };
const mobius = surface((u, v) => {
  const R = 2, w = 0.9 * v;
  return [(R + w * Math.cos(u / 2)) * Math.cos(u), (R + w * Math.cos(u / 2)) * Math.sin(u), w * Math.sin(u / 2)];
}, { u: [0, tau], v: [-1, 1], texture: checker });
const klein = surface((u, v) => {
  const r = 1.7, a = r + Math.cos(u / 2) * Math.sin(v) - Math.sin(u / 2) * Math.sin(2 * v);
  return [0.95 * a * Math.cos(u), 0.95 * a * Math.sin(u), 0.95 * (Math.sin(u / 2) * Math.sin(v) + Math.cos(u / 2) * Math.sin(2 * v))];
}, { u: [0, tau], v: [0, tau], texture: checker });
const label = (s) => text(s, { fontSize: 40, at: [0, -3.4], fixed: true });

const shapeSteps = () => [
  setBackground(space),
  setCamera({ phi: deg(65), theta: deg(-60), zoom: 1.1, projection: "persp" }),
  play(fadeIn("title", title("One surface, many shapes"))),
  play(create("s", sphere({ radius: 1.8, texture: checker })), fadeIn("name", label("sphere"))),
  play({ runTime: 2.5 }, transform("s", mobius), transform("name", label("Möbius strip: one side, one edge")), orbitCamera(deg(40))),
  play({ runTime: 2, rate: "linear" }, orbitCamera(deg(70))),
  play({ runTime: 2.5 }, transform("s", klein), transform("name", label("Klein bottle: no inside or outside")), orbitCamera(deg(40))),
  play({ runTime: 2, rate: "linear" }, orbitCamera(deg(70))),
  play({ runTime: 2.5 }, transform("s", torus({ major: 1.8, minor: 0.7, texture: checker, color: "white" })), transform("name", label("torus")), moveCamera({ phi: deg(40) })),
  play({ runTime: 2 }, transform("s", sphere({ radius: 1.8, texture: checker })), transform("name", label("and back to a sphere")), moveCamera({ phi: deg(65) })),
  wait(0.5)];
defscene("impossible-shapes", shapeSteps());

// ---------------------------------------------------------------------------------------
// --- 5. A solar system with a chase camera ---
// ---------------------------------------------------------------------------------------
// Planets on their orbits, a moon around the third one, trails, a field of stars, and a
// second camera in the corner that follows the blue planet.
const planets = [
  { id: "p1", r: 2.0, size: 0.18, speed: 1.6, color: "#a8a29e" },
  { id: "p2", r: 3.0, size: 0.28, speed: 1.15, color: "#fbbf24" },
  { id: "p3", r: 4.2, size: 0.32, speed: 0.8, color: "#3b82f6" },
  { id: "p4", r: 5.6, size: 0.24, speed: 0.55, color: "#ef4444" },
];
const at = (p, t) => [p.r * Math.cos(p.speed * t + p.r), p.r * Math.sin(p.speed * t + p.r), 0];
const stars = (() => {
  const rnd = seeded(7);
  return group(Array.from({ length: 160 }, () => {
    const th = rnd() * tau, ph = Math.acos(2 * rnd() - 1), R = 22 + 6 * rnd();
    return sphere({ radius: 0.05 + 0.06 * rnd(), color: "white", unlit: true, res: [6, 4],
      at: [R * Math.sin(ph) * Math.cos(th), R * Math.sin(ph) * Math.sin(th), R * Math.cos(ph)] });
  }));
})();
const planetMobs = Object.fromEntries(planets.map(p => [p.id, sphere({ radius: p.size, color: p.color, res: [24, 16] })]));
const moonMob = sphere({ radius: 0.09, color: "#e5e7eb", res: [12, 8] });

const solarSteps = (t0 = 0) => [
  setBackground(space),
  setCamera({ phi: deg(62), theta: deg(-60), zoom: 0.62, projection: "persp" }),
  setLight({ pos: [0, 0, 6], intensity: 1.6, ambient: 1.1 }),
  add("stars", stars),
  add("sun", sphere({ radius: 0.85, color: "#fde047", unlit: true })),
  ...planets.map(p => add(`ring-${p.id}`, circle({ radius: p.r, color: "#334155", strokeWidth: 1.5, detail: 256 }))),
  ...planets.map(p => always(p.id, (_s, t) => ({ ...planetMobs[p.id], pos: at(p, t - t0) }))),
  always("moon", (_s, t) => {
    const c = at(planets[2], t - t0), m = 4 * (t - t0);
    return { ...moonMob, pos: [c[0] + 0.6 * Math.cos(m), c[1] + 0.6 * Math.sin(m), 0.1 * Math.sin(m)] };
  }),
  trace("trail-p3", "p3", { color: "#3b82f6", strokeWidth: 2 }),
  trace("trail-p2", "p2", { color: "#fbbf24", strokeWidth: 2 }),
  play(fadeIn("title", title("A solar system"))),
  cameraView("chase", {
    display: screenRect("bottom-right"),
    camera: { phi: deg(70), theta: deg(-30), zoom: 3.2, projection: "persp" },
    label: "chase camera",
  }),
  follow("chase", "p3"),
  play({ runTime: 8, rate: "linear" }, orbitCamera(deg(100))),
  play({ runTime: 3 }, moveCamera({ phi: deg(20), zoom: 0.7 })),
  wait(1)];
defscene("solar-system", solarSteps());

// ---------------------------------------------------------------------------------------
// --- The reel ---
// ---------------------------------------------------------------------------------------
// Title card, the five scenes, an end card: one video to show what the library does.
const card = (big, small) => [
  setBackground(space),
  play({ runTime: 1.2 }, write("big", text(big, { fontSize: 96, fixed: true, at: [0, 0.4] }))),
  play(fadeIn("small", text(small, { fontSize: 36, color: "grey", fixed: true, at: [0, -0.9] }))),
  wait(1.2),
  play(fadeOut("big"), fadeOut("small"))];

/** The reel's parts in order, each built with the time it starts at in the reel. */
function reel() {
  const makers = [
    () => card("tsanim", "math animation in TypeScript, in 3D"),
    lorenzSteps, waveSteps, dnaSteps, shapeSteps, solarSteps,
    () => card("tsanim", "npm install tsanim"),
  ];
  const parts = [];
  let t0 = 0;
  for (const make of makers) {
    const sc = scene(...make(t0));
    parts.push(sc);
    t0 += sc.duration;
  }
  return join(...parts);
}

defscene("showcase-reel", reel().steps);
