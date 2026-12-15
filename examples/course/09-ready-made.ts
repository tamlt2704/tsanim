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
