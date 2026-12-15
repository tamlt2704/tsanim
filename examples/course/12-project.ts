// Lesson 12, the project: a 30-second explainer. Why is the slope of y = x^2 at x = 1 equal to 2?
// A second point slides towards the first; the line through them turns into the tangent.
import {
  defscene, scene, brand, play, wait, add, create, write, fadeIn, transform, circumscribe,
  always, tracker, setValue, value, voiceover, waitUntilBookmark,
  axes, plotOn, c2p, dot, line, text, tex, title,
} from "tsanim";

const ax = axes({ x: [-1, 4], y: [-1, 10], xLength: 6.5, yLength: 5, numbers: { x: 1, y: 2 }, at: [-2.6, -0.1] });
const f = (x: number) => x * x;
const gap = (s: Parameters<typeof value>[0]) => value(s, "h") ?? 2;

/** The line through (1, 1) and (1 + h, f(1 + h)), drawn across the plot but not beyond it. */
function secant(h: number) {
  const m = (f(1 + h) - f(1)) / h;
  const y = (x: number) => f(1) + m * (x - 1);
  const xAt = (v: number) => 1 + (v - f(1)) / m;             // where the line has height v
  const x0 = Math.max(-1, xAt(-1)), x1 = Math.min(4, xAt(10));
  return line(c2p(ax, [x0, y(x0)]), c2p(ax, [x1, y(x1)]), { color: "red", strokeWidth: 3 });
}
const slopeText = (h: number) => text(`slope = ${(2 + h).toFixed(2)}`, { fontSize: 40, color: "red", at: [4.3, 1.8] });

const lesson = scene(
  play(write("title", title("The slope of a curve"))),
  voiceover("Here is the curve y equals x squared.",
    play(create("ax", ax)),
    play(create("f", plotOn(ax, f, { color: "blue", xRange: [-1, Math.sqrt(10)] }))),   // stop at the top of the axes
    play(fadeIn("fx", tex("y = x^2", { fontSize: 40, color: "blue", at: [4.3, 2.9] })))),
  add("h", tracker(2)),
  voiceover("Pick a point, and a second point further along. <bookmark mark='line'/> Draw the line through both.",
    play(fadeIn("P", dot({ radius: 0.11, color: "yellow", at: c2p(ax, [1, 1]) }))),
    always("Q", s => dot({ radius: 0.11, color: "red", at: c2p(ax, [1 + gap(s), f(1 + gap(s))]) })),
    waitUntilBookmark("line"),
    always("secant", s => secant(gap(s))),
    always("slope", s => slopeText(gap(s)))),
  voiceover("Now slide the second point towards the first. Watch the slope.",
    play({ runTime: 5, rate: "smooth" }, setValue("h", 0.001))),
  voiceover("The line becomes the tangent, and its slope is exactly two.",
    play(write("d", tex("f'(1) = 2", { fontSize: 56, color: "yellow", at: [4.3, 0.2] })))),
  voiceover("Do this at any point, and you get the rule: the derivative of x squared is two x.",
    play(transform("d", tex("\\frac{d}{dx}\\,x^2 = 2x", { fontSize: 56, color: "yellow", at: [4.3, 0.2] }))),
    play(circumscribe("d"))),
  wait(1));

// A short title card before the lesson, and a watermark on every frame.
const intro = scene(
  play(write("big", text("Calculus in a minute", { fontSize: 72 }))),
  wait(1));

defscene("lesson-12-project", brand(lesson, { intro, watermark: "My Channel" }).steps);
