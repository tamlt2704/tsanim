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
