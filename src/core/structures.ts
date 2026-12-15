/**
 * Ready-made structures: tables, matrices, vector fields and node-and-edge graphs.
 *
 * Each one is a group of ordinary mobjects, so every animation works on it (create, fadeIn,
 * transform, shift, ...). To animate one part on its own, find the part's index with `cellIndex`,
 * `entryIndex`, `vertexIndex` or `edgeIndex` and pass it to `inPart`:
 *
 *     inPart("t", cellIndex(t, 1, 2), id => indicate(id))
 *
 * Everything is built around the origin and then moved to `at`, and nothing is random, so a scene
 * that uses them can still be seeked to any time.
 */
import * as shapes from "./shapes.js";
import * as annotate from "./annotate.js";
import * as layout from "./layout.js";
import { toRgb } from "./color.js";
import type {
  Cell, Color, GroupMobject, Mobject, NetworkMobject, NetworkOptions, MatrixMobject, MatrixOptions,
  Point, RGB, TableMobject, TableOptions, VectorFieldOptions, Vec3,
} from "./types.js";

// The shape functions are plain JavaScript with loose inferred types; use them through `any`.
const s: any = shapes;
const arrowOf: any = (annotate as any).arrow;
const lay: any = layout;

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** A colour part-way between a list of colours (0 = first, 1 = last). */
function ramp(colors: readonly Color[], t: number): RGB {
  const stops = colors.map(c => toRgb(c as any) as RGB);
  if (stops.length === 1) return stops[0];
  const x = Math.max(0, Math.min(1, t)) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(x));
  const u = x - i;
  return [lerp(stops[i][0], stops[i + 1][0], u), lerp(stops[i][1], stops[i + 1][1], u), lerp(stops[i][2], stops[i + 1][2], u)];
}

function cellMobject(c: Cell, fontSize: number, color: Color | undefined): Mobject {
  if (typeof c === "string" || typeof c === "number") return s.text(String(c), { fontSize, ...(color ? { color } : {}) });
  return c;
}

// ---------------------------------------------------------------------------------------
// Table
// ---------------------------------------------------------------------------------------
/**
 * A grid of cells with lines between them (Manim's Table). Cells are strings, numbers or any
 * mobject (for example `tex("x^2")`). `colLabels` adds a header row, `rowLabels` a header column.
 *
 * @example
 * table([["Ada", 36], ["Alan", 41]], { colLabels: ["Name", "Age"] })
 *
 * @example
 * play(create("t", table([[1, 2], [3, 4]], { at: [0, 1] })))
 */
