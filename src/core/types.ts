/**
 * The data model and option types of the public API.
 *
 * Everything is plain data and treated as immutable: functions return new objects and never
 * change their arguments, so `stateAt(scene, t)` is pure (seek anywhere, in any order).
 */

/** [x, y, z]. */
export type Vec3 = [number, number, number];
/** A point you give: [x, y] or [x, y, z] (z defaults to 0). */
export type Point = readonly [number, number] | readonly [number, number, number];
/** Colour components, each 0..1. */
export type RGB = [number, number, number];

/** The named colours (Manim's palette). */
export type ColorName =
  | "white" | "black" | "grey" | "blue" | "teal" | "green" | "yellow"
  | "gold" | "orange" | "red" | "maroon" | "pink" | "purple";
/** A palette name, a hex string like "#58C4DD", or [r, g, b] with components 0..1. */
export type Color = ColorName | (string & {}) | RGB;

/** The id of a mobject in the scene. */
export type Id = string;

/** Rate functions by name: how an animation's progress follows time. */
export type RateName =
  | "linear" | "smooth" | "smoother" | "ease-in" | "ease-out"
  | "rush-into" | "rush-from" | "there-and-back" | "wiggle";
/** A rate name, or your own function mapping progress 0..1 to eased progress. */
export type Rate = RateName | ((t: number) => number);

/** A side or corner to place something at, or a direction vector. */
export type Direction =
  | "up" | "down" | "left" | "right"
  | "ul" | "ur" | "dl" | "dr" | "center"
  | readonly [number, number];
/** The four sides of a brace. */
export type Side = "down" | "up" | "left" | "right";
/** The four corners. */
export type Corner = "ul" | "ur" | "dl" | "dr";

/** The video shape of a scene. */
export type Format = "landscape" | "vertical" | "square";

/** Fields every mobject has. */
export interface MobjectBase {
  /** Position [x, y, z]. */
  pos: Vec3;
  /** Rotation [rx, ry, rz] in radians. */
  rot: Vec3;
  scale: number;
  /** 0..1 */
  opacity: number;
  /** How much is drawn, 0..1 (Create / Write animate this). */
  draw: number;
  /** Draw order: higher is in front. */
  z: number;
  /** Stays on screen while the camera moves (titles). */
  fixed?: boolean;
}

/** A line, outline or filled shape. Always the same number of points, so curves can morph. */
export interface CurveMobject extends MobjectBase {
  kind: "curve";
  points: Vec3[];
  closed: boolean;
  strokeColor: RGB;
  strokeWidth: number;
  fillColor: RGB;
  fillOpacity: number;
  /** LaTeX glyphs: the holes cut out of the outline. */
  holes?: Vec3[][];
  /** Set by `brace` and `braceBetween`: where the tip is, for `braceLabel`. */
  brace?: { tip: [number, number]; normal: [number, number] };
}

/** A lit 3D surface on a (nu + 1) x (nv + 1) grid of vertices. */
export interface SurfaceMobject extends MobjectBase {
  kind: "surface";
  grid: [number, number];
  verts: Vec3[];
  strokeColor: RGB;
  fillColor: RGB;
  fillOpacity?: number;
  flat: boolean;
  unlit: boolean;
  texture?: Texture;
}

export interface TextMobject extends MobjectBase {
  kind: "text";
  text: string;
  fontSize: number;
  font: string;
  strokeColor: RGB;
  fillColor: RGB;
}

export interface CodeMobject extends MobjectBase {
  kind: "code";
  code: string;
  language: string;
  fontSize: number;
  strokeColor: RGB;
  fillColor: RGB;
}

/** Several mobjects treated as one. Animations act on all children together. */
export interface GroupMobject extends MobjectBase {
  kind: "group";
  children: Mobject[];
  /** Set by `axes` and `numberLine`: the coordinate system `c2p` uses. */
  axes?: AxesSpec;
  /** Set by `arrow` and friends: where the arrow starts and ends. */
  arrow?: { start: [number, number]; end: [number, number] };
}

