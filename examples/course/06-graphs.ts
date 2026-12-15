// Lesson 6: axes, a function's graph, a label on it, and the area under it.
import { defscene, play, wait, create, fadeIn, write, axes, plotOn, area, c2p, nextTo, tex } from "tsanim";

const ax = axes({ x: [-3, 3], y: [-1, 9], xLength: 8, yLength: 6, numbers: { x: 1, y: 2 } });

defscene("lesson-6-graphs",
  play(create("ax", ax)),
  play(create("f", plotOn(ax, x => x * x, { color: "yellow" }))),
  play(write("label", nextTo(tex("y = x^2", { fontSize: 40, color: "yellow" }), c2p(ax, [2.4, 5.8]), "right"))),
  play(fadeIn("area", area(ax, x => x * x, [0, 2], { color: "blue", fillOpacity: 0.45 }))),
  wait(1));