export function table(data: readonly (readonly Cell[])[], opts: TableOptions = {}): TableMobject {
  const {
    rowLabels, colLabels, fontSize = 32, color, lineColor = "white", lineWidth = 2,
    hPad = 0.35, vPad = 0.25, at, outerLines = true,
  } = opts;
  const dataCols = Math.max(0, ...data.map(r => r.length));
  const hasRowLabels = !!rowLabels, hasColLabels = !!colLabels;

  // the full grid, labels included: grid[row][col]
  const grid: Cell[][] = [];
  if (colLabels) grid.push([...(hasRowLabels ? [""] : []), ...colLabels]);
  data.forEach((row, r) => {
    const cells = Array.from({ length: dataCols }, (_, c) => row[c] ?? "");
    grid.push([...(rowLabels ? [rowLabels[r] ?? ""] : []), ...cells]);
  });
  const rows = grid.length, cols = grid[0]?.length ?? 0;

  const mobs = grid.map((row, r) => row.map(c => cellMobject(c, fontSize, color)));
  const colWidths = Array.from({ length: cols }, (_, c) =>
    Math.max(opts.cellWidth ?? 0, ...mobs.map(row => lay.width(row[c]) + 2 * hPad)));
  const rowHeights = Array.from({ length: rows }, (_, r) =>
    Math.max(opts.cellHeight ?? 0, ...mobs[r].map(m => lay.height(m) + 2 * vPad)));
  const totalW = colWidths.reduce((a, b) => a + b, 0), totalH = rowHeights.reduce((a, b) => a + b, 0);

  // x of the left edge of each column, y of the top edge of each row (origin in the middle)
  const xs: number[] = [-totalW / 2];
  colWidths.forEach(w => xs.push(xs[xs.length - 1] + w));
  const ys: number[] = [totalH / 2];
  rowHeights.forEach(h => ys.push(ys[ys.length - 1] - h));

  const cellMobs: Mobject[] = [];
  mobs.forEach((row, r) => row.forEach((m, c) => {
    cellMobs.push(lay.centeredAt(m, [(xs[c] + xs[c + 1]) / 2, (ys[r] + ys[r + 1]) / 2]));
  }));

  const style = { color: lineColor, strokeWidth: lineWidth };
  const lines: Mobject[] = [];
  for (let r = outerLines ? 0 : 1; r <= (outerLines ? rows : rows - 1); r++) {
    const heavy = hasColLabels && r === 1;
    lines.push(s.line([xs[0], ys[r]], [xs[cols], ys[r]], heavy ? { ...style, strokeWidth: lineWidth * 1.6 } : style));
  }
  for (let c = outerLines ? 0 : 1; c <= (outerLines ? cols : cols - 1); c++) {
    const heavy = hasRowLabels && c === 1;
    lines.push(s.line([xs[c], ys[0]], [xs[c], ys[rows]], heavy ? { ...style, strokeWidth: lineWidth * 1.6 } : style));
  }

  const g = s.group([...cellMobs, ...lines], at ? { at } : {});
  return { ...g, table: { rows, cols, colWidths, rowHeights, headerRow: hasColLabels, headerCol: hasRowLabels } };
}

/**
 * The index of a table's cell, for `inPart`. `row` and `col` count from 0 in the whole grid, so
 * when you gave `colLabels` the header is row 0 and your first data row is row 1 (likewise
 * `rowLabels` and columns).
 *
 * @example
 * play(inPart("t", cellIndex(t, 1, 0), id => indicate(id)))
 */
export function cellIndex(t: TableMobject, row: number, col: number): number {
  const { rows, cols } = t.table;
  if (!(row >= 0 && row < rows && col >= 0 && col < cols)) {
    throw new Error(`cellIndex: the table has ${rows} rows and ${cols} columns (labels included), no cell [${row}, ${col}]`);
  }
  return row * cols + col;
}

// ---------------------------------------------------------------------------------------
// Matrix
// ---------------------------------------------------------------------------------------
/**
 * A matrix with brackets (Manim's Matrix). `values` is a list of rows; a flat list is a column
 * vector. Entries are strings, numbers or mobjects.
 *
 * @example
 * matrix([[1, 2], [3, 4]])
 *
 * @example
 * matrix([["a", "b"], ["c", "d"]], { bracket: "round", at: [-3, 0] })
 */
