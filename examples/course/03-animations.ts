// Lesson 3: animations. Several in one play run together; play's first argument sets the timing.
import {
  defscene, play, wait, create, transform, shift, rotate, moveTo, indicate, fadeIn, fadeOut,
  laggedStart, square, circle, dot, tau,
} from "tsanim";

const dots = [0, 1, 2, 3, 4].map(i => dot({ radius: 0.15, color: "yellow", at: [i * 1.2 - 2.4, -2.5] }));

defscene("lesson-3-animations",
  play(create("s", square({ color: "blue", fillOpacity: 0.5 }))),
  play(shift("s", [3, 0]), rotate("s", tau / 8)),                     // two at once
  play(transform("s", circle({ color: "green", fillOpacity: 0.5, at: [3, 0] }))),
  play({ runTime: 2, rate: "linear" }, moveTo("s", [-3, 0])),         // slower, at a steady speed
  play(indicate("s")),
  play(laggedStart(dots.map((d, i) => fadeIn(`d${i}`, d)), { lagRatio: 0.4 })),  // one after another
  play(fadeOut("s"), ...dots.map((_, i) => fadeOut(`d${i}`))),
  wait(0.5));
