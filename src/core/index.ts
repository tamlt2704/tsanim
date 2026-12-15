/**
 * tsanim: Manim-style math animation for TypeScript, in 2D and 3D.
 *
 *     import { defscene, play, create, circle, transform, square, rotate, shift, tau } from "tsanim";
 *
 *     defscene("hello",
 *       play(create("c", circle({ color: "blue", fillOpacity: 0.5 }))),
 *       play(transform("c", square())),
 *       play(rotate("c", tau / 4), shift("c", [2, 0])));
 *
 * Scenes register themselves; pick one in the control bar or with show("hello").
 */
import type {
  Animation,
  ArcOptions,
  AreaOptions,
  ArrangeOptions,
  ArrowMobject,
  ArrowOptions,
  Axes,
  AxesOptions,
  BarChartOptions,
  BraceLabelOptions,
  BraceMobject,
  BraceOptions,
  BrandOptions,
  CameraOptions,
  CameraViewOptions,
  CircleOptions,
  CircumscribeOptions,
  CodeMobject,
  CodeOptions,
  Color,
  ColorName,
  Corner,
  CubeOptions,
  CurveMobject,
  DashedLineOptions,
  Direction,
  EllipseOptions,
  FadeOptions,
  FlashOptions,
  FocusOnOptions,
  Format,
  FractionOptions,
  GroupMobject,
  GroupOptions,
  HeartOptions,
  Id,
  ImageOptions,
  IndicateOptions,
  LaggedStartOptions,
  LightOptions,
  Mobject,
  MoveViewOptions,
  NextToOptions,
  NumberLineOptions,
  NumberPlaneOptions,
  PassingFlashOptions,
  PlayOptions,
  PlotOptions,
  Point,
  PolygonOptions,
  RGB,
  Rate,
  RateName,
  Rect,
  RectangleOptions,
  RiemannOptions,
  RotateOptions,
  SayOptions,
  Scene,
  ScreenPart,
  ScriptOptions,
  ShapeOptions,
  Side,
  SoundOptions,
  SphereOptions,
  SpinInOptions,
  SquareOptions,
  StarOptions,
  State,
  Step,
  StepInput,
  SurfaceMobject,
  SurfaceOptions,
  SurroundingRectOptions,
  TexOptions,
  TextMobject,
  TextOptions,
  TimelineItem,
  TimelineItemOptions,
  TimelineOptions,
  ToEdgeOptions,
  TorusOptions,
  TraceOptions,
  TrackerMobject,
  Transition,
  TransitionKind,
  Vec3,
  VerticalLineOptions,
  VoiceoverOptions,
  WaveOptions,
  WiggleOptions,
  ZoomMobject,
  ZoomedViewOptions,
} from "./types.js";
export type * from "./types.js";
import * as geom_ from "./geom.js";
import * as color_ from "./color.js";
import * as rate_ from "./rate.js";
import * as shapes_ from "./shapes.js";
import * as tex_ from "./tex.js";
import * as annotate_ from "./annotate.js";
import * as boolean_ from "./boolean.js";
import * as zoom_ from "./zoom.js";
import * as views_ from "./views.js";
import * as layout_ from "./layout.js";
import * as solids_ from "./solids.js";
import * as anim_ from "./anim.js";
import * as fx_ from "./fx.js";
import * as voice_ from "./voice.js";
import * as video_ from "./video.js";
import * as charts_ from "./charts.js";
import * as brand_ from "./brand.js";
import * as registry_ from "./registry.js";
import * as script_ from "./script.js";
import * as layout2_ from "./layout.js";
import * as shapes2_ from "./shapes.js";
                                                        


// --- geom ----------------------------------------------------------------------------
/**
 * 3.14159...: half a turn in radians.
 */
export const pi: number = geom_.pi as any;
/**
 * 2 pi: a whole turn in radians. rotate("c", tau / 4) is a quarter turn.
 */
export const tau: number = geom_.tau as any;
/**
 * Degrees -> radians, like Manim's `* DEGREES`.
 *
 * @example
 * rotate("c", deg(45))
 */
export const deg: (degrees: number) => number = geom_.deg as any;
/**

 */
export const lerp: (a: number, b: number, t: number) => number = geom_.lerp as any;

// --- color ---------------------------------------------------------------------------
/**
 * Manim-like named colours.
 */
export const palette: Record<ColorName, string> = color_.palette as any;
/**
 * Accept "blue" (a palette name), "#58C4DD" or [r, g, b]. Unknown names are white.
 *
 * @example
 * rgb("blue")
 *
 * rgb("#58C4DD")
 */
export const rgb: (color: Color) => RGB = color_.toRgb as any;

// --- rate ----------------------------------------------------------------------------
/**
 * Rate functions by name ("smooth", "linear", "ease-in" ...): the values play({ rate }) accepts.
 */
export const rates: Record<RateName, (t: number) => number> = rate_.byName as any;

// --- shapes --------------------------------------------------------------------------
/**
 * A circle, radius 1, centred on `at`.
 *
 * @example
 * circle()
 *
 * circle({ radius: 1.5, color: "blue", fillOpacity: 0.5, at: [-2, 1] })
 *
 * play(create("c", circle({ radius: 2 })))
 *
 *
 * In a script:
 *   circle radius 1.5 blue filled at -2, 1 as c
 */
export const circle: (opts?: CircleOptions) => CurveMobject = shapes_.circle as any;
/**
 * A square with sides `side` 2 long.
 *
 * @example
 * square({ side: 2, color: "green", fillOpacity: 0.4 })
 *
 *
 * In a script:
 *   square size 2 green filled
 */
export const square: (opts?: SquareOptions) => CurveMobject = shapes_.square as any;
/**
 * A rectangle `width` 4 by `height` 2, centred on `at`.
 *
 * @example
 * rectangle({ width: 4, height: 2, at: [0, -1] })
 *
 *
 * In a script:
 *   rectangle width 4 height 2
 */
export const rectangle: (opts?: RectangleOptions) => CurveMobject = shapes_.rectangle as any;
/**
 * An equilateral triangle pointing up, radius 1 to its corners.
 *
 * @example
 * triangle({ radius: 1.5, color: "yellow" })
 *
 *
 * In a script:
 *   triangle size 3 yellow
 */
export const triangle: (opts?: PolygonOptions) => CurveMobject = shapes_.triangle as any;
/**
 * A regular polygon with n corners (one at the top), radius 1 to the corners.
 *
 * @example
 * regularPolygon(6, { radius: 1.2, color: "pink", fillOpacity: 0.6 })
 */
export const regularPolygon: (n: number, opts?: PolygonOptions) => CurveMobject = shapes_.regularPolygon as any;
/**
 * Closed polygon through the given corners.
 *
 * @example
 * polygon([[0, 0], [4, 0], [4, 3]], { color: "blue", fillOpacity: 0.5 })
 *
 *
 * In a script:
 *   polygon 0,0 4,0 4,3 filled
 */
