#!/usr/bin/env node
// tsanim command line: render scenes to mp4 (like `manim render`), or list them.
//
//   tsanim render <file> [scene] [-q l|m|h|k] [--fps N] [-o out.mp4] [-p] [-a]
//   tsanim list <file>
//
// <file> is a .js / .ts module that calls defscene(...), or a .txt script. It runs in headless
// Chromium (the same player as the browser) and the video is saved from there.
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { createReadStream, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { basename, dirname, extname, join, normalize, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const pkgRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// Node's type stripping (for .ts scene files) prints an "experimental" warning; it is noise here.
const nodeWarning = process.listeners("warning");
process.removeAllListeners("warning");
process.on("warning", (w) => {
  if (w.name === "ExperimentalWarning" && /stripTypeScriptTypes|Type Stripping/i.test(w.message)) return;
  for (const l of nodeWarning) l(w);
});

const USAGE = `tsanim: render math animations to video

Usage
  tsanim render <file> [scene] [options]    render a scene to an mp4 (+ .srt when it has captions)
  tsanim list <file>                        list the scenes a file defines

<file>   a .js / .ts module that calls defscene(...), or a .txt script
[scene]  the scene name; optional when the file defines just one

Options
  -q, --quality l|m|h|k   480p15, 720p30 (default), 1080p60, 2160p60. -ql -qm -qh -qk also work
      --fps N             frames per second (default from the quality)
  -o, --output FILE       output file (default media/<scene>.mp4); with --all, a folder
  -a, --all               render every scene in the file
  -p, --preview           open the video when done
  -s, --last-frame        save the last frame as a PNG instead of a video (media/<scene>.png)
      --frame SECONDS     save the frame at that time as a PNG
      --section NAME      render only these sections (repeat it, or NAME,NAME)
      --from NAME|SECONDS render from this section (or time) to the end, or to --to
      --to NAME|SECONDS   render up to the end of this section (or time)
      --include-skipped   also render sections marked section(name, { skip: true })
      --low-memory        fewer frames queued for the encoder, 30% lower bitrate
      --chrome PATH       Chrome / Chromium to use (or set TSANIM_CHROME)
  -h, --help              this text
`;

const QUALITY = {
  l: { height: 480, fps: 15 },
  m: { height: 720, fps: 30 },
  h: { height: 1080, fps: 60 },
  k: { height: 2160, fps: 60 },
};

// ---------------------------------------------------------------------------------------
// Arguments
// ---------------------------------------------------------------------------------------
function parseArgs(argv) {
  const o = { positional: [], quality: "m" };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) die(`${a} needs a value`);
      return argv[++i];
    };
    const q = /^-q([lmhk])$/.exec(a);
    if (q) o.quality = q[1];
    else if (a === "-q" || a === "--quality") o.quality = next()[0];
    else if (a === "--fps") o.fps = Number(next());
    else if (a === "-o" || a === "--output") o.output = next();
    else if (a === "-a" || a === "--all") o.all = true;
    else if (a === "-p" || a === "--preview") o.preview = true;
    else if (a === "-s" || a === "--last-frame") o.lastFrame = true;
    else if (a === "--frame") { o.frame = Number(next()); if (!(o.frame >= 0)) die("--frame needs a time in seconds"); }
    else if (a === "--section") (o.sections ??= []).push(...next().split(",").map(x => x.trim()).filter(Boolean));
    else if (a === "--from") o.from = next();
    else if (a === "--to") o.to = next();
    else if (a === "--include-skipped") o.includeSkipped = true;
    else if (a === "--low-memory") o.lowMemory = true;
    else if (a === "--chrome") o.chrome = next();
    else if (a === "-h" || a === "--help") o.help = true;
    else if (a.startsWith("-")) die(`unknown option ${a}\n\n${USAGE}`);
    else o.positional.push(a);
  }
  if (!QUALITY[o.quality]) die(`quality must be l, m, h or k (got "${o.quality}")`);
  if (o.fps !== undefined && !(o.fps > 0)) die("--fps must be a positive number");
  return o;
}

function die(msg) {
  console.error(msg);
  process.exit(1);
}

