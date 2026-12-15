// Lesson 5: text, formulas and code.
import { defscene, play, wait, write, transform, shift, title, tex, code } from "tsanim";

defscene("lesson-5-text-and-math",
  play(write("title", title("Text and maths"))),
  play(write("eq", tex("(a + b)^2", { fontSize: 72 }))),
  play(transform("eq", tex("a^2 + 2ab + b^2", { fontSize: 72 }))),
  play(shift("eq", [0, 1.2]),
    write("code", code("const area = (a + b) ** 2;", { language: "typescript", at: [0, -1.4] }))),
  wait(1));