export const polygon: (corners: readonly Point[], opts?: ShapeOptions) => CurveMobject = shapes_.polygon as any;
/**
 * An ellipse `width` 2 by `height` 1.
 *
 * @example
 * ellipse({ width: 4, height: 2, color: "teal" })
 */
export const ellipse: (opts?: EllipseOptions) => CurveMobject = shapes_.ellipse as any;
/**
 * A star with n points (5), `outer` radius 1 to the points and `inner` 0.4 to the dips.
 *
 * @example
 * star()
 *
 * star({ n: 5, outer: 2, inner: 0.8, color: "gold", fillOpacity: 0.6 })
 *
 * play(create("s", star({ n: 6, outer: 1.5, color: "yellow", at: [2, 0] })))
 *
 *
 * In a script:
 *   star size 3 gold filled as s
 *
 *   star spinning
 */
export const star: (opts?: StarOptions) => CurveMobject = shapes_.star as any;
/**
 * A heart, `size` 2 wide (x = 16 sin^3 t, y = 13 cos t - 5 cos 2t - 2 cos 3t - cos 4t).
 *
 * @example
 * heart({ size: 3, color: "red", fillOpacity: 0.8 })
 *
 * play(spinIn("h", heart({ fillOpacity: 0.8 })))
 *
 *
 * In a script:
 *   heart red filled size 3 as h
 */
export const heart: (opts?: HeartOptions) => CurveMobject = shapes_.heart as any;
/**
 * A small filled circle, radius 0.08: for points.
 *
 * @example
 * dot({ at: [1, 2], color: "yellow", radius: 0.1 })
 *
 *
 * In a script:
 *   dot at 1, 2 yellow
 */
export const dot: (opts?: CircleOptions) => CurveMobject = shapes_.dot as any;
/**
 * A straight line from one point to another: line([0, 0], [3, 2]).
 *
 * @example
 * line([-2, 0], [2, 1], { color: "white" })
 *
 *
 * In a script:
 *   line from -2,0 to 2,1
 */
export const line: (from: Point, to: Point, opts?: ShapeOptions) => CurveMobject = shapes_.line as any;
/**
 * A dashed line (Manim's DashedLine): `dash` length 0.1, `gap` 0.08.
 *
 * @example
 * dashedLine([-3, 0], [3, 0], { color: "grey" })
 *
 *
 * In a script:
 *   line from -3,0 to 3,0 dashed
 */
export const dashedLine: (from: Point, to: Point, opts?: DashedLineOptions) => GroupMobject = shapes_.dashedLine as any;
/**
 * Open path through the given points.
 *
 * @example
 * path([[0, 0], [1, 1], [2, 0], [3, 1]], { color: "blue" })
 */
export const path: (pts: readonly Point[], opts?: ShapeOptions) => CurveMobject = shapes_.path as any;
/**
 * Plot y = f(x) for x in [x0, x1].
 *
 * @example
 * graph(x => Math.sin(x), -6, 6, { color: "yellow" })
 *
 *
 * In a script:
 *   plot y = sin(x)
 */
export const graph: (f: (x: number) => number, x0: number, x1: number, opts?: ShapeOptions) => CurveMobject = shapes_.graph as any;
/**
 * Curve through f(t) for t in [t0, t1]. f returns [x, y] or [x, y, z].
 *
 * @example
 * parametricCurve(t => [Math.cos(t), Math.sin(2 * t)], 0, tau, { color: "teal" })
 */
export const parametricCurve: (f: (t: number) => Point, t0: number, t1: number, opts?: ShapeOptions) => CurveMobject = shapes_.parametricCurve as any;
/**
 * Circular arc (Manim's Arc): radius 1, start angle 0, angle (the sweep, default tau/4).
 *
 * @example
 * arc({ radius: 2, start: 0, angle: tau / 4, color: "orange" })
 */
export const arc: (opts?: ArcOptions) => CurveMobject = shapes_.arc as any;
/**
 * Coordinate axes with ticks, centred on the origin like Manim's Axes.
 * x [-6, 6], y [-3.5, 3.5] ranges; z [-3, 3] for 3D. xLength / yLength set the drawn size
 * (default 1 unit per step); step [1, 1] tick spacing; numbers labels the ticks.
 * Use `plotOn` and `c2p` to draw in its coordinates.
 *
 * @example
 * axes({ x: [-1, 5], y: [0, 6], xLength: 10, yLength: 5, numbers: true })
 *
 * const ax = axes({ x: [0, 4], y: [0, 16], yLength: 5 });
 * [add("ax", ax), play(create("f", plotOn(ax, x => x * x)))]
 *
 *
 * In a script:
 *   axes x from -1 to 5, y from 0 to 6
 */
export const axes: (opts?: AxesOptions) => Axes = shapes_.axes as any;
/**
 * Plot y = f(x) in the coordinates of axes `ax` (Manim's axes.plot). xRange defaults to the whole axis.
 *
 * @example
 * plotOn(ax, x => x * x, { xRange: [0, 3], color: "blue" })
 *
 *
 * In a script:
 *   axes x from 0 to 4, y from 0 to 16
 *   plot f(x) = x^2
 */
export const plotOn: (ax: Axes, f: (x: number) => number, opts?: PlotOptions) => CurveMobject = shapes_.plotOn as any;
/**
 * Coordinates [x, y] on axes `ax` -> scene point (Manim's coords_to_point).
 *
 * @example
 * dot({ at: c2p(ax, [2, 4]) })
 */
export const c2p: (ax: Axes, point: Point) => Vec3 = shapes_.c2p as any;
/**
 * Plain text. Use `write` to type it on. \n makes a new line.
 *
 * @example
 * text("Hello", { fontSize: 48, at: [0, 2], color: "yellow" })
 *
 * play(write("t", text("Typed on")))
 *
 *
 * In a script:
 *   text "Hello" at top size 48 yellow
 */
export const text: (s: string, opts?: TextOptions) => TextMobject = shapes_.text as any;
/**
 * A syntax-highlighted code block on a dark panel. Use `write` to type it on.
 * language "typescript" (default), "javascript", "python", "kotlin", "java" or "shell".
 *
 * @example
 * code("const sq = (x: number) => x * x;", { language: "typescript" })
 *
 * code("def f(x):\n    return x * 2", { language: "python", fontSize: 24 })
 *
 *
 * In a script:
 *   code python as c:
 *     def f(x):
 *         return x * 2
 */
export const code: (src: string, opts?: CodeOptions) => CodeMobject = shapes_.code as any;
/**
 * Treat several mobjects as one (Manim's VGroup). Animations on the group move, fade, colour
 * or create all children together.
 *
 * @example
 * group([circle(), square({ at: [2, 0] })], { color: "teal" })
 *
 *
 * In a script:
 *   circle as a
 *   square as b
 *   group a and b as g
 */
export const group: (children: readonly Mobject[], opts?: GroupOptions) => GroupMobject = shapes_.group as any;

