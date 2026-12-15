# tsanim

Make animated explainer videos in TypeScript. Write code, get an MP4.

![cube story demo](docs/media/cube-story.gif)

> **New here?** The step-by-step course is in [TUTORIAL.md](TUTORIAL.md).

---

## Quick start

```bash
mkdir my-animations && cd my-animations
npm init -y && npm pkg set type=module
npm install ../tsanim/tsanim-0.1.0.tgz three@0.170.0
npm install -D typescript vite mathjax-full
```

```ts
// src/main.ts
import "./scene";
import { init } from "tsanim/browser";
init();
```

```bash
npx vite                                    # live preview at localhost:5173
npx tsanim render src/scene.ts -ql          # -> media/my-scene.mp4 (480p)
npx tsanim render src/scene.ts -qh          # 1080p 60fps final cut
```

---

## Features

### Shapes

Every shape takes an options object. `at` places it, `rot` rotates it (radians), `color` sets stroke and fill.

```ts
import { defscene, play, create, circle, square, triangle, star, heart, numberPlane, add } from "tsanim";

defscene("shapes-demo",
  add("grid", numberPlane({ color: "#334155" })),
  play(
    create("c",  circle({ radius: 1,    color: "red",    fillOpacity: 0.6, at: [-4,  1.5] })),
    create("s",  square({ side: 1.8,    color: "blue",   fillOpacity: 0.5, at: [ 0,  1.5] })),
    create("t", triangle({              color: "yellow", fillOpacity: 1,   at: [ 4,  1.5], rot: 0.3 })),
    create("st",    star({ n: 6, outer: 1.2, color: "gold",   fillOpacity: 0.8, at: [-2, -2] })),
    create("h",    heart({ size: 1.8,   color: "#ec4899", fillOpacity: 0.8, at: [ 2, -2] }))));
```

![shapes demo](docs/media/shapes.gif)