export function matrix(values: readonly (Cell | readonly Cell[])[], opts: MatrixOptions = {}): MatrixMobject {
  const {
    fontSize = 40, color, bracket = "square", hGap = 0.55, vGap = 0.3, bracketColor, bracketWidth = 3, at,
  } = opts;
  const rowsIn: Cell[][] = values.map(v => (Array.isArray(v) ? [...(v as readonly Cell[])] : [v as Cell]));
  const rows = rowsIn.length, cols = Math.max(0, ...rowsIn.map(r => r.length));
  const mobs = rowsIn.map(row => Array.from({ length: cols }, (_, c) => cellMobject(row[c] ?? "", fontSize, color)));

  const colW = Array.from({ length: cols }, (_, c) => Math.max(...mobs.map(r => lay.width(r[c]))));
  const rowH = mobs.map(r => Math.max(...r.map(m => lay.height(m))));
  const w = colW.reduce((a, b) => a + b, 0) + hGap * Math.max(0, cols - 1);
  const h = rowH.reduce((a, b) => a + b, 0) + vGap * Math.max(0, rows - 1);

  const entries: Mobject[] = [];
  let y = h / 2;
  mobs.forEach((row, r) => {
    let x = -w / 2;
    row.forEach((m, c) => {
      entries.push(lay.centeredAt(m, [x + colW[c] / 2, y - rowH[r] / 2]));
      x += colW[c] + hGap;
    });
    y -= rowH[r] + vGap;
  });

  const brackets: Mobject[] = [];
  if (bracket !== "none") {
    const top = h / 2 + 0.2, bottom = -h / 2 - 0.2;
    const left = -w / 2 - 0.3, right = w / 2 + 0.3;
    const style = { color: bracketColor ?? "white", strokeWidth: bracketWidth };
    if (bracket === "square") {
      const d = 0.18;
      brackets.push(s.path([[left + d, top], [left, top], [left, bottom], [left + d, bottom]], style));
      brackets.push(s.path([[right - d, top], [right, top], [right, bottom], [right - d, bottom]], style));
    } else {   // round: a gentle curve, bulging outwards in the middle
      const bulge = 0.22, n = 24;
      const side = (x0: number, dir: number): Vec3[] =>
        Array.from({ length: n + 1 }, (_, i) => {
          const t = (i / n) * 2 - 1;                       // -1 (bottom) .. 1 (top)
          return [x0 + dir * bulge * t * t, ((top - bottom) / 2) * t + (top + bottom) / 2, 0];
        });
      brackets.push(s.path(side(left, 1), style));
      brackets.push(s.path(side(right, -1), style));
    }
  }

  const g = s.group([...entries, ...brackets], at ? { at } : {});
  return { ...g, matrix: { rows, cols } };
}

/** The index of a matrix entry (row and column count from 0), for `inPart`. */
export function entryIndex(m: MatrixMobject, row: number, col: number): number {
  const { rows, cols } = m.matrix;
  if (!(row >= 0 && row < rows && col >= 0 && col < cols)) {
    throw new Error(`entryIndex: the matrix has ${rows} rows and ${cols} columns, no entry [${row}, ${col}]`);
  }
  return row * cols + col;
}

// ---------------------------------------------------------------------------------------
// Vector field
// ---------------------------------------------------------------------------------------
/**
 * Arrows showing a function of the plane, f(x, y) -> [vx, vy] (Manim's ArrowVectorField). An
 * arrow starts at its grid point. Arrow length follows the vector's size (capped so arrows do not
 * overlap), and colour follows it too, from the first to the last of `colors`.
 *
 * @example
 * vectorField((x, y) => [-y, x])
 *
 * @example
 * vectorField((x, y) => [Math.sin(y), Math.cos(x)], { step: 0.8, normalize: true, color: "teal" })
 */
export function vectorField(f: (x: number, y: number) => Point, opts: VectorFieldOptions = {}): GroupMobject {
  const {
    x = [-5, 5], y = [-3, 3], lengthScale = 1, normalize = false, colors = ["blue", "yellow", "red"],
    color, strokeWidth = 3, at,
  } = opts;
  const [sx, sy] = typeof opts.step === "number" ? [opts.step, opts.step] : (opts.step ?? [1, 1]);
  const maxLength = opts.maxLength ?? 0.9 * Math.min(sx, sy);

  const samples: { p: [number, number]; v: [number, number]; mag: number }[] = [];
  for (let gx = x[0]; gx <= x[1] + 1e-9; gx += sx) {
    for (let gy = y[0]; gy <= y[1] + 1e-9; gy += sy) {
      const out = f(gx, gy);
      const vx = Number(out[0]), vy = Number(out[1]);
      if (!Number.isFinite(vx) || !Number.isFinite(vy)) continue;
      samples.push({ p: [gx, gy], v: [vx, vy], mag: Math.hypot(vx, vy) });
    }
  }
  const top = opts.maxMagnitude ?? Math.max(1e-9, ...samples.map(q => q.mag));

  const arrows: Mobject[] = [];
  for (const { p, v, mag } of samples) {
    if (mag < 1e-9) continue;                              // no direction to show
    const len = normalize ? maxLength : Math.min(maxLength, mag * lengthScale);
    const end: [number, number] = [p[0] + (v[0] / mag) * len, p[1] + (v[1] / mag) * len];
    arrows.push(arrowOf(p, end, {
      color: color ?? ramp(colors, mag / top), tip: Math.min(0.2, 0.45 * len), strokeWidth,
    }));
  }
  return s.group(arrows, at ? { at } : {});
}