// --- tex -----------------------------------------------------------------------------
/**
 * Text set by LaTeX (Manim's Tex): `texText("This is some \\LaTeX")`. `\\` breaks lines
 * (centred); $...$ is not supported, use `tex` for maths.
 *
 * @example
 * texText("This is \\LaTeX")
 */
export const texText: (s: string, opts?: TexOptions) => GroupMobject = tex_.texText as any;
/**
 * A LaTeX formula (Manim's MathTex), as a group of glyph shapes.
 *
 *     tex("e^{i\\pi} + 1 = 0", { fontSize: 48, color: "yellow", at: [0, 1] })
 *
 * Give an array of strings to get one sub-group per part, like MathTex("a", "b"):
 * `part(tex(["a^2", "+", "b^2"]), 2)` is the b^2. In JavaScript strings backslashes are
 * doubled: "\\frac{a}{b}".
 *
 * @example
 * tex("a^2 + b^2 = c^2", { fontSize: 72 })
 *
 * tex(["a^2", "+", "b^2"])   // parts: part(eq, 2) is b^2
 *
 *
 * In a script:
 *   formula "a^2 + b^2 = c^2" as eq
 */
export const tex: (s: string | readonly string[], opts?: TexOptions) => GroupMobject = tex_.tex as any;

// --- annotate ------------------------------------------------------------------------
/**
 * Arrow from `from` to `to` (Manim's Arrow). Options: `tip: 0.3` (tip length), `buff: 0`
 * (gap at both ends), `double: true` for a tip at each end, plus colours. The result has
 * `arrow: { start, end }`.
 *
 * @example
 * arrow([-2, 0], [2, 1], { color: "yellow", tip: 0.25 })
 *
 *
 * In a script:
 *   arrow from -2,0 to 2,1
 */
export const arrow: (from: Point, to: Point, opts?: ArrowOptions) => ArrowMobject = annotate_.arrow as any;
/**
 * An arrow with a tip at each end.
 *
 * @example
 * doubleArrow([-2, 0], [2, 0])
 */
export const doubleArrow: (from: Point, to: Point, opts?: ArrowOptions) => ArrowMobject = annotate_.doubleArrow as any;
/**
 * Arrow from the origin to `to` (Manim's Vector).
 *
 * @example
 * vectorArrow([2, 1])
 *
 *
 * In a script:
 *   vector 2, 1
 */
export const vectorArrow: (to: Point, opts?: ArrowOptions) => ArrowMobject = annotate_.vectorArrow as any;
/**
 * Background grid with axes (Manim's NumberPlane). Options `x: [-8, 8]`, `y: [-5, 5]`, `color`.
 *
 * @example
 * add("grid", numberPlane())
 *
 *
 * In a script:
 *   grid
 */
export const numberPlane: (opts?: NumberPlaneOptions) => GroupMobject = annotate_.numberPlane as any;
/**
 * A rectangle around a mobject (Manim's SurroundingRectangle). `buff` defaults to 0.2.
 *
 * @example
 * play(create("box", surroundingRect(tex("x^2"), { buff: 0.2 })))
 *
 *
 * In a script:
 *   formula "x^2" as eq
 *   box eq
 */
export const surroundingRect: (m: Mobject, opts?: SurroundingRectOptions) => CurveMobject = annotate_.surroundingRect as any;
/**
 * A brace along one side of a mobject's bounding box: "down" (default), "up", "left" or
 * "right" (Manim's Brace).
 *
 * @example
 * brace(square({ side: 2 }), "down")
 *
 *
 * In a script:
 *   square as sq
 *   brace sq below "side"
 */
export const brace: (m: Mobject, side?: Side, opts?: BraceOptions) => BraceMobject = annotate_.brace as any;
/**
 * A curly brace from p to q, its tip pointing to the left of the direction p -> q
 * (counter-clockwise). Remembers its tip for `braceLabel` in `brace: { tip, normal }`.
 */
export const braceBetween: (p: Point, q: Point, opts?: BraceOptions) => BraceMobject = annotate_.braceBetween as any;
/**
 * Put a label (a mobject or a string, turned into text) at a brace's tip.
 *
 * @example
 * const b = brace(sq, "down");
 * [add("b", b), play(write("l", braceLabel(b, "width")))]
 */
export const braceLabel: (b: BraceMobject, label: string | Mobject, opts?: BraceLabelOptions) => Mobject = annotate_.braceLabel as any;
/**
 * Labels at the ends of the axes (Manim's get_axis_labels). Labels are mobjects or strings
 * (rendered as LaTeX). Returns a group.
 *
 * @example
 * axisLabels(ax, "x", "f(x)")
 *
 *
 * In a script:
 *   axes x from 0 to 5, y from 0 to 5
 */
export const axisLabels: (ax: Axes, xLabel?: string | Mobject, yLabel?: string | Mobject) => GroupMobject = annotate_.axisLabels as any;
/**
 * Dashed line from the x axis up to the graph of f at x (Manim's get_vertical_line). `dashed: false` for solid.
 *
 * @example
 * verticalLine(ax, 2, x => x * x)
 *
 *
 * In a script:
 *   plot f(x) = x
 *   vertical line to f at x = 2
 */
export const verticalLine: (ax: Axes, x: number, f: (x: number) => number, opts?: VerticalLineOptions) => CurveMobject | GroupMobject = annotate_.verticalLine as any;
/**
 * Riemann rectangles under f on axes `ax` (Manim's get_riemann_rectangles).
 * Options: `xRange: [a, b]`, `dx: 0.1`, `color`, `fillOpacity`.
 *
 * @example
 * riemannRects(ax, x => x * x, { xRange: [0, 3], dx: 0.25 })
 *
 *
 * In a script:
 *   plot f(x) = x^2/4 + 1
 *   rectangles under f from 0 to 4 width 0.5
 */
export const riemannRects: (ax: Axes, f: (x: number) => number, opts?: RiemannOptions) => GroupMobject = annotate_.riemannRects as any;
/**
 * Shaded area under f between x = a and b, or between f and `boundedBy` (Manim's get_area).
 *
 * @example
 * area(ax, x => x * x, [1, 3], { color: "blue" })
 *
 * area(ax, f, [0, 2], { boundedBy: g })
 *
 *
 * In a script:
 *   plot f(x) = x^2/4 + 1
 *   area under f from 1 to 3
 */
export const area: (ax: Axes, f: (x: number) => number, range: [number, number], opts?: AreaOptions) => CurveMobject = annotate_.area as any;

// --- boolean -------------------------------------------------------------------------
/**
 * The union of two shapes (Manim's Union). Options are the usual colour options.
 *
 * @example
 * union(circle(), square({ at: [1, 0] }), { color: "green", fillOpacity: 0.6 })
 */
export const union: (a: Mobject, b: Mobject, opts?: ShapeOptions) => GroupMobject = boolean_.union as any;
/**
 * The overlap of two shapes (Manim's Intersection).
 *
 * @example
 * intersection(circle(), square({ at: [1, 0] }))
 */