/** A second camera drawn in a rectangle of the screen (see `cameraView`). */
export interface ViewMobject extends MobjectBase {
  kind: "view";
  /** Where it appears on screen [cx, cy, w, h]. */
  display: Rect;
  camera: Camera;
  background?: RGB;
}

/** A magnified inset (see `zoomedView`). */
export interface ZoomMobject extends MobjectBase {
  kind: "zoom";
  /** The area that is magnified. */
  frame: Rect;
  /** Where the magnified copy is shown. */
  display: Rect;
}

/** A number that animations can change (see `tracker`). */
export interface TrackerMobject extends MobjectBase {
  kind: "tracker";
  value: number;
}

/** A mobject. Check `kind` to get at the fields of one kind. */
export type Mobject =
  | CurveMobject | SurfaceMobject | TextMobject | CodeMobject
  | GroupMobject | ViewMobject | ZoomMobject | TrackerMobject;

/** The coordinate system of axes and number lines (`c2p` reads it). */
export interface AxesSpec {
  x: [number, number];
  y: [number, number];
  ux: number;
  uy: number;
  xc: number;
  yc: number;
}

/** A group made by `axes()` or `numberLine()`. */
export type Axes = GroupMobject & { axes: AxesSpec };
/** A group made by `arrow()`, `doubleArrow()` or `vectorArrow()`. */
export type ArrowMobject = GroupMobject & { arrow: { start: [number, number]; end: [number, number] } };
/** A curve made by `brace()` or `braceBetween()`. */
export type BraceMobject = CurveMobject & { brace: { tip: [number, number]; normal: [number, number] } };

/** The camera: angles follow Manim (phi down from +z, theta around z). phi 0, theta -90deg is the flat 2D view. */
export interface Camera {
  projection: "ortho" | "persp";
  phi: number;
  theta: number;
  zoom: number;
  center: Vec3;
  fov: number;
}

export interface SpotLight {
  pos: Point;
  target: Point;
  intensity: number;
  /** Cone half-angle in radians. */
  angle: number;
}

export interface Light {
  /** The main light shines from `pos` towards `target`. */
  pos: Point;
  target: Point;
  /** Brightness (default 2.2). */
  intensity: number;
  /** Light from everywhere (default 0.9). */
  ambient: number;
  /** A spotlight; off until its intensity is above 0. */
  spot: Partial<SpotLight>;
}

/** Everything on screen at one moment. */
export interface State {
  mobs: Record<Id, Mobject>;
  camera: Camera;
  light: Light;
  background: RGB;
  /** Mobjects recomputed every frame: [id, (state, t) => mobject]. */
  always: [Id, (state: State, t: number) => Mobject | undefined][];
  /** Traced paths: [id, target, options, startTime]. */
  traces: [Id, Id, ShapeOptions, number][];
}

/** An animation: `f(stateWhenTheStepBegan, easedProgress) -> state`. */
export interface Animation {
  f: (state: State, alpha: number) => State;
  rate?: Rate;
  /** Set by `sound()`: the file to play with the animation. */
  sound?: { src: string } & SoundOptions;
}

/** One step of a scene: what `play`, `wait`, `add`, ... return. */
export interface Step {
  /** Length in seconds. */
  dur: number;
  anims: Animation[];
  rate?: Rate;
  /** Set by `setFormat`. */
  format?: Format;
  /** Set by `trace`: [id, target, options]. */
  trace?: [Id, Id, ShapeOptions];
  /** Set by `untrace`. */
  untrace?: Id;
  /** Set by `stopAlways`. */
  stop?: Id;
  /** Set by `waitUntilBookmark`. */
  bookmark?: string;
  /** Set by `addSound`. */
  sounds?: ({ src: string } & SoundOptions)[];
  /** Set by `say` and `voiceover`: the narration. */
  voice?: { text: string; dur: number; audio?: string; rate?: number; lang?: string; voice?: string };
  /** Set by video edits: the clips' soundtracks. */
  media?: unknown[];
  /** Set by `section`: a new section starts here. */
  section?: string;
  /** Set by `section(name, { skip: true })`: the section is left out of rendered videos. */
  skip?: boolean;
}

