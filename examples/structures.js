/** Tables, matrices, vector fields and networks. */
import {
  defscene, title, play, write, create, fadeIn, fadeOut, wait, text, inPart, indicate, setColor, shift,
  table, cellIndex, matrix, entryIndex, vectorField, network, vertexIndex, edgeIndex,
} from "../src/browser/index.js";

// --- Table ---
const scores = table(
  [["Ada", 36, "yes"], ["Alan", 41, "no"], ["Grace", 85, "yes"]],
  { colLabels: ["Name", "Score", "Pass"], at: [0, -0.4] });

defscene("table",
  play(write("title", title("A table"))),
  play(create("t", scores)),
  play(inPart("t", cellIndex(scores, 3, 1), id => indicate(id, { scaleBy: 1.4 }))),
  play(inPart("t", cellIndex(scores, 2, 2), id => setColor(id, "red"))),
  wait(1));

// --- Matrix ---
const A = matrix([[2, 0], [1, 3]], { at: [-3.4, 0] });
const x = matrix([1, 2], { at: [-0.9, 0] });
const b = matrix([2, 7], { at: [2.2, 0] });

defscene("matrix",
  play(write("title", title("Matrix times vector"))),
  play(fadeIn("A", A)),
  play(fadeIn("x", x), fadeIn("times", text("×", { at: [-2.1, 0], fontSize: 48 }))),
  play(fadeIn("eq", text("=", { at: [0.7, 0], fontSize: 48 })), fadeIn("b", b)),
  play(inPart("A", entryIndex(A, 1, 1), id => indicate(id, { scaleBy: 1.5 }))),
  play(inPart("b", entryIndex(b, 1, 0), id => setColor(id, "yellow"))),
  wait(1));

// --- Vector field ---
defscene("vector-field",
  play(write("title", title("A vector field: f(x, y) = (-y, x)"))),
  play({ runTime: 2 }, create("f", vectorField((x, y) => [-y, x], { x: [-6, 6], y: [-3, 2.5], step: 1, lengthScale: 0.25, at: [0, -0.3] }))),
  wait(1),
  play(fadeOut("f")),
  play(write("title", title("Only the direction: f(x, y) = (sin y, cos x)"))),
  play({ runTime: 2 }, create("g", vectorField((x, y) => [Math.sin(y), Math.cos(x)], { step: 0.8, x: [-6, 6], y: [-3.4, 2.4], normalize: true, color: "teal", at: [0, -0.3] }))),
  wait(1));

// --- Network ---
const net = network(["A", "B", "C", "D", "E"],
  [["A", "B"], ["B", "C"], ["C", "D"], ["D", "E"], ["E", "A"], ["A", "C"]],
  { layout: "spring", size: [5, 3.5], at: [0, -0.3] });
const flow = network(["s", "a", "b", "t"],
  [["s", "a", "4"], ["s", "b", "2"], ["a", "t", "3"], ["b", "t", "5"], ["a", "b", "1"]],
  { directed: true, vertexColor: "green", at: [0, -0.3],
    positions: { s: [-3, 0], a: [0, 1.6], b: [0, -1.6], t: [3, 0] } });

defscene("network",
  play(write("title", title("A network"))),
  play(create("g", net)),
  play(inPart("g", vertexIndex(net, "A"), id => indicate(id, { scaleBy: 1.5 }))),
  play(inPart("g", edgeIndex(net, "A", "C"), id => setColor(id, "red"))),
  wait(0.5),
  play(fadeOut("g")),
  play(write("title", title("A directed network with weights"))),
  play(create("h", flow)),
  wait(1));

// --- Matrix styles ---
defscene("matrix-styles",
  play(write("title", title("Bracket styles"))),
  play(fadeIn("r", matrix([["a", "b"], ["c", "d"]], { bracket: "round", at: [-4, -0.3] })),
    fadeIn("v", matrix([1, 0, -1], { at: [0, -0.3], color: "yellow" })),
    fadeIn("n", matrix([[1, 0, 0], [0, 1, 0], [0, 0, 1]], { bracket: "none", at: [4, -0.3], fontSize: 32 }))),
  wait(1));