export const intersection: (a: Mobject, b: Mobject, opts?: ShapeOptions) => GroupMobject = boolean_.intersection as any;
/**
 * `a` minus `b` (Manim's Difference).
 *
 * @example
 * difference(square({ side: 3 }), circle())
 */
export const difference: (a: Mobject, b: Mobject, opts?: ShapeOptions) => GroupMobject = boolean_.difference as any;
/**
 * What is in exactly one of the two shapes (Manim's Exclusion).
 */
export const exclusion: (a: Mobject, b: Mobject, opts?: ShapeOptions) => GroupMobject = boolean_.exclusion as any;

// --- zoom ----------------------------------------------------------------------------
/**
 * A zoom mobject. Defaults: `frame: [0, 0, 1.8, 0.3]`, `display: [3.6, 2, 6, 1]`.
 */
export const zoomedView: (opts?: ZoomedViewOptions) => ZoomMobject = zoom_.zoomedView as any;
/**
 * The display collapsed onto the frame (the start of Manim's pop-out animation).
 */
export const popOutFrom: (zv: Mobject) => ZoomMobject = zoom_.popOutFrom as any;

// --- views ---------------------------------------------------------------------------
/**
 * Steps that add a camera view with a border and an optional label.
 * Options: `display: [cx, cy, w, h]` (see `screenRect`), `camera: {...}`, `border` colour
 * (default "white", false for none), `label` text, `background` colour (default: the scene's).
 */
export const cameraView: (id: Id, opts?: CameraViewOptions) => Step[] = views_.cameraView as any;
/**
 * [cx, cy, w, h] for a part of the screen: "left" "right" "top" "bottom" halves,
 * "top-left" "top-right" "bottom-left" "bottom-right" quarters (with a margin), or "full".
 */
export const screenRect: (where: ScreenPart) => Rect = views_.screenRect as any;
/**
 * Keep view `id`'s camera centred on mobject `target` every frame. Stop with `stopAlways(id)`.
 */
export const follow: (id: Id, target: Id) => Step = views_.follow as any;
/**
 * Animate a view to new `display` and/or `camera` values (merged into its own).
 */
export const moveView: (id: Id, opts?: MoveViewOptions) => Animation = views_.moveView as any;

// --- layout --------------------------------------------------------------------------
/**
 * Place m beside `target` (a mobject or a point) in direction d, `buff` apart, centred on the
 * other axis (Manim's next_to).
 *
 * @example
 * nextTo(text("label"), dot(), "up")
 */
export const nextTo: <M extends Mobject>(m: M, target: Mobject | Point, d: Direction, opts?: NextToOptions) => M = layout_.nextTo as any;
/**
 * Lay mobjects out in a row/column in direction d (default "right"), `buff` apart, centred on
 * `at` (default the origin). Takes an array or a group.
 *
 * @example
 * group(arrange([circle(), square(), triangle()], "right", { buff: 0.5 }))
 *
 *
 * In a script:
 *   circle as a
 *   square as b
 *   arrange a and b in a row gap 0.5
 */
export const arrange: { (ms: readonly Mobject[], d?: Direction, opts?: ArrangeOptions): Mobject[]; <G extends GroupMobject>(group: G, d?: Direction, opts?: ArrangeOptions): G } = layout_.arrange as any;
/**
 * Push m to the frame edge in direction d, `buff` from it (Manim's to_edge).
 *
 * @example
 * toEdge(text("bottom"), "down")
 */
export const toEdge: <M extends Mobject>(m: M, d: Direction, opts?: ToEdgeOptions) => M = layout_.toEdge as any;
/**
 * Push m to a frame corner ("ul", "ur", "dl", "dr").
 *
 * @example
 * toCorner(text("corner"), "ur")
 */
export const toCorner: <M extends Mobject>(m: M, corner: Corner, opts?: ToEdgeOptions) => M = layout_.toCorner as any;
/**
 * Line m up with `target` on one side: alignTo(m, target, "left").
 */
export const alignTo: <M extends Mobject>(m: M, target: Mobject | Point, d: Direction) => M = layout_.alignTo as any;
/**
 * Move m so its bounding-box centre is at p (Manim's move_to).
 *
 * @example
 * centeredAt(square(), [2, 1])
 */
export const centeredAt: <M extends Mobject>(m: M, p: Point) => M = layout_.centeredAt as any;
/**

 */
export const shifted: <M extends Mobject>(m: M, d: Point) => M = layout_.shifted as any;
/**
 * [[x0, y0], [x1, y1]] of a mobject in scene coordinates.
 */
export const bbox: (m: Mobject) => [Vec3, Vec3] = layout_.bbox as any;
/**
 * Child i of a group, placed in scene coordinates (so bbox, nextTo and surroundingRect work
 * on it). For tex parts and group members.
 */
export const part: (m: Mobject, i: number) => Mobject = layout_.part as any;
/**
 * Point on the bounding box in direction d ("up" -> top centre, "ur" -> corner).
 */
export const edgePoint: (m: Mobject, d: Direction) => Vec3 = layout_.edgePoint as any;
/**

 */
export const center: (m: Mobject) => [number, number] = layout_.center as any;
/**

 */
export const width: (m: Mobject) => number = layout_.width as any;
/**

 */
export const height: (m: Mobject) => number = layout_.height as any;
/**
 * Build the next scenes for "landscape" (default), "vertical" or "square".
 *
 * @example
 * useFormat("vertical")
 *
 *
 * In a script:
 *   format vertical
 */
export const useFormat: (fmt: Format) => void = layout_.useFormat as any;
/**
 * [width, height] of the current format.
 */
export const frameSize: () => [number, number] = layout_.frameSize as any;

// --- solids --------------------------------------------------------------------------
/**
 * Parametric surface: f(u, v) -> [x, y, z], u in `u: [u0, u1]`, v in `v: [v0, v1]`.
 * Options: `res: [nu, nv]`, `flat: true` for faceted shading, `texture` (see the module doc),
 * `unlit: true` to ignore lights (images, flat colour), plus the common ones.
 *
 * @example
 * surface((u, v) => [4 * (u - 0.5), 4 * (v - 0.5), Math.sin(6 * u)], { color: "blue" })
 */
export const surface: (f: (u: number, v: number) => Point, opts?: SurfaceOptions) => SurfaceMobject = solids_.surface as any;
/**
 * A sphere of `radius` (default 1) on the standard grid.
 *
 * @example
 * sphere({ radius: 1.5, color: "red" })
 *
 * [setCamera({ phi: deg(70), theta: deg(-45), projection: "persp" }),
 *  play(create("s", sphere()))]
 */
export const sphere: (opts?: SphereOptions) => SurfaceMobject = solids_.sphere as any;
/**
 * A torus: `major` radius 1.5, `minor` radius 0.5.
 *
 * @example
 * torus({ major: 2, minor: 0.5, color: "purple" })
 */
export const torus: (opts?: TorusOptions) => SurfaceMobject = solids_.torus as any;
/**
 * A cube built on the sphere grid (each sphere point pushed out to the cube), so it morphs
 * cleanly with sphere/torus. Edges are slightly rounded. `side` defaults to 2.
 *
 * @example
 * cube({ side: 2, color: "teal" })
 */
