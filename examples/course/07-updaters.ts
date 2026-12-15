// Lesson 7: things that follow other things. A tracker holds a number; `always` rebuilds a
// mobject from it every frame. Turning the angle draws the sine wave.
import { defscene, play, wait, add, always, tracker, setValue, value, circle, dot, line, graph, text, tau } from "tsanim";

const centre = [-4, 0] as const, r = 1.5, start = -1.6, stretch = 0.85;
const angle = (s: Parameters<typeof value>[0]) => value(s, "angle") ?? 0;
const onCircle = (a: number) => [centre[0] + r * Math.cos(a), r * Math.sin(a)] as [number, number];
const onWave = (a: number) => [start + stretch * a, r * Math.sin(a)] as [number, number];

defscene("lesson-7-updaters",
  add("angle", tracker(0)),
  add("circle", circle({ radius: r, color: "white", at: centre })),
  add("axis", line([start, 0], [start + stretch * tau + 0.3, 0], { color: "grey", strokeWidth: 2 })),
  add("label", text("y = sin(angle)", { fontSize: 32, color: "grey", at: [2.2, 2.4] })),
  always("wave", s => angle(s) < 0.02 ? undefined : graph(x => r * Math.sin((x - start) / stretch), start, onWave(angle(s))[0], { color: "yellow" })),
  always("bar", s => line(onCircle(angle(s)), onWave(angle(s)), { color: "yellow", strokeWidth: 2 })),
  always("spoke", s => line(centre, onCircle(angle(s)), { color: "blue", strokeWidth: 3 })),
  always("dot", s => dot({ radius: 0.1, color: "red", at: onCircle(angle(s)) })),
  play({ runTime: 6, rate: "linear" }, setValue("angle", tau)),
  wait(1));
