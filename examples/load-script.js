/**
 * Loading the demo script files (demo/scripts/*.txt) and registering them as scenes.
 *
 * `defscript` needs the script text. It is read at
 * run time: `readFileSync` in Node, `fetch` (relative to this module) in the browser.
 *
 * ```js blocks in a script are compiled with `new Function` against the clanim API, the same
 * way the playground sandbox does it (clanim/sandbox.ts, not written yet: this is the minimal
 * version). A block is plain JavaScript; its steps are the ones it `return`s (an array or a
 * single step), or, when it returns nothing, the steps made by its top-level calls of
 * play, wait, add, removeMob, setCamera, setLight, setBackground, setFormat, trace, always and
 * stopAlways. `obj("name")` gives a script object's mobject.
 */
import * as api from "../src/browser/index.js";
import { flattenMaps } from "../src/core/util.js";

                           

/** The text of scripts/<path>. */
export async function readScript(path        )                  {
  const url = new URL(`./scripts/${path}`, import.meta.url);
  if (typeof process !== "undefined" && process.versions?.node && url.protocol === "file:") {
    const fs = await import("node:fs");
    return fs.readFileSync(url, "utf8");
  }
  const r = await fetch(url);
  if (!r.ok) throw new Error(`defscript: no file ${path} (${r.status})`);
  return r.text();
}

const collecting = ["play", "wait", "add", "removeMob", "setCamera", "setLight", "setBackground", "setFormat",
  "trace", "always", "stopAlways"];

/** A ```js block as a function (obj) => steps. */
export function compileBlock(src        )                                        {
  const names = Object.keys(api).filter(k => /^[A-Za-z_$][\w$]*$/.test(k) && k !== "default");
  const run = new Function("scope", "obj", `"use strict";\nconst { ${names.join(", ")} } = scope;\n${src}`)   
                                                                   ;
  return (obj) => {
    const steps        = [];
    const scope                      = { ...api };
    for (const k of collecting) {
      const f = (api       )[k];
      scope[k] = (...args       ) => { const s = f(...args); steps.push(s); return s; };
    }
    const out = run(scope, obj);
    return flattenMaps(out !== undefined ? out : steps)         ;
  };
}

const blockRe = /^[ \t]*```[ \t]*(js|javascript)?[ \t]*\r?\n([\s\S]*?)^[ \t]*```[ \t]*$/gm;

/** The compiled ```js blocks of a script, in order. */
export function jsBlocks(text        )                                                       {
  return [...text.matchAll(blockRe)].map(m => compileBlock(m[2]));
}

/** Read the script files and register them as scenes, in this order. */
export async function defscripts(list                    )                {
  const texts = await Promise.all(list.map(([, path]) => readScript(path)));
  list.forEach(([name], i) => {
    api.defscript(name, texts[i], { blocks: jsBlocks(texts[i]) });
  });
}