export const cube: (opts?: CubeOptions) => SurfaceMobject = solids_.cube as any;
/**
 * A picture on a flat rectangle (Manim's ImageMobject). It is a surface on the same grid as
 * the solids, so it can morph into a sphere, torus or cube.
 *
 *     image("textures/photo.jpg", { width: 4, height: 3 })
 *
 * @example
 * image("textures/planet.png", { width: 4, height: 2 })
 */
export const image: (src: string, opts?: ImageOptions) => SurfaceMobject = solids_.image as any;

// --- anim ----------------------------------------------------------------------------
/**
 * Draw progressively (Manim's Create). Curves trace their outline, then fill; text types on;
 * surfaces fade in. Pass `m` to add it, or omit if already added.
 *
 * @example
 * play(create("c", circle()))
 *
 * play(create("c"))   // one already added
 *
 *
 * In a script:
 *   circle as c
 */
export const create: (id: Id, m?: Mobject) => Animation = anim_.create as any;
/**
 * Manim's Write. Same as `create`; reads better for text.
 *
 * @example
 * play(write("t", text("Hello")))
 *
 *
 * In a script:
 *   text "Typed on"
 */
export const write: (id: Id, m?: Mobject) => Animation = anim_.write as any;
/**
 * @example
 * play(uncreate("c"))
 */
export const uncreate: (id: Id) => Animation = anim_.uncreate as any;
/**
 * Fade in. Optional {shift: [dx, dy, dz]} slides it in from that offset.
 *
 * @example
 * play(fadeIn("c", circle()))
 *
 * play(fadeIn("c", circle(), { shift: [0, 1] }))   // slides in
 *
 *
 * In a script:
 *   circle fading
 */
export const fadeIn: (id: Id, m?: Mobject, opts?: FadeOptions) => Animation = anim_.fadeIn as any;
/**
 * Fade out and remove. Optional {shift: [dx, dy]} slides it away while fading.
 *
 * @example
 * play(fadeOut("c"))
 *
 * play(fadeOut("c", { shift: [0, -1] }))
 *
 *
 * In a script:
 *   circle as c
 *   hide c
 */
export const fadeOut: (id: Id, opts?: FadeOptions) => Animation = anim_.fadeOut as any;
/**
 * Scale up from 0 (Manim's GrowFromCenter).
 *
 * @example
 * play(growFromCenter("d", dot({ radius: 0.2 })))
 *
 *
 * In a script:
 *   dot growing
 */
export const growFromCenter: (id: Id, m: Mobject) => Animation = anim_.growFromCenter as any;
/**
 * Morph mobject `id` into `target`: shape, colour, position, size. Like Manim's Transform,
 * `id` keeps its name and becomes the target.
 *
 * @example
 * play(transform("c", square({ side: 3, color: "green" })))
 *
 *
 * In a script:
 *   circle as c
 *   change c to square size 3 green
 */
export const transform: (id: Id, target: Mobject) => Animation = anim_.transform as any;
/**
 * Morph `fromId` into `target`, which then stays as `toId` (Manim's ReplacementTransform):
 * afterwards `fromId` is gone and `toId` is on screen.
 *
 * @example
 * play(replacementTransform("a", "b", square()))   // "a" is gone, "b" is the square
 *
 *
 * In a script:
 *   circle as a
 *   replace a with square as b
 *   hide b
 */
export const replacementTransform: (fromId: Id, toId: Id, target: Mobject) => Animation = anim_.replacementTransform as any;
/**
 * Like transform, but parts that are the same shape in both (the = sign, an x^2) move to their
 * new place instead of morphing into something else (Manim's TransformMatchingTex).
 *
 * @example
 * play(transformMatching("eq", tex("x = 2")))
 *
 *
 * In a script:
 *   formula "x + 1 = 3" as eq
 *   change eq to "x = 2"
 */
export const transformMatching: (id: Id, target: Mobject) => Animation = anim_.transformMatching as any;
/**
 * @example
 * play(shift("c", [2, 0]))
 *
 *
 * In a script:
 *   circle as c
 *   move c by 2, 0
 */
export const shift: (id: Id, offset: Point) => Animation = anim_.shift as any;
/**
 * @example
 * play(moveTo("c", [3, 1]))
 *
 *
 * In a script:
 *   circle as c
 *   move c to 3, 1
 */
export const moveTo: (id: Id, target: Point) => Animation = anim_.moveTo as any;
/**
 * Rotate by `angle` radians. Default axis "z" (in the screen plane); {axis: "x"} or "y" to tip
 * it in 3D. {about: [x, y]} also swings the mobject around that point.
 *
 * @example
 * play(rotate("c", tau / 4))
 *
 * play(rotate("c", tau, { about: [0, 0] }))
 *
 *
 * In a script:
 *   square as s
 *   rotate s 90
 */
export const rotate: (id: Id, angle: number, opts?: RotateOptions) => Animation = anim_.rotate as any;
/**
 * Multiply the scale by k.
 *
 * @example
 * play(scale("c", 1.5))
 *
 *
 * In a script:
 *   circle as c
 *   scale c 1.5
 */
export const scale: (id: Id, k: number) => Animation = anim_.scale as any;
/**
 * @example
 * play(setColor("c", "red"))
 *
 *
 * In a script:
 *   circle as c
 *   color c red
 */
export const setColor: (id: Id, color: Color) => Animation = anim_.setColor as any;
/**
 * Change only the fill colour (and optionally {opacity}), like Manim's set_fill.
 *
 * @example
 * play(setFill("c", "yellow", { opacity: 0.8 }))
 */
export const setFill: (id: Id, color: Color, opts?: { opacity?: number }) => Animation = anim_.setFill as any;
/**
 * Briefly enlarge and highlight (Manim's Indicate).
 *
 * @example
 * play(indicate("eq"))
 *
 *
 * In a script:
 *   formula "x^2" as eq
 *   highlight eq
 */
export const indicate: (id: Id, opts?: IndicateOptions) => Animation = anim_.indicate as any;
/**
 * Animate the camera to {phi, theta, zoom, center, fov}. A projection ("ortho" or "persp")
 * switches immediately at the start.
 *
 * @example
 * play(moveCamera({ phi: deg(60), theta: deg(30), zoom: 1.5 }))
 */
export const moveCamera: (opts: CameraOptions) => Animation = anim_.moveCamera as any;
/**
 * Spin the camera around the z axis by `angle` (Manim's ambient rotation).
 *
 * @example
 * play({ runTime: 4 }, orbitCamera(deg(90)))
 */
export const orbitCamera: (angle: number) => Animation = anim_.orbitCamera as any;
/**
 * Wrap an update fn (state, alpha) => state as an animation.
 *
 * @example
 * play(animation((state, a) => ({ ...state, mobs: { ...state.mobs, c: { ...state.mobs.c, opacity: 1 - a } } })))
 */
