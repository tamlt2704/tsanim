// Lesson 10: narration. The words set the timing, captions appear at the bottom, and
// animations start on chosen words.
import { defscene, add, play, create, write, fadeOut, indicate, say, voiceover, waitUntilBookmark, tex, circle } from "tsanim";

defscene("lesson-10-narration",
  add("sq", tex("x^2", { fontSize: 96, at: [-2, 0.5] })),
  // animations start on the [bracketed] words
  say("The derivative of [x squared] is [two x].",
    indicate("sq"),
    write("d", tex("2x", { fontSize: 96, at: [2, 0.5] }))),
  // the block lasts as long as the narration; a bookmark starts an animation on a word
  voiceover("Now we clear the board, <bookmark mark='c'/> and draw a circle.",
    play(fadeOut("sq"), fadeOut("d")),
    waitUntilBookmark("c"),
    play(create("c", circle({ radius: 1.5, color: "blue", fillOpacity: 0.5 })))));