// ---------------------------------------------------------------------------------------
// Finding things
// ---------------------------------------------------------------------------------------
/** The directory of an installed package: from the working directory first, then from tsanim itself. */
function packageDir(name) {
  for (const start of [process.cwd(), pkgRoot]) {
    for (let d = start; ; d = dirname(d)) {
      const p = join(d, "node_modules", name);
      if (existsSync(join(p, "package.json"))) return p;
      if (dirname(d) === d) break;
    }
  }
  return undefined;
}

function findChrome(given) {
  const env = given ?? process.env.TSANIM_CHROME ?? process.env.CHROME_PATH;
  if (env) return existsSync(env) ? env : die(`Chrome not found at ${env}`);
  const candidates = {
    linux: ["/usr/bin/chromium-browser", "/usr/bin/chromium", "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable",
      "/opt/google/chrome/chrome", "/snap/bin/chromium"],
    darwin: ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Chromium.app/Contents/MacOS/Chromium"],
    win32: ["C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
      "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"],
  }[process.platform] ?? [];
  const found = candidates.find(existsSync);
  return found ?? die("Chrome or Chromium not found. Install one, or give its path with --chrome or TSANIM_CHROME.");
}

const mime = {
  ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json",
  ".txt": "text/plain", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp",
  ".svg": "image/svg+xml", ".mp3": "audio/mpeg", ".wav": "audio/wav", ".ogg": "audio/ogg", ".mp4": "video/mp4",
  ".webm": "video/webm", ".css": "text/css", ".ttf": "font/ttf", ".woff2": "font/woff2",
};

// ---------------------------------------------------------------------------------------
// The page and the file server
// ---------------------------------------------------------------------------------------
function importMap(userRoot) {
  const nm = (name, file) => `/@nm/${name}/${file}`;
  // Files inside the tsanim folder itself (examples/) import "../src/...". Send those to the built
  // copy the page's player uses, so their scenes register where the player looks.
  const own = {};
  const rel = relative(userRoot, pkgRoot).split(sep).join("/");
  if (!rel.startsWith("..")) {
    const base = "/@user/" + (rel ? rel + "/" : "");
    for (const part of ["core", "browser", "plugins"]) own[`${base}src/${part}/`] = `/@pkg/dist/${part}/`;
  }
  return {
    imports: {
      ...own,
      tsanim: "/@pkg/dist/browser/index.js",
      "tsanim/browser": "/@pkg/dist/browser/index.js",
      "tsanim/plugins/": "/@pkg/dist/plugins/",
      three: nm("three", "build/three.module.js"),
      "three/examples/jsm/": "/@nm/three/examples/jsm/",
      "mp4-muxer": nm("mp4-muxer", "build/mp4-muxer.mjs"),
      "polygon-clipping": nm("polygon-clipping", "dist/polygon-clipping.esm.js"),
      splaytree: nm("splaytree", "dist/splaytree.js"),
      "robust-predicates": nm("robust-predicates", "index.js"),
    },
  };
}

function pageHtml(kind, userUrl, userRoot) {
  // A script file is read as text by the page; a module is imported (it registers its own scenes).
  const load = kind === "script"
    ? `const text = await (await fetch(${JSON.stringify(userUrl)})).text();
       const r = boot.registerScript(${JSON.stringify(basename(userUrl, extname(userUrl)))}, text);
       if (r.error) window.tsanimError = r.error + (r.line ? " (line " + r.line + ")" : "");`
    : `await import(${JSON.stringify(userUrl)});`;
  return `<!doctype html>
<html><head><meta charset="utf-8"><title>tsanim render</title>
<style>html,body{margin:0;overflow:hidden;background:#000}</style>
<script type="importmap">${JSON.stringify(importMap(userRoot))}</script>
<script>window.MathJax = { startup: { typeset: false }, svg: { fontCache: "none" } };</script>
${packageDir("mathjax-full") ? '<script src="/@nm/mathjax-full/es5/tex-svg.js"></script>' : ""}
</head><body>
<script type="module">
  import * as boot from "/@pkg/dist/browser/boot.js";
  import * as player from "/@pkg/dist/browser/player.js";
  window.tsanim = { boot, player };
  try {
    ${load}
    boot.init();
  } catch (e) {
    window.tsanimError = String((e && e.stack) || e);
  }
  window.tsanimReady = true;
</script></body></html>`;
}

