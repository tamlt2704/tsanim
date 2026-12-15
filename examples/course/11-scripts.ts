// Lesson 11: the same kind of scene written as plain text, one command per line.
import { defscript } from "tsanim";

defscript("lesson-11-script", `
title "Pythagoras"
grid
polygon 0,0 4,0 4,3 filled as tri
brace tri below "a = 4"
brace tri right "b = 3"
wait 1
formula "a^2 + b^2 = c^2" at -4, 2 as eq
change eq to "4^2 + 3^2 = c^2"
change eq to "c = 5"
box eq
`);