/** Steps may be nested in arrays to any depth. null, undefined and false are ignored. */
export type StepInput = Step | null | undefined | false | readonly StepInput[];

/** A compiled scene. */
export interface Scene {
  steps: Step[];
  starts: number[];
  /** Seconds. */
  duration: number;
  checkpoints: State[];
  format: Format;
  /** Scenes made by `script`: the source lines and the line each object came from. */
  lines?: unknown[];
  objects?: Record<string, unknown>;
}

// ---------------------------------------------------------------------------------------
// Options
// ---------------------------------------------------------------------------------------

/** Placement options every mobject constructor takes. */
export interface PlaceOptions {
  /** Where the centre goes: [x, y] or [x, y, z]. The frame is 8 units tall, origin in the middle. */
  at?: Point;
  /** Rotation in radians: a number turns it in the plane, [rx, ry, rz] in 3D. */
  rot?: number | Point;
  /** Size factor (1 = as built). */
  scale?: number;
  /** 0 (invisible) to 1 (solid). */
  opacity?: number;
  /** Draw order: higher is in front. */
  z?: number;
  /** Stay on screen while the camera moves (titles, labels). */
  fixed?: boolean;
}

/** Colour options for shapes. */
export interface StyleOptions {
  /** Sets the outline and the fill colour. */
  color?: Color;
  /** Outline colour only. */
  stroke?: Color;
  /** Fill colour only. */
  fill?: Color;
  /** 0 (hollow) to 1 (solid fill). */
  fillOpacity?: number;
  /** Outline thickness (default 4). */
  strokeWidth?: number;
}

/** Placement and colour options for any shape. */
export interface ShapeOptions extends PlaceOptions, StyleOptions {
  /** Number of points the outline is sampled to (all shapes use the same number by default, so they can morph). */
  detail?: number;
}

export interface CircleOptions extends ShapeOptions {
  /** Default 1. */
  radius?: number;
}
export interface EllipseOptions extends ShapeOptions {
  /** Default 2. */
  width?: number;
  /** Default 1. */
  height?: number;
}
export interface RectangleOptions extends ShapeOptions {
  /** Default 4. */
  width?: number;
  /** Default 2. */
  height?: number;
}
export interface SquareOptions extends RectangleOptions {
  /** Side length (default 2). */
  side?: number;
}
export interface PolygonOptions extends ShapeOptions {
  /** Distance from the centre to the corners (default 1). */
  radius?: number;
}
export interface StarOptions extends ShapeOptions {
  /** Number of points (default 5). */
  n?: number;
  /** Radius to the points (default 1). */
  outer?: number;
  /** Radius to the dips (default 0.4). */
  inner?: number;
}
export interface HeartOptions extends ShapeOptions {
  /** Width (default 2). */
  size?: number;
}
export interface DashedLineOptions extends ShapeOptions {
  /** Dash length (default 0.1). */
  dash?: number;
  /** Gap length (default 0.08). */
  gap?: number;
}
export interface ArcOptions extends ShapeOptions {
  /** Default 1. */
  radius?: number;
  /** Start angle in radians (default 0). */
  start?: number;
  /** Sweep in radians (default tau / 4). */
  angle?: number;
}

export interface TextOptions extends PlaceOptions, StyleOptions {
  /** Default 48. */
  fontSize?: number;
  /** CSS font family (default "sans-serif"). */
  font?: string;
}
export interface CodeOptions extends PlaceOptions {
  /** "typescript" (default), "javascript", "python", "kotlin", "java" or "shell". */
  language?: string;
  /** Default 28. */
  fontSize?: number;
}
export interface TexOptions extends PlaceOptions, StyleOptions {
  /** Default 48. */
  fontSize?: number;
}
export interface GroupOptions extends PlaceOptions {
  /** Recolours every child. */
  color?: Color;
  stroke?: Color;
  fill?: Color;
}