/**
 * TypeScript -> JavaScript for a scene file. Node's own type stripping (Node 22.13+) comes first;
 * the `typescript` package is the fallback (TypeScript 7 has no JavaScript API, so it is skipped then).
 */
async function transpileTs(file) {
  const code = await readFile(file, "utf8");
  const nodeModule = await import("node:module");
  if (typeof nodeModule.stripTypeScriptTypes === "function") {
    try {
      return nodeModule.stripTypeScriptTypes(code, { mode: "strip" });
    } catch (e) {
      throw new Error(`${file}: ${e.message}\n(Node can only strip types: no enums or namespaces, and import types with \`import type\` or \`{ type X }\`)`);
    }
  }
  let ts;
  try { ts = (await import("typescript")).default; } catch { /* not installed */ }
  if (ts?.transpileModule) {
    return ts.transpileModule(code, {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
    }).outputText;
  }
  throw new Error(`${file} is TypeScript: use Node 22.13 or newer, or install typescript@5 (npm install -D typescript@5)`);
}

/** Send a file, honouring "Range: bytes=a-b" (video and audio elements need it to seek). */
async function sendFile(req, res, file, type) {
  const { size } = await stat(file);
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? "");
  if (m && (m[1] || m[2])) {
    let start = m[1] ? Number(m[1]) : size - Number(m[2]);
    let end = m[1] && m[2] ? Number(m[2]) : size - 1;
    start = Math.max(0, start); end = Math.min(size - 1, end);
    if (start > end) { res.writeHead(416, { "content-range": `bytes */${size}` }).end(); return; }
    res.writeHead(206, { "content-type": type, "accept-ranges": "bytes", "content-range": `bytes ${start}-${end}/${size}`, "content-length": end - start + 1 });
    createReadStream(file, { start, end }).pipe(res);
    return;
  }
  res.writeHead(200, { "content-type": type, "accept-ranges": "bytes", "content-length": size });
  createReadStream(file).pipe(res);
}

function startServer({ file, kind, userRoot }) {
  const userUrl = "/@user/" + relative(userRoot, file).split(sep).join("/");
  const inside = (root, p) => (p === root || p.startsWith(root + sep) ? p : undefined);
  const exists = (f) => stat(f).then((s) => s.isFile(), () => false);

  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://x");
      const path = decodeURIComponent(url.pathname);
      if (path === "/") {
        res.writeHead(200, { "content-type": "text/html" }).end(pageHtml(kind, userUrl, userRoot));
        return;
      }
      let target;
      if (path.startsWith("/@pkg/")) {
        target = inside(pkgRoot, normalize(join(pkgRoot, path.slice(5))));
        if (target && !extname(target) && (await exists(target + ".js"))) target += ".js";   // tsanim/plugins/chess
      } else if (path.startsWith("/node_modules/")) {
        const [name, ...rest] = path.slice(14).split("/");
        const dir = packageDir(name);
        if (dir) target = inside(dir, normalize(join(dir, ...rest)));
      } else if (path.startsWith("/@nm/")) {
        const [name, ...rest] = path.slice(5).split("/");
        const dir = packageDir(name);
        if (dir) target = inside(dir, normalize(join(dir, ...rest)));
      } else if (path.startsWith("/@user/")) {
        target = inside(userRoot, normalize(join(userRoot, path.slice(6))));
        const tsFile = target?.replace(/\.js$/, ".ts");
        if (target && /\.(ts|mts)$/.test(target) || (tsFile && target.endsWith(".js") && !(await exists(target)) && (await exists(tsFile)))) {
          const src = /\.(ts|mts)$/.test(target) ? target : tsFile;
          const js = await transpileTs(src);              // before the headers: an error here must reach the catch below
          res.writeHead(200, { "content-type": "text/javascript" }).end(js);
          return;
        }
      } else {
        // anything else (videos, music, pictures a scene uses) comes from the project folder, so
        // relative paths like "media/intro.mp4" mean the same as in the dev server
        target = inside(userRoot, normalize(join(userRoot, path)));
      }
      if (!target || !(await exists(target))) { res.writeHead(404).end("not found"); return; }
      await sendFile(req, res, target, mime[extname(target)] ?? "application/octet-stream");
    } catch (e) {
      console.error("tsanim:", e.message ?? e);
      if (!res.headersSent) res.writeHead(500);
      res.end(String(e.message ?? e));
    }
  });
  return new Promise((ok) => server.listen(0, "127.0.0.1", () => ok({ server, port: server.address().port })));
}