export const animation: (f: (state: State, alpha: number) => State, opts?: { rate?: Rate }) => Animation = anim_.anim as any;
/**
 * Give one animation its own easing: withRate(shift("c", [2, 0]), "linear").
 *
 * @example
 * play(withRate(shift("c", [3, 0]), "linear"))
 *
 *
 * In a script:
 *   circle as c
 *   move c to 3, 0 linear
 */
export const withRate: (an: Animation, r: Rate) => Animation = anim_.withRate as any;
/**
 * Bend a mobject through a point function (Manim's ApplyPointwiseFunction): every point p
 * moves to f(p). Lines have many points, so grids bend smoothly.
 */
export const applyFunction: (id: Id, f: (p: Vec3) => Point) => Animation = anim_.applyFunction as any;
/**
 * Run animations one after another with overlap (Manim's LaggedStart): each starts when the
 * previous is `lagRatio` of the way through.
 *
 * @example
 * play(laggedStart([fadeIn("a", dot()), fadeIn("b", dot({ at: [1, 0] }))], { lagRatio: 0.3 }))
 */
export const laggedStart: (anims: readonly Animation[], opts?: LaggedStartOptions) => Animation = anim_.laggedStart as any;
/**
 * Animate child i of group `id` on its own: inPart("eq", 2, id => fadeOut(id)).
 * `make` gets a temporary id to build the animation with.
 */
export const inPart: (id: Id, i: number, make: (id: Id) => Animation) => Animation = anim_.inPart as any;
/**
 * Pass to `always` to recompute the camera every frame (Manim's camera updaters).
 */
export const cameraId: Id = anim_.cameraId as any;
/**
 * Move along a curve (Manim's MoveAlongPath). `path` is a mobject or the id of one.
 *
 * @example
 * play({ runTime: 2 }, moveAlongPath("d", "ring"))
 *
 *
 * In a script:
 *   circle radius 2 as ring
 *   dot at 2, 0 as d
 *   move d along ring
 */
export const moveAlongPath: (id: Id, path: Mobject) => Animation = anim_.moveAlongPath as any;
/**
 * World position at proportion p (0..1) along a curve mobject.
 */
export const pointAt: (path: Mobject, p: number) => Vec3 = anim_.pointAt as any;
/**
 * A number you can animate and read, but that is not drawn.
 *
 * @example
 * add("t", tracker(0))
 *
 * [add("t", tracker(0)), always("d", s => dot({ at: [value(s, "t"), 0] })), play(setValue("t", 3))]
 *
 *
 * In a script:
 *   plot f(x) = x^2/4
 *   dot on f at x = 0 as p
 *   move p to x = 3
 */
export const tracker: (v: number) => TrackerMobject = anim_.tracker as any;
/**
 * @example
 * play(setValue("t", 5))
 */
export const setValue: (id: Id, v: number) => Animation = anim_.setValue as any;
/**
 * Read a tracker's value from a state.
 *
 * @example
 * value(state, "t")
 */
export const value: (state: State, id: Id) => number | undefined = anim_.value as any;
/**
 * Compile steps into a scene. Steps may be nested in arrays to any depth (e.g. from map);
 * null, undefined and false are ignored.
 *
 * @example
 * scene(play(create("c", circle())), wait(1), play(fadeOut("c")))
 *
 *
 * In a script:
 *   title "A whole scene"
 *   circle as c
 *   wait 1
 *   hide c
 */
export const scene: (...steps: StepInput[]) => Scene = anim_.scene as any;
/**
 * Run animations in parallel. Optional first arg: {runTime: secs, rate}. A step-level rate
 * overrides each animation's own rate (like Manim).
 *
 * @example
 * play(create("c", circle()))
 *
 * play({ runTime: 2, rate: "linear" }, shift("a", [2, 0]), rotate("b", tau))
 *
 *
 * In a script:
 *   together:
 *     circle as a
 *     square at 3, 0
 */
export const play: (...args: (PlayOptions | Animation | readonly (PlayOptions | Animation | null | undefined | false)[] | null | undefined | false)[]) => Step = anim_.play as any;
/**
 * @example
 * wait()
 *
 * wait(2.5)
 *
 *
 * In a script:
 *   wait 2
 */
export const wait: (secs?: number) => Step = anim_.wait as any;
/**
 * Show a mobject instantly (Manim's self.add).
 *
 * @example
 * add("grid", numberPlane())
 */
export const add: (id: Id, m: Mobject) => Step = anim_.add as any;
/**
 * Remove a mobject instantly (Manim's self.remove).
 *
 * @example
 * removeMob("c")
 */
export const removeMob: (id: Id) => Step = anim_.removeMob as any;
/**
 * Set the camera instantly (Manim's set_camera_orientation).
 *
 * @example
 * setCamera({ phi: deg(70), theta: deg(-45), projection: "persp" })
 */
export const setCamera: (opts: CameraOptions) => Step = anim_.setCamera as any;
/**
 * Set the lights instantly: setLight({pos: [0, 0, -3]}).
 *   pos, target   the main light shines from pos towards target (default [0, 0, 0])
 *   intensity     its brightness (default 2.2)
 *   ambient       light from everywhere (default 0.9)
 *   spot {pos, target, intensity, angle}   a spotlight (off until intensity > 0)
 */
export const setLight: (opts: LightOptions) => Step = anim_.setLight as any;
/**
 * Animate the lights to new values (any of setLight's options).
 */
export const moveLight: (opts: LightOptions) => Animation = anim_.moveLight as any;
/**
 * Set the background colour instantly.
 *
 * @example
 * setBackground("#101820")
 */
export const setBackground: (color: Color) => Step = anim_.setBackground as any;
/**
 * Mark the scene's format, "landscape" (default), "vertical" or "square": the player frames it
 * and export sizes the video to it. Build the layout for it too with useFormat("vertical").
 *
 * @example
 * setFormat("vertical")   // with useFormat("vertical") before the scene
 *
 *
 * In a script:
 *   format vertical
 */
export const setFormat: (fmt: Format) => Step = anim_.setFormat as any;
/**
 * Draw the path a mobject moves along from now on (Manim's TracedPath):
 * trace("path", "dot", {color: "yellow"}). Computed from the scene, so seeking still works.
 *
 * @example
 * trace("path", "d", { color: "yellow" })
 *
 *
 * In a script:
 *   dot as d
 *   trace d
 *   move d to 3, 1
 */
export const trace: (id: Id, target: Id, opts?: TraceOptions) => Step = anim_.trace as any;
/**
 * Recompute mobject `id` every frame from the scene (Manim's always_redraw and updaters):
 * always("line", (state, t) => line(...)). `t` is the scene time. Return undefined to hide it.
 * Later `always` entries see earlier ones' results.
 *
 * @example
 * always("label", (s, _) => nextTo(text("P"), s.mobs.d, "up"))
 */
export const always: (id: Id, f: (state: State, t: number) => Mobject | undefined) => Step = anim_.always as any;
/**
 * Stop recomputing `id`; it keeps its last state.
 */
