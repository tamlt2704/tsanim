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