// ---------------------------------------------------------------------------------------
// Network (nodes and edges)
// ---------------------------------------------------------------------------------------
type Id = string | number;

function circularLayout(n: number, radius: number): [number, number][] {
  return Array.from({ length: n }, (_, i) => {
    const a = Math.PI / 2 - (2 * Math.PI * i) / Math.max(n, 1);
    return [radius * Math.cos(a), radius * Math.sin(a)] as [number, number];
  });
}

/** Fruchterman-Reingold, started from a circle and run for a fixed number of steps: always the same result. */
function springLayout(n: number, edges: readonly [number, number][]): [number, number][] {
  const pos = circularLayout(n, 1);
  if (n < 3) return pos;
  const k = Math.sqrt(4 / n);
  let temp = 0.4;
  for (let iter = 0; iter < 300; iter++) {
    const disp = pos.map(() => [0, 0] as [number, number]);
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const dx = pos[i][0] - pos[j][0], dy = pos[i][1] - pos[j][1];
        const d = Math.max(1e-3, Math.hypot(dx, dy));
        const force = (k * k) / d;
        disp[i][0] += (dx / d) * force; disp[i][1] += (dy / d) * force;
        disp[j][0] -= (dx / d) * force; disp[j][1] -= (dy / d) * force;
      }
    }
    for (const [a, b] of edges) {
      const dx = pos[a][0] - pos[b][0], dy = pos[a][1] - pos[b][1];
      const d = Math.max(1e-3, Math.hypot(dx, dy));
      const force = (d * d) / k;
      disp[a][0] -= (dx / d) * force; disp[a][1] -= (dy / d) * force;
      disp[b][0] += (dx / d) * force; disp[b][1] += (dy / d) * force;
    }
    for (let i = 0; i < n; i++) {
      const d = Math.max(1e-3, Math.hypot(disp[i][0], disp[i][1]));
      const step = Math.min(d, temp);
      pos[i][0] += (disp[i][0] / d) * step; pos[i][1] += (disp[i][1] / d) * step;
    }
    temp *= 0.98;
  }
  return pos;
}

/** Scale and centre positions so they fill `size` (without distorting them). */
function fit(pos: [number, number][], size: [number, number]): [number, number][] {
  if (pos.length === 0) return pos;
  const xs = pos.map(p => p[0]), ys = pos.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const k = Math.min(x1 - x0 > 1e-9 ? size[0] / (x1 - x0) : Infinity, y1 - y0 > 1e-9 ? size[1] / (y1 - y0) : Infinity);
  const scale = Number.isFinite(k) ? k : 1;
  return pos.map(([x, y]) => [(x - (x0 + x1) / 2) * scale, (y - (y0 + y1) / 2) * scale]);
}

/**
 * Nodes joined by edges (Manim's Graph). `vertices` are ids (names or numbers) and `edges` are
 * [from, to] pairs, or [from, to, label] for a labelled edge. The layout is "circular" (default),
 * "spring" (connected nodes drawn closer), "grid", or give your own `positions`.
 *
 * @example
 * network(["a", "b", "c", "d"], [["a", "b"], ["b", "c"], ["c", "d"], ["d", "a"]])
 *
 * @example
 * network([1, 2, 3], [[1, 2, "5"], [2, 3, "2"]], { directed: true, layout: "spring" })
 */
