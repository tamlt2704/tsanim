/** Transitions between scenes: join(a, transition("slide-left"), b). */
import {
  defscene, scene, join, transition, brand, play, wait, add, create, write, setBackground, setCamera, orbitCamera,
  title, text, circle, square, star, sphere, numberPlane, deg,
} from "../src/browser/index.js";

// A transition brings in the new scene's first frame. The title is `add`ed, so it is there from
// the start and slides in with the background; the shape is drawn after the slide.
const slide = (heading, shape, color) => scene(
  setBackground(color),
  add("title", title(heading)),
  play(create("shape", shape)),
  wait(0.6));

const one = slide("One", circle({ radius: 1.6, color: "red", fillOpacity: 0.6 }), "#0b1020");
const two = slide("Two", square({ side: 3, color: "blue", fillOpacity: 0.6 }), "#101a10");
const three = scene(
  add("grid", numberPlane({ color: "#334155" })),
  play(write("title", title("Three"))),
  play(create("shape", star({ outer: 2, color: "gold", fillOpacity: 0.7 }))),
  wait(0.6));
const four = scene(
  setBackground("#05070d"),
  setCamera({ phi: deg(65), theta: deg(-60), projection: "persp" }),
  play(write("title", title("Four, in 3D"))),
  play(create("ball", sphere({ radius: 1.8, texture: { checker: ["#1d4ed8", "#fbbf24"], n: [16, 8] } }))),
  play({ runTime: 2, rate: "linear" }, orbitCamera(deg(60))));

defscene("transitions",
  join(
    one, transition("slide-left"),
    two, transition("slide-up"),
    three, transition("fade", { dur: 1.2 }),
    four,
  ).steps);

// brand() takes a transition too: between the intro, the lesson and the outro
defscene("transitions-brand", brand(two, {
  intro: one, outro: four, transition: "slide-left", watermark: "My Channel",
}).steps);
