// Lesson 1: your first scene. A circle is drawn, stays for a second, and fades away.
import { defscene, play, wait, create, fadeOut, circle } from "tsanim";

defscene("lesson-1-first-scene",
  play(create("ball", circle({ radius: 1.5, color: "blue", fillOpacity: 0.5 }))),
  wait(1),
  play(fadeOut("ball")));
