# tsanim: from zero to your first explainer video

This course takes you from an empty folder to a finished, narrated, branded explainer video. It has
12 short lessons. Each one adds a few ideas, gives you a complete file you can run, and ends
with things to try.

You need to know a little TypeScript (or JavaScript): variables, functions, arrays, and arrow
functions like `x => x * x`. You do not need to know Manim or any maths beyond what the
examples show.

Every lesson file is in [`examples/course/`](examples/course). They are type-checked and
rendered to video as part of this repo, so the code below works as written.

| # | Lesson | You learn |
| --- | --- | --- |
| 0 | [Set up](#lesson-0-set-up) | a project, the player, rendering a video |
| 1 | [Your first scene](#lesson-1-your-first-scene) | scenes, steps, ids |
| 2 | [Shapes and colours](#lesson-2-shapes-and-colours) | the coordinate system, options, colours |
| 3 | [Animations](#lesson-3-animations) | transform, move, timing, rate, one after another |
| 4 | [Layout and groups](#lesson-4-layout-and-groups) | placing things next to each other, groups |
| 5 | [Text, maths and code](#lesson-5-text-maths-and-code) | text, LaTeX formulas, code blocks |
| 6 | [Graphs](#lesson-6-graphs) | axes, plotting, labels, area |
| 7 | [Things that follow other things](#lesson-7-things-that-follow-other-things) | trackers and `always` |
| 8 | [Going 3D](#lesson-8-going-3d) | cameras, surfaces, morphing |
| 9 | [Ready-made objects](#lesson-9-ready-made-objects) | tables, networks, plugins |
| 10 | [Narration](#lesson-10-narration) | voiceover, captions, timing on words |
| 11 | [Scenes as plain text](#lesson-11-scenes-as-plain-text) | the script language |
| 12 | [Project: an explainer video](#lesson-12-project-an-explainer-video) | putting it all together, branding, publishing |
| + | [Extras](#extras) | sections, still frames, transitions, editing video |

---

## Lesson 0: Set up

Make a folder for your animations and install tsanim into it. (tsanim is not on npm yet; see
[Install](README.md#install) for installing it from this folder. After it is published the
second `npm install` line becomes `npm install tsanim three@0.170.0`.)

```bash
mkdir my-animations && cd my-animations
npm init -y
npm pkg set type=module
npm install ../tsanim/tsanim-0.1.0.tgz three@0.170.0
npm install -D typescript vite mathjax-full
mkdir src
```

`three` draws the pictures. `vite` serves a page so you can watch scenes as you write them.
`mathjax-full` is only needed for formulas (lesson 5 on). `typescript` gives you type checking
in your editor.

You work in two ways, and you will use both:

**Watch while you write.** Create `index.html` and `src/main.ts`:

```html
<!-- index.html -->
<!doctype html>
<html>
  <head><meta charset="utf-8"><title>My animations</title>
    <style>html, body { margin: 0; overflow: hidden; background: #111; }</style>
    <!-- MathJax, for formulas (lesson 5 on) -->
    <script>window.MathJax = { startup: { typeset: false }, svg: { fontCache: "none" } };</script>
    <script src="/node_modules/mathjax-full/es5/tex-svg.js"></script></head>
  <body><script type="module" src="/src/main.ts"></script></body>
</html>
```

```ts
// src/main.ts
import "./lesson1";            // the file with your scene; add more imports as you go
import { init } from "tsanim/browser";

init();                        // the player: canvas, play button, timeline, scene picker
```

Put each lesson's code in its own file in `src/`, such as `src/lesson1.ts`, and import it from
`main.ts`. Run `npx vite` and open the address it prints. Save a file and the page reloads. In the player,
`space` plays and pauses, the arrow keys step, `r` restarts and `e` exports a video. Drag to turn
3D scenes, and scroll to zoom.

**Make a video.** No page needed:

```bash
npx tsanim render src/lesson1.ts -ql        # -> media/lesson-1-first-scene.mp4, 480p
npx tsanim render src/lesson1.ts -qh        # 1080p, 60 frames a second, for the final cut
```

`-ql` is quick and good enough while you work. Use `-qh` at the end.

To follow the course in this repo instead, run `npm run dev` here and open
`http://localhost:8080/#lesson-1-first-scene`. Every lesson scene is in the player's scene list,
and the lessons are in the playground's "Course" examples.

---

## Lesson 1: Your first scene

[`examples/course/01-first-scene.ts`](examples/course/01-first-scene.ts)

```ts
// Lesson 1: your first scene. A circle is drawn, stays for a second, and fades away.
import { defscene, play, wait, create, fadeOut, circle } from "tsanim";

defscene("lesson-1-first-scene",
  play(create("ball", circle({ radius: 1.5, color: "blue", fillOpacity: 0.5 }))),
  wait(1),
  play(fadeOut("ball")));
```

**Scenes are lists of steps.** `defscene(name, ...steps)` makes a scene and registers it so the
player and `tsanim render` can find it by name. The steps run one after another.

**`play(...)` runs animations.** Here `create` draws the circle's outline and fills it in, over one
second. `fadeOut` makes it disappear. `wait(1)` holds still for a second.

**Everything has an id.** `create("ball", circle(...))` puts a circle on screen and calls it
`"ball"`. Later steps refer to it by that name: `fadeOut("ball")`. You choose the names; any
string works.

**Options go in an object.** `circle({ radius: 1.5, color: "blue", fillOpacity: 0.5 })`. In your
editor, type `circle({` and it lists every option with a short description. A misspelled option is
an error before you even run anything.

Run it: `npx tsanim render src/lesson1.ts -ql`.

**Try this**
- Change the colour to `"gold"` and the radius to `2.5`.
- Add `wait(2)` between the two `play` steps. How long is the video now?
- Replace `fadeOut` with `uncreate` (it un-draws the circle).

---

## Lesson 2: Shapes and colours

[`examples/course/02-shapes.ts`](examples/course/02-shapes.ts)

```ts
// Lesson 2: shapes, colours and where things go. The grid shows the coordinates.
import { defscene, play, wait, add, create, numberPlane, circle, square, triangle, star, heart } from "tsanim";

defscene("lesson-2-shapes",
  add("grid", numberPlane({ color: "#334155" })),
  play(
    create("c", circle({ radius: 1, color: "red", fillOpacity: 0.6, at: [-4, 1.5] })),
    create("s", square({ side: 1.8, color: "blue", at: [0, 1.5] })),
    create("t", triangle({ color: "yellow", fillOpacity: 1, at: [4, 1.5], rot: 0.3 }))),
  play(
    create("st", star({ n: 6, outer: 1.2, color: "gold", fillOpacity: 0.8, at: [-2, -2] })),
    create("h", heart({ size: 1.8, color: "#ec4899", fillOpacity: 0.8, at: [2, -2] }))),
  wait(1));
```

**The frame.** The visible area is 8 units tall and about 14.2 wide, with `[0, 0]` in the middle,
`x` to the right and `y` up. The `numberPlane` in the background shows the grid, which helps
while you place things.

**`at` places a shape** by its centre: `at: [-4, 1.5]`. `rot` turns it (in radians), `scale` sizes
it, and `opacity` fades it.

**Colours** are names (`"red"`, `"blue"`, `"gold"`, `"teal"`, `"pink"` and others), hex strings
like `"#ec4899"`, or `[r, g, b]` with values from 0 to 1. `color` sets the outline and the fill;
`stroke` and `fill` set one each. `fillOpacity: 0` (the default) is hollow and `1` is solid.

**`add` versus `create`.** `add` puts something on screen instantly, without animating it, which
is right for a background like the grid.

**Try this**
- Move the heart to the top-right corner, near `[5.5, 3]`.
- Give the square `stroke: "white", fill: "blue", fillOpacity: 0.3`.
- Add `regularPolygon(8, { radius: 1, color: "teal" })` somewhere free.

---

## Lesson 3: Animations

[`examples/course/03-animations.ts`](examples/course/03-animations.ts)

```ts
// Lesson 3: animations. Several in one play run together; play's first argument sets the timing.
import {
  defscene, play, wait, create, transform, shift, rotate, moveTo, indicate, fadeIn, fadeOut,
  laggedStart, square, circle, dot, tau,
} from "tsanim";

const dots = [0, 1, 2, 3, 4].map(i => dot({ radius: 0.15, color: "yellow", at: [i * 1.2 - 2.4, -2.5] }));

defscene("lesson-3-animations",
  play(create("s", square({ color: "blue", fillOpacity: 0.5 }))),
  play(shift("s", [3, 0]), rotate("s", tau / 8)),                     // two at once
  play(transform("s", circle({ color: "green", fillOpacity: 0.5, at: [3, 0] }))),
  play({ runTime: 2, rate: "linear" }, moveTo("s", [-3, 0])),         // slower, at a steady speed
  play(indicate("s")),
  play(laggedStart(dots.map((d, i) => fadeIn(`d${i}`, d)), { lagRatio: 0.4 })),  // one after another
  play(fadeOut("s"), ...dots.map((_, i) => fadeOut(`d${i}`))),
  wait(0.5));
```

**Several animations in one `play` run at the same time.** `play(shift(...), rotate(...))` moves
and turns the square together.

**`transform` changes a shape into another** while keeping its id. The square becomes a circle,
but it is still called `"s"`, so later steps still use `"s"`. Notice that the circle is given
`at: [3, 0]`, where the square is at that moment. `transform` moves things to where the target
shape is, so give the target the position you want.

**Timing.** An object as the first argument to `play` sets the timing for that step:
`play({ runTime: 2, rate: "linear" }, ...)` takes two seconds at a steady speed. Without it, a step
takes one second and eases in and out (`"smooth"`). Other rates: `"ease-in"`, `"ease-out"`,
`"there-and-back"`, `"wiggle"`.

**One after another.** `laggedStart([...], { lagRatio: 0.4 })` starts each animation when the one
before is 40% done. `lagRatio: 1` means strictly one after another.

**Building lists with `map`.** The five dots are made with `[0, 1, 2, 3, 4].map(...)`, and given
the ids `d0` to `d4`. Making scenes from data like this is normal TypeScript: loops, `map`,
functions, anything you like.

**Try this**
- Make the move to the left take 4 seconds with `rate: "ease-in"`.
- Change `lagRatio` to `1`, then to `0`. What changes?
- After `indicate`, add `play(rotate("s", tau))`. Why does nothing seem to happen? (Hint: what
  does a circle look like turned around?)

---

## Lesson 4: Layout and groups

[`examples/course/04-layout.ts`](examples/course/04-layout.ts)

```ts
// Lesson 4: layout and groups. Place things relative to each other instead of by coordinates.
import {
  defscene, play, wait, create, write, fadeIn, shift, group, arrange, nextTo, toEdge, shifted,
  surroundingRect, text, circle, square, triangle,
} from "tsanim";

const row = group(arrange([
  circle({ color: "red", fillOpacity: 0.5 }),
  square({ color: "blue", fillOpacity: 0.5 }),
  triangle({ color: "yellow", fillOpacity: 0.5 }),
], "right", { buff: 0.8 }));
const label = nextTo(text("three shapes", { fontSize: 36 }), row, "down", { buff: 0.5 });
const heading = toEdge(text("Layout", { fontSize: 48 }), "up");

defscene("lesson-4-layout",
  play(write("heading", heading)),
  play(create("row", row)),
  play(fadeIn("label", label)),
  play(shift("row", [0, 1]), shift("label", [0, 1])),                 // a group moves as one
  // `row` still holds the shape from before the shift: shapes are values, the scene moved a copy
  play(create("box", surroundingRect(shifted(row, [0, 1])))),
  wait(1));
```

**Place things relative to each other.** `arrange([...], "right", { buff: 0.8 })` lines shapes up
with gaps. `nextTo(a, b, "down")` puts `a` below `b`. `toEdge(m, "up")` pushes `m` to the top of
the frame. Directions are `"up"`, `"down"`, `"left"`, `"right"`, `"ul"`, `"ur"`, `"dl"`, `"dr"`.

**`group` makes several shapes act as one.** Creating, moving or fading the group does it to all
of them.

**Shapes are values.** This is the most important idea in this lesson. `row` is a description of
three shapes. `play(create("row", row))` copies it into the scene, and `shift("row", ...)` moves
the copy in the scene. The variable `row` does not change. That is why the box uses
`surroundingRect(shifted(row, [0, 1]))`: it describes the row where it is now. Functions like
`shifted`, `nextTo` and `toEdge` return a new value and leave the old one alone. Because nothing
changes behind your back, the player can jump to any second of a scene and always show the same
picture.

**Try this**
- Arrange the shapes `"down"` instead of `"right"`. Where should the label go now?
- Put the heading at the bottom with `toEdge(..., "down")`.
- Draw the box around the label instead of the row.

---

## Lesson 5: Text, maths and code

[`examples/course/05-text-and-math.ts`](examples/course/05-text-and-math.ts)

```ts
// Lesson 5: text, formulas and code.
import { defscene, play, wait, write, transform, shift, title, tex, code } from "tsanim";

defscene("lesson-5-text-and-math",
  play(write("title", title("Text and maths"))),
  play(write("eq", tex("(a + b)^2", { fontSize: 72 }))),
  play(transform("eq", tex("a^2 + 2ab + b^2", { fontSize: 72 }))),
  play(shift("eq", [0, 1.2]),
    write("code", code("const area = (a + b) ** 2;", { language: "typescript", at: [0, -1.4] }))),
  wait(1));
```

**`text`** is plain text in any font size. **`title`** is text pinned to the top of the screen.
**`write`** types text on, letter by letter; it works on shapes too.

**`tex`** sets a formula with LaTeX, using MathJax. In a JavaScript string a backslash must be
doubled: `tex("\\frac{a}{b}")`. Transforming one formula into another morphs the symbols. Rendering
needs `mathjax-full` installed (lesson 0). In the browser, the two MathJax lines in lesson 0's `index.html` load it.

**`code`** shows source code with syntax colours. Languages: `typescript` (the default),
`javascript`, `python`, `kotlin`, `java` and `shell`.

**Try this**
- Transform the formula a third time, into `"(a + b)^2 = a^2 + 2ab + b^2"`.
- Give the formula `color: "yellow"`.
- Show a two-line Python function with `code("def sq(x):\n    return x * x", { language: "python" })`.

---

## Lesson 6: Graphs

[`examples/course/06-graphs.ts`](examples/course/06-graphs.ts)

```ts
// Lesson 6: axes, a function's graph, a label on it, and the area under it.
import { defscene, play, wait, create, fadeIn, write, axes, plotOn, area, c2p, nextTo, tex } from "tsanim";

const ax = axes({ x: [-3, 3], y: [-1, 9], xLength: 8, yLength: 6, numbers: { x: 1, y: 2 } });

defscene("lesson-6-graphs",
  play(create("ax", ax)),
  play(create("f", plotOn(ax, x => x * x, { color: "yellow" }))),
  play(write("label", nextTo(tex("y = x^2", { fontSize: 40, color: "yellow" }), c2p(ax, [2.4, 5.8]), "right"))),
  play(fadeIn("area", area(ax, x => x * x, [0, 2], { color: "blue", fillOpacity: 0.45 }))),
  wait(1));
```

**`axes`** draws coordinate axes. `x` and `y` are the ranges of numbers, while `xLength` and
`yLength` are how big they are drawn. `numbers` labels the ticks, here every 1 on x and every 2
on y.

**`plotOn(ax, f)`** draws the graph of a function in the axes' own coordinates. **`c2p(ax, [x, y])`**
turns those coordinates into a position on screen, which you can use to place anything: here
the label sits next to the point (2.4, 5.8) of the graph.

**`area(ax, f, [a, b])`** shades the area under the curve between `x = a` and `x = b`.

**Try this**
- Plot `x => Math.sin(2 * x) * 3 + 4` instead.
- Shade the area from -2 to 1.
- Add a dot on the curve: `dot({ at: c2p(ax, [1, 1]), color: "red" })`.

---

## Lesson 7: Things that follow other things

[`examples/course/07-updaters.ts`](examples/course/07-updaters.ts)

```ts
// Lesson 7: things that follow other things. A tracker holds a number; `always` rebuilds a
// mobject from it every frame. Turning the angle draws the sine wave.
import { defscene, play, wait, add, always, tracker, setValue, value, circle, dot, line, graph, text, tau } from "tsanim";

const centre = [-4, 0] as const, r = 1.5, start = -1.6, stretch = 0.85;
const angle = (s: Parameters<typeof value>[0]) => value(s, "angle") ?? 0;
const onCircle = (a: number) => [centre[0] + r * Math.cos(a), r * Math.sin(a)] as [number, number];
const onWave = (a: number) => [start + stretch * a, r * Math.sin(a)] as [number, number];

defscene("lesson-7-updaters",
  add("angle", tracker(0)),
  add("circle", circle({ radius: r, color: "white", at: centre })),
  add("axis", line([start, 0], [start + stretch * tau + 0.3, 0], { color: "grey", strokeWidth: 2 })),
  add("label", text("y = sin(angle)", { fontSize: 32, color: "grey", at: [2.2, 2.4] })),
  always("wave", s => angle(s) < 0.02 ? undefined : graph(x => r * Math.sin((x - start) / stretch), start, onWave(angle(s))[0], { color: "yellow" })),
  always("bar", s => line(onCircle(angle(s)), onWave(angle(s)), { color: "yellow", strokeWidth: 2 })),
  always("spoke", s => line(centre, onCircle(angle(s)), { color: "blue", strokeWidth: 3 })),
  always("dot", s => dot({ radius: 0.1, color: "red", at: onCircle(angle(s)) })),
  play({ runTime: 6, rate: "linear" }, setValue("angle", tau)),
  wait(1));
```

This is how you make anything that depends on something else: a label that follows a dot, a line
that joins two moving points, a curve that draws itself as a value grows.

**A tracker holds a number.** `add("angle", tracker(0))` makes a number called `"angle"`. It is not
drawn. `setValue("angle", tau)` animates it to a full turn, like any other animation.

**`always(id, state => ...)` rebuilds a mobject every frame.** The function gets the scene as it
is at that moment, reads the tracker with `value(state, "angle")`, and returns a fresh shape. Here
four things are rebuilt from the one angle: the dot on the circle, the spoke, the bar across, and
the wave up to that point. Return `undefined` to show nothing (the wave at the very start).

**Only one thing animates.** The only animation is `setValue`. Everything else follows from it.
That is the pattern to remember: put the changing quantity in a tracker, and describe everything
else as a function of it.

The helpers have type annotations, like `(a: number)`. TypeScript needs them for functions that
are not passed straight to another function. `tsanim render` removes them before running, so they
cost nothing.

**Try this**
- Make the wave go round twice: animate the angle to `2 * tau` (it will run off the right, so
  also make `stretch` smaller).
- Add a text that shows the angle: `always("readout", s => text(angle(s).toFixed(2), { at: [-4, -2.5] }))`.
- Draw a cosine wave too. (Hint: copy the wave with `Math.cos`, and a dot that moves with it.)

---

## Lesson 8: Going 3D

[`examples/course/08-3d.ts`](examples/course/08-3d.ts)

```ts
// Lesson 8: going 3D. Set a perspective camera, draw a surface, move the camera.
import {
  defscene, play, wait, create, transform, write, setBackground, setCamera, moveCamera, orbitCamera,
  axes, surface, sphere, title, deg,
} from "tsanim";

defscene("lesson-8-3d",
  setBackground("#05070d"),
  setCamera({ phi: deg(65), theta: deg(-60), projection: "persp" }),
  play(write("title", title("Going 3D"))),                         // titles stay put while the camera moves
  play(create("ax", axes({ x: [-3, 3], y: [-3, 3], z: [-2, 2] }))),
  play({ runTime: 2 }, create("s", surface((u, v) => [u, v, Math.sin(u) * Math.cos(v)], { u: [-3, 3], v: [-3, 3], color: "teal" }))),
  play({ runTime: 4, rate: "linear" }, orbitCamera(deg(120))),
  play({ runTime: 2 }, transform("s", sphere({ radius: 2, texture: { checker: ["#1d4ed8", "#fbbf24"], n: [16, 8] } }))),
  play({ runTime: 2 }, moveCamera({ phi: deg(35), zoom: 1.2 })),
  wait(1));
```

**The camera.** `setCamera({ phi, theta, projection: "persp" })` tilts it and gives it
perspective. `phi` is the angle down from straight above (0 is the normal flat view), and `theta`
turns around the vertical axis. `moveCamera` animates to new values and `orbitCamera(angle)`
circles around. `deg(65)` turns degrees into radians.

**Surfaces.** `surface((u, v) => [x, y, z], { u: [...], v: [...] })` draws any surface from a
function. `sphere`, `torus` and `cube` are ready-made, and `axes` takes a `z` range for 3D.

**Morphing between surfaces.** `transform` turns the wave into a sphere. Surfaces morph smoothly
when they use the same grid, and all the built-in ones do. If you give one surface its own
`res: [n, m]`, give the others the same.

**Textures.** `texture: { checker: [colour, colour], n: [16, 8] }` paints a checkerboard; an image
file name works too. A texture is tinted by the surface's colour, so add `color: "white"` to
`torus` or `cube` (they have their own default colours) to see the texture's real colours.

**Titles stay put.** `title(...)` and any text with `fixed: true` stay on screen while the camera
moves.

**Try this**
- Plot `Math.sin(Math.hypot(u, v) * 2) / 2`, a ripple from the centre.
- End by morphing into `torus({ color: "white", texture: { checker: ["red", "white"], n: [24, 8] } })`.
- For a dramatic opening, start from `phi: deg(85)`, almost level with the ground.

For more 3D, see [`examples/showcase-3d.js`](examples/showcase-3d.js): a Lorenz attractor,
water waves, a DNA helix, a Möbius strip and a solar system.

---

## Lesson 9: Ready-made objects

[`examples/course/09-ready-made.ts`](examples/course/09-ready-made.ts)

```ts
// Lesson 9: ready-made objects. A table, a network, and a chess board from a plugin.
import {
  defscene, play, wait, create, write, fadeOut, inPart, indicate, setColor, title,
  table, cellIndex, network, edgeIndex,
} from "tsanim";
import * as chess from "tsanim/plugins/chess";

const squares = table([[1, 1], [2, 4], [3, 9], [4, 16]], { colLabels: ["x", "x * x"], at: [-3.5, -0.4] });
const net = network(["A", "B", "C", "D"], [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["A", "C"]],
  { at: [3.5, -0.4], size: [4, 3] });

defscene("lesson-9-ready-made",
  play(write("title", title("Ready-made objects"))),
  play(create("tbl", squares), create("net", net)),
  play(
    inPart("tbl", cellIndex(squares, 4, 1), id => indicate(id, { scaleBy: 1.4 })),
    inPart("net", edgeIndex(net, "A", "C"), id => setColor(id, "red"))),
  wait(0.5),
  play(fadeOut("tbl"), fadeOut("net"), fadeOut("title")),
  chess.setup(chess.start),
  chess.moves(chess.start, ["e2e4", "e7e5", "g1f3"]),
  wait(1));
```

**Tables, matrices, vector fields and networks** each come from one call: `table`, `matrix`,
`vectorField` and `network`. Each is a group, so every animation works on it.

**Animating one part.** `inPart(id, index, part => animation)` animates a single part of a group.
`cellIndex(table, row, col)` and `edgeIndex(network, from, to)` find the index for you. In a table
with `colLabels`, the header is row 0, so the last data row here is row 4.

**Plugins** add whole subjects: `import * as chess from "tsanim/plugins/chess"`. `chess.setup`
puts the pieces out from a position, and `chess.moves` plays moves. Other plugins: `ds` (arrays,
stacks, trees, graphs), `algo` (searches and code walkthroughs), `physics`, `geo` (maps),
`hanzi` (Chinese characters stroke by stroke), `cloud` (cloud diagrams) and `ide` (an editor
window).

**Try this**
- Add a `matrix([[1, 2], [3, 4]])` and highlight the 3 with `entryIndex`.
- Play a few more chess moves: `"b8c6"`, `"f1b5"`.
- Use `layout: "spring"` for the network.

---

## Lesson 10: Narration

[`examples/course/10-narration.ts`](examples/course/10-narration.ts)

```ts
// Lesson 10: narration. The words set the timing, captions appear at the bottom, and
// animations start on chosen words.
import { defscene, add, play, create, write, fadeOut, indicate, say, voiceover, waitUntilBookmark, tex, circle } from "tsanim";

defscene("lesson-10-narration",
  add("sq", tex("x^2", { fontSize: 96, at: [-2, 0.5] })),
  // animations start on the [bracketed] words
  say("The derivative of [x squared] is [two x].",
    indicate("sq"),
    write("d", tex("2x", { fontSize: 96, at: [2, 0.5] }))),
  // the block lasts as long as the narration; a bookmark starts an animation on a word
  voiceover("Now we clear the board, <bookmark mark='c'/> and draw a circle.",
    play(fadeOut("sq"), fadeOut("d")),
    waitUntilBookmark("c"),
    play(create("c", circle({ radius: 1.5, color: "blue", fillOpacity: 0.5 })))));
```

**`say(text, ...animations)`** speaks a line and starts each animation on a `[bracketed]` word.
The step lasts as long as the sentence.

**`voiceover(text, ...steps)`** speaks while the steps play, and lasts at least as long as the
narration. `<bookmark mark='c'/>` in the text marks a word, and `waitUntilBookmark("c")` waits
for it.

**Captions** appear at the bottom automatically, and `tsanim render` also writes a `.srt`
subtitle file next to the video.

**The voice.** In the player your computer's own voice reads the text. That cannot be recorded
into a video, so a rendered video is silent but has captions and the right timing. For real
sound, record each line (the playground has a recorder) or make audio files, and pass them:
`voiceover({ text: "...", audio: "line1.mp3" }, ...)`.

**Narration sets the pace.** You write what to say, and the animations fit around it, instead of
guessing how many seconds a sentence takes.

**Try this**
- Add a third line with `say` that indicates the circle on the word `[circle]`.
- Give one voiceover `caption: false`.

---

## Lesson 11: Scenes as plain text

[`examples/course/11-scripts.ts`](examples/course/11-scripts.ts)

```ts
// Lesson 11: the same kind of scene written as plain text, one command per line.
import { defscript } from "tsanim";

defscript("lesson-11-script", `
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
`);
```

For quick lessons there is a small language with one command per line: things to make (`circle`,
`polygon`, `formula`, `grid`), where to put them (`at`, `below`, `right of`), names (`as`), and
changes (`change`, `box`, `hide`). `defscript(name, text)` turns it into a scene. A `.txt` file
works directly with `tsanim render`, too.

Use it when the words matter more than the code: a series of short lessons, or scenes written by
someone who does not program. Use TypeScript when you need anything computed. The playground
lists every command (press F1).

**Try this**
- Add `say "Three, four, five."` before the last line.
- Save the text as `pythagoras.txt` and run `npx tsanim render pythagoras.txt -ql`.

---

## Lesson 12: Project: an explainer video

Now everything together: a narrated 30-second explainer, the kind you would put on a channel.
Why is the slope of the curve y = x² equal to 2 at x = 1? A second point slides towards the first
one, and the line through them turns into the tangent.

[`examples/course/12-project.ts`](examples/course/12-project.ts)

```ts
// Lesson 12, the project: a 30-second explainer. Why is the slope of y = x^2 at x = 1 equal to 2?
// A second point slides towards the first; the line through them turns into the tangent.
import {
  defscene, scene, brand, play, wait, add, create, write, fadeIn, transform, circumscribe,
  always, tracker, setValue, value, voiceover, waitUntilBookmark,
  axes, plotOn, c2p, dot, line, text, tex, title,
} from "tsanim";

const ax = axes({ x: [-1, 4], y: [-1, 10], xLength: 6.5, yLength: 5, numbers: { x: 1, y: 2 }, at: [-2.6, -0.1] });
const f = (x: number) => x * x;
const gap = (s: Parameters<typeof value>[0]) => value(s, "h") ?? 2;

/** The line through (1, 1) and (1 + h, f(1 + h)), drawn across the plot but not beyond it. */
function secant(h: number) {
  const m = (f(1 + h) - f(1)) / h;
  const y = (x: number) => f(1) + m * (x - 1);
  const xAt = (v: number) => 1 + (v - f(1)) / m;             // where the line has height v
  const x0 = Math.max(-1, xAt(-1)), x1 = Math.min(4, xAt(10));
  return line(c2p(ax, [x0, y(x0)]), c2p(ax, [x1, y(x1)]), { color: "red", strokeWidth: 3 });
}
const slopeText = (h: number) => text(`slope = ${(2 + h).toFixed(2)}`, { fontSize: 40, color: "red", at: [4.3, 1.8] });

const lesson = scene(
  play(write("title", title("The slope of a curve"))),
  voiceover("Here is the curve y equals x squared.",
    play(create("ax", ax)),
    play(create("f", plotOn(ax, f, { color: "blue", xRange: [-1, Math.sqrt(10)] }))),   // stop at the top of the axes
    play(fadeIn("fx", tex("y = x^2", { fontSize: 40, color: "blue", at: [4.3, 2.9] })))),
  add("h", tracker(2)),
  voiceover("Pick a point, and a second point further along. <bookmark mark='line'/> Draw the line through both.",
    play(fadeIn("P", dot({ radius: 0.11, color: "yellow", at: c2p(ax, [1, 1]) }))),
    always("Q", s => dot({ radius: 0.11, color: "red", at: c2p(ax, [1 + gap(s), f(1 + gap(s))]) })),
    waitUntilBookmark("line"),
    always("secant", s => secant(gap(s))),
    always("slope", s => slopeText(gap(s)))),
  voiceover("Now slide the second point towards the first. Watch the slope.",
    play({ runTime: 5, rate: "smooth" }, setValue("h", 0.001))),
  voiceover("The line becomes the tangent, and its slope is exactly two.",
    play(write("d", tex("f'(1) = 2", { fontSize: 56, color: "yellow", at: [4.3, 0.2] })))),
  voiceover("Do this at any point, and you get the rule: the derivative of x squared is two x.",
    play(transform("d", tex("\\frac{d}{dx}\\,x^2 = 2x", { fontSize: 56, color: "yellow", at: [4.3, 0.2] }))),
    play(circumscribe("d"))),
  wait(1));

// A short title card before the lesson, and a watermark on every frame.
const intro = scene(
  play(write("big", text("Calculus in a minute", { fontSize: 72 }))),
  wait(1));

defscene("lesson-12-project", brand(lesson, { intro, watermark: "My Channel" }).steps);
```

**What is used from which lesson**
- axes, `plotOn` and `c2p` (lesson 6) for the curve and the points;
- a tracker `"h"`, the distance between the points, with `always` for the moving point, the line
  and the slope readout (lesson 7). The whole idea is in one `setValue("h", 0.001)`;
- `voiceover` and a bookmark (lesson 10), so the pictures follow the narration;
- `tex` and `transform` (lesson 5) for the result, and `circumscribe` to point at it.

**`scene` versus `defscene`.** `scene(...)` builds a scene without registering it, so you can
combine it before it becomes a video. `brand(lesson, { intro, watermark })` puts the title card in
front and a watermark on every frame. `defscene(name, brandedScene.steps)` registers the result.
`outro` adds an end card the same way.

**Why a tracker and not time.** `always` could also use the time, `(state, t) => ...`. But that is
the time of the whole video, and `brand` adds an intro in front, which would shift it. A tracker
belongs to the lesson, so the lesson works the same with or without an intro. Prefer trackers.

**Make the video**

```bash
npx tsanim render src/project.ts -qh       # -> media/lesson-12-project.mp4 and .srt
```

**Make it yours**
- Add a real voice: record the five lines in the playground, or pass `audio` files.
- Make a version for phones: add `setFormat("vertical")` as the first step of the lesson, and
  call `useFormat("vertical")` before building the shapes, so the layout is made for a 9:16 frame.
  Then move the formula under the graph.
- Do the same for x³ (the slope at 1 is 3) and end with `\\frac{d}{dx}\\,x^3 = 3x^2`.

---

## Extras

Three things you will want once your videos get longer. Each is explained, with examples, in the
README:

- **Work on one part at a time.** Split a scene with `section("name")` and render only the part
  you are changing: `npx tsanim render lesson.ts --section proof`. Mark a part
  `section("outro", { skip: true })` to leave it out while you experiment. `-s` saves the last
  frame as a picture, which is quicker than a video when you only check a layout.
  ([README: Render part of a scene](README.md#render-part-of-a-scene-or-a-still-frame))
- **Transitions.** `join(intro, transition("slide-left"), lesson)` slides from one scene to the
  next, and `brand(lesson, { intro, outro, transition: "fade" })` does it around a lesson.
  ([README: Transitions](README.md#transitions-between-scenes))
- **Edit real video.** Put your own clips on a timeline with titles, arrows, boxes, music and
  sound effects, in code or in a plain-text script that needs no programming.
  ([README: Edit videos](README.md#edit-videos-in-code-or-as-a-script))

## Where next

- [`README.md`](README.md): every feature and option, rendering, and publishing.
- [`examples/`](examples): about 120 scenes, and the playground (`npm run dev`, then open
  `/playground.html`) to try them and change them live.
- Your editor: hover any function to see what it does, with examples.

**Test your scenes like code.** The core runs in plain Node without a browser, so you can check a
scene in a unit test:

```ts
import assert from "node:assert";
import { scene, play, create, shift, circle, stateAt } from "tsanim";

const s = scene(play(create("c", circle())), play(shift("c", [2, 0])));
assert.equal(s.duration, 2);
assert.deepEqual(stateAt(s, 2).mobs.c.pos, [2, 0, 0]);   // where the circle is at 2 seconds
```
