/**
 * Page entry (index.html and playground.html): load the API, the demo scenes if there are
 * any, then start the player (or the playground).
 */
import * as boot from "../src/browser/boot.js";

const w = window       ;
try {
  w.clanim.api = await import("../src/browser/index.js");     // the whole public API, for the console
} catch (e) {
  console.error("tsanim: could not load the API", e);
}
// The demo scenes register themselves. They are ported separately, so tolerate their absence
// (but report a demo file that exists and fails).
const demos = new URL("./index.js", import.meta.url).href;
if ((await fetch(demos, { method: "HEAD" }).catch(() => undefined))?.ok) {
  try {
    const demo      = await import("./index.js");
    await demo.ready;                                    // scripts are registered once fetched
  } catch (e) {
    console.error("tsanim: demo scenes failed", e);
  }
} else {
  console.info("tsanim: no demo scenes (examples/index.js)");
}
await boot.init();