export interface AxesOptions extends Omit<PlaceOptions, "z"> {
  /** x range [min, max] (default [-6, 6]). */
  x?: [number, number];
  /** y range [min, max] (default [-3.5, 3.5]). */
  y?: [number, number];
  /** z range for 3D axes. (Not the draw order: use PlaceOptions.z on a group for that.) */
  z?: [number, number];
  /** Axis colour (default "grey"). */
  color?: Color;
  /** Tick half-length (default 0.1). */
  tick?: number;
  /** Drawn width of the x axis; default is 1 unit per step. */
  xLength?: number;
  /** Drawn height of the y axis. */
  yLength?: number;
  /** Tick spacing [x, y] (default [1, 1]). */
  step?: [number, number];
  /** Label the ticks: true, or { x: step | values, y: step | values }. */
  numbers?: boolean | { x?: number | number[]; y?: number | number[] };
}
export interface PlotOptions extends ShapeOptions {
  /** The x range to plot (default: the whole axis). */
  xRange?: [number, number];
}

export interface ArrowOptions extends ShapeOptions {
  /** Tip length (default 0.3). */
  tip?: number;
  /** Gap at both ends (default 0). */
  buff?: number;
  /** A tip at each end. */
  double?: boolean;
}
export interface NumberPlaneOptions extends PlaceOptions {
  x?: [number, number];
  y?: [number, number];
  /** Grid colour (default "#29ABCA"). */
  color?: Color;
}
export interface BraceOptions extends ShapeOptions {
  /** Gap between the brace and the object (default 0.2). */
  buff?: number;
}
export interface BraceLabelOptions extends TextOptions {
  /** Gap between the tip and the label (default 0.2). */
  buff?: number;
}
export interface SurroundingRectOptions extends RectangleOptions {
  /** Padding around the object (default 0.2). */
  buff?: number;
}
export interface VerticalLineOptions extends ShapeOptions {
  /** Dashed (default true). */
  dashed?: boolean;
}
export interface RiemannOptions extends ShapeOptions {
  /** Range [a, b] (default: the whole axis). */
  xRange?: [number, number];
  /** Rectangle width (default 0.1). */
  dx?: number;
}
export interface AreaOptions extends ShapeOptions {
  /** Shade between f and this function instead of the x axis. */
  boundedBy?: (x: number) => number;
}

/** Textures for surfaces: an image URL, a generated checkerboard or computed pixels. */
export type Texture =
  | string
  | { checker: [Color, Color]; n?: [number, number] }
  | { pixels: (u: number, v: number) => RGB; size: [number, number] };

export interface SurfaceOptions extends ShapeOptions {
  /** u range (default [0, 1]). */
  u?: [number, number];
  /** v range (default [0, 1]). */
  v?: [number, number];
  /** Grid resolution [nu, nv] (default [48, 24]). */
  res?: [number, number];
  /** Faceted shading. */
  flat?: boolean;
  texture?: Texture;
  /** Ignore the lights (images, flat colour). */
  unlit?: boolean;
}
export interface SphereOptions extends SurfaceOptions {
  /** Default 1. */
  radius?: number;
}
export interface TorusOptions extends SurfaceOptions {
  /** Distance from the centre to the tube (default 1.5). */
  major?: number;
  /** Tube radius (default 0.5). */
  minor?: number;
}
export interface CubeOptions extends SurfaceOptions {
  /** Edge length (default 2). */
  side?: number;
}
export interface ImageOptions extends SurfaceOptions {
  /** Default 4. */
  width?: number;
  /** Default 3. */
  height?: number;
}

export interface NumberLineOptions extends PlaceOptions {
  /** Range [min, max] (default [-5, 5]). */
  x?: [number, number];
  /** Drawn length (default 10). */
  length?: number;
  /** Tick spacing (default 1). */
  step?: number;
  /** Show the numbers (default true). */
  numbers?: boolean;
  color?: Color;
}
export interface FractionOptions extends PlaceOptions {
  /** "pie" (default) or "bar". */
  style?: "pie" | "bar";
  /** Pie radius (default 1.5). */
  radius?: number;
  /** Bar width (default 4). */
  width?: number;
  /** Bar height (default 1). */
  height?: number;
  color?: Color;
}
export interface BarChartOptions extends PlaceOptions {
  /** Height of the biggest bar (default 4). */
  height?: number;
  /** Total width (default 8). */
  width?: number;
  /** One colour for all bars. */
  color?: Color;
  /** The value that fills the full height (default: the largest value). */
  max?: number;
}

