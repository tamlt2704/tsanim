/**
 * Editing a video in code: a clip, a title, notes and marks on top, music and a sound effect.
 * The same edit as a plain-text script is examples/scripts/video-edit.txt.
 *
 * Positions are scene units: [0, 0] is the middle, x to the right, y up, the frame 14.2 x 8.
 * File paths are relative to the project folder (where you run tsanim).
 */
import { defscene, edit, clip, textAt, showAt, audioAt, arrow, circle } from "../src/browser/index.js";

defscene("video-edit", edit(
  clip("examples/media/sample.mp4", { from: 0, to: 8, volume: 0 }),       // the footage (its own sound off)
  // a title over the first three seconds, fading in and out
  textAt(0, null, "A drive at sunrise", { for: 3, fade: 0.5, fontSize: 64, edge: "up" }),
  // a ring around the sun, with a label
  showAt(1.6, null, circle({ radius: 1.1, at: [-2.7, -0.1], color: "yellow", strokeWidth: 5 }), { for: 1 }),
  textAt(1.6, [-2.7, 1.6], "the sun", { for: 1, color: "yellow", fontSize: 36 }),
  // an arrow pointing at the car, with a label and a ding
  showAt(5.5, null, arrow([2.5, -1], [4.5, -2.5], { color: "yellow", strokeWidth: 5 }), { for: 1.5, fade: 0.2 }),
  textAt(5.5, [1.8, -0.6], "a red car", { for: 1.5, fade: 0.2, color: "yellow", fontSize: 40 }),
  audioAt(5.5, "examples/media/ding.wav", { volume: 0.8 }),
  // music under everything: half volume, fading in over 1 s and out over the last 2 s
  audioAt(0, "examples/media/music.wav", { volume: 0.5, fadeIn: 1, fadeOut: 2 })));