export const stopAlways: (id: Id) => Step = anim_.stopAlways as any;
/**
 * The scene state {mobs, camera, ...} at time t (seconds).
 *
 * @example
 * stateAt(hello, 2.5)
 *
 * stateAt(hello, 2.5).mobs.c.pos
 */
export const stateAt: (sc: Scene, t: number) => State = anim_.stateAt as any;

// --- fx ------------------------------------------------------------------------------
/**
 * Draw a box (or `{ shape: "circle" }`) around a mobject, then fade it (Manim's Circumscribe).
 *
 * @example
 * play(circumscribe("eq"))
 *
 * play(circumscribe("c", { shape: "circle" }))
 *
 *
 * In a script:
 *   formula "x^2" as eq
 *   box eq
 */
export const circumscribe: (id: Id, opts?: CircumscribeOptions) => Animation = fx_.circumscribe as any;
/**
 * Lines burst out from a point or a mobject's centre (Manim's Flash).
 *
 * @example
 * play(flash("d"))
 *
 *
 * In a script:
 *   dot as d
 *   flash d
 */
export const flash: (target: Id | Point, opts?: FlashOptions) => Animation = fx_.flash as any;
/**
 * A quick shake: tilt back and forth while swelling (Manim's Wiggle).
 *
 * @example
 * play(wiggle("sq"))
 *
 *
 * In a script:
 *   square as s
 *   wiggle s
 */
export const wiggle: (id: Id, opts?: WiggleOptions) => Animation = fx_.wiggle as any;
/**
 * A dim spotlight shrinks onto a point or mobject (Manim's FocusOn).
 *
 * @example
 * play(focusOn("c"))
 *
 *
 * In a script:
 *   circle as c
 *   focus c
 */
export const focusOn: (target: Id | Point, opts?: FocusOnOptions) => Animation = fx_.focusOn as any;
/**
 * A bright piece of a curve travels along it (Manim's ShowPassingFlash).
 * `width` is the piece's length as a fraction of the curve.
 *
 * @example
 * play({ runTime: 1.5 }, showPassingFlash("graph"))
 *
 *
 * In a script:
 *   plot f(x) = sin(x)
 *   sweep f
 */
export const showPassingFlash: (id: Id, opts?: PassingFlashOptions) => Animation = fx_.showPassingFlash as any;
/**
 * A wave passes through a mobject from left to right (Manim's ApplyWave).
 *
 * @example
 * play(applyWave("eq"))
 *
 *
 * In a script:
 *   formula "x^2" as eq
 *   wave eq
 */
export const applyWave: (id: Id, opts?: WaveOptions) => Animation = fx_.applyWave as any;
/**
 * Grow in from nothing while spinning (Manim's SpinInFromNothing).
 *
 * @example
 * play(spinIn("s", star({ fillOpacity: 0.6 })))
 *
 *
 * In a script:
 *   star spinning
 */
export const spinIn: (id: Id, m: Mobject, opts?: SpinInOptions) => Animation = fx_.spinIn as any;
/**
 * Animations one after another, inside one `play` (Manim's Succession).
 *
 * @example
 * play({ runTime: 3 }, succession(shift("c", [2, 0]), scale("c", 1.5), setColor("c", "red")))
 */
export const succession: (...anims: Animation[]) => Animation = fx_.succession as any;

// --- voice ---------------------------------------------------------------------------
/**
 * Speak a line and play animations on its [bracketed] words, in order (ManimGX's self.say):
 *
 *     say("The derivative of [x squared] is [two x].", indicate("sq"), write("d", tex("2x")))
 *
 * Each animation starts with the first of its words and lasts for them; the line waits until
 * it ends. Options as a first object: `audio dur rate lang voice caption`.
 *
 * @example
 * say("The derivative of [x squared] is [two x].", indicate("sq"), write("d", tex("2x")))
 *
 *
 * In a script:
 *   say "Hello there."
 */
export const say: (...args: (string | SayOptions | Animation)[]) => Step = voice_.say as any;
/**
 * Narrate while the given steps play. See the module doc.
 *
 * @example
 * voiceover("This circle is drawn as I speak.", play(create("c", circle())))
 *
 *
 * In a script:
 *   circle as c
 *   together:
 *     say "Watch it move."
 *     move c to 3, 0
 */
export const voiceover: (opts: VoiceoverOptions | string, ...body: StepInput[]) => Step[] = voice_.voiceover as any;
/**
 * Inside a voiceover: wait until the narration reaches <bookmark mark='...'/>.
 */
export const waitUntilBookmark: (mark: string) => Step = voice_.waitUntilBookmark as any;
/**
 * A sound file to play with an animation: `play(fadeIn("d", dot()), sound("click.wav"))`.
 * Options: `{ volume: 0..1, loop: true }`.
 *
 * @example
 * play(fadeIn("d", dot()), sound("click.wav"))
 */
export const sound: (src: string, opts?: SoundOptions) => Animation = voice_.sound as any;
/**
 * Start a sound now and keep going (music): `addSound("theme.mp3", { volume: 0.3, loop: true })`.
 */
export const addSound: (src: string, opts?: SoundOptions) => Step = voice_.addSound as any;

// --- video ---------------------------------------------------------------------------
/**
 * Like `timeline`, as steps for `defscene`: `defscene("my-edit", edit(clip(...), textAt(...)))`.
 */
export const edit: (...args: (TimelineOptions | TimelineItem)[]) => Step[] = video_.edit as any;
/**
 * A scene from clips, texts, assets and sounds placed on a timeline (see the module doc).
 * Options (first, optional object): `format` "landscape" | "vertical" | "square", `dur` (total
 * length; default: when the last item ends), `background` colour.
 */
export const timeline: (...args: (TimelineOptions | TimelineItem)[]) => Scene = video_.timeline as any;
/**
 * A video clip on the timeline. Options: `at from to for speed volume pos size corner edge
 * buff fade z` (see the module doc).
 */
export const clip: (src: string, opts?: TimelineItemOptions) => TimelineItem = video_.clip as any;
/**
 * Text shown from time t at position [x, y]: `textAt(1, [-3, 2], "Hello", { for: 3, fontSize: 48, color: "yellow" })`.
 */
export const textAt: (t: number, pos: Point | null, text: string, opts?: TimelineItemOptions) => TimelineItem = video_.textAt as any;
/**
 * A picture, video, sound or mobject from time t at position [x, y], chosen by file type:
 *
 *     assetAt(2, [5, -2.5], "logo.png", { for: 4, width: 2 })   // a picture 2 units wide
 *     assetAt(2, [5, -2.5], "b.mp4", { for: 4, width: 4 })      // a video, picture in picture
 *     assetAt(0, null, "music.mp3")                             // a sound
 *
 * `width` or `height` sets the size (the other follows the picture); `size: [w, h]` fits it in a box.
 */
export const assetAt: (t: number, pos: Point | null, src: string | Mobject, opts?: TimelineItemOptions) => TimelineItem = video_.assetAt as any;
/**
 * Any mobject (a shape, tex, group...) from time t at position [x, y]: `showAt(2, [0, 1], circle(), { for: 2 })`.
 */