export interface PlayOptions {
  /** Seconds (default 1). */
  runTime?: number;
  /** Overrides the rate of every animation in the step. */
  rate?: Rate;
}
export interface FadeOptions {
  /** Slide in from / out to this offset. */
  shift?: Point;
}
export interface RotateOptions {
  /** "x", "y" or "z" (default "z"). */
  axis?: "x" | "y" | "z";
  /** Point to turn around. */
  about?: Point;
}
export interface IndicateOptions {
  /** Default "yellow". */
  color?: Color;
  /** Default 1.2. */
  scaleBy?: number;
}
export interface LaggedStartOptions {
  /** Fraction of an animation's length between starts (default 0.05). */
  lagRatio?: number;
}
export interface CircumscribeOptions {
  /** "rect" (default) or "circle". */
  shape?: "rect" | "circle";
  color?: Color;
  buff?: number;
}
export interface FlashOptions {
  color?: Color;
  /** Number of rays (default 12). */
  lines?: number;
  radius?: number;
  length?: number;
}
export interface WiggleOptions {
  /** Radians (default 0.2). */
  angle?: number;
  scaleBy?: number;
  /** Number of wiggles (default 6). */
  n?: number;
}
export interface FocusOnOptions {
  color?: Color;
  opacity?: number;
}
export interface PassingFlashOptions {
  color?: Color;
  width?: number;
}
export interface WaveOptions {
  amplitude?: number;
}
export interface SpinInOptions {
  /** Radians (default pi / 2). */
  angle?: number;
}
export interface TraceOptions extends ShapeOptions {}

export interface CameraOptions {
  /** Angle down from the +z axis, in radians (0 is the flat 2D view). */
  phi?: number;
  /** Angle around the z axis, in radians (-pi / 2 is the 2D view). */
  theta?: number;
  zoom?: number;
  center?: Point;
  /** Field of view in degrees (perspective only). */
  fov?: number;
  /** "ortho" (default) or "persp". Switches at the start of the animation. */
  projection?: "ortho" | "persp";
}
export interface LightOptions {
  pos?: Point;
  target?: Point;
  intensity?: number;
  ambient?: number;
  spot?: Partial<SpotLight>;
}

export interface NextToOptions {
  /** Gap (default 0.25). */
  buff?: number;
}
export interface ToEdgeOptions {
  /** Gap to the frame edge (default 0.5). */
  buff?: number;
}
export interface ArrangeOptions {
  /** Gap between items (default 0.25). */
  buff?: number;
  /** Centre of the arrangement (default [0, 0]). */
  at?: Point;
}

export type ScreenPart =
  | "full" | "left" | "right" | "top" | "bottom"
  | "top-left" | "top-right" | "bottom-left" | "bottom-right";
/** [centerX, centerY, width, height]. */
export type Rect = [number, number, number, number];
export interface CameraViewOptions {
  /** Where the view appears on screen (default: top right). */
  display?: Rect;
  camera?: CameraOptions;
  /** Border colour, or false for none (default "white"). */
  border?: Color | false;
  /** Caption in the corner of the view. */
  label?: string;
  /** Background colour (default: the scene's). */
  background?: Color;
}
export interface MoveViewOptions {
  display?: Rect;
  camera?: CameraOptions;
}
export interface ZoomedViewOptions {
  /** The area that is magnified [cx, cy, w, h] (default [0, 0, 1.8, 0.3]). */
  frame?: Rect;
  /** Where the magnified copy is shown [cx, cy, w, h] (default [3.6, 2, 6, 1]). */
  display?: Rect;
}

