// Static file server for the dev pages: http://localhost:8080/ (player) and /playground.html.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { createReadStream } from "node:fs";
import { extname, join, normalize } from "node:path";
import ts from "typescript";

const root = process.cwd();
const port = Number(process.env.PORT ?? 8080);
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json",
  ".txt": "text/plain", ".png": "image/png", ".jpg": "image/jpeg", ".css": "text/css", ".svg": "image/svg+xml",
  ".mp4": "video/mp4", ".webm": "video/webm", ".mp3": "audio/mpeg", ".wav": "audio/wav", ".ogg": "audio/ogg", ".md": "text/plain" };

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

const exists = (f) => stat(f).then(() => true, () => false);

createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  let file = normalize(join(root, decodeURIComponent(url.pathname)));
  if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
  try {
    // a .ts source is served as the .js the page asks for (imports say "./x.js")
    const tsFile = file.replace(/\.js$/, ".ts");
    if (file.endsWith(".js") && !(await exists(file)) && (await exists(tsFile))) {
      const out = ts.transpileModule(await readFile(tsFile, "utf8"), {
        compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
      });
      res.writeHead(200, { "content-type": "text/javascript" }).end(out.outputText);
      return;
    }
    if (!extname(file) && !(await exists(file)) && (await exists(file + ".js"))) file += ".js";   // "tsanim/plugins/chess"
    if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    await sendFile(req, res, file, types[extname(file)] ?? "application/octet-stream");
  } catch { res.writeHead(404).end("not found"); }
}).listen(port, () => console.log(`tsanim dev server: http://localhost:${port}/`));
