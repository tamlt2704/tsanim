/** Example for the IDE plugin. */
import { defscene, play, create, shift, write, title } from "../src/browser/index.js";
import * as ide from "../src/plugins/ide.js";

defscene("ide-window",
  play(write("title", title("An IDE component", { fontSize: 40 }))),
  play(create("w", ide.ide({
    file: "hello.ts", language: "javascript", at: [0, -0.5],
    code: "function greet(name) {\n  return `Hello, ${name}`;\n}\n\nconsole.log(greet(\"tsanim\"));",
  }))),
  play(shift("w", [0.5, 0])));