export interface SoundOptions {
  /** 0..1 */
  volume?: number;
  loop?: boolean;
}
export interface SayOptions {
  /** An audio file to play instead of speech. */
  audio?: string;
  /** Length in seconds (default: from the recording or the word count). */
  dur?: number;
  /** Speech speed (1 = normal). */
  rate?: number;
  lang?: string;
  voice?: string;
  /** Caption text; false hides it (default: the spoken text). */
  caption?: string | false;
}
export interface VoiceoverOptions extends SayOptions {
  /** The narration; mark words with <bookmark mark='name'/>. */
  text: string;
}

/** Options of a timeline item (`clip`, `textAt`, `showAt`, `audioAt`, `assetAt`). */
export interface TimelineItemOptions {
  /** Start on the timeline, seconds. */
  at?: number;
  /** For clips: start in the file, seconds. */
  from?: number;
  /** For clips: end in the file, seconds. */
  to?: number;
  /** How long it shows, seconds. */
  for?: number;
  /** Playback speed (clips). */
  speed?: number;
  /** 0..1, 0 mutes. */
  volume?: number;
  /** Position [x, y]. */
  pos?: Point;
  /** Fit the picture in a box [w, h]. */
  size?: [number, number];
  /** Picture width (the height follows). */
  width?: number;
  height?: number;
  /** Put it in a corner instead of `pos`. */
  corner?: Corner;
  /** Put it at an edge instead of `pos`. */
  edge?: "up" | "down" | "left" | "right";
  buff?: number;
  /** Seconds of fade in and out (pictures, text, and the volume of sounds). */
  fade?: number;
  /** Sounds: seconds to fade the volume in from silence (instead of `fade`). */
  fadeIn?: number;
  /** Sounds: seconds to fade the volume out at the end (instead of `fade`). */
  fadeOut?: number;
  z?: number;
  fontSize?: number;
  color?: Color;
}
export interface TimelineOptions {
  format?: Format;
  /** Total length, seconds (default: when the last item ends). */
  dur?: number;
  background?: Color;
}
export interface TimelineItem extends TimelineItemOptions {
  item: "clip" | "mob" | "audio" | "image";
  src?: string;
  text?: string;
  mob?: Mobject;
  /** `assetAt` videos are shown over the picture. */
  overlay?: boolean;
}

/** How one scene gives way to the next. */
export type TransitionKind = "fade" | "slide-left" | "slide-right" | "slide-up" | "slide-down";
/** A transition between two scenes in `join` (made by `transition`). */
export interface Transition {
  transition: TransitionKind;
  /** Seconds: the old picture leaves in the first half, the new one arrives in the second. */
  dur: number;
}

export interface BrandOptions {
  intro?: Scene;
  outro?: Scene;
  /** A transition between the intro, the scene and the outro: "fade", "slide-left", ... */
  transition?: TransitionKind | Transition;
  /** Text, or a .png / .jpg logo path, in the bottom-right corner. */
  watermark?: string;
  /** Corner of the watermark (default "dr"). */
  corner?: Corner;
  /** Watermark opacity (default 0.55). */
  opacity?: number;
  /** Watermark text size (default 26). */
  size?: number;
}

export interface ScriptOptions {
  /** Pre-compiled ```js blocks of the script (used by the playground). */
  blocks?: unknown[];
}

/** Functions a plugin makes available to the playground. */
export type PluginFunctions = Record<string, (...args: any[]) => unknown>;

// ---------------------------------------------------------------------------------------
// Tables, matrices, vector fields, networks
// ---------------------------------------------------------------------------------------

/** What goes in a table or matrix cell: text, a number, or any mobject (for example `tex("x^2")`). */
export type Cell = string | number | Mobject;

