// Removes files that are made by the tools and can be made again.
//
//   npm run clean                  dist/ (the build), media/ (rendered videos), *.tgz (npm pack)
//   npm run clean -- --all         also node_modules/ (run npm install afterwards)
//   npm run clean -- --dry-run     only show what would be removed
//
// Nothing else is deleted. Files git does not know about are listed at the end so you can look at
// them yourself.
import { existsSync, readdirSync, rmSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const args = new Set(process.argv.slice(2));
const unknown = [...args].filter(a => !["--all", "--dry-run", "-n", "--help", "-h"].includes(a));
if (args.has("--help") || args.has("-h") || unknown.length) {
  if (unknown.length) console.error(`unknown option ${unknown.join(" ")}\n`);
  console.log("usage: npm run clean [-- --all] [-- --dry-run]");
  process.exit(unknown.length ? 1 : 0);
}
const dryRun = args.has("--dry-run") || args.has("-n");

const targets = [
  { path: "dist", why: "the build (npm run build makes it again)" },
  { path: "media", why: "rendered videos and pictures (tsanim render makes them again)" },
  ...readdirSync(root).filter(f => f.endsWith(".tgz")).map(f => ({ path: f, why: "a packed package (npm pack)" })),
  ...(args.has("--all") ? [{ path: "node_modules", why: "installed packages (npm install puts them back)" }] : []),
];

function size(p) {
  const s = statSync(p);
  if (!s.isDirectory()) return s.size;
  let total = 0;
  for (const e of readdirSync(p, { withFileTypes: true })) {
    const q = join(p, e.name);
    if (e.isSymbolicLink()) continue;                  // don't follow links out of the folder
    total += e.isDirectory() ? size(q) : statSync(q).size;
  }
  return total;
}
const mb = (n) => (n / 1e6 >= 0.1 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1e3))} kB`);

// files git tracks are never removed, whatever the list says
let tracked = new Set();
try {
  tracked = new Set(execFileSync("git", ["ls-files"], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).split("\n").filter(Boolean));
} catch { /* not a git repository: the list above is all there is */ }

let freed = 0, removed = 0;
for (const { path, why } of targets) {
  const abs = resolve(root, path);
  if (!abs.startsWith(root + "/") && !abs.startsWith(root + "\\")) continue;      // only inside this folder
  if (!existsSync(abs)) continue;
  if ([...tracked].some(f => f === path || f.startsWith(path + "/"))) {
    console.log(`  keep    ${path}  (git tracks it)`);
    continue;
  }
  const n = size(abs);
  console.log(`  ${dryRun ? "would remove" : "remove"}  ${path}  ${mb(n)}  ${why}`);
  if (!dryRun) rmSync(abs, { recursive: true, force: true });
  freed += n; removed++;
}
console.log(removed
  ? `${dryRun ? "Would free" : "Freed"} ${mb(freed)}.`
  : "Nothing to remove.");

// files git doesn't know about and doesn't ignore: not touched, only listed
try {
  const stray = execFileSync("git", ["ls-files", "--others", "--exclude-standard"], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })
    .split("\n").filter(Boolean);
  if (stray.length) {
    console.log(`\nNot in git (not removed; delete them yourself if you don't need them):`);
    for (const f of stray.slice(0, 30)) console.log(`  ${relative(root, resolve(root, f))}`);
    if (stray.length > 30) console.log(`  ... and ${stray.length - 30} more`);
  }
} catch { /* no git */ }