▶ [Run in playground](https://tamlt2704.github.io/tsanim/#lesson-2-shapes) · [`examples/course/02-shapes.ts`](examples/course/02-shapes.ts)

---

### Animations

Multiple animations inside one `play` run at the same time. Pass a timing object first to control speed and easing.

```ts
import { defscene, play, wait, create, transform, shift, rotate, moveTo, indicate,
         fadeIn, fadeOut, laggedStart, square, circle, dot, tau } from "tsanim";

const dots = [0,1,2,3,4].map(i => dot({ radius: 0.15, color: "yellow", at: [i*1.2-2.4, -2.5] }));

defscene("animations-demo",
  play(create("s", square({ color: "blue", fillOpacity: 0.5 }))),
  play(shift("s", [3, 0]), rotate("s", tau / 8)),                       // simultaneous
  play(transform("s", circle({ color: "green", fillOpacity: 0.5, at: [3, 0] }))),
  play({ runTime: 2, rate: "linear" }, moveTo("s", [-3, 0])),           // 2 s, no easing
  play(indicate("s")),
  play(laggedStart(dots.map((d, i) => fadeIn(`d${i}`, d)), { lagRatio: 0.4 })),
  play(fadeOut("s"), ...dots.map((_, i) => fadeOut(`d${i}`))));
```

Available rates: `"smooth"` (default), `"linear"`, `"ease-in"`, `"ease-out"`, `"there-and-back"`, `"wiggle"`.

![animations demo](docs/media/animations.gif)

▶ [Run in playground](https://tamlt2704.github.io/tsanim/#lesson-3-animations) · [`examples/course/03-animations.ts`](examples/course/03-animations.ts)

---

### Layout

Place shapes relative to each other instead of by hand-picked coordinates.

```ts
import { defscene, play, create, write, fadeIn, group, arrange, nextTo, toEdge,
         surroundingRect, shifted, text, circle, square, triangle } from "tsanim";

const row = group(arrange([
  circle({ color: "red",    fillOpacity: 0.5 }),
  square({ color: "blue",   fillOpacity: 0.5 }),
  triangle({ color: "yellow", fillOpacity: 0.5 }),
], "right", { buff: 0.8 }));

defscene("layout-demo",
  play(write("heading", toEdge(text("Layout", { fontSize: 48 }), "up"))),
  play(create("row", row)),
  play(fadeIn("label", nextTo(text("three shapes", { fontSize: 36 }), row, "down"))),
  play(create("box", surroundingRect(shifted(row, [0, 0])))));
```

`arrange` · `nextTo` · `toEdge` · `group` · `surroundingRect` · `shifted`

![layout demo](docs/media/layout.gif)

▶ [Run in playground](https://tamlt2704.github.io/tsanim/#lesson-4-layout) · [`examples/course/04-layout.ts`](examples/course/04-layout.ts)

---

### Text, LaTeX and code

```ts
import { defscene, play, write, transform, shift, title, tex, code } from "tsanim";

defscene("text-demo",
  play(write("title", title("Text and maths"))),
  play(write("eq", tex("(a + b)^2", { fontSize: 72 }))),
  play(transform("eq", tex("a^2 + 2ab + b^2", { fontSize: 72 }))),     // morphs symbol by symbol
  play(shift("eq", [0, 1.2]),
    write("src", code("const area = (a + b) ** 2;", { language: "typescript", at: [0, -1.4] }))));
```

- `tex(latex)` — LaTeX via MathJax; backslashes doubled: `tex("\\frac{a}{b}")`
- `code(src, { language })` — syntax-highlighted; supports `typescript`, `javascript`, `python`, `kotlin`, `java`, `shell`
- `transform` between two `tex` calls morphs the symbols

![text demo](docs/media/text.gif)

▶ [Run in playground](https://tamlt2704.github.io/tsanim/#lesson-5-text-and-math) · [`examples/course/05-text-and-math.ts`](examples/course/05-text-and-math.ts)

---

### Graphs

```ts
import { defscene, play, create, fadeIn, write, axes, plotOn, area, c2p, nextTo, tex } from "tsanim";

const ax = axes({ x: [-3, 3], y: [-1, 9], xLength: 8, yLength: 6, numbers: { x: 1, y: 2 } });

defscene("graphs-demo",
  play(create("ax", ax)),
  play(create("f", plotOn(ax, x => x * x, { color: "yellow" }))),
  play(write("label", nextTo(tex("y = x^2", { fontSize: 40, color: "yellow" }), c2p(ax, [2.4, 5.8]), "right"))),
  play(fadeIn("area", area(ax, x => x * x, [0, 2], { color: "blue", fillOpacity: 0.45 }))));
```

- `axes({ x, y, xLength, yLength, numbers })` — draws axes with tick labels
- `plotOn(ax, f)` — plots any function in axis coordinates
- `c2p(ax, [x, y])` — converts axis coordinates to screen position
- `area(ax, f, [a, b])` — shaded area under the curve

![graphs demo](docs/media/graphs.gif)

▶ [Run in playground](https://tamlt2704.github.io/tsanim/#lesson-6-graphs) · [`examples/course/06-graphs.ts`](examples/course/06-graphs.ts)

---

### Trackers and `always`

A tracker holds a number. `always` rebuilds a shape from it every frame. One `setValue` drives everything.

```ts
import { defscene, play, add, always, tracker, setValue, value,
         circle, dot, line, graph, tau } from "tsanim";

const centre = [-4, 0] as const, r = 1.5, start = -1.6, stretch = 0.85;
const angle = (s: Parameters<typeof value>[0]) => value(s, "angle") ?? 0;
const onCircle = (a: number) => [centre[0] + r * Math.cos(a), r * Math.sin(a)] as [number, number];
const onWave   = (a: number) => [start + stretch * a,          r * Math.sin(a)] as [number, number];

defscene("updaters-demo",
  add("angle", tracker(0)),
  add("ring",  circle({ radius: r, color: "white", at: centre })),
  always("wave",  s => angle(s) < 0.02 ? undefined
    : graph(x => r * Math.sin((x - start) / stretch), start, onWave(angle(s))[0], { color: "yellow" })),
  always("spoke", s => line(centre, onCircle(angle(s)), { color: "blue", strokeWidth: 3 })),
  always("dot",   s => dot({ radius: 0.1, color: "red", at: onCircle(angle(s)) })),
  play({ runTime: 6, rate: "linear" }, setValue("angle", tau)));
```

![trackers demo](docs/media/updaters.gif)

▶ [Run in playground](https://tamlt2704.github.io/tsanim/#lesson-7-updaters) · [`examples/course/07-updaters.ts`](examples/course/07-updaters.ts)

---

### 3D

```ts
import { defscene, play, create, transform, setBackground, setCamera, orbitCamera, moveCamera,
         axes, surface, sphere, deg } from "tsanim";

defscene("3d-demo",
  setBackground("#05070d"),
  setCamera({ phi: deg(65), theta: deg(-60), projection: "persp" }),
  play(create("ax", axes({ x: [-3, 3], y: [-3, 3], z: [-2, 2] }))),
  play({ runTime: 2 }, create("s", surface(
    (u, v) => [u, v, Math.sin(u) * Math.cos(v)],
    { u: [-3, 3], v: [-3, 3], color: "teal" }))),
  play({ runTime: 4, rate: "linear" }, orbitCamera(deg(120))),
  play({ runTime: 2 }, transform("s", sphere({
    radius: 2, texture: { checker: ["#1d4ed8", "#fbbf24"], n: [16, 8] } }))),
  play({ runTime: 2 }, moveCamera({ phi: deg(35), zoom: 1.2 })));
```

- `setCamera({ phi, theta, projection: "persp" })` — perspective camera; `phi` tilts, `theta` turns
- `surface((u, v) => [x, y, z], { u, v })` — parametric surface
- `sphere`, `torus`, `cube` — ready-made solids
- `orbitCamera(angle)` · `moveCamera({ phi, zoom })` — animated camera moves
- `transform` between surfaces morphs the mesh

![3d demo](docs/media/3d.gif)

▶ [Run in playground](https://tamlt2704.github.io/tsanim/#lesson-8-3d) · [`examples/course/08-3d.ts`](examples/course/08-3d.ts) · [More 3D examples](examples/showcase-3d.js)

---

### Ready-made objects

```ts
import { defscene, play, create, write, inPart, indicate, setColor,
         table, cellIndex, network, edgeIndex, title } from "tsanim";
import * as chess from "tsanim/plugins/chess";

const tbl = table([[1,1],[2,4],[3,9],[4,16]], { colLabels: ["x","x²"], at: [-3.5, -0.4] });
const net = network(["A","B","C","D"], [["A","B"],["B","C"],["C","D"],["D","A"],["A","C"]],
  { at: [3.5, -0.4], size: [4, 3] });

defscene("ready-made-demo",
  play(write("title", title("Ready-made objects"))),
  play(create("tbl", tbl), create("net", net)),
  play(
    inPart("tbl", cellIndex(tbl, 4, 1), id => indicate(id, { scaleBy: 1.4 })),
    inPart("net", edgeIndex(net, "A", "C"), id => setColor(id, "red"))),
  chess.setup(chess.start),
  chess.moves(chess.start, ["e2e4", "e7e5", "g1f3"]));
```

Built-in: `table` · `matrix` · `vectorField` · `network`

Plugins: `chess` · `ds` (data structures) · `algo` (algorithm walkthroughs) · `physics` · `geo` (maps) · `hanzi` · `cloud` · `ide`

![ready-made demo](docs/media/ready-made.gif)

▶ [Run in playground](https://tamlt2704.github.io/tsanim/#lesson-9-ready-made) · [`examples/course/09-ready-made.ts`](examples/course/09-ready-made.ts)

---

### Narration

Animations sync to spoken words. Captions are generated automatically; `tsanim render` also writes a `.srt` file.

```ts
import { defscene, add, play, create, write, fadeOut, indicate,
         say, voiceover, waitUntilBookmark, tex, circle } from "tsanim";

defscene("narration-demo",
  add("sq", tex("x^2", { fontSize: 96, at: [-2, 0.5] })),
  // each animation fires on its [bracketed] word
  say("The derivative of [x squared] is [two x].",
    indicate("sq"),
    write("d", tex("2x", { fontSize: 96, at: [2, 0.5] }))),
  // bookmark fires an animation mid-sentence
  voiceover("Now we clear the board, <bookmark mark='c'/> and draw a circle.",
    play(fadeOut("sq"), fadeOut("d")),
    waitUntilBookmark("c"),
    play(create("c", circle({ radius: 1.5, color: "blue", fillOpacity: 0.5 })))));
```

For a real voice, pass an audio file: `voiceover({ text: "...", audio: "line1.mp3" }, ...)`

![narration demo](docs/media/narration.gif)

▶ [Run in playground](https://tamlt2704.github.io/tsanim/#lesson-10-narration) · [`examples/course/10-narration.ts`](examples/course/10-narration.ts)

---

### Script language

No-code scenes for quick lessons or non-programmer collaborators.

```ts
import { defscript } from "tsanim";

defscript("pythagoras", `
title "Pythagoras"
grid
polygon 0,0 4,0 4,3 filled as tri
brace tri below "a = 4"
brace tri right "b = 3"
wait 1
formula "a^2 + b^2 = c^2" at -4, 2 as eq
change eq to "4^2 + 3^2 = c^2"
change eq to "c = 5"
box eq
say "Three, four, five."
`);
```

Or render a `.txt` file directly: `npx tsanim render pythagoras.txt -ql`

▶ [Run in playground](https://tamlt2704.github.io/tsanim/#lesson-11-script) · [`examples/course/11-scripts.ts`](examples/course/11-scripts.ts)

---

### Branding: intro, outro, watermark

```ts
import { defscene, scene, brand, play, wait, write, text } from "tsanim";

const intro = scene(play(write("t", text("My Channel", { fontSize: 72 }))), wait(1));
const lesson = scene(/* ... your steps ... */);

defscene("branded", brand(lesson, { intro, watermark: "My Channel" }).steps);
```

`brand(lesson, { intro, outro, watermark, transition })` — wraps a scene with title card, end card and watermark.

![project demo](docs/media/project.gif)

▶ [Run in playground](https://tamlt2704.github.io/tsanim/#lesson-12-project) · [`examples/course/12-project.ts`](examples/course/12-project.ts)

---

### Sections and still frames

Work on one part of a long scene at a time.

```bash
npx tsanim render lesson.ts --section proof     # render only the "proof" section
npx tsanim render lesson.ts -s                  # save last frame as a PNG instead of video
```

```ts
import { defscene, section, play, create, circle } from "tsanim";

defscene("long-scene",
  section("intro"),
  /* ... */
  section("proof"),
  play(create("c", circle({ color: "teal" }))),
  section("outro", { skip: true }),   // skipped while you work on proof
  /* ... */);
```

---

### Transitions

```ts
import { join, transition, scene } from "tsanim";

const full = join(intro, transition("slide-left"), lesson, transition("fade"), outro);
```

Available: `"fade"` · `"slide-left"` · `"slide-right"` · `"slide-up"` · `"slide-down"` · `"wipe"`

---

### Testing

The core runs in plain Node — no browser needed.

```ts
import assert from "node:assert";
import { scene, play, create, shift, circle, stateAt } from "tsanim";

const s = scene(play(create("c", circle())), play(shift("c", [2, 0])));
assert.equal(s.duration, 2);
assert.deepEqual(stateAt(s, 2).mobs.c.pos, [2, 0, 0]);
```

---

## Render options

| Flag | Effect |
|------|--------|
| `-ql` | 480p, fast |
| `-qh` | 1080p 60fps |
| `-s` | still frame (PNG) |
| `--section name` | render one section only |

---

## Examples

[`examples/`](examples) has about 120 scenes. Run `npm run dev` and open `/playground.html` to browse and edit them live.

Highlights:
- [`examples/showcase-3d.js`](examples/showcase-3d.js) — Lorenz attractor, water waves, DNA helix, Möbius strip, solar system
- [`examples/course/12-project.ts`](examples/course/12-project.ts) — complete narrated explainer video
- [`examples/scripts/`](examples/scripts) — plain-text script examples

---

## Course

The 12-lesson course that takes you from zero to a finished explainer video is in [TUTORIAL.md](TUTORIAL.md).