export interface TableOptions {
  /** A header row on top: one label per column. */
  colLabels?: readonly Cell[];
  /** A header column on the left: one label per row. */
  rowLabels?: readonly Cell[];
  /** Text size of string and number cells (default 32). */
  fontSize?: number;
  /** Text colour of string and number cells. */
  color?: Color;
  /** Colour of the grid lines (default "white"). */
  lineColor?: Color;
  /** Thickness of the grid lines (default 2). */
  lineWidth?: number;
  /** Space left and right of the content in a cell (default 0.35). */
  hPad?: number;
  /** Space above and below the content in a cell (default 0.25). */
  vPad?: number;
  /** Smallest cell width. */
  cellWidth?: number;
  /** Smallest cell height. */
  cellHeight?: number;
  /** Draw the outer border (default true). */
  outerLines?: boolean;
  /** Where the middle of the table goes. */
  at?: Point;
}

/** A table: a group whose cells come first (row by row), then the grid lines. */
export type TableMobject = GroupMobject & {
  table: {
    /** Rows and columns of the whole grid, labels included. */
    rows: number;
    cols: number;
    colWidths: number[];
    rowHeights: number[];
    headerRow: boolean;
    headerCol: boolean;
  };
};

export interface MatrixOptions {
  /** Text size of the entries (default 40). */
  fontSize?: number;
  /** Text colour of string and number entries. */
  color?: Color;
  /** "square" (default), "round" or "none". */
  bracket?: "square" | "round" | "none";
  /** Colour of the brackets (default "white"). */
  bracketColor?: Color;
  /** Thickness of the brackets (default 3). */
  bracketWidth?: number;
  /** Space between columns (default 0.55). */
  hGap?: number;
  /** Space between rows (default 0.3). */
  vGap?: number;
  /** Where the middle of the matrix goes. */
  at?: Point;
}

/** A matrix: a group whose entries come first (row by row), then the two brackets. */
export type MatrixMobject = GroupMobject & { matrix: { rows: number; cols: number } };

export interface VectorFieldOptions {
  /** x range of the grid of arrows (default [-5, 5]). */
  x?: [number, number];
  /** y range of the grid of arrows (default [-3, 3]). */
  y?: [number, number];
  /** Distance between arrows: one number, or [dx, dy] (default 1). */
  step?: number | [number, number];
  /** Arrow length per unit of vector length (default 1). */
  lengthScale?: number;
  /** Longest arrow (default 0.9 of the grid step), so arrows do not overlap. */
  maxLength?: number;
  /** Draw every arrow at the longest length; only the direction shows. */
  normalize?: boolean;
  /** Colours from the shortest to the longest vector (default blue, yellow, red). */
  colors?: readonly Color[];
  /** The vector length that gets the last colour (default: the longest one in the field). */
  maxMagnitude?: number;
  /** One colour for every arrow (instead of `colors`). */
  color?: Color;
  /** Arrow thickness (default 3). */
  strokeWidth?: number;
  /** Where the origin of the field goes. */
  at?: Point;
}

export interface NetworkOptions {
  /** "circular" (default), "spring" or "grid". Ignored when `positions` is given. */
  layout?: "circular" | "spring" | "grid";
  /** Your own positions by vertex id: { a: [-2, 0], b: [2, 0] }. */
  positions?: Record<string, Point>;
  /** The size the layout fills [width, height] (default [6, 4]). */
  size?: [number, number];
  /** Radius of a vertex (default 0.3). */
  vertexRadius?: number;
  /** Write each vertex's id inside it (default true). */
  labels?: boolean;
  /** Draw edges as arrows from the first to the second vertex. */
  directed?: boolean;
  /** Colour of the vertices (default "blue"). */
  vertexColor?: Color;
  /** Colour of the edges and edge labels (default "white"). */
  edgeColor?: Color;
  /** Thickness of the edges (default 3). */
  edgeWidth?: number;
  /** Text size of the vertex labels (default 28). */
  fontSize?: number;
  /** Where the middle of the network goes. */
  at?: Point;
}

/** A network: a group whose edges come first, then the vertices (each a circle and its label). */
export type NetworkMobject = GroupMobject & {
  network: {
    vertices: (string | number)[];
    edges: [string | number, string | number][];
    /** Where each vertex is, by id. */
    positions: Record<string, [number, number]>;
  };
};