export function network(vertices: readonly Id[], edges: readonly (readonly [Id, Id] | readonly [Id, Id, string | number])[], opts: NetworkOptions = {}): NetworkMobject {
  const {
    layout: layoutName = "circular", size = [6, 4], vertexRadius = 0.3, labels = true, directed = false,
    vertexColor = "blue", edgeColor = "white", edgeWidth = 3, fontSize = 28, at,
  } = opts;
  const index = new Map<Id, number>();
  vertices.forEach((v, i) => {
    if (index.has(v)) throw new Error(`network: the vertex ${JSON.stringify(v)} is listed twice`);
    index.set(v, i);
  });
  const edgeIdx: [number, number][] = edges.map(([a, b]) => {
    const ia = index.get(a), ib = index.get(b);
    if (ia === undefined || ib === undefined) throw new Error(`network: the edge [${a}, ${b}] uses a vertex that is not in the list`);
    return [ia, ib];
  });

  let pos: [number, number][];
  if (opts.positions) {
    pos = vertices.map(v => {
      const p = opts.positions![String(v)];
      if (!p) throw new Error(`network: no position for vertex ${JSON.stringify(v)}`);
      return [p[0], p[1]] as [number, number];
    });
  } else if (layoutName === "grid") {
    const per = Math.ceil(Math.sqrt(vertices.length));
    pos = fit(vertices.map((_, i) => [i % per, -Math.floor(i / per)] as [number, number]), size);
  } else if (layoutName === "spring") {
    pos = fit(springLayout(vertices.length, edgeIdx), size);
  } else {
    pos = fit(circularLayout(vertices.length, 1), [Math.min(size[0], size[1]), Math.min(size[0], size[1])]);
  }

  const edgeMobs: Mobject[] = [];
  const style = { color: edgeColor, strokeWidth: edgeWidth };
  edgeIdx.forEach(([ia, ib], k) => {
    const a = pos[ia], b = pos[ib];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const label = (edges[k] as readonly unknown[])[2];
    let m: Mobject;
    if (d < 1e-9) {
      m = s.circle({ radius: vertexRadius * 0.7, at: [a[0], a[1] + vertexRadius * 1.4], ...style, fillOpacity: 0 });   // a loop
    } else if (directed) {
      m = arrowOf(a, b, { ...style, buff: vertexRadius, tip: 0.25 });
    } else {
      const u: [number, number] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
      m = s.line([a[0] + u[0] * vertexRadius, a[1] + u[1] * vertexRadius], [b[0] - u[0] * vertexRadius, b[1] - u[1] * vertexRadius], style);
    }
    if (label !== undefined) {
      const mid: [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const nrm: [number, number] = d < 1e-9 ? [0, 1] : [-(b[1] - a[1]) / d, (b[0] - a[0]) / d];
      const t = s.text(String(label), { fontSize: fontSize * 0.7, color: edgeColor, at: [mid[0] + nrm[0] * 0.25, mid[1] + nrm[1] * 0.25] });
      m = s.group([m, t]);
    }
    edgeMobs.push(m);
  });

  const vertexMobs: Mobject[] = vertices.map((v, i) => {
    const parts: Mobject[] = [s.circle({ radius: vertexRadius, color: vertexColor, fillOpacity: 0.3, at: pos[i] })];
    if (labels) parts.push(s.text(String(v), { fontSize, color: "white", at: pos[i] }));
    return s.group(parts);
  });

  const g = s.group([...edgeMobs, ...vertexMobs], at ? { at } : {});
  return {
    ...g,
    network: {
      vertices: [...vertices], edges: edges.map(e => [e[0], e[1]] as [Id, Id]),
      positions: Object.fromEntries(vertices.map((v, i) => [String(v), pos[i]])),
    },
  };
}

/** The index of a vertex of a network (for `inPart`). */
export function vertexIndex(net: NetworkMobject, id: Id): number {
  const i = net.network.vertices.indexOf(id);
  if (i < 0) throw new Error(`vertexIndex: no vertex ${JSON.stringify(id)}; the vertices are ${net.network.vertices.map(v => JSON.stringify(v)).join(", ")}`);
  return net.network.edges.length + i;
}

/** The index of an edge of a network (for `inPart`). For an undirected network `b -> a` also finds `a -> b`. */
export function edgeIndex(net: NetworkMobject, from: Id, to: Id): number {
  const { edges } = net.network;
  let i = edges.findIndex(([a, b]) => a === from && b === to);
  if (i < 0) i = edges.findIndex(([a, b]) => a === to && b === from);
  if (i < 0) throw new Error(`edgeIndex: no edge between ${JSON.stringify(from)} and ${JSON.stringify(to)}`);
  return i;
}