export const showAt: (t: number, pos: Point | null, mob: Mobject, opts?: TimelineItemOptions) => TimelineItem = video_.showAt as any;
/**
 * A sound from time t: `audioAt(0, "music.mp3", { volume: 0.3, from: 10, for: 30 })`.
 */
export const audioAt: (t: number, src: string, opts?: TimelineItemOptions) => TimelineItem = video_.audioAt as any;
/**
 * Read the length and size of video, audio and image files in the browser. Returns a promise
 * that resolves when all are known; build the timeline after it:
 *
 *     probe(["a.mp4", "b.mp4"]).then(() => show(...))
 */
export const probeMedia: (srcs: readonly string[]) => Promise<unknown> = video_.probe as any;
/**
 * Tell clanim a file's length: `registerMedia("a.mp4", { dur: 12.5 })`.
 */
export const registerMedia: (src: string, info: { dur?: number; width?: number; height?: number }) => void = video_.registerMedia as any;

// --- charts --------------------------------------------------------------------------
/**
 * A number line from x0 to x1 (`x: [-5, 5]`), `length` 10 units long, ticks every `step` (1)
 * with numbers (`numbers: false` hides them), arrows at both ends. c2p works on it (y = 0 is
 * the line), so dots and arrows can use its numbers.
 *
 * @example
 * numberLine({ x: [0, 10], length: 10, step: 1 })
 *
 * const nl = numberLine({ x: [0, 10] });
 * [add("nl", nl), play(growFromCenter("d", dot({ at: c2p(nl, [3, 0]) })))]
 *
 *
 * In a script:
 *   number line from 0 to 10
 *   dot at 3, 0
 */
export const numberLine: (opts?: NumberLineOptions) => Axes = charts_.numberLine as any;
/**
 * `n` of `d` equal parts filled: a pie (`style: "pie"`, `radius: 1.5`) or a bar
 * (`style: "bar"`, `width: 4`, `height: 1`). Options `color`, `at`.
 *
 * @example
 * fraction(3, 4)
 *
 * fraction(2, 5, { style: "bar", width: 5, color: "green" })
 *
 *
 * In a script:
 *   fraction 3/4
 *
 *   fraction 2/5 bar
 */
export const fraction: (n: number, d: number, opts?: FractionOptions) => GroupMobject = charts_.fraction as any;
/**
 * Bars for [[label, value], ...], `height` 4 for the biggest, `width` 8 in all, values shown
 * above. Transform one bar chart into another with the same labels to animate new values.
 * Options `color` (one colour), `max` (the value at full height), `at`.
 *
 * @example
 * barChart([["A", 3], ["B", 5], ["C", 2]])
 *
 * play(transform("bc", barChart([["A", 6], ["B", 1], ["C", 4]])))
 *
 *
 * In a script:
 *   bar chart A 3, B 5, C 2 as bc
 *   change bc to A 6, B 1, C 4
 */
export const barChart: (items: readonly (readonly [string | number, number])[], opts?: BarChartOptions) => GroupMobject = charts_.barChart as any;

// --- sections -----------------------------------------------------------------------
export { section, sections, renderRanges } from "./sections.js";
export type { SectionInfo, RangeChoice } from "./sections.js";

// --- tables, matrices, vector fields, networks ----------------------------------------
export {
  table, cellIndex, matrix, entryIndex, vectorField, network, vertexIndex, edgeIndex,
} from "./structures.js";

// --- brand ---------------------------------------------------------------------------
/**
 * The scene with an intro before it, an outro after it and a watermark on top (each
 * optional): `{ intro: scene, outro: scene, watermark: "text or logo.png" }`.
 *
 * @example
 * brand(lesson, { intro: introScene, outro: outroScene, watermark: "My channel" })
 *
 *
 * In a script:
 *   watermark "My channel"
 */
export const brand: (sc: Scene, opts?: BrandOptions) => Scene = brand_.brand as any;
/**
 * One scene from several, in order. Between two scenes the screen is cleared, or a `transition(...)` placed between them plays (fade, slide). The first one's format
 * is kept. `undefined` scenes are skipped.
 *
 * @example
 * join(part1, part2)
 */
export const join: (...scenes: (Scene | Transition | null | undefined | false)[]) => Scene = brand_.join as any;
/**
 * A transition for `join` (and `brand`): the old scene's last picture leaves in the first half of
 * `dur` (default 1 s), the new scene's first picture arrives in the second half.
 *
 * @example
 * join(intro, transition("slide-left"), lesson, transition("fade", { dur: 0.8 }), outro)
 */
export const transition: (kind?: TransitionKind, opts?: { dur?: number }) => Transition = brand_.transition as any;

// --- registry ------------------------------------------------------------------------
/**
 * Add or replace a named scene. `defscene` calls this, so saving a file
 * updates the scene in place. The first registered scene is shown first.
 */
export const register: (name: string, sc: Scene) => Scene = registry_.register as any;

/** A heading pinned to the top of the screen (stays put when the camera moves). */
export function title(s: string, opts: TextOptions = {}): TextMobject {
  return shapes2_.text(s, { fontSize: 52, at: [0, layout2_.frameSize()[1] / 2 - 0.7], fixed: true, ...opts });
}

/**
 * Turn a clanim script (plain text, see docs/script.md) into a scene:
 * register("area", script("axes\nplot f(x) = x^2\narea under f from 0 to 2")).
 */
/**
 * Script text -> clanim scene. Throws an error with `data.line` on mistakes.
 * Option `blocks` holds compiled ```js blocks (defscript makes them).
 */
export const script: (src: string, opts?: ScriptOptions) => Scene = script_.compile as any;

/** Define and register a scene: defscene("hello", play(create("c", circle())), wait(1)). */
export function defscene(name: string, ...steps: StepInput[]): Scene {
  const sc = anim_.scene(...steps) as unknown as Scene;
  registry_.register(name, sc);
  return sc;
}

/**
 * Define and register a scene from a clanim script (plain text, see docs/script.md):
 * defscript("derivative", text). Errors say the line: "derivative, line 3: ...".
 */
export function defscript(name: string, text: string, opts: ScriptOptions = {}): Scene {
  let sc       ;
  try {
    sc = script_.compile(text, opts);
  } catch (e     ) {
    const data = e?.data ?? {};
    const err      = new Error(`${name}, line ${data.line}: ${e?.message}`);
    (err as any).data = { ...data, file: name };
    throw err;
  }
  registry_.register(name, sc);
  return sc;
}

// --- plugins -------------------------------------------------------------------
export { plugins, pluginAliases, registerPlugin } from "./plugins.js";

// traced paths are built with `path`; scripts find scenes for `intro` / `outro` in the player's registry
anim_.pathMob.fn = shapes2_.path;
script_.findScene.reset((n        ) => registry_.registry.deref().find(([k]                 ) => k === n)?.[1]);