// ---------------------------------------------------------------------------------------
// Running the page
// ---------------------------------------------------------------------------------------
async function openPage(opts, fileArg) {
  const file = resolve(fileArg);
  if (!existsSync(file)) die(`no such file: ${fileArg}`);
  const kind = extname(file) === ".txt" ? "script" : "module";
  const cwd = process.cwd();
  const userRoot = file.startsWith(pkgRoot + sep) ? pkgRoot
    : file === cwd || file.startsWith(cwd + sep) ? cwd : dirname(file);

  if (!existsSync(join(pkgRoot, "dist", "browser", "index.js"))) {
    die("tsanim is not built: run `npm run build` in the tsanim folder first");
  }
  const missing = ["three", "mp4-muxer", "polygon-clipping"].filter((n) => !packageDir(n));
  if (missing.length) die(`missing packages: ${missing.join(", ")}. Run: npm install ${missing.join(" ")}`);

  const { default: puppeteer } = await import("puppeteer-core");
  const { server, port } = await startServer({ file, kind, userRoot });
  const browser = await puppeteer.launch({
    executablePath: findChrome(opts.chrome),
    headless: true,
    protocolTimeout: 0,
    args: ["--no-sandbox", "--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--disable-gpu",
      "--autoplay-policy=no-user-gesture-required", "--disable-dev-shm-usage"],
  });
  const close = async () => { await browser.close().catch(() => {}); server.close(); };
  const page = await browser.newPage();
  const saved = [];
  await page.exposeFunction("tsanimSaveFile", (name, base64) => { saved.push({ name, data: Buffer.from(base64, "base64") }); });
  await page.evaluateOnNewDocument(() => {
    window.__tsanimPending = [];
    window.__tsanimSave = (blob, name) => {
      window.__tsanimPending.push(new Promise((ok) => {
        const r = new FileReader();
        r.onload = () => ok(window.tsanimSaveFile(name, String(r.result).split(",")[1]));
        r.readAsDataURL(blob);
      }));
    };
  });
  page.on("pageerror", (e) => console.error("page error:", e.message));
  page.on("console", (m) => { if (m.type() === "error" && !m.text().startsWith("Failed to load resource")) console.error("page:", m.text()); });
  page.on("response", (r) => { if (r.status() >= 400 && !/\/(favicon\.ico|voice\/durations\.json)$/.test(r.url())) console.error(`page: ${r.status()} ${new URL(r.url()).pathname}`); });
  await page.goto(`http://127.0.0.1:${port}/`);
  await page.waitForFunction("window.tsanimReady === true", { timeout: 120000 }).catch(async (e) => { await close(); die(`the page did not start: ${e.message}`); });
  const err = await page.evaluate(() => window.tsanimError);
  if (err) { await close(); die(`error in ${fileArg}:\n${err}`); }
  return { page, saved, close };
}

const sceneList = (page) => page.evaluate(async () => {
  const { sections } = await import("/@pkg/dist/core/sections.js");
  return window.tsanim.player.registry.deref().map(([name, sc]) => ({ name, duration: sc.duration, format: sc.format, sections: sections(sc) }));
});

