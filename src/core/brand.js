/**
 * Channel branding: an intro and outro around a lesson, and a watermark.
 *
 *     brand(lesson, { intro: channelIntro, outro: channelOutro, watermark: "Hanzi with Tam" })
 *
 * `join` plays scenes one after another, clearing the screen between them or playing a
 * `transition` (fade, slide).
 */
import * as a from "./anim.js";
import * as s from "./shapes.js";
import * as solids from "./solids.js";
import * as lay from "./layout.js";
                                                            
import { selectKeys } from "./util.js";

export const watermarkId = "clanim.brand/watermark";

/** A step that removes everything and resets the camera and light. */
export function clearScreen()       {
  return {
    dur: 0,
    anims: [a.anim((st) => ({ ...st, ...selectKeys(a.emptyState, ["mobs", "camera", "light", "always", "traces", "background"]) }))],
  };
}

// ---------------------------------------------------------------
// Transitions between scenes
// ---------------------------------------------------------------
/** The kinds of transition: `transition("slide-left")`. */
export const transitionKinds = ["fade", "slide-left", "slide-right", "slide-up", "slide-down"];

/**
 * A transition, for `join` and `brand`: `join(a, transition("slide-left"), b)`.
 * The old scene's last picture leaves in the first half of `dur` (default 1 s), and the new
 * scene's first picture arrives in the second half. Slides follow the camera, so they work in 3D.
 */
export function transition(kind = "fade", { dur = 1 } = {}) {
  if (!transitionKinds.includes(kind)) {
    throw new Error(`no transition "${kind}". Transitions: ${transitionKinds.join(", ")}`);
  }
  if (!(dur > 0)) throw new Error("a transition needs a duration above 0");
  return { transition: kind, dur };
}

const isTransition = (x) => x != null && typeof x === "object" && typeof x.transition === "string" && !("steps" in x);
const toTransition = (x) => (typeof x === "string" ? transition(x) : x);

const add3 = (p, q) => [p[0] + q[0], p[1] + q[1], (p[2] ?? 0) + (q[2] ?? 0)];
const mul3 = (p, k) => [p[0] * k, p[1] * k, p[2] * k];
const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];

/**
 * A scene picture `k` of the way out of view (0 = in place, 1 = gone). `dir` is the direction the
 * picture moves, in screen terms. Fixed things (titles, captions) and views move on the screen;
 * everything else moves in the world along the camera's own right and up, so 3D scenes slide too.
 */
function moved(st, kind, k, dir, frame) {
  const keep = (id) => id === watermarkId;
  if (kind === "fade") {
    const mobs = Object.fromEntries(Object.entries(st.mobs).map(([id, m]) =>
      [id, keep(id) ? m : { ...m, opacity: (m.opacity ?? 1) * (1 - k) }]));
    return { ...st, mobs, always: [], traces: [] };
  }
  const [fw, fh] = frame;
  const dx = dir[0] * fw * k, dy = dir[1] * fh * k;              // screen units
  const { phi, theta, zoom = 1 } = st.camera;
  const right = [-Math.sin(theta), Math.cos(theta), 0];
  const view = [Math.sin(phi) * Math.cos(theta), Math.sin(phi) * Math.sin(theta), Math.cos(phi)];
  const up = cross(view, right);
  const world = add3(mul3(right, dx / zoom), mul3(up, dy / zoom));
  const mobs = Object.fromEntries(Object.entries(st.mobs).map(([id, m]) => {
    if (keep(id)) return [id, m];
    if (m.kind === "view" || m.kind === "zoom") {
      const [x, y, w, h] = m.display;
      return [id, { ...m, display: [x + dx, y + dy, w, h] }];
    }
    return [id, { ...m, pos: add3(m.pos, m.fixed ? [dx, dy, 0] : world) }];
  }));
  return { ...st, mobs, always: [], traces: [] };
}

const directionOf = { "slide-left": [-1, 0], "slide-right": [1, 0], "slide-up": [0, 1], "slide-down": [0, -1] };

/** Steps that take `from` out and bring `to` in. */
function transitionSteps(from, to, { transition: kind, dur }) {
  const dir = directionOf[kind] ?? [0, 0];
  const f = a.scene(...from.steps), g = a.scene(...to.steps);       // a consistent timeline, whatever made them
  const last = a.stateAt(f, f.duration), first = a.stateAt(g, 0);
  const frameOf = (sc) => lay.formats[sc.format ?? "landscape"];
  return [
    { dur: dur / 2, anims: [a.anim((_s, p) => moved(last, kind, p, dir, frameOf(from)), { rate: "smooth" })] },
    clearScreen(),
    // the new picture comes in from the other side, moving the same way
    { dur: dur / 2, anims: [a.anim((_s, p) => moved(first, kind, 1 - p, [-dir[0], -dir[1]], frameOf(to)), { rate: "smooth" })] },
  ];
}

/**
 * One scene from several, in order. Between two scenes the screen is cleared, or a
 * `transition(...)` placed between them plays: `join(a, transition("slide-left"), b)`.
 * The first scene's format is kept. `undefined` scenes are skipped.
 */
export function join(...items) {
  const list = items.filter((x) => x !== null && x !== undefined);
  const scenes = list.filter((x) => !isTransition(x));
  const steps = [a.setFormat(scenes[0]?.format ?? "landscape")];
  let prev, pending;
  for (const x of list) {
    if (isTransition(x)) { pending = x; continue; }
    if (prev) {
      if (pending) steps.push(...transitionSteps(prev, x, pending));
      else steps.push(clearScreen());
    }
    steps.push(x.steps);
    prev = x;
    pending = undefined;
  }
  return a.scene(...steps);
}
/** Text (or a .png / .jpg logo) in the bottom-right corner, half transparent. */
export function watermarkMob(x        , { corner = "dr", opacity = 0.55, size = 26 }            = {})          {
  const m = /\.(png|jpe?g|webp)$/i.test(x)
    ? solids.image(x, { width: 1.6, height: 0.9 })
    : s.text(x, { fontSize: size, color: "white" });
  return { ...lay.toCorner(m, corner       , { buff: 0.25 }), opacity, z: 100, fixed: true };
}

/**
 * The scene with an intro before it, an outro after it and a watermark on top (each
 * optional): `{ intro: scene, outro: scene, watermark: "text or logo.png" }`.
 */
export function brand(sc       , opts                                                                                        = {})        {
  const { intro, outro, watermark } = opts;
  const wm = watermark && watermark.trim() !== "" ? a.add(watermarkId, watermarkMob(watermark, opts)) : undefined;
  // rebuilt with scene(), so its timeline includes the watermark step
  const withWm = (part               ) => (part ? a.scene(...(wm ? [wm] : []), ...part.steps) : undefined);
  const t = opts.transition ? toTransition(opts.transition) : undefined;   // between intro, scene and outro
  return join(withWm(intro), intro && t, withWm(sc), outro && t, withWm(outro));
}