// ---------------------------------------------------------------------------------------
// Commands
// ---------------------------------------------------------------------------------------
async function list(opts) {
  const [, fileArg] = opts.positional;
  if (!fileArg) die(USAGE);
  const { page, close } = await openPage(opts, fileArg);
  const scenes = await sceneList(page);
  await close();
  if (!scenes.length) die("the file defines no scenes");
  for (const s of scenes) {
    console.log(`${s.name.padEnd(28)} ${s.duration.toFixed(1).padStart(6)} s  ${s.format}`);
    for (const x of s.sections) {
      console.log(`  - ${x.name.padEnd(24)} ${x.start.toFixed(1).padStart(6)} to ${x.end.toFixed(1)} s${x.skip ? "  (skip)" : ""}`);
    }
  }
}

function openFile(file) {
  const abs = resolve(file);
  let cmd, args;
  if (process.platform === "darwin") [cmd, args] = ["open", [abs]];
  else if (process.platform === "win32") [cmd, args] = ["cmd", ["/c", "start", "", abs]];
  else if (/microsoft/i.test(readFileSafe("/proc/version"))) [cmd, args] = ["explorer.exe", [wslPath(abs)]];
  else [cmd, args] = ["xdg-open", [abs]];
  spawn(cmd, args, { detached: true, stdio: "ignore" }).on("error", () => console.error(`could not open ${abs}`)).unref();
}
const readFileSafe = (f) => { try { return readFileSync(f, "utf8"); } catch { return ""; } };
const wslPath = (p) => {
  const m = /^\/mnt\/([a-z])\/(.*)$/.exec(p);
  return m ? `${m[1].toUpperCase()}:\\${m[2].replaceAll("/", "\\")}` : p;
};

async function render(opts) {
  const [, fileArg, sceneArg] = opts.positional;
  if (!fileArg) die(USAGE);
  const { page, saved, close } = await openPage(opts, fileArg);
  const scenes = await sceneList(page);
  if (!scenes.length) { await close(); die("the file defines no scenes"); }

  let chosen;
  if (opts.all) chosen = scenes;
  else if (sceneArg) {
    const s = scenes.find((x) => x.name === sceneArg);
    if (!s) { await close(); die(`no scene "${sceneArg}". Scenes: ${scenes.map((x) => x.name).join(", ")}`); }
    chosen = [s];
  } else if (scenes.length === 1) chosen = scenes;
  else { await close(); die(`${scenes.length} scenes in ${fileArg}: ${scenes.map((x) => x.name).join(", ")}\nname one, or use --all`); }

  const q = QUALITY[opts.quality];
  const fps = opts.fps ?? q.fps;
  const still = opts.lastFrame || opts.frame !== undefined;
  const choice = { sections: opts.sections, from: opts.from, to: opts.to, includeSkipped: !!opts.includeSkipped };
  const partial = !!(opts.sections?.length || opts.from !== undefined || opts.to !== undefined);
  const outputs = [];
  for (const s of chosen) {
    const ext = still ? "png" : "mp4";
    const tag = opts.sections?.length ? `-${opts.sections.join("+")}` : "";
    const out = outputPath(opts, `${s.name}${tag}`, chosen.length > 1, ext);
    saved.length = 0;
    // which parts: computed in the page from the scene's own sections
    const plan = await page.evaluate(async ({ name, choice }) => {
      const { renderRanges, sections } = await import("/@pkg/dist/core/sections.js");
      const sc = window.tsanim.player.registry.deref().find(e => e[0] === name)[1];
      try { return { ranges: renderRanges(sc, choice), skipped: sections(sc).filter(x => x.skip).map(x => x.name) }; }
      catch (e) { return { error: e.message }; }
    }, { name: s.name, choice });
    if (plan.error) { await close(); die(`${s.name}: ${plan.error}`); }
    const length = plan.ranges.reduce((t, [a, b]) => t + (b - a), 0);
    const parts = partial || plan.skipped.length;
    if (still) {
      const t = opts.frame ?? plan.ranges[plan.ranges.length - 1][1];
      console.log(`saving the frame at ${t.toFixed(2)} s of ${s.name} (${q.height}p)`);
      const result = await page.evaluate(async ({ name, height, t }) => {
        const { player } = window.tsanim;
        player.show(name);
        const f = player.currentScene().format;
        const w = Math.round((height * 16) / 9 / 2) * 2;
        const [width, h] = f === "vertical" ? [height, w] : f === "square" ? [height, height] : [w, height];
        try { await player.snapshot({ t, width, height: h, save: true }); await Promise.all(window.__tsanimPending); return { ok: true }; }
        catch (e) { return { error: String((e && e.message) || e) }; }
      }, { name: s.name, height: q.height, t });
      if (result.error) { await close(); die(`could not save the frame: ${result.error}`); }
      const png = saved.find((f) => f.name.endsWith(".png"));
      if (!png) { await close(); die("no image was produced"); }
      mkdirSync(dirname(out), { recursive: true });
      writeFileSync(out, png.data);
      console.log(`  saved ${relative(process.cwd(), out) || out} (${(png.data.length / 1e3).toFixed(0)} kB)`);
      outputs.push(out);
      continue;
    }
    const what = parts
      ? `${length.toFixed(1)} of ${s.duration.toFixed(1)} s: ${plan.ranges.map(([a, b]) => `${a.toFixed(1)}-${b.toFixed(1)} s`).join(", ")}${plan.skipped.length && !opts.includeSkipped && !opts.sections?.length ? `; skipping ${plan.skipped.join(", ")}` : ""}`
      : `${s.duration.toFixed(1)} s`;
    console.log(`rendering ${s.name} (${what}, ${s.format}, ${q.height}p${fps})`);
    const timer = setInterval(async () => {
      const e = await page.evaluate(() => window.tsanim.player.exporting.deref()).catch(() => undefined);
      if (e) process.stderr.write(`\r  frame ${e.frame}/${e.frames}${e.t !== undefined ? ` (scene time ${e.t.toFixed(1)} s)` : ""}`);
    }, 500);
    const result = await page.evaluate(async ({ name, height, fps, lowMemory, ranges }) => {
      const { player } = window.tsanim;
      if (typeof VideoEncoder === "undefined") return { error: "this browser has no WebCodecs (VideoEncoder)" };
      player.show(name);
      const f = player.currentScene().format;
      const w = Math.round((height * 16) / 9 / 2) * 2;
      const [width, h] = f === "vertical" ? [height, w] : f === "square" ? [height, height] : [w, height];
      try {
        await player.exportVideo({ fps, width, height: h, lowMemory, ranges });
        await Promise.all(window.__tsanimPending);       // the files have reached the command
        return { ok: true };
      } catch (e) {
        return { error: String((e && e.message) || e) };
      }
    }, { name: s.name, height: q.height, fps, lowMemory: !!opts.lowMemory, ranges: parts ? plan.ranges : undefined });
    clearInterval(timer);
    process.stderr.write("\r                         \r");
    if (result.error) { await close(); die(`render failed: ${result.error}`); }
    const mp4 = saved.find((f) => f.name.endsWith(".mp4"));
    if (!mp4) { await close(); die("the export finished but no video was produced"); }
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, mp4.data);
    const srt = saved.find((f) => f.name.endsWith(".srt"));
    if (srt) writeFileSync(out.replace(/\.mp4$/, ".srt"), srt.data);
    console.log(`  saved ${relative(process.cwd(), out) || out} (${(mp4.data.length / 1e6).toFixed(1)} MB)`);
    outputs.push(out);
  }
  await close();
  if (opts.preview) openFile(outputs[0]);
}

function outputPath(opts, name, many, ext = "mp4") {
  if (!opts.output) return resolve("media", `${name}.${ext}`);
  if (many) return resolve(opts.output, `${name}.${ext}`);      // --all: a folder
  return resolve(opts.output.endsWith(`.${ext}`) ? opts.output : `${opts.output}.${ext}`);
}

// ---------------------------------------------------------------------------------------
const opts = parseArgs(process.argv.slice(2));
const [command] = opts.positional;
if (opts.help || !command) { console.log(USAGE); process.exit(opts.help ? 0 : 1); }
const commands = { render, list };
if (!commands[command]) die(`unknown command "${command}"\n\n${USAGE}`);
await commands[command](opts).then(() => process.exit(0), (e) => die(String(e?.stack ?? e)));
